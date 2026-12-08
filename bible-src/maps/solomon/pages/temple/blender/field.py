"""Signed-distance sculpting: forms are exact shapes (ellipsoids, tapered limbs) blended with a chosen
softness, like masses of wax worked into one another, then turned into a mesh with OpenVDB (bundled
with Blender). Negative = inside. Metres.
"""
import math
import numpy as np
import bpy
import openvdb as vdb
from mathutils import Euler, Matrix, Vector


def _rot(rot):
    return np.array(Euler([math.radians(a) for a in rot]).to_matrix(), dtype=np.float32) if rot else None


def ellipsoid(c, r, rot=None):
    c = np.array(c, np.float32); r = np.array(r, np.float32); R = _rot(rot)
    def f(P):
        q = P - c
        if R is not None:
            q = q @ R            # into the ellipsoid's own axes
        k0 = np.linalg.norm(q / r, axis=1)
        k1 = np.linalg.norm(q / (r * r), axis=1)
        return k0 * (k0 - 1.0) / np.maximum(k1, 1e-6)
    bound = (c - r.max(), c + r.max())
    return f, bound


def cone(a, b, ra, rb):
    """round cone: a capsule whose radius goes from ra at a to rb at b (exact distance)"""
    a = np.array(a, np.float32); b = np.array(b, np.float32)
    ba = b - a; l2 = float(ba @ ba); rr = ra - rb; a2 = l2 - rr * rr; il2 = 1.0 / l2
    def f(P):
        pa = P - a
        y = pa @ ba
        z = y - l2
        xv = pa * l2 - np.outer(y, ba)
        x2 = np.einsum("ij,ij->i", xv, xv)
        y2 = y * y * l2
        z2 = z * z * l2
        k = np.sign(rr) * rr * rr * x2
        d = np.where(np.sign(z) * a2 * z2 > k, np.sqrt(x2 + z2) * il2 - rb,
            np.where(np.sign(y) * a2 * y2 < k, np.sqrt(x2 + y2) * il2 - ra,
                     (np.sqrt(x2 * a2 * il2) + y * rr) * il2 - ra))
        return d
    lo = np.minimum(a - ra, b - rb); hi = np.maximum(a + ra, b + rb)
    return f, (lo, hi)


def chain(pts, radii):
    return [cone(pts[i], pts[i + 1], radii[i], radii[i + 1]) for i in range(len(pts) - 1)
            if np.linalg.norm(np.asarray(pts[i + 1], np.float32) - np.asarray(pts[i], np.float32)) > 1e-6]


def smin(a, b, k):
    if k <= 0:
        return np.minimum(a, b)
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0.0, 1.0)
    return b * (1 - h) + a * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


class Sculpture:
    def __init__(self, name):
        self.name = name
        self.ops = []       # (mode, fn, bound, k)

    def add(self, prim, k=0.04):
        prims = prim if isinstance(prim, list) else [prim]
        for p in prims:
            self.ops.append(("add", p[0], p[1], k))

    def carve(self, prim, k=0.01):
        prims = prim if isinstance(prim, list) else [prim]
        for p in prims:
            self.ops.append(("cut", p[0], p[1], k))

    def bounds(self, margin=0.04):
        lo = np.min([b[0] for m, f, b, k in self.ops if m == "add"], axis=0) - margin
        hi = np.max([b[1] for m, f, b, k in self.ops if m == "add"], axis=0) + margin
        return lo, hi

    def field(self, h):
        lo, hi = self.bounds()
        n = np.ceil((hi - lo) / h).astype(int) + 1
        xs = [lo[i] + np.arange(n[i], dtype=np.float32) * h for i in range(3)]
        d = np.full(tuple(n), 1e3, np.float32)
        for mode, f, b, k in self.ops:
            # only the block of the grid near this shape's box can be touched by it (and its blend)
            pad = k + 0.02
            i0 = np.maximum(np.floor((np.asarray(b[0]) - pad - lo) / h).astype(int), 0)
            i1 = np.minimum(np.ceil((np.asarray(b[1]) + pad - lo) / h).astype(int) + 1, n)
            if np.any(i1 <= i0):
                continue
            X, Y, Z = np.meshgrid(xs[0][i0[0]:i1[0]], xs[1][i0[1]:i1[1]], xs[2][i0[2]:i1[2]], indexing="ij")
            P = np.stack([X.ravel(), Y.ravel(), Z.ravel()], axis=1)
            blk = d[i0[0]:i1[0], i0[1]:i1[1], i0[2]:i1[2]]
            di = f(P).astype(np.float32).reshape(blk.shape)
            d[i0[0]:i1[0], i0[1]:i1[1], i0[2]:i1[2]] = smin(blk, di, k) if mode == "add" else smax(blk, -di, k)
        return d, lo, h

    def mesh(self, h=0.01, floor=None):
        d, lo, h = self.field(h)
        if floor is not None:   # cut flat at the ground (z = floor), as a casting stands
            z = lo[2] + np.arange(d.shape[2], dtype=np.float32) * h
            d = np.maximum(d, (floor - z)[None, None, :])
        g = vdb.FloatGrid(background=float(h * 3))
        g.copyFromArray(d.astype(np.float32))
        g.transform = vdb.createLinearTransform(voxelSize=float(h))
        pts, quads = g.convertToQuads(isovalue=0.0)
        pts = np.asarray(pts, np.float64) + lo       # grid index space → metres
        me = bpy.data.meshes.new(self.name)
        me.from_pydata(pts.tolist(), [], np.asarray(quads).tolist())
        me.validate()
        ob = bpy.data.objects.new(self.name, me)
        from sculpt import scene
        scene().collection.objects.link(ob)
        return ob

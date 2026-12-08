"""Shared helpers for the Beth Yahweh models (run inside Blender 5.x).

Forms are built the way a founder's wax model is built up: masses (metaball ellipsoids and capsules)
are laid over an anatomical skeleton and fused into one surface, then remeshed and smoothed like
worked wax. Crisp parts (horns, hooves, petals) are separate tapered tubes joined afterwards.
Units are metres; Blender axes: +X forward, +Y left, +Z up. export.py converts to the page's cubits.
"""
import math
import bpy
import bmesh
from mathutils import Vector, Quaternion, Matrix

SCENE = "Beth Yahweh models"


def scene():
    sc = bpy.data.scenes.get(SCENE) or bpy.data.scenes.new(SCENE)
    if bpy.context.window:
        bpy.context.window.scene = sc
    return sc


def clear(prefix):
    for ob in [o for o in bpy.data.objects if o.name.startswith(prefix)]:
        data = ob.data
        bpy.data.objects.remove(ob, do_unlink=True)
        if data is not None and data.users == 0:
            for coll in (bpy.data.meshes, bpy.data.metaballs, bpy.data.curves):
                if data.name in coll and coll[data.name] == data:
                    coll.remove(data)
                    break


class Wax:
    """A metaball model: add masses, then .mesh() fuses them into one surface."""

    def __init__(self, name, res=0.018, threshold=0.6):
        sc = scene()
        self.name = name
        self.mb = bpy.data.metaballs.new(name + "_wax")
        self.mb.resolution = res
        self.mb.render_resolution = res
        self.mb.threshold = threshold
        self.ob = bpy.data.objects.new(name + "_wax", self.mb)
        sc.collection.objects.link(self.ob)

    def ball(self, co, r, stiff=2.0, neg=False):
        e = self.mb.elements.new(type="BALL")
        e.co, e.radius, e.stiffness, e.use_negative = co, r, stiff, neg
        return e

    def ellip(self, co, r, sx, sy, sz, rot=(0, 0, 0), stiff=2.0, neg=False):
        """ellipsoid with half-axes ≈ r·(sx, sy, sz); rot = Euler degrees (x, y, z)"""
        e = self.mb.elements.new(type="ELLIPSOID")
        e.co, e.radius, e.stiffness, e.use_negative = co, r, stiff, neg
        e.size_x, e.size_y, e.size_z = sx, sy, sz
        from mathutils import Euler
        e.rotation = Euler([math.radians(a) for a in rot]).to_quaternion()
        return e

    def bone(self, a, b, r, stiff=2.0, flat=1.0):
        """a capsule from a to b of radius r (flat < 1 flattens it sideways)"""
        a, b = Vector(a), Vector(b)
        d = b - a
        e = self.mb.elements.new(type="CAPSULE")
        e.co, e.radius, e.stiffness = (a + b) / 2, r, stiff
        e.size_x = d.length / 2
        e.size_y = flat
        e.size_z = 1.0
        e.rotation = Vector((1, 0, 0)).rotation_difference(d.normalized())
        return e

    def chain(self, pts, radii, stiff=2.0, flat=1.0):
        for i in range(len(pts) - 1):
            self.bone(pts[i], pts[i + 1], (radii[i] + radii[i + 1]) / 2, stiff, flat)

    def mesh(self, voxel=0.012, smooth=6, smooth_factor=0.5):
        sc = scene()
        dg = bpy.context.evaluated_depsgraph_get()
        me = bpy.data.meshes.new_from_object(self.ob.evaluated_get(dg))
        me.name = self.name
        bpy.data.objects.remove(self.ob, do_unlink=True)
        bpy.data.metaballs.remove(self.mb)
        ob = bpy.data.objects.new(self.name, me)
        sc.collection.objects.link(ob)
        remesh(ob, voxel)
        if smooth:
            relax(ob, smooth, smooth_factor)
        return ob


def apply_mod(ob, mod):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    old = ob.data
    ob.modifiers.remove(mod)
    ob.data = me
    bpy.data.meshes.remove(old)


def remesh(ob, voxel):
    m = ob.modifiers.new("remesh", "REMESH")
    m.mode = "VOXEL"
    m.voxel_size = voxel
    m.adaptivity = 0.0
    apply_mod(ob, m)


def relax(ob, iterations=6, factor=0.5):
    m = ob.modifiers.new("smooth", "SMOOTH")
    m.iterations, m.factor = iterations, factor
    apply_mod(ob, m)


def decimate(ob, tris):
    n = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    if n <= tris:
        return
    m = ob.modifiers.new("dec", "DECIMATE")
    m.ratio = tris / n
    m.use_collapse_triangulate = True
    apply_mod(ob, m)


def tube(name, pts, radii, ring=10, cap=True):
    """a tapered tube through pts (list of xyz), radius per point; closed at the ends"""
    pts = [Vector(p) for p in pts]
    bm = bmesh.new()
    rings = []
    prev_n = None
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        if prev_n is None:
            a = Vector((0, 0, 1)) if abs(t.z) < 0.9 else Vector((1, 0, 0))
            n1 = t.cross(a).normalized()
        else:  # parallel transport, so the tube does not twist
            n1 = (prev_n - t * prev_n.dot(t)).normalized()
        prev_n = n1
        n2 = t.cross(n1)
        r = radii[i]
        rings.append([bm.verts.new(p + (n1 * math.cos(a) + n2 * math.sin(a)) * r)
                      for a in [k / ring * 2 * math.pi for k in range(ring)]])
    for i in range(len(rings) - 1):
        for k in range(ring):
            bm.faces.new((rings[i][k], rings[i][(k + 1) % ring], rings[i + 1][(k + 1) % ring], rings[i + 1][k]))
    if cap:
        bm.faces.new(list(reversed(rings[0])))
        bm.faces.new(rings[-1])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    scene().collection.objects.link(ob)
    return ob


def join(name, obs):
    sc = scene()
    bm = bmesh.new()
    for ob in obs:
        me = ob.data.copy()
        me.transform(ob.matrix_world)
        bm.from_mesh(me)
        bpy.data.meshes.remove(me)
    for ob in obs:
        d = ob.data
        bpy.data.objects.remove(ob, do_unlink=True)
        if d.users == 0:
            bpy.data.meshes.remove(d)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    sc.collection.objects.link(ob)
    return ob


def smooth_shade(ob):
    for p in ob.data.polygons:
        p.use_smooth = True


def bronze(ob, polish=0.35):
    """a cast-bronze look for the review renders (the page has its own bronze shader)"""
    mat = bpy.data.materials.get("Review bronze") or bpy.data.materials.new("Review bronze")
    mat.use_nodes = True
    b = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (0.62, 0.40, 0.20, 1)
    b.inputs["Metallic"].default_value = 1.0
    b.inputs["Roughness"].default_value = polish
    ob.data.materials.clear()
    ob.data.materials.append(mat)

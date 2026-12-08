"""A bronze stand (מְכוֹנָה) with its laver (כִּיּוֹר) — 1 Kings 7:27–38.

Read line by line:
  27  four cubits long, four wide, three high
  28  it had panels (מִסְגְּרֹת), and the panels were between the ledges (שְׁלַבִּים)
  29  on the panels between the ledges: lions, oxen and cherubim; on the ledges likewise; above and
      below the lions and oxen, wreaths of hanging work (לֹיוֹת מַעֲשֵׂה מוֹרָד)
  30  four bronze wheels and axles of bronze; its four feet (פַּעֲמֹת) had shoulders (כְּתֵפֹת) under the
      laver, cast, with wreaths at the side of each
  31  its mouth within the crown and above, a cubit; the mouth round, as pedestal-work, a cubit and a
      half; on its mouth carvings; its panels square, not round
  32  the four wheels under the panels, the axles of the wheels in the stand; each wheel a cubit and a half
  33  the wheels made like a chariot wheel: axles, felloes (גַּבִּים), spokes (חִשֻּׁקִים), hubs (חִשֻּׁרִים), all cast
  34  four shoulders at the four corners of each stand, of one piece with it
  35  on top of the stand a round band half a cubit high; on its top its stays (יָדוֹת) and panels, of one piece
  36  on the plates of its stays and panels he engraved cherubim, lions and palm trees, with wreaths round about
  38  ten lavers of bronze, each holding forty baths, each four cubits
Built in cubits (× 0.525 m); faces +X; stands on z = 0.
"""
import math
import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector
import sculpt as S

C = 0.525


def bm_obj(name, bm):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); S.scene().collection.objects.link(ob)
    return ob


def box(name, lo, hi):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    lo, hi = Vector(lo) * C, Vector(hi) * C
    bmesh.ops.transform(bm, matrix=Matrix.Translation((lo + hi) / 2) @ Matrix.Diagonal((*(hi - lo), 1)), verts=bm.verts)
    return bm_obj(name, bm)


def lathe(name, prof, seg=32, at=(0, 0, 0)):
    """surface of revolution about the vertical; prof = [(r, z), ...] in cubits"""
    bm = bmesh.new(); rings = []
    for k in range(seg):
        a = k / seg * 2 * math.pi
        rings.append([bm.verts.new(((at[0] + r * math.cos(a)) * C, (at[1] + r * math.sin(a)) * C, (at[2] + z) * C)) for r, z in prof])
    for k in range(seg):
        A, B = rings[k], rings[(k + 1) % seg]
        for i in range(len(prof) - 1):
            bm.faces.new((A[i], B[i], B[i + 1], A[i + 1]))
    return bm_obj(name, bm)


def wheel(name, cx, cy):
    """a chariot wheel cast in bronze: hub, six spokes, felloe; its axle runs across under the stand"""
    R = 0.75; z0 = R; parts = []
    rim = []
    for k in range(41):
        a = k / 40 * 2 * math.pi
        rim.append((cx + (R - 0.07) * math.cos(a), cy, z0 + (R - 0.07) * math.sin(a)))
    parts.append(S.tube(name + "_felloe", [Vector(p) * C for p in rim], [0.075 * C] * len(rim), ring=8, cap=False))
    for k in range(41):   # a raised bead on the outer face of the felloe
        pass
    parts.append(S.tube(name + "_hub", [Vector((cx, cy - 0.16, z0)) * C, Vector((cx, cy, z0)) * C, Vector((cx, cy + 0.16, z0)) * C],
                        [0.1 * C, 0.14 * C, 0.1 * C], ring=14))
    for k in range(6):
        a = k / 6 * 2 * math.pi + math.pi / 6
        d = Vector((math.cos(a), 0, math.sin(a)))
        parts.append(S.tube(name + "_spoke", [(Vector((cx, cy, z0)) + d * 0.1) * C, (Vector((cx, cy, z0)) + d * 0.68) * C],
                            [0.045 * C, 0.032 * C], ring=6))
    return parts


def festoon(name, a, b, sag, r=0.045):
    """a wreath of hanging work: a garland sagging between two points, swelling into leaves"""
    a, b = Vector(a), Vector(b); pts, radii = [], []
    for i in range(15):
        t = i / 14
        p = a.lerp(b, t) + Vector((0, 0, -sag * math.sin(math.pi * t)))
        pts.append(p * C); radii.append(r * C * (1.0 + 0.45 * abs(math.sin(t * math.pi * 7))))
    return S.tube(name, pts, radii, ring=6)


def relief(src, scale, depth, at, face_dir, flip=False):
    """a copy of a modelled figure in high relief on a panel: its profile in the panel's plane, flattened in depth"""
    me = src.data.copy()
    n = Vector(face_dir).normalized(); t = Vector((-n.y, n.x, 0)) * (-1 if flip else 1); up = Vector((0, 0, 1))
    M = Matrix(((t.x, n.x, 0, 0), (t.y, n.y, 0, 0), (0, 0, 1, 0), (0, 0, 0, 1)))
    me.transform(Matrix.Diagonal((scale, scale * depth, scale, 1)))
    me.transform(Matrix.Translation(Vector(at) * C) @ M)
    ob = bpy.data.objects.new(src.name + "_relief", me); S.scene().collection.objects.link(ob)
    return ob


def build(name="Stand", figures=None):
    S.clear(name)
    parts = []
    H0, H1 = 1.55, 2.95            # the panels run between these heights; the wheels stand under them
    E = 2.0                        # half of 4 cubits
    # the four feet: corner posts from the ground to the top, square in section, a little flared at the foot
    for sx in (1, -1):
        for sy in (1, -1):
            x, y = sx * (E - 0.14), sy * (E - 0.14)
            parts.append(box(name + "_foot", (x - 0.14, y - 0.14, 0.0), (x + 0.14, y + 0.14, 3.0)))
            parts.append(box(name + "_footbase", (x - 0.2, y - 0.2, 0.0), (x + 0.2, y + 0.2, 0.12)))
    # ledges: a rail at the foot and at the top of the panels, and two upright stiles, on each side
    for side in range(4):
        R = Matrix.Rotation(side * math.pi / 2, 4, "Z")
        rails = [box(name + "_ledge", (E - 0.16, -E, H0 - 0.2), (E + 0.02, E, H0)),
                 box(name + "_ledge", (E - 0.16, -E, H1), (E + 0.02, E, H1 + 0.2)),
                 box(name + "_ledge", (E - 0.16, -E, H0 - 0.42), (E - 0.02, E, H0 - 0.34))]
        for yy in (-0.68, 0.68):
            rails.append(box(name + "_stile", (E - 0.16, yy - 0.08, H0), (E + 0.0, yy + 0.08, H1)))
        rails.append(box(name + "_panel", (E - 0.2, -E, H0), (E - 0.12, E, H1)))   # the plates of the panels, set back
        for ob in rails:
            ob.data.transform(R); parts.append(ob)
        # wreaths of hanging work above and below the figures, on each of the three panels
        for yy in (-1.34, 0.0, 1.34):
            for z, sag in ((H1 - 0.06, 0.16), (H0 + 0.2, -0.0)):
                f = festoon(name + "_wreath", (E - 0.1, yy - 0.55, z), (E - 0.1, yy + 0.55, z), sag)
                f.data.transform(R); parts.append(f)
        # lions, cherubim and oxen in high relief on the three panels (7:29)
        if figures:
            n = R @ Vector((1, 0, 0))
            for yy, key in ((-1.34, "lion"), (0.0, "cherub"), (1.34, "ox")):
                src, sc, zc = figures[key]
                p = R @ Vector((E - 0.13, yy, H0 + 0.06 + zc))
                parts.append(relief(src, sc, 0.5, p, n, flip=(key == "ox")))
    # the top: a plate over the panels, a round band half a cubit high, its stays, and the round mouth
    parts.append(box(name + "_top", (-E, -E, H1 + 0.2), (E, E, H1 + 0.3)))
    # the round band half a cubit high (7:35): lips above and below and its inner face; the engraved outer face is
    # the separate model "standband" (band_and_plates below), which carries the frieze of 7:36
    parts.append(lathe(name + "_bandlip", [(1.40, H1 + 0.3), (1.50, H1 + 0.34), (1.50, H1 + 0.40), (1.44, H1 + 0.40)], 28))
    parts.append(lathe(name + "_bandlip", [(1.44, H1 + 0.70), (1.50, H1 + 0.70), (1.50, H1 + 0.76), (1.40, H1 + 0.80), (1.3, H1 + 0.8), (1.3, H1 + 0.3)], 28))
    for k in range(4):   # the stays: brackets from the band down to the top plate
        a = k * math.pi / 2 + math.pi / 4
        d = Vector((math.cos(a), math.sin(a), 0))
        parts.append(S.tube(name + "_stay", [(d * 1.45 + Vector((0, 0, H1 + 0.62))) * C, (d * 1.95 + Vector((0, 0, H1 + 0.3))) * C],
                            [0.09 * C, 0.07 * C], ring=6))
    parts.append(lathe(name + "_mouth", [(0.72, H1 + 0.3), (0.8, H1 + 0.9), (0.95, H1 + 1.1), (0.95, H1 + 1.3), (0.6, H1 + 1.3), (0.6, H1 + 0.3)], 32))
    # the shoulders: from the four feet up and inward, under the laver, cast with a wreath at the side
    for sx in (1, -1):
        for sy in (1, -1):
            pts = [Vector((sx * 1.86, sy * 1.86, 3.0)), Vector((sx * 1.9, sy * 1.9, 3.45)), Vector((sx * 1.6, sy * 1.6, 3.95)), Vector((sx * 1.25, sy * 1.25, 4.2))]
            parts.append(S.tube(name + "_shoulder", [p * C for p in pts], [0.14 * C, 0.13 * C, 0.11 * C, 0.08 * C], ring=8))
            parts.append(S.tube(name + "_shoulderwreath", [Vector((sx * 1.98, sy * 1.98 - 0.18 * sy, 3.3 + 0.12 * k)) * C for k in range(4)], [0.05 * C] * 4, ring=6))
    # the four wheels under the panels, a cubit and a half high, and their axles in the stand
    for wx in (1.05, -1.05):
        parts.append(S.tube(name + "_axle", [Vector((wx, -E - 0.1, 0.75)) * C, Vector((wx, E + 0.1, 0.75)) * C], [0.07 * C, 0.07 * C], ring=8))
        for wy in (E - 0.16, -(E - 0.16)):
            parts += wheel(name + "_wheel", wx, wy)
    # the laver: four cubits across, forty baths
    parts.append(lathe(name + "_laver", [(0.0, H1 + 1.28), (0.9, H1 + 1.3), (1.55, H1 + 1.6), (1.92, H1 + 2.05), (2.02, H1 + 2.3), (2.08, H1 + 2.33),
                                          (1.96, H1 + 2.28), (1.86, H1 + 2.05), (1.48, H1 + 1.7), (0.85, H1 + 1.42), (0.0, H1 + 1.4)], 30))
    for p in parts:
        p.data.transform(p.matrix_world); p.matrix_world.identity()
    ob = S.join(name, parts)
    S.smooth_shade(ob)
    return ob


BAND_R, BAND_Z0, BAND_Z1, PERIODS = 1.455, 2.95 + 0.40, 2.95 + 0.70, 5   # 5 periods: each 1.83 × 0.3 cubits, the frieze's own 6 : 1


def band_and_plates(name="StandBand"):
    """the engraved surfaces of 7:36 — "on the plates of its stays and on its panels he engraved cherubim, lions and
    palm trees, according to the space of each, with wreaths round about": the outer face of the round band, and a
    plate on each of the four stays. Each vertex carries texture coordinates (attribute "uvp"): u counts frieze
    periods round the band (one period = cherub, palm, lion), v runs 0 → 1 up the engraved face."""
    S.clear(name)
    bm = bmesh.new(); uv = {}
    seg = 96
    cols = []
    for k in range(seg + 1):                       # one extra column, so the frieze does not jump at the seam
        a = k / seg * 2 * math.pi
        col = []
        for j, z in enumerate((BAND_Z0, (BAND_Z0 + BAND_Z1) / 2, BAND_Z1)):
            v = bm.verts.new((BAND_R * math.cos(a) * C, BAND_R * math.sin(a) * C, z * C))
            uv[v] = (k / seg * PERIODS, j / 2)
            col.append(v)
        cols.append(col)
    for k in range(seg):
        for j in range(2):
            bm.faces.new((cols[k][j], cols[k + 1][j], cols[k + 1][j + 1], cols[k][j + 1]))
    # the plates of the four stays: small upright plates facing out, each with room for one palm in its wreath
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4
        d = Vector((math.cos(a), math.sin(a), 0)); t = Vector((-math.sin(a), math.cos(a), 0))
        c = d * 1.78 + Vector((0, 0, 2.95 + 0.46))
        w, hgt = 0.24, 0.17                            # half width and half height in cubits
        quad = []
        for (su, sv) in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            p = (c + t * (su * w) + Vector((0, 0, sv * hgt))) * C
            vv = bm.verts.new(p)
            uv[vv] = (0.5 + su * 0.11, (sv + 1) / 2)    # the middle of a period: the palm
            quad.append(vv)
        bm.faces.new(quad)
        back = [bm.verts.new(q.co - d * 0.04 * C) for q in quad]       # the plate's thickness
        for q in back:
            uv[q] = (0.0, 0.5)
        bm.faces.new(list(reversed(back)))
        for i in range(4):
            bm.faces.new((back[i], back[(i + 1) % 4], quad[(i + 1) % 4], quad[i]))
    bm.verts.index_update()
    order = list(bm.verts)
    me = bpy.data.meshes.new(name); bm.to_mesh(me)
    at = me.attributes.new("uvp", "FLOAT2", "POINT")
    for i, v in enumerate(order):
        at.data[i].vector = uv[v]
    bm.free()
    ob = bpy.data.objects.new(name, me); S.scene().collection.objects.link(ob)
    return ob


def figures_for_panels():
    """the three figures, built once at a low detail fit for a panel a cubit and a quarter wide"""
    import ox, lion
    lo = ox.build("PanelOx", h=0.014, tris=520)
    li = lion.build("PanelLion", "lion", h=0.014, tris=520)
    ch = lion.build("PanelCherub", "cherub", h=0.014, tris=620)
    # scale so each figure fills its panel (about 1.15 cubits across): metres → cubits → panel size
    figs = {"ox": (lo, 1.3 / (2.5 / C), 0.05), "lion": (li, 1.3 / (1.83 / C), 0.05), "cherub": (ch, 1.25 / (1.61 / C), 0.0)}
    return figs


def build_full(name="Stand"):
    figs = figures_for_panels()
    # relief() scales in metres; the figures are in metres and the stand in cubits·C, so scale = panel/figure
    ob = build(name, {k: (v[0], v[1], v[2]) for k, v in figs.items()})
    S.decimate(ob, 10000)
    for k, v in figs.items():
        d = v[0].data; bpy.data.objects.remove(v[0], do_unlink=True); bpy.data.meshes.remove(d)
    return ob


if __name__ == "__main__":
    build_full()

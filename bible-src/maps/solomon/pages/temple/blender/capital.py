"""The capitals of Jachin and Boaz, and the small cast pieces (pomegranates, gourds).

1 Kings 7:16–22, 41–42: each capital five cubits high (7:16); a network of checker-work (שְׂבָכִים מַעֲשֵׂה
שְׂבָכָה) and wreaths of chain-work (גְּדִלִים מַעֲשֵׂה שַׁרְשְׁרוֹת), seven for each capital (7:17); two rows
of pomegranates round about upon the network (7:18), two hundred (7:20), four hundred for the two (7:42),
by the bowl (בֶּטֶן, the belly, 7:20; the bowls גֻּלֹּת, 7:41); on top lily-work (מַעֲשֵׂה שׁוּשָׁן) of four
cubits (7:19, 22).
Cubits × 0.525 m; the capital's foot sits at z = 0 on a column of radius 12 / 2π cubits (7:15).
The pomegranates are placed by the page (two rows of a hundred), so they are a separate model.
"""
import math
import numpy as np
import field as F
import sculpt as S

C = 0.525
R = 12 / (2 * math.pi)       # the column's radius: a line of twelve cubits went round it


def capital(name="Capital", h=0.02, tris=16000):
    S.clear(name)
    s = F.Sculpture(name)
    E = F.ellipsoid
    c = lambda x, y, z: (x * C, y * C, z * C)
    # the astragal where the capital meets the column
    s.add(E(c(0, 0, 0.12), (R * C + 0.06, R * C + 0.06, 0.1)), 0.02)
    # the bowl (belly): swelling out from the column, one cubit high, then the neck of the lily
    for k in range(9):
        t = k / 8
        rr = R + 0.62 * math.sin(math.pi * min(1, t * 1.05))
        s.add(E(c(0, 0, 0.2 + 1.0 * t), (rr * C, rr * C, 0.16 * C)), 0.05)
    # network of checker-work over the bowl: two sets of ribs crossing on the diagonal
    for sign in (1, -1):
        for k in range(28):
            a0 = k / 28 * 2 * math.pi
            pts, radii = [], []
            for i in range(7):
                t = i / 6
                a = a0 + sign * t * (2 * math.pi / 28) * 2.0
                rr = R + 0.62 * math.sin(math.pi * min(1, (0.08 + 0.84 * t) * 1.05)) + 0.06
                pts.append(c(rr * math.cos(a), rr * math.sin(a), 0.28 + 0.84 * t)); radii.append(0.035 * C)
            s.add(F.chain(pts, radii), 0.004)
    # seven wreaths of chain-work round the bowl: rings of links
    for w in range(7):
        z = 0.24 + w * 0.13
        rr = R + 0.62 * math.sin(math.pi * min(1, ((z - 0.2) / 1.0) * 1.05)) + 0.1
        for k in range(48):
            a = k / 48 * 2 * math.pi
            p = c(rr * math.cos(a), rr * math.sin(a), z)
            s.add(E(p, (0.03 * C, 0.03 * C, 0.022 * C)), 0.006)
    # the lily-work rises from a short neck above the bowl
    s.add(F.cone(c(0, 0, 1.15), c(0, 0, 1.75), (R + 0.25) * C, (R - 0.15) * C), 0.08)
    s.add(E(c(0, 0, 1.75), ((R - 0.1) * C, (R - 0.1) * C, 0.25 * C)), 0.05)
    s.add(E(c(0, 0, 2.6), ((R - 0.9) * C, (R - 0.9) * C, 0.75 * C)), 0.06)      # the heart of the flower
    body = s.mesh(h=h)
    S.relax(body, 1, 0.3)
    S.decimate(body, tris - 5200)
    # the lily-work, four cubits (7:19): two whorls of broad cupped petals opening outward, tips curling back
    petals = []
    for whorl, (n, rb, z0, L, W, phi0, phi1) in enumerate([
            (12, R - 0.05, 1.5, 2.6, 1.55, 10, 64),     # outer petals, opening wide, their tips turned down
            (12, R - 0.45, 1.7, 2.7, 1.3, 3, 34)]):    # inner petals, standing up within them
        for k in range(n):
            a = (k + 0.5 * whorl) / n * 2 * math.pi
            petals.append(petal(f"{name}_petal", a, rb, z0, L, W, phi0, phi1))
    ob = S.join(name, [body] + petals)
    S.smooth_shade(ob)
    return ob


def petal(name, a, rb, z0, L, W, phi0, phi1, nt=9, nu=5, cup=0.22, th=0.05):
    """one petal: a lance-shaped blade, cupped across its width, leaning out from the vertical by phi0 at the
    foot to phi1 at the tip, then curling over; a thin shell with a little thickness. Cubits in, metres out."""
    import bmesh, bpy
    from mathutils import Vector
    ca, sa = math.cos(a), math.sin(a)
    radial, tang, up = Vector((ca, sa, 0)), Vector((-sa, ca, 0)), Vector((0, 0, 1))
    # the centre line of the petal in the (radial, up) plane
    path = [Vector((rb, 0, z0))]; dirs = []
    for i in range(nt):
        t = i / (nt - 1)
        phi = math.radians(phi0 + (phi1 - phi0) * t ** 1.6 + (40 * max(0, t - 0.8) / 0.2 if phi1 > 60 else 0))
        dirs.append((math.sin(phi), math.cos(phi)))
        if i:
            d = dirs[i - 1]
            path.append(path[-1] + Vector((d[0], 0, d[1])) * (L / (nt - 1)))
    bm = bmesh.new(); grid = []
    for side in (1, -1):
        rows = []
        for i in range(nt):
            t = i / (nt - 1)
            w = W * 0.5 * (math.sin(math.pi * min(1, 0.12 + t)) ** 0.8) * (1 - t ** 3)
            d = dirs[i]; nrm = Vector((d[1], 0, -d[0]))          # the petal's inner face points in and up
            row = []
            for j in range(nu):
                u = -1 + 2 * j / (nu - 1)
                q = Vector((path[i].x, u * w, path[i].z)) + nrm * (cup * w * (1 - u * u) + side * th * 0.5)
                p = radial * q.x + tang * q.y + up * q.z
                row.append(bm.verts.new(p * C))
            rows.append(row)
        grid.append(rows)
    for side, rows in zip((1, -1), grid):
        for i in range(nt - 1):
            for j in range(nu - 1):
                f = (rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j])
                bm.faces.new(tuple(reversed(f)) if side < 0 else f)
    A, B = grid
    for i in range(nt - 1):        # close the edges of the blade
        for j in (0, nu - 1):
            q = (A[i][j], A[i + 1][j], B[i + 1][j], B[i][j])
            bm.faces.new(q if j == 0 else tuple(reversed(q)))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)          # outward, whichever way the blade was wound
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); S.scene().collection.objects.link(ob)
    return ob


def pomegranate(name="Pomegranate", h=0.0025, tris=60):
    """a pomegranate about 7 cm across, with its crown (the calyx) of six points"""
    S.clear(name)
    s = F.Sculpture(name)
    s.add(F.ellipsoid((0, 0, 0.034), (0.036, 0.036, 0.032)), 0.005)
    s.add(F.cone((0, 0, 0.06), (0, 0, 0.075), 0.012, 0.014), 0.004)
    for k in range(6):
        a = k / 6 * 2 * math.pi
        s.add(F.cone((0, 0, 0.07), (0.012 * math.cos(a), 0.012 * math.sin(a), 0.086), 0.006, 0.003), 0.002)
    ob = s.mesh(h=h)
    S.decimate(ob, tris); S.smooth_shade(ob)
    return ob


def gourd(name="Gourd", h=0.003, tris=40):
    """a wild gourd (פַּקֻּעָה): a small ribbed oval, ten to the cubit (7:24)"""
    S.clear(name)
    s = F.Sculpture(name)
    s.add(F.ellipsoid((0, 0, 0), (0.022, 0.022, 0.03)), 0.004)
    for k in range(6):
        a = k / 6 * 2 * math.pi
        s.add(F.ellipsoid((0.016 * math.cos(a), 0.016 * math.sin(a), 0), (0.009, 0.009, 0.026)), 0.006)
    ob = s.mesh(h=h)
    S.decimate(ob, tris); S.smooth_shade(ob)
    return ob

"""Gold furniture of the Holy Place — 1 Kings 7:48–50; 2 Chronicles 4:7–8, 19–22.

Kings gives no form for the ten lampstands or the tables, only their gold, number and place; they are made
after the tabernacle's, whose form the Law gives:
  lampstand (Exodus 25:31–37): a shaft and six branches; on each branch three cups made like almond blossoms
    (גְּבִעִים מְשֻׁקָּדִים), each with a knob and a flower (כַּפְתֹּר וָפֶרַח); on the shaft four such cups;
    a knob under each pair of branches; seven lamps (נֵרוֹת) set to give light in front of it.
    1 Kings 7:49 lists "the flowers, the lamps and the tongs, of gold".
  table (Exodus 25:23–27): two cubits long, one wide, a cubit and a half high; a crown of gold round about
    (זֵר זָהָב), a rim a handbreadth wide (מִסְגֶּרֶת טֹפַח) with its own crown, four rings at the four feet.
Lamps are oil lamps of the age: an open saucer pinched into a spout for the wick, facing forward.
Metres; front faces +X.
"""
import math
import numpy as np
import field as F
import sculpt as S

C = 0.525
E = F.ellipsoid
LAMP_TOP = 2.75 * C          # the height of the lamps on the lampstand (the page sets its flames here)
BRANCH = (0.32 * C, 0.64 * C, 0.96 * C)


def cup(s, p, d, scale=1.0):
    """an almond-blossom cup: a knob, then a flower whose petals open into a cup, along direction d"""
    p = np.asarray(p, np.float32); d = np.asarray(d, np.float32); d = d / np.linalg.norm(d)
    k = 0.022 * scale
    s.add(E(p, (k * 1.2, k * 1.2, k * 1.2)), 0.004)                               # the knob
    a, b = p + d * k * 0.8, p + d * k * 3.2
    s.add(F.cone(a, b, k * 0.5, k * 1.25), 0.004)                                 # the cup, flaring
    s.carve(E(b + d * k * 0.2, (k * 0.9, k * 0.9, k * 0.9)), 0.003)               # hollow mouth of the cup
    side = np.cross(d, np.array((0, 1, 0), np.float32))
    if np.linalg.norm(side) < 1e-3:
        side = np.array((1, 0, 0), np.float32)
    side /= np.linalg.norm(side)
    for j in range(5):                                                              # the petals of the almond flower
        ang = j / 5 * 2 * math.pi
        q = np.cos(ang) * side + np.sin(ang) * np.cross(d, side)
        s.add(F.cone(b - d * k * 0.6, b + q * k * 1.3 + d * k * 0.5, k * 0.35, k * 0.15), 0.003)


def lamp(s, p):
    """a pinched oil lamp, its spout toward the front of the lampstand (-Y here: +z, the middle of the house, in the page)"""
    p = np.asarray(p, np.float32)
    s.add(E(p + (0, 0, 0.012), (0.04, 0.045, 0.016)), 0.006)
    s.add(F.cone(p + (0, -0.02, 0.014), p + (0, -0.068, 0.018), 0.018, 0.009), 0.008)
    s.carve(E(p + (0.0, 0, 0.03), (0.034, 0.03, 0.014)), 0.004)


def lampstand(name="Lampstand", h=0.0045, tris=5500):
    S.clear(name)
    s = F.Sculpture(name)
    r = 0.022
    # the foot: a spreading base on three small feet
    s.add(F.cone((0, 0, 0.05), (0, 0, 0.16), 0.17, 0.05), 0.02)
    for k in range(3):
        a = k / 3 * 2 * math.pi + math.pi / 6
        s.add(E((0.15 * math.cos(a), 0.15 * math.sin(a), 0.03), (0.05, 0.03, 0.03), rot=(0, 0, math.degrees(a))), 0.015)
    top = LAMP_TOP - 0.03
    s.add(F.cone((0, 0, 0.14), (0, 0, top), r * 1.25, r), 0.01)                  # the shaft
    # three pairs of branches in arcs, each pair springing from a knob on the shaft
    for i, R in enumerate(BRANCH):
        z0 = top - R                                                               # where the pair leaves the shaft
        s.add(E((0, 0, z0), (0.034, 0.034, 0.03)), 0.006)                         # the knob under the pair
        for sgn in (1, -1):
            pts = [(sgn * R * math.sin(t), 0, top - R * math.cos(t)) for t in np.linspace(0, math.pi / 2, 10)]
            s.add(F.chain(pts, [r * 0.9] * len(pts)), 0.006)
            for t in (0.45, 0.85, 1.25):                                         # three cups on each branch
                tt = min(t, math.pi / 2)
                p = (sgn * R * math.sin(tt), 0, top - R * math.cos(tt))
                d = (sgn * math.cos(tt), 0, math.sin(tt))
                cup(s, p, d, 0.9)
            lamp(s, (sgn * R, 0, top + 0.02))
    for z in (0.45, 0.65, top - BRANCH[2] - 0.12, top - 0.04):                    # four cups on the shaft
        cup(s, (0, 0, z), (0, 0, 1), 1.05)
    lamp(s, (0, 0, top + 0.02))
    ob = s.mesh(h=h)
    S.decimate(ob, tris); S.smooth_shade(ob)
    # the lampstand stands in the plane across the house: its branches run along +-Y in the page (north–south rows
    # face the middle of the house), so turn it to spread along X here; the page turns it to face the aisle
    return ob


def table(name="Table", h=0.008, tris=2200):
    S.clear(name)
    s = F.Sculpture(name)
    L, W, H = 1.0 * C, 0.5 * C, 1.5 * C          # half length, half width; height
    hb = 0.09                                    # a handbreadth
    s.ops.append(("add", *_box((0, 0, H - 0.025), (L, W, 0.025)), 0.004))      # the top
    s.ops.append(("add", *_box((0, 0, H - 0.05 - hb / 2), (L - 0.03, W - 0.03, hb / 2)), 0.004))   # the rim, a handbreadth
    for z in (H + 0.012, H - 0.05 - hb):                                          # crowns of gold round the top and the rim
        for (a, b) in [((-L, -W), (L, -W)), ((L, -W), (L, W)), ((L, W), (-L, W)), ((-L, W), (-L, -W))]:
            s.add(F.cone((a[0], a[1], z), (b[0], b[1], z), 0.016, 0.016), 0.004)
            for t in np.linspace(0.05, 0.95, 11):                                 # the crown's beading
                q = (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z + 0.012)
                s.add(E(q, (0.012, 0.012, 0.012)), 0.003)
    for sx in (1, -1):
        for sy in (1, -1):
            x, y = sx * (L - 0.05), sy * (W - 0.05)
            # turned legs: a column with rings, swelling at the knee, a small foot
            s.add(F.cone((x, y, 0.03), (x, y, H - 0.05), 0.028, 0.032), 0.006)
            for z in (0.22, 0.42, 0.62):
                s.add(E((x, y, z), (0.042, 0.042, 0.022)), 0.006)
            s.add(E((x, y, 0.03), (0.05, 0.05, 0.03)), 0.006)
            # a ring at each foot, by the rim (for the poles)
            ring = [(x + sx * 0.05 + 0.03 * math.cos(t), y, H - 0.2 + 0.03 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 9)]
            s.add(F.chain(ring, [0.007] * 9), 0.002)
    ob = s.mesh(h=h, floor=0.0)
    S.decimate(ob, tris); S.smooth_shade(ob)
    return ob


def _box(c, half):
    c = np.asarray(c, np.float32); hb = np.asarray(half, np.float32)
    def f(P):
        q = np.abs(P - c) - hb
        return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(np.max(q, axis=1), 0)
    return f, (c - hb, c + hb)

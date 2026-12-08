"""Lions (אֲרָיוֹת) and cherubim (כְּרוּבִים) for the panels of the bronze stands — 1 Kings 7:29, 36.

The stands' panels carried "lions, oxen and cherubim" with "cherubim, lions and palm trees" on the plates.
Their form follows the craftsmen of the region and age (Phoenician and Israelite ivories and bronzes of
the 10th–8th centuries BC): the lion striding, with a heavy mane, open jaws and the tail curled up; the
cherub as a striding winged sphinx — a lion's body, outspread wings, a human head with a headcloth.
Metres, full size; on the panels they are cast in high relief (export.py flattens them). Faces +X.
"""
import math
import numpy as np
import field as F
import sculpt as S

E = F.ellipsoid


def body(s, mane=True):
    s.add(E((0.0, 0, 0.66), (0.55, 0.21, 0.24)), 0.10)                 # chest and barrel
    s.add(E((0.34, 0, 0.70), (0.26, 0.22, 0.28)), 0.10)                # deep chest
    s.add(E((-0.42, 0, 0.66), (0.22, 0.17, 0.20)), 0.10)               # loins and haunch
    s.carve(E((-0.15, 0, 0.36), (0.30, 0.4, 0.12)), 0.08)              # the lean belly drawn up
    for y in (1, -1):
        Y = 0.12 * y
        # striding: the near legs forward, the far legs back (as the lions walk on Near Eastern reliefs)
        f = 0.12 * y
        s.add(E((0.33, Y * 1.2, 0.62), (0.17, 0.09, 0.22), rot=(0, -10, 0)), 0.06)   # shoulder
        s.add(F.chain([(0.34, Y, 0.52), (0.36 + f, Y, 0.30), (0.38 + f * 1.4, Y, 0.07)], [0.11, 0.075, 0.062]), 0.04)
        s.add(E((0.44 + f * 1.4, Y, 0.045), (0.10, 0.07, 0.045)), 0.02)            # broad forepaw
        for t_ in (-1, 0, 1): s.add(E((0.53 + f * 1.4, Y + 0.035 * t_, 0.035), (0.03, 0.025, 0.03)), 0.008)   # toes
        s.add(E((-0.44, Y * 1.1, 0.62), (0.2, 0.1, 0.22), rot=(0, 10, 0)), 0.06)     # thigh
        s.add(F.chain([(-0.46, Y, 0.48), (-0.40 - f, Y, 0.30), (-0.50 - f, Y, 0.16), (-0.47 - f, Y, 0.06)], [0.105, 0.07, 0.055, 0.055]), 0.035)
        s.add(E((-0.41 - f, Y, 0.045), (0.095, 0.065, 0.045)), 0.02)                  # hind paw
    # the tail, raised in an S and ending in a tuft
    s.add(F.chain([(-0.60, 0, 0.74), (-0.78, 0, 0.66), (-0.86, 0, 0.78), (-0.82, 0, 0.98), (-0.72, 0, 1.06)], [0.03, 0.024, 0.02, 0.018, 0.016]), 0.02)
    s.add(E((-0.68, 0, 1.08), (0.06, 0.04, 0.05)), 0.02)
    if mane:   # the mane: a heavy ruff over the shoulders and chest, chased in locks
        s.add(E((0.44, 0, 0.84), (0.26, 0.28, 0.36), rot=(0, -25, 0)), 0.08)
        for i in range(14):
            a = i / 14 * 2 * math.pi
            s.add(F.cone((0.50, 0.0, 0.88), (0.46 - 0.14 * abs(math.cos(a)), 0.33 * math.sin(a), 0.88 + 0.33 * math.cos(a)), 0.08, 0.03), 0.04)


def lion_head(s):
    c = np.array((0.64, 0, 0.94), np.float32)
    s.add(E(c, (0.19, 0.17, 0.17)), 0.05)                                  # skull
    s.add(E(c + (0.17, 0, -0.05), (0.12, 0.11, 0.10)), 0.04)               # muzzle
    s.add(E(c + (0.26, 0, -0.01), (0.045, 0.06, 0.045)), 0.02)              # nose
    s.carve(E(c + (0.27, 0, -0.10), (0.10, 0.14, 0.035), rot=(0, -20, 0)), 0.01)   # the open jaws, roaring
    s.add(E(c + (0.19, 0, -0.16), (0.09, 0.075, 0.03)), 0.02)              # lower jaw
    for y in (1, -1):
        s.add(E(c + (0.11, 0.1 * y, 0.05), (0.035, 0.024, 0.026)), 0.01)   # eyes under heavy brows
        s.add(E(c + (0.10, 0.095 * y, 0.09), (0.05, 0.035, 0.024), rot=(0, -20, 0)), 0.015)
        s.add(E(c + (-0.04, 0.10 * y, 0.12), (0.03, 0.035, 0.04)), 0.015)  # small round ears in the mane


def sphinx_head(s):
    c = np.array((0.58, 0, 1.08), np.float32)
    s.add(F.cone((0.40, 0, 0.82), c + (0, 0, -0.08), 0.12, 0.07), 0.05)    # neck rising from the breast
    s.add(E(c, (0.11, 0.095, 0.13)), 0.04)                                  # head
    s.add(E(c + (0.10, 0, 0.0), (0.03, 0.02, 0.045)), 0.012)                # nose
    s.add(E(c + (0.085, 0, -0.08), (0.04, 0.05, 0.035)), 0.02)              # chin
    for y in (1, -1):
        s.add(E(c + (0.08, 0.04 * y, 0.03), (0.012, 0.02, 0.01)), 0.006)    # eyes
    # the headcloth falling to the shoulders, and a band about the brow
    s.add(E(c + (-0.04, 0, 0.03), (0.12, 0.125, 0.14)), 0.03)
    s.add(F.cone(c + (-0.04, 0, 0.0), c + (-0.07, 0, -0.22), 0.12, 0.13), 0.03)
    s.add(F.cone(c + (0.02, -0.11, 0.09), c + (0.02, 0.11, 0.09), 0.022, 0.022), 0.01)


def wings(s):
    """outspread wings rising from the shoulders, swept up and back, the tips curving forward:
    rows of broad overlapping feathers (coverts, then long flight feathers)"""
    for y in (1, -1):
        root = np.array((0.22, 0.13 * y, 0.86), np.float32)
        def edge(t):   # the leading edge of the wing, from shoulder to tip
            a = math.radians(70 - 40 * t)
            return root + np.array((-0.55 * t + 0.18 * t * t * t, 0.05 * y * t, 0.62 * t * (1.1 - 0.25 * t)), np.float32)
        for row, (n, L, w) in enumerate([(6, 0.14, 0.06), (7, 0.24, 0.055), (8, 0.36, 0.05)]):
            for k in range(n):
                t = (k + 0.5) / n
                o = edge(t) + np.array((0.0, 0.012 * row * y, -0.05 * row), np.float32)
                d = np.array((-0.55 - 0.3 * t, 0.0, -0.75 + 0.5 * t), np.float32); d /= np.linalg.norm(d)
                c = o + d * L * 0.5
                ang = math.degrees(math.atan2(d[2], d[0]))
                s.ops.append(("add", *_feather(c, L, w, -ang)))   # one feather: long, broad and thin
        s.add(F.chain([edge(t) for t in np.linspace(0, 1, 7)], [0.04, 0.035, 0.03, 0.025, 0.02, 0.016, 0.012]), 0.02)   # the bone of the wing


def _feather(c, L, w, pitch):
    f, b = E(c, (L * 0.55, 0.012, w), rot=(0, pitch, 0))
    return f, b, 0.006


def build(name="Lion", kind="lion", h=0.008, tris=4000):
    S.clear(name)
    s = F.Sculpture(name)
    if kind == "lion":
        body(s, mane=True); lion_head(s)
    else:
        body(s, mane=False); sphinx_head(s); wings(s)
    ob = s.mesh(h=h, floor=0.0)
    S.relax(ob, 2, 0.4)
    S.decimate(ob, tris)
    S.smooth_shade(ob)
    return ob


if __name__ == "__main__":
    build()

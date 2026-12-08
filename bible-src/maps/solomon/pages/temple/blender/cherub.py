"""The body of one of the two great cherubim (כְּרוּבִים) of the Most Holy Place — 1 Kings 6:23–28; 2 Chronicles 3:10–13.

The text fixes their measure, not their form: olivewood overlaid with gold, ten cubits high, "image work"
(מַעֲשֵׂה צַעֲצֻעִים, 2 Chr 3:10), standing on their feet with their faces toward the house (3:13), wings of five
cubits each (the page adds the wings, placed exactly). Shown upright in "the likeness of a man" (Ezekiel 1:5),
robed as figures of the Near East of the 10th century: a long fringed robe with a shawl wound diagonally, a
girdle, the hands joined before the breast, the hair in rows of curls under a fillet, a calm face.
Metres; faces +X; the feet stand on z = 0. Shoulders at 3.86 m (7.35 cubits), head crown near 5.15 m.
"""
import math
import numpy as np
import field as F
import sculpt as S

E = F.ellipsoid


def robe(s):
    # the long robe, a little flared toward the hem, falling to the feet
    prof = [(0.12, 0.64), (0.6, 0.58), (1.3, 0.52), (2.0, 0.45), (2.6, 0.40), (2.95, 0.38)]
    for (z0, r0), (z1, r1) in zip(prof, prof[1:]):
        s.add(F.cone((0, 0, z0), (0, 0, z1), r0, r1), 0.12)
    # the hem with its fringe of tassels
    s.add(E((0, 0, 0.16), (0.66, 0.6, 0.09)), 0.04)
    for k in range(56):
        a = k / 56 * 2 * math.pi
        s.add(F.cone((0.64 * math.cos(a), 0.585 * math.sin(a), 0.12), (0.655 * math.cos(a), 0.6 * math.sin(a), 0.02), 0.022, 0.012), 0.006)
    # vertical folds of the robe below the girdle: deep grooves that soften toward the waist
    for k in range(22):
        a = k / 22 * 2 * math.pi
        for z0, z1, depth in ((0.2, 1.2, 0.05), (1.2, 2.2, 0.035)):
            rr = 0.60 - 0.1 * (z0 / 2.2)
            s.carve(F.cone((rr * math.cos(a), rr * 0.93 * math.sin(a), z0), ((rr - 0.08) * math.cos(a), (rr - 0.08) * 0.93 * math.sin(a), z1), depth, depth * 0.4), 0.03)
    # the shawl wound diagonally over the left shoulder and across the body, with a fringed edge
    for t in np.linspace(0, 1, 14):
        a = -0.4 + t * 2 * math.pi * 0.9
        z = 2.55 + 0.9 * t
        rr = 0.44 - 0.06 * t
        s.add(E((rr * math.cos(a), rr * 0.95 * math.sin(a), z), (0.16, 0.16, 0.09), rot=(0, 0, math.degrees(a))), 0.04)
    # the girdle about the waist
    s.add(F.cone((0, 0, 2.86), (0, 0, 3.0), 0.43, 0.42), 0.02)


def torso_and_arms(s):
    s.add(E((0.02, 0, 3.38), (0.40, 0.53, 0.56)), 0.12)                # chest under the robe
    s.add(E((-0.02, 0, 3.86), (0.30, 0.5, 0.16)), 0.1)                 # the breadth of the shoulders
    for y in (1, -1):
        s.add(E((-0.02, 0.5 * y, 3.76), (0.24, 0.24, 0.21)), 0.08)       # shoulders (the wings rise behind them)
        # the arm: upper arm down the side, forearm brought forward, the hands joined before the breast
        sh = np.array((0.0, 0.52 * y, 3.72), np.float32)
        el = np.array((0.12, 0.56 * y, 3.05), np.float32)
        wr = np.array((0.52, 0.12 * y, 3.32), np.float32)
        s.add(F.cone(sh, el, 0.18, 0.14), 0.05)
        s.add(F.cone(el, wr, 0.14, 0.095), 0.04)
        s.add(E(wr + (0.06, -0.06 * y, 0.03), (0.12, 0.05, 0.1), rot=(0, -30, 0)), 0.03)   # the hand, fingers together
        # the sleeve's edge at the elbow
        s.add(F.cone(el + (-0.03, 0.02 * y, 0.08), el + (0.03, -0.0, -0.06), 0.15, 0.13), 0.03)
    s.add(F.cone((0, 0, 3.9), (0.03, 0, 4.3), 0.22, 0.19), 0.08)     # the neck


def head(s):
    c = np.array((0.04, 0, 4.64), np.float32)
    s.add(E(c, (0.29, 0.25, 0.345)), 0.05)                              # skull
    s.add(E(c + (0.12, 0, -0.17), (0.17, 0.17, 0.17)), 0.06)            # jaw and cheeks
    s.add(E(c + (0.21, 0, -0.28), (0.08, 0.1, 0.07)), 0.04)             # chin
    s.add(F.cone(c + (0.25, 0, 0.03), c + (0.31, 0, -0.12), 0.035, 0.045), 0.02)   # the nose, straight
    s.add(E(c + (0.29, 0, -0.14), (0.035, 0.06, 0.03)), 0.015)          # nostrils' wings
    s.add(E(c + (0.255, 0, -0.205), (0.03, 0.075, 0.022)), 0.012)       # upper lip
    s.add(E(c + (0.245, 0, -0.24), (0.03, 0.065, 0.022)), 0.012)        # lower lip
    s.carve(E(c + (0.27, 0, -0.222), (0.03, 0.07, 0.005)), 0.004)       # the line of the mouth
    for y in (1, -1):
        e = c + (0.2, 0.1 * y, 0.04)
        s.carve(E(e + (0.03, 0, 0), (0.05, 0.065, 0.03)), 0.015)         # the eye socket
        s.add(E(e + (0.0, 0, 0), (0.045, 0.05, 0.026)), 0.008)           # the eyeball, almond-shaped
        s.add(E(e + (0.035, 0, 0.032), (0.035, 0.07, 0.012)), 0.01)      # upper lid
        s.add(E(c + (0.21, 0.1 * y, 0.115), (0.05, 0.085, 0.02), rot=(-8 * y, 0, 0)), 0.02)   # brow
        s.add(E(c + (-0.02, 0.245 * y, -0.03), (0.06, 0.025, 0.1)), 0.015)   # ears
    # hair: a full mass over the crown and the back of the head, ending at the nape in a row of curls
    s.add(E(c + (-0.06, 0, 0.06), (0.30, 0.27, 0.34)), 0.03)
    s.add(E(c + (-0.12, 0, -0.22), (0.2, 0.26, 0.22)), 0.04)
    for k in range(13):
        a = math.pi * (0.62 + 0.76 * k / 12)
        p = c + np.array((0.27 * math.cos(a) - 0.04, 0.27 * math.sin(a), -0.38), np.float32)
        s.add(E(p, (0.065, 0.065, 0.065)), 0.012)
        s.carve(E(p + np.array((0.05 * math.cos(a), 0.05 * math.sin(a), 0.0), np.float32), (0.022, 0.022, 0.022)), 0.006)
    for k in range(9):                      # waves of hair over the brow beneath the fillet
        a = (k - 4) / 4 * 0.9
        s.add(E(c + (0.26 * math.cos(a) - 0.02, 0.26 * math.sin(a), 0.2), (0.05, 0.06, 0.035)), 0.012)
    s.add(E(c + (-0.02, 0, 0.2), (0.25, 0.22, 0.14)), 0.03)             # the crown of the head
    s.add(F.cone(c + (-0.05, 0, 0.22), c + (0.12, 0, 0.25), 0.27, 0.25), 0.01)   # the fillet (a band about the head)
    s.carve(F.cone(c + (-0.3, 0, 0.17), c + (0.3, 0, 0.17), 0.3, 0.3), 0.0) if False else None


def feet(s):
    for y in (1, -1):
        s.add(E((0.55, 0.17 * y, 0.08), (0.2, 0.09, 0.075)), 0.04)      # "they stood on their feet"
        for k in range(4):
            s.add(E((0.72, 0.17 * y + (k - 1.5) * 0.035, 0.05), (0.035, 0.02, 0.035)), 0.01)   # toes


def build(name="CherubBody", h=0.022, tris=16000):
    S.clear(name)
    s = F.Sculpture(name)
    robe(s); torso_and_arms(s); head(s); feet(s)
    ob = s.mesh(h=h, floor=0.0)
    S.relax(ob, 1, 0.35)
    S.decimate(ob, tris)
    S.smooth_shade(ob)
    return ob


if __name__ == "__main__":
    build()

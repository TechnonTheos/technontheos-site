"""One of the twelve cast-bronze oxen (בָּקָר) under the Sea — 1 Kings 7:25, 44; 2 Chronicles 4:4, 15.

A mature bull of the humpless (taurine) cattle of the ancient Near East, as the bronze-casters of the age
shaped them: deep chest and brisket, heavy crest of neck, a long dewlap, broad flat forehead with chased
curls, horns sweeping out, forward and up, standing four-square under the weight of the Sea.
Built from the skeleton out, in metres (about 1.55 m at the withers); faces +X, stands on z = 0.
"""
import math
import numpy as np
from mathutils import Vector
import field as F
import sculpt as S


def v(*a):
    return np.array(a, np.float32)


def torso(s):
    E = F.ellipsoid
    s.add(E((0.00, 0, 1.07), (0.70, 0.31, 0.35)), 0.10)                  # barrel: the rib cage
    s.add(E((0.40, 0, 1.03), (0.36, 0.30, 0.38)), 0.12)                  # deep chest
    s.add(E((0.70, 0, 0.86), (0.13, 0.15, 0.16)), 0.09)                  # brisket, forward between the forelegs
    s.add(E((-0.14, 0, 0.97), (0.52, 0.33, 0.29)), 0.12)                 # belly, slung a little low
    s.add(E((0.36, 0, 1.36), (0.34, 0.16, 0.13), rot=(0, 8, 0)), 0.10)   # withers over the shoulder blades
    s.add(E((-0.18, 0, 1.36), (0.56, 0.22, 0.09)), 0.10)                 # back and loin, nearly level
    s.add(E((-0.72, 0, 1.31), (0.27, 0.25, 0.15)), 0.10)                 # rump
    for y in (1, -1):
        s.add(E((-0.55, 0.235 * y, 1.39), (0.08, 0.065, 0.06)), 0.06)    # hook bones (the hips)
        s.add(E((-0.94, 0.085 * y, 1.32), (0.05, 0.045, 0.05)), 0.05)    # pin bones
        s.add(E((0.47, 0.205 * y, 1.10), (0.20, 0.11, 0.30), rot=(0, -14, 0)), 0.08)   # shoulder (scapula and its muscles)
        s.add(E((-0.66, 0.185 * y, 1.08), (0.26, 0.135, 0.30), rot=(0, 8, 0)), 0.08)   # thigh
        s.add(E((-0.84, 0.11 * y, 1.08), (0.13, 0.12, 0.27)), 0.07)      # buttock
        s.add(E((0.05, 0.31 * y, 1.03), (0.42, 0.04, 0.22)), 0.06)       # flat of the ribs
    s.carve(E((-0.36, 0, 0.74), (0.14, 0.5, 0.12)), 0.08)                # the flank tucked up before the stifle


def legs(s):
    for y in (1, -1):
        Y = 0.205 * y
        # foreleg: arm and elbow, muscular forearm, flat knee, slim cannon, fetlock, sloping pastern, two claws
        s.add(F.cone((0.50, Y * 1.05, 1.00), (0.49, Y, 0.76), 0.14, 0.10), 0.07)
        s.add(F.ellipsoid((0.42, Y * 1.02, 0.90), (0.12, 0.085, 0.14)), 0.06)          # triceps behind the elbow
        s.add(F.cone((0.49, Y, 0.76), (0.52, Y, 0.47), 0.098, 0.054), 0.035)
        s.add(F.ellipsoid((0.525, Y, 0.45), (0.055, 0.05, 0.06)), 0.02)
        s.add(F.cone((0.525, Y, 0.43), (0.535, Y, 0.17), 0.041, 0.037), 0.015)
        s.add(F.ellipsoid((0.537, Y, 0.15), (0.05, 0.045, 0.048)), 0.015)
        s.add(F.cone((0.54, Y, 0.14), (0.575, Y, 0.08), 0.042, 0.044), 0.01)
        s.add(F.ellipsoid((0.505, Y, 0.125), (0.02, 0.025, 0.018)), 0.006)   # dew claws
        claws(s, 0.575, Y)
        # hind leg: stifle, gaskin, the hock angled back, cannon sloping forward, fetlock, pastern, two claws
        s.add(F.cone((-0.60, Y * 1.08, 0.92), (-0.66, Y, 0.70), 0.12, 0.085), 0.07)
        s.add(F.cone((-0.66, Y, 0.70), (-0.735, Y, 0.53), 0.085, 0.05), 0.03)
        s.add(F.ellipsoid((-0.665, Y, 0.74), (0.12, 0.07, 0.16), rot=(0, -25, 0)), 0.05)  # gaskin muscle
        s.add(F.ellipsoid((-0.74, Y, 0.52), (0.06, 0.045, 0.06)), 0.02)
        s.add(F.cone((-0.79, Y, 0.56), (-0.75, Y, 0.50), 0.03, 0.035), 0.01)      # point of the hock
        s.add(F.cone((-0.73, Y, 0.49), (-0.67, Y, 0.17), 0.042, 0.037), 0.015)
        s.add(F.ellipsoid((-0.665, Y, 0.15), (0.05, 0.045, 0.048)), 0.015)
        s.add(F.cone((-0.66, Y, 0.14), (-0.625, Y, 0.08), 0.042, 0.044), 0.01)
        s.add(F.ellipsoid((-0.70, Y, 0.125), (0.02, 0.025, 0.018)), 0.006)
        claws(s, -0.625, Y)


def claws(s, x, Y):
    """the cloven hoof: two claws, a cleft between them, flat soles on the ground"""
    for c in (1, -1):
        y = Y + 0.024 * c
        s.add(F.cone((x - 0.02, y, 0.07), (x + 0.065, y + 0.006 * c, 0.012), 0.034, 0.012), 0.008)
    s.carve(F.cone((x - 0.04, Y, 0.09), (x + 0.09, Y, 0.0), 0.006, 0.004), 0.004)


POLL = np.array((1.06, 0.0, 1.31), np.float32)
HD = np.array((math.cos(math.radians(-48)), 0.0, math.sin(math.radians(-48))), np.float32)   # the face, pointing down-forward
UPH = np.array((-HD[2], 0.0, HD[0]), np.float32)                                                 # "up" across the face


def hp(t, up=0.0, side=0.0):
    return POLL + HD * t + UPH * up + np.array((0, side, 0), np.float32)


def neck_and_head(s):
    E = F.ellipsoid
    # a bull's neck: thick and short, the crest rising behind the poll, carried a little below the back
    s.add(F.cone((0.58, 0, 1.15), (0.98, 0, 1.19), 0.30, 0.19), 0.10)
    for y in (1, -1):
        s.add(E((0.80, 0.11 * y, 1.16), (0.24, 0.10, 0.17), rot=(0, 25, 0)), 0.07)   # the neck muscles
    s.add(E((0.76, 0, 1.38), (0.30, 0.15, 0.125), rot=(0, 20, 0)), 0.08)   # crest
    s.add(F.cone((0.84, 0, 1.00), (1.06, 0, 1.08), 0.12, 0.09), 0.06)       # throat
    # dewlap: a thin fold of skin from the throat to the brisket
    for i in range(8):
        t = i / 7
        s.add(E((0.64 + 0.42 * t, 0, 0.74 + 0.27 * t), (0.075, 0.032, 0.15 - 0.06 * t)), 0.035)
    # the skull
    s.add(E(hp(0.12), (0.17, 0.142, 0.115), rot=(0, 48, 0)), 0.05)        # forehead, broad and flat
    s.add(E(hp(0.31, -0.005), (0.19, 0.104, 0.095), rot=(0, 48, 0)), 0.05)   # the long face
    s.add(E(hp(0.48, -0.012), (0.085, 0.112, 0.092), rot=(0, 48, 0)), 0.04)   # muzzle, broad
    s.add(F.cone(hp(0.0, 0.02, -0.13), hp(0.0, 0.02, 0.13), 0.065, 0.065), 0.05)
    s.add(F.cone(hp(0.06, 0.0), hp(0.50, -0.015), 0.11, 0.075), 0.05)   # the nasal bones: one solid skull from poll to muzzle   # the poll, a bar of bone between the horns
    for y in (1, -1):
        s.add(E(hp(0.21, -0.08, 0.085 * y), (0.15, 0.058, 0.095), rot=(0, 48, 0)), 0.04)   # cheek and jaw
        s.add(E(hp(0.16, 0.03, 0.158 * y), (0.04, 0.03, 0.034)), 0.012)                  # the eye, a full ball under its brow
        s.carve(E(hp(0.16, 0.03, 0.192 * y), (0.034, 0.007, 0.007), rot=(0, 48, 0)), 0.004)   # lid line
        s.carve(E(hp(0.162, 0.028, 0.191 * y), (0.013, 0.014, 0.005)), 0.003)            # the pupil, chased
        s.add(E(hp(0.13, 0.07, 0.15 * y), (0.05, 0.03, 0.022), rot=(0, 48, 0)), 0.015)   # brow ridge
        s.carve(E(hp(0.535, 0.0, 0.058 * y), (0.02, 0.018, 0.025)), 0.008)            # nostrils
    s.add(E(hp(0.26, -0.15), (0.12, 0.06, 0.05), rot=(0, 30, 0)), 0.05)  # under the jaw
    s.carve(E(hp(0.52, -0.085), (0.055, 0.12, 0.006), rot=(0, 48, 0)), 0.004)   # the line of the mouth


def horns_and_ears(s):
    for y in (1, -1):
        pts, radii = [], []
        for i in range(10):
            t = i / 9
            a = t * math.pi * 0.62
            out = 0.13 + 0.26 * math.sin(a) - 0.04 * t * t
            pts.append(POLL + np.array((0.03 + 0.22 * t * t, out * y, 0.03 + 0.03 * math.sin(a) + 0.25 * t * t), np.float32))
            radii.append(0.048 * (1 - t) ** 0.85 + 0.007)
        s.add(F.chain(pts, radii)[0], 0.03)          # the horn grows out of the poll
        s.add(F.chain(pts, radii)[1:], 0.004)        # then a clean taper
        for k in range(1, 4):                        # growth rings near the base
            c = pts[k]
            s.add(F.ellipsoid(c, (radii[k] * 1.04,) * 3), 0.004)
        # ears, carried level from just below the horns, like broad leaves
        s.add(F.ellipsoid(POLL + np.array((-0.03, 0.25 * y, -0.075), np.float32), (0.07, 0.115, 0.032), rot=(12 * y, 0, 0)), 0.02)
        s.carve(F.ellipsoid(POLL + np.array((-0.01, 0.27 * y, -0.058), np.float32), (0.05, 0.09, 0.016), rot=(12 * y, 0, 0)), 0.006)   # the cup of the ear


def curls(s):
    """the forelock between the horns, chased as rows of tight curls (as on Near Eastern bronze bulls)"""
    for row, (t, n) in enumerate([(0.03, 5), (0.085, 4), (0.14, 3)]):
        for k in range(n):
            side = (k - (n - 1) / 2) * 0.046
            s.add(F.ellipsoid(hp(t, 0.118, side), (0.022, 0.022, 0.017), rot=(0, 48, 0)), 0.008)
            s.carve(F.ellipsoid(hp(t, 0.138, side), (0.01, 0.01, 0.008)), 0.003)


def folds(s):
    """the loose skin of a bull's neck lies in folds behind the jaw"""
    for y in (1, -1):
        for k in range(3):
            x = 0.86 - k * 0.085
            s.carve(F.ellipsoid((x, 0.205 * y, 1.10 - k * 0.02), (0.012, 0.03, 0.13), rot=(0, -15 - 5 * k, 0)), 0.012)


def tail(s):
    s.add(F.chain([(-0.92, 0, 1.38), (-0.975, 0, 1.27), (-0.99, 0, 0.95), (-0.975, 0, 0.66)], [0.045, 0.034, 0.024, 0.019]), 0.03)
    s.add(F.ellipsoid((-0.968, 0, 0.55), (0.045, 0.045, 0.12)), 0.03)   # the switch, a tuft of hair
    for k in range(5):                                                   # its locks
        a = k / 5 * 2 * math.pi
        s.add(F.cone((-0.968, 0, 0.58), (-0.968 + 0.03 * math.cos(a), 0.03 * math.sin(a), 0.44), 0.02, 0.008), 0.012)


def build(name="Ox", h=0.008, tris=8000):
    S.clear(name)
    s = F.Sculpture(name)
    torso(s); legs(s); neck_and_head(s); horns_and_ears(s); curls(s); tail(s)
    ob = s.mesh(h=h, floor=0.0)
    S.relax(ob, 2, 0.4)
    S.decimate(ob, tris)
    S.smooth_shade(ob)
    return ob


if __name__ == "__main__":
    build()

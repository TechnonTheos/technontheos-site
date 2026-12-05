"""Plan the elevation patches: coarse levels for the whole map plus a sharp patch around every stop.
Usage: python -I plan-terrain.py data.js patches.json"""
import sys, re, json, math
js = open(sys.argv[1], encoding='utf-8').read()
places = {m.group(1): (float(m.group(2)), float(m.group(3)), m.group(4))
          for m in re.finditer(r'^\s*(\w+):\["[^"]*",(-?[\d.]+),(-?[\d.]+),"(\w+)"', js, re.M)}
used = sorted(set(re.findall(r'\bp:"(\w+)"', js)))
COS = math.cos(math.radians(32))

def tiles(z, s, n, w, e):
    def t(lat, lon):
        N = 2 ** z; r = math.radians(lat)
        return int((lon + 180) / 360 * N), int((1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * N)
    x0, y0 = t(n, w); x1, y1 = t(s, e)
    return [x0, x1, y0, y1]

def patch(name, s, n, w, e, z, step, shape='rect'):
    return dict(name=name, s=round(s, 5), n=round(n, 5), w=round(w, 5), e=round(e, 5), z=z,
                dlat=step, dlon=round(step / COS, 7), t=tiles(z, s, n, w, e), shape=shape)

LAKE = (32.69, 32.93, 35.48, 35.70)
JERU = (31.755, 31.800, 35.205, 35.275)
inside = lambda la, lo, b: b[0] <= la <= b[1] and b[2] <= lo <= b[3]

out = [patch('wide', 28.0, 35.6, 27.8, 38.4, 6, 0.03),
       patch('holyland', 30.9, 33.6, 34.2, 36.4, 9, 0.005),
       # mid-detail layer over the Galilee–Judea corridor, so the land between stops stays readable
       patch('core', 31.25, 33.35, 34.70, 35.80, 9, 0.0025)]
HALF = 0.045                       # round patch, ~5 km radius: sharp at the place, fading outward
STEP = 0.0005                      # ~55 m
centers = []
for pid in used:
    if pid not in places: continue
    la, lo, kind = places[pid]
    if kind == 'off' or inside(la, lo, LAKE) or inside(la, lo, JERU): continue
    # the sharp core of a round patch is ~45% of its radius; merge stops closer than that
    if any(math.hypot(la - c[0], (lo - c[1]) * COS) < HALF * 0.4 for c in centers): continue
    centers.append((la, lo, pid))
for la, lo, pid in centers:
    out.append(patch(pid, la - HALF, la + HALF, lo - HALF / COS, lo + HALF / COS, 12, STEP, 'round'))
out.append(patch('lake', *LAKE, 13, 0.0003))
out.append(patch('jerusalem', *JERU, 13, 0.00012))
out.append(patch('kursi', 32.808, 32.848, 35.636, 35.684, 14, 0.0001))   # steep bank of Mark 5:13
json.dump(out, open(sys.argv[2], 'w'), indent=0)
ntiles = len({(p['z'], x, y) for p in out for x in range(p['t'][0], p['t'][1] + 1) for y in range(p['t'][2], p['t'][3] + 1)})
print(len(out), 'patches;', len(centers), 'stop patches; tiles referenced:', ntiles)
print('samples:', sum(round((p['n'] - p['s']) / p['dlat']) * round((p['e'] - p['w']) / p['dlon']) for p in out))

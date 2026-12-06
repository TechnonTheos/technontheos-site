"""Plan the elevation patches for the Moses map: a coarse layer for the whole region, medium layers for the
eastern Delta, Sinai and the Transjordan, wider patches over the mountains, and a sharp round patch around every stop.
Usage: python -I terrain-plan.py data.js patches.json   (then tools/make-dem.ps1 -Patches patches.json ...)"""
import sys, re, json, math
js = open(sys.argv[1], encoding='utf-8').read()
places = {m.group(1): (float(m.group(2)), float(m.group(3)), m.group(4))
          for m in re.finditer(r'^\s*(\w+):\["[^"]*",(-?[\d.]+),(-?[\d.]+),"(\w+)"', js, re.M)}
used = sorted(set(re.findall(r'\b(?:p|arab):"(\w+)"', js)))   # route places in both route views
COS = math.cos(math.radians(30))

def tiles(z, s, n, w, e):
    def t(lat, lon):
        N = 2 ** z; r = math.radians(lat)
        return int((lon + 180) / 360 * N), int((1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * N)
    x0, y0 = t(n, w); x1, y1 = t(s, e)
    return [x0, x1, y0, y1]

def patch(name, s, n, w, e, z, step, shape='rect'):
    return dict(name=name, s=round(s, 5), n=round(n, 5), w=round(w, 5), e=round(e, 5), z=z,
                dlat=step, dlon=round(step / COS, 7), t=tiles(z, s, n, w, e), shape=shape)

out = [patch('wide', 26.4, 33.8, 29.2, 37.8, 6, 0.03),
       patch('delta', 29.7, 31.35, 30.9, 32.8, 8, 0.008),
       patch('sinai', 27.6, 30.9, 32.4, 35.4, 8, 0.008),
       patch('transjordan', 29.4, 32.75, 34.9, 36.3, 9, 0.005)]
# mountains: a wider, finer patch so the whole massif reads clearly
for pid in ('sinai', 'sinai_a', 'mounthor', 'nebo'):
    la, lo = places[pid][:2]
    out.append(patch(pid + '_m', la - 0.12, la + 0.12, lo - 0.12 / COS, lo + 0.12 / COS, 11, 0.001, 'round'))
HALF = 0.045                       # round patch, ~5 km radius: sharp at the place, fading outward
STEP = 0.0005                      # ~55 m
centers = []
for pid in used:
    if pid not in places or pid in ('sinai', 'sinai_a', 'mounthor', 'nebo'): continue   # these have their own mountain patch
    la, lo, kind = places[pid]
    if kind in ('off', 'area', 'unk'): continue
    if any(math.hypot(la - c[0], (lo - c[1]) * COS) < HALF * 0.4 for c in centers): continue
    centers.append((la, lo, pid))
for la, lo, pid in centers:
    out.append(patch(pid, la - HALF, la + HALF, lo - HALF / COS, lo + HALF / COS, 12, STEP, 'round'))
json.dump(out, open(sys.argv[2], 'w'), indent=0)
ntiles = len({(p['z'], x, y) for p in out for x in range(p['t'][0], p['t'][1] + 1) for y in range(p['t'][2], p['t'][3] + 1)})
print(len(out), 'patches;', len(centers), 'stop patches; tiles referenced:', ntiles)
print('samples:', sum(round((p['n'] - p['s']) / p['dlat']) * round((p['e'] - p['w']) / p['dlon']) for p in out))

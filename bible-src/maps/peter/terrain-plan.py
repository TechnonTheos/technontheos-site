"""Plan the elevation patches for the Peter map: a coarse layer for the region, a medium layer for the land and one for
the coast north to Antioch, a sharp round patch around every place, and a sharp patch over Jerusalem.
Usage: python -I terrain-plan.py data.js patches.json   (then tools/make-dem.ps1 -Patches patches.json ...)"""
import sys, re, json, math
js = open(sys.argv[1], encoding='utf-8').read()
places = {m.group(1): (float(m.group(2)), float(m.group(3)), m.group(4))
          for m in re.finditer(r'^\s*(\w+):\["[^"]*",(-?[\d.]+),(-?[\d.]+),"(\w+)"', js, re.M)}
used = sorted(set(re.findall(r'\bp:"(\w+)"', js)) | set(re.findall(r'"(\w+)"', js[js.index('const ROADS'):])) - {'temple','jerusalem','upperroom','gethsemane','caiaphas','golgotha','sea'})   # route places and the towns on the road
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

out = [patch('wide', 30.4, 37.4, 33.2, 37.4, 6, 0.035),
       patch('land', 31.4, 33.5, 34.4, 36.0, 9, 0.005),
       patch('north', 33.4, 36.6, 35.2, 36.7, 8, 0.008)]
# mountains: a wider, finer patch so the whole hill reads clearly
for pid in ():
    la, lo = places[pid][:2]
    out.append(patch(pid + '_m', la - 0.08, la + 0.08, lo - 0.08 / COS, lo + 0.08 / COS, 11, 0.001, 'round'))
HALF = 0.045                       # round patch, ~5 km radius: sharp at the place, fading outward
STEP = 0.0005                      # ~55 m
centers = []
for pid in used:
    if pid not in places or pid in ('temple', 'jerusalem', 'upperroom', 'gethsemane', 'caiaphas', 'golgotha'): continue   # these have their own patch
    la, lo, kind = places[pid]
    if kind in ('off', 'area', 'unk'): continue
    if any(math.hypot(la - c[0], (lo - c[1]) * COS) < HALF * 0.4 for c in centers): continue
    centers.append((la, lo, pid))
for la, lo, pid in centers:
    out.append(patch(pid, la - HALF, la + HALF, lo - HALF / COS, lo + HALF / COS, 12, STEP, 'round'))
out.append(patch('jerusalem', 31.755, 31.800, 35.205, 35.275, 13, 0.00012))   # finest last: they draw over the stop patches around them
json.dump(out, open(sys.argv[2], 'w'), indent=0)
ntiles = len({(p['z'], x, y) for p in out for x in range(p['t'][0], p['t'][1] + 1) for y in range(p['t'][2], p['t'][3] + 1)})
print(len(out), 'patches;', len(centers), 'stop patches; tiles referenced:', ntiles)
print('samples:', sum(round((p['n'] - p['s']) / p['dlat']) * round((p['e'] - p['w']) / p['dlon']) for p in out))

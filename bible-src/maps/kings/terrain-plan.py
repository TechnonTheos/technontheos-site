"""Plan the elevation patches for the Kings map: a coarse layer for the whole region, a medium layer for the land,
one for the Arabah down to Ezion-geber and one for Aram, a sharp round patch around every stop, and a fine patch over Jerusalem.
Usage: python -I terrain-plan.py data.js patches.json   (then tools/make-dem.ps1 or tools/make-dem.py)"""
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

out = [patch('wide', 29.0, 34.2, 33.4, 37.0, 6, 0.035),
       patch('canaan', 30.8, 33.45, 34.15, 36.4, 9, 0.005),
       patch('arabah', 29.3, 31.0, 34.6, 35.8, 8, 0.008),
       patch('aram', 33.0, 33.7, 35.4, 36.6, 8, 0.008)]
for pid in ('carmel',):
    la, lo = places[pid][:2]
    out.append(patch(pid + '_m', la - 0.08, la + 0.08, lo - 0.08 / COS, lo + 0.08 / COS, 11, 0.001, 'round'))
HALF = 0.045                       # round patch, ~5 km radius: sharp at the place, fading outward
STEP = 0.0005                      # ~55 m
JERUSALEM = ('jerusalem', 'temple', 'cityofdavid', 'gihon', 'upperpool', 'kidron', 'hinnom', 'olives', 'secondquarter')
centers = []
for pid in used:
    if pid not in places or pid in ('carmel',) + JERUSALEM: continue
    la, lo, kind = places[pid]
    if kind in ('off', 'area', 'unk'): continue
    if any(math.hypot(la - c[0], (lo - c[1]) * COS) < HALF * 0.4 for c in centers): continue
    centers.append((la, lo, pid))
for la, lo, pid in centers:
    out.append(patch(pid, la - HALF, la + HALF, lo - HALF / COS, lo + HALF / COS, 12, STEP, 'round'))
out.append(patch('jerusalem', 31.755, 31.800, 35.205, 35.275, 13, 0.00012))   # finest last: it draws over the stop patches around it
json.dump(out, open(sys.argv[2], 'w'), indent=0)
ntiles = len({(p['z'], x, y) for p in out for x in range(p['t'][0], p['t'][1] + 1) for y in range(p['t'][2], p['t'][3] + 1)})
print(len(out), 'patches;', len(centers), 'stop patches; tiles referenced:', ntiles)
print('samples:', sum(round((p['n'] - p['s']) / p['dlat']) * round((p['e'] - p['w']) / p['dlon']) for p in out))

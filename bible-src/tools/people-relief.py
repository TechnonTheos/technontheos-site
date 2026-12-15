"""Relief pictures for the "Everyone else" map (bible/steps/people/): the Bible world, the Near East and the land of Israel.

Downloads AWS Open Data Terrain Tiles (SRTM, public domain; the same source as make-dem.ps1) and shades them with the
same colours and light as the terrain maps (engine/app.js, GLSL_SHADE): hypsometric tints, desert tint, two lights.
Each picture is in Web Mercator; relief.json gives its top-left corner in tile numbers at its zoom, so the page places it exactly.

Usage: python -I people-relief.py <tile cache dir> <out dir>
  writes <out dir>/relief-<name>.jpg and <out dir>/relief.json
"""
import sys, os, io, json, math, urllib.request
import numpy as np
from PIL import Image

tiles_dir, out_dir = sys.argv[1:3]
os.makedirs(tiles_dir, exist_ok=True); os.makedirs(out_dir, exist_ok=True)

# name, zoom, box (s, n, w, e), relief exaggeration
LAYERS = [
    ('world',  5, (5.0, 48.0, -10.0, 79.0), 9.0),
    ('east',   7, (23.5, 42.5, 11.5, 52.0), 4.0),
    ('israel', 9, (29.3, 33.8, 33.6, 37.0), 2.2),
]
# enclosed seas, so a lowland below sea level (the Jordan valley, the Qattara depression) stays land
SEAS = [(34.0, 20.0), (43.0, 34.0), (42.0, 51.0), (20.0, 38.5), (27.0, 51.0), (36.0, -20.0), (10.0, 65.0), (29.2, 34.9), (28.5, 33.0)]

def tile_xy(lat, lon, z):
    n = 2 ** z; r = math.radians(lat)
    return (lon + 180) / 360 * n, (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * n

def lat_of(y, z):
    n = math.pi - 2 * math.pi * y / 2 ** z
    return math.degrees(math.atan(math.sinh(n)))

def tile(z, x, y):
    f = os.path.join(tiles_dir, '%d_%d_%d.png' % (z, x, y))
    if not os.path.exists(f):
        url = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/%d/%d/%d.png' % (z, x, y)
        data = urllib.request.urlopen(url, timeout=60).read()
        open(f, 'wb').write(data)
    a = np.asarray(Image.open(f).convert('RGB'), dtype=np.float32)
    return a[:, :, 0] * 256 + a[:, :, 1] + a[:, :, 2] / 256 - 32768

def mix(a, b, t): return a + (b - a) * np.clip(t, 0, 1)[..., None]

def hyps(h, lat, lon):
    stops = [(-450, (.745, .816, .596)), (-200, (.796, .847, .627)), (0, (.831, .867, .659)), (150, (.886, .886, .706)),
             (400, (.918, .878, .729)), (700, (.890, .816, .647)), (1000, (.835, .745, .584)), (1500, (.749, .655, .510)),
             (2200, (.871, .847, .804)), (2800, (.965, .965, .965))]
    c = np.zeros(h.shape + (3,), np.float32) + np.array(stops[0][1], np.float32)
    for (h0, c0), (h1, c1) in zip(stops, stops[1:]):
        m = h >= h0
        c[m] = mix(np.array(c0, np.float32) + 0 * c[m], np.array(c1, np.float32) + 0 * c[m], (h[m] - h0) / (h1 - h0))
    # desert tint: Sinai, the Negev, Arabia, Egypt and Libya, the Syrian desert (the engine's rule, widened to the whole region)
    a = np.maximum(np.clip((31.45 - lat) / .5, 0, 1), np.clip((lon - 36.05) / .35, 0, 1) * np.clip((36.2 - lat) / .6, 0, 1) * np.clip((47.0 - lon) / 1.5, 0, 1))
    a = np.where(lat < 12, a * np.clip((lat - 9) / 3, 0, 1), a)                       # fade out toward the Ethiopian highlands
    a = np.where(lon > 47.0, np.clip((31.0 - lat) / 1.5, 0, 1) * .6, a)                  # Iran: only the far south
    def box(lo, hi, v, soft): return np.clip((v - lo) / soft, 0, 1) * np.clip((hi - v) / soft, 0, 1)
    # river valleys stay green (Nile delta and valley, Tigris and Euphrates), fading out at the edges instead of a hard line
    nile = box(30.0, 31.7, lat, .15) * box(29.9, 32.3, lon, .25) * np.clip((40 - h) / 25, 0, 1)
    nile = np.maximum(nile, box(22.0, 30.1, lat, .3) * np.clip(1 - np.abs(lon - (31.05 + (lat - 28.6) * .13)) / .14, 0, 1) * np.clip((120 - h) / 40, 0, 1))
    mesop = box(30.0, 36.5, lat, .8) * box(40.0, 48.6, lon, .8) * np.clip((60 - h) / 30, 0, 1)
    g = np.maximum(nile, mesop)
    a = a * (1 - g); a = np.where(h > 1300, a * .3, a)
    c = mix(c, np.zeros_like(c) + np.array((.925, .851, .667), np.float32), a * .8)
    c = c * (1 - g[..., None] * (1 - np.array((.93, .98, .85), np.float32)))
    return c

def flood(h, seeds_px):
    water = np.zeros(h.shape, bool); low = h <= 0.5
    H, W = h.shape
    stack = [(y, x) for y, x in seeds_px if 0 <= y < H and 0 <= x < W and low[y, x]]
    for x in range(W):
        for y in (0, H - 1):
            if low[y, x] and h[y, x] < -5: stack.append((y, x))
    for y in range(H):
        for x in (0, W - 1):
            if low[y, x] and h[y, x] < -5: stack.append((y, x))
    while stack:
        y, x = stack.pop()
        if water[y, x]: continue
        # fill the run along the row, then queue the rows above and below
        x0 = x
        while x0 > 0 and low[y, x0 - 1] and not water[y, x0 - 1]: x0 -= 1
        x1 = x
        while x1 < W - 1 and low[y, x1 + 1] and not water[y, x1 + 1]: x1 += 1
        water[y, x0:x1 + 1] = True
        for yy in (y - 1, y + 1):
            if 0 <= yy < H:
                row = low[yy, x0:x1 + 1] & ~water[yy, x0:x1 + 1]
                idx = np.nonzero(row[1:] & ~row[:-1])[0] + 1
                if row[0]: idx = np.r_[0, idx]
                for i in idx: stack.append((yy, x0 + int(i)))
    return water

meta = []
for name, z, (s, n, w, e), exag in LAYERS:
    xa, ya = tile_xy(n, w, z); xb, yb = tile_xy(s, e, z)
    x0, x1, y0, y1 = int(xa), int(xb), int(ya), int(yb)
    nx, ny = x1 - x0 + 1, y1 - y0 + 1
    h = np.zeros((ny * 256, nx * 256), np.float32)
    for tx in range(nx):
        for ty in range(ny):
            h[ty * 256:(ty + 1) * 256, tx * 256:(tx + 1) * 256] = tile(z, x0 + tx, y0 + ty)
    Hh, Ww = h.shape
    py = (np.arange(Hh) + .5) / 256 + y0; px = (np.arange(Ww) + .5) / 256 + x0
    lat = np.array([lat_of(v, z) for v in py], np.float32)[:, None] + np.zeros((1, Ww), np.float32)
    lon = (px / 2 ** z * 360 - 180).astype(np.float32)[None, :] + np.zeros((Hh, 1), np.float32)
    seeds = []
    for sl, so in SEAS:
        fx, fy = tile_xy(sl, so, z); seeds.append((int((fy - y0) * 256), int((fx - x0) * 256)))
    water = flood(h, seeds)
    lake = ((lat > 32.69) & (lat < 32.93) & (lon > 35.49) & (lon < 35.68) & (h < -205)) | ((lat > 30.9) & (lat < 31.8) & (lon > 35.33) & (lon < 35.62) & (h < -394))
    mpp = 156543.03 * np.cos(np.radians(lat)) / 2 ** z
    hp = np.pad(np.maximum(h, 0), 1, mode='edge')
    gx = (hp[1:-1, 2:] - hp[1:-1, :-2]) / (2 * mpp); gy = (hp[:-2, 1:-1] - hp[2:, 1:-1]) / (2 * mpp)   # east, north
    nxv, nyv, nz = -gx * exag, -gy * exag, np.ones_like(gx)
    ln = np.sqrt(nxv ** 2 + nyv ** 2 + 1); nxv, nyv, nz = nxv / ln, nyv / ln, nz / ln
    def light(lx, ly, lz):
        l = math.sqrt(lx * lx + ly * ly + lz * lz); lx, ly, lz = lx / l, ly / l, lz / l
        return (nxv * lx + nyv * ly + nz * lz) / lz
    sh = .7 * light(-1, 1, 1.4) + .3 * light(-1, -.2, 2.2)
    m = np.clip(.22 + .78 * sh, .28, 1.38) * (1 - .22 * (1 - nz))
    c = hyps(h, lat, lon) * m[..., None]
    c = np.where(water[..., None], np.array((.706, .82, .89), np.float32), c)
    c = np.where(lake[..., None], np.array((.651, .788, .875), np.float32), c)
    cx0, cy0 = int((xa - x0) * 256), int((ya - y0) * 256); cx1, cy1 = int(math.ceil((xb - x0) * 256)), int(math.ceil((yb - y0) * 256))
    c = c[cy0:cy1, cx0:cx1]
    img = Image.fromarray((np.clip(c, 0, 1) * 255 + .5).astype(np.uint8))
    f = 'relief-%s.jpg' % name
    img.save(os.path.join(out_dir, f), quality=82, optimize=True, progressive=True)
    # where the picture's top-left corner is, in tiles at its zoom, and its size in pixels
    meta.append({'name': name, 'file': f, 'z': z, 'x': x0 + cx0 / 256, 'y': y0 + cy0 / 256, 'w': img.width, 'h': img.height})
    print('%-7s z%d %dx%d tiles -> %s (%d KB)' % (name, z, nx, ny, f, os.path.getsize(os.path.join(out_dir, f)) // 1024))
json.dump(meta, open(os.path.join(out_dir, 'relief.json'), 'w'), indent=1)

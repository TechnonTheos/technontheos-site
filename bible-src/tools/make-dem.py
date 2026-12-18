"""Python twin of make-dem.ps1 (for machines without Windows' System.Drawing): downloads AWS Open Data Terrain
Tiles (SRTM) for the planned patches and encodes them as compact elevation data (MED-predicted residuals, LEB128,
raw deflate, base64) -> terrain-dem.js. The output reads exactly like make-dem.ps1's (the deflate bytes may differ).
Usage: python -I make-dem.py <patches.json> <tile dir> <out terrain-dem.js>      (needs numpy and Pillow)"""
import sys, os, json, math, zlib, base64, urllib.request
import numpy as np
from PIL import Image

patches_f, tile_dir, out_f = sys.argv[1:4]
plist = json.load(open(patches_f, encoding='utf-8-sig'))
os.makedirs(tile_dir, exist_ok=True)
dl = 0
for p in plist:
    for x in range(p['t'][0], p['t'][1] + 1):
        for y in range(p['t'][2], p['t'][3] + 1):
            f = os.path.join(tile_dir, f"{p['z']}_{x}_{y}.png")
            if not os.path.exists(f):
                urllib.request.urlretrieve(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{p['z']}/{x}/{y}.png", f)
                dl += 1
print('downloaded', dl, 'new tiles')


def mosaic(z, x0, x1, y0, y1):
    nx, ny = x1 - x0 + 1, y1 - y0 + 1
    E = np.zeros((ny * 256, nx * 256), np.float32)
    for tx in range(nx):
        for ty in range(ny):
            a = np.asarray(Image.open(os.path.join(tile_dir, f'{z}_{x0 + tx}_{y0 + ty}.png')).convert('RGB'), np.float32)
            E[ty * 256:(ty + 1) * 256, tx * 256:(tx + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    return E


def encode(p):
    z, (x0, x1, y0, y1) = p['z'], p['t']
    E = mosaic(z, x0, x1, y0, y1); H, W = E.shape
    gw = int(round((p['e'] - p['w']) / p['dlon'])); gh = int(round((p['n'] - p['s']) / p['dlat']))
    n = 2 ** z
    lats = p['n'] - (np.arange(gh) + 0.5) * p['dlat']; lons = p['w'] + (np.arange(gw) + 0.5) * p['dlon']
    fx = (lons + 180) / 360 * n; r = np.radians(lats)
    fy = (1 - np.log(np.tan(r) + 1 / np.cos(r)) / math.pi) / 2 * n
    px = (fx - x0) * 256 - 0.5; py = (fy - y0) * 256 - 0.5
    ix = np.floor(px).astype(int); iy = np.floor(py).astype(int); ax = px - ix; ay = py - iy
    ax = np.where(ix < 0, 0, ax); ix = np.where(ix < 0, 0, ix); ax = np.where(ix > W - 2, 1, ax); ix = np.minimum(ix, W - 2)
    ay = np.where(iy < 0, 0, ay); iy = np.where(iy < 0, 0, iy); ay = np.where(iy > H - 2, 1, ay); iy = np.minimum(iy, H - 2)
    IY, IX = iy[:, None], ix[None, :]; AY, AX = ay[:, None], ax[None, :]
    a = E[IY, IX]; b = E[IY, IX + 1]; c = E[IY + 1, IX]; d = E[IY + 1, IX + 1]
    h = np.round((a * (1 - AX) + b * AX) * (1 - AY) + (c * (1 - AX) + d * AX) * AY).astype(np.int64)
    # .NET Math.Round is banker's rounding, like numpy's round
    pred = np.zeros_like(h)
    pred[0, 1:] = h[0, :-1]; pred[1:, 0] = h[:-1, 0]
    A = h[1:, :-1]; B = h[:-1, 1:]; C = h[:-1, :-1]
    mx = np.maximum(A, B); mn = np.minimum(A, B)
    pred[1:, 1:] = np.where(C >= mx, mn, np.where(C <= mn, mx, A + B - C))
    res = (h - pred).ravel()
    zz = np.where(res >= 0, 2 * res, -2 * res - 1).astype(np.uint64)
    out = bytearray()
    for v in zz.tolist():
        while v >= 128:
            out.append((v & 127) | 128); v >>= 7
        out.append(v)
    co = zlib.compressobj(9, zlib.DEFLATED, -15)
    return gw, gh, base64.b64encode(co.compress(bytes(out)) + co.flush()).decode('ascii')


def num(v):   # PowerShell prints doubles like 30.6, 34.15, 35.2345
    s = repr(float(v))
    return s[:-2] if s.endswith('.0') else s


parts = ["/* Elevation data (SRTM via AWS Open Data Terrain Tiles, public domain), metres.\n   [name, south, north, west, east, cols, rows, base64(raw-deflate(LEB128 zigzag MED residuals))] - coarse to fine */\nconst DEM = [\n"]
total = 0
for p in plist:
    gw, gh, b64 = encode(p); total += len(b64)
    parts.append(f' ["{p["name"]}",{num(p["s"])},{num(p["n"])},{num(p["w"])},{num(p["e"])},{gw},{gh},"{b64}","{p["shape"]}"],\n')
    print(f"{p['name']:<14} z{p['z']} {gw}x{gh}  {len(b64) / 1024:,.0f} KB")
parts.append("];\n")
open(out_f, 'w', encoding='utf-8', newline='\n').write(''.join(parts))
print(f'TOTAL base64: {total / 1024:,.0f} KB')

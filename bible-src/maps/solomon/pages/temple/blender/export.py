"""Pack Blender meshes for the walk-through page: models.js defines MODELS = {name: {...}}.

Page axes are cubits with +x east (forward), +y up, +z south; Blender models are metres with +X forward,
+Y left, +Z up, so page (x, y, z) = (X, Z, -Y) / 0.525 — a rotation, so the triangle winding is kept.
Positions are 16-bit over the model's box, normals 8-bit, indices 16- or 32-bit; all base64.
"""
import base64
import json
import numpy as np

CUBIT = 0.525


def pack(ob):
    me = ob.data
    me.calc_loop_triangles()
    n = len(me.vertices)
    co = np.empty(n * 3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(n, 3)
    nr = np.empty(n * 3, np.float32); me.vertices.foreach_get("normal", nr); nr = nr.reshape(n, 3)
    tri = np.empty(len(me.loop_triangles) * 3, np.int64); me.loop_triangles.foreach_get("vertices", tri)
    pos = np.stack([co[:, 0], co[:, 2], -co[:, 1]], 1) / CUBIT
    nrm = np.stack([nr[:, 0], nr[:, 2], -nr[:, 1]], 1)
    lo = pos.min(0); hi = pos.max(0); span = np.maximum(hi - lo, 1e-6)
    q = np.round((pos - lo) / span * 65535).astype(np.uint16)
    qn = np.round(np.clip(nrm, -1, 1) * 127).astype(np.int8)
    idx = tri.astype(np.uint16 if n < 65536 else np.uint32)
    b64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
    out = {"n": n, "t": len(tri) // 3, "lo": [round(float(x), 5) for x in lo], "sp": [round(float(x), 5) for x in span],
           "p": b64(q), "q": b64(qn), "i": b64(idx), "w": 2 if n < 65536 else 4}
    if "uvp" in me.attributes:          # texture coordinates of an engraved or painted surface (float32 pairs)
        uv = np.empty(n * 2, np.float32); me.attributes["uvp"].data.foreach_get("vector", uv)
        out["u"] = b64(uv)
    return out


def write(path, models):
    body = ",\n".join(f"  {json.dumps(k)}: {json.dumps(v, separators=(',', ':'))}" for k, v in models.items())
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write("/* Beth Yahweh: cast and carved pieces modelled in Blender (bible-src/.../temple/blender/build_models.py).\n"
                "   Do not edit by hand: rebuild with  blender -b --factory-startup -P build_models.py  */\n")
        f.write("const MODELS = {\n" + body + "\n};\n")

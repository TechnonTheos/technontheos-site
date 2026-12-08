"""Rebuild every model and write ../models.js (inlined into the page as /*__MODELS__*/ by build.ps1).

  "C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe" -b --factory-startup -P build_models.py [-- name ...]

With names, only those models are rebuilt; the others are kept from the existing models.js.
"""
import os
import re
import sys
import json
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import export  # noqa: E402

OUT = os.path.join(HERE, "..", "models.js")

# name -> (module, build kwargs)
MODELS = {
    "ox": ("ox", {}),
    "stand": ("stand", {"fn": "build_full"}),
    "standband": ("stand", {"fn": "band_and_plates"}),
    "capital": ("capital", {"fn": "capital"}),
    "pomegranate": ("capital", {"fn": "pomegranate"}),
    "gourd": ("capital", {"fn": "gourd"}),
    "cherub": ("cherub", {}),
    "lampstand": ("furniture", {"fn": "lampstand"}),
    "table": ("furniture", {"fn": "table"}),
}


def existing():
    if not os.path.exists(OUT):
        return {}
    s = open(OUT, encoding="utf-8").read()
    out = {}
    for m in re.finditer(r'^  "([^"]+)": (\{.*\})[,]?$', s, re.M):
        out[m.group(1)] = json.loads(m.group(2))
    return out


def main():
    only = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    models = existing()
    for name, (mod, kw) in MODELS.items():
        if only and name not in only:
            continue
        t = time.time()
        kw = dict(kw); fn = kw.pop("fn", "build")
        ob = getattr(__import__(mod), fn)(**kw)
        models[name] = export.pack(ob)
        print(f"{name}: {models[name]['t']} triangles, {models[name]['n']} vertices, {time.time() - t:.0f} s")
    models = {k: models[k] for k in MODELS if k in models}
    export.write(OUT, models)
    print("wrote", os.path.normpath(OUT), f"{os.path.getsize(OUT) / 1024:.0f} KB")


main()

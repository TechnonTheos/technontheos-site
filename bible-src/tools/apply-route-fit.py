"""Writes the results of tools/route-fit.html into each map's data.js.

Usage: python tools/apply-route-fit.py <folder with <map>.json files> [map ...]

Each <map>.json is {"roads": {road name: [points]}, "sea": {"a>b": [[lat, lon], ...] or {"p": [...], "a": i, "b": j}}}
(with a and b, the points before index a and after index b of [place a, *p, place b] are the way overland to and
from the port).
A road's pts array is replaced (place ids stay as they were; the traced points are [lat, lon]).
The sea lanes are written as one SEA_ROUTES line at the end of data.js, replacing an earlier one.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
MAPS = os.path.join(HERE, '..', 'maps')


def tok(t):
    return json.dumps(t, ensure_ascii=False) if isinstance(t, str) else '[%s,%s]' % (num(t[0]), num(t[1]))


def num(x):
    s = ('%.4f' % x).rstrip('0').rstrip('.')
    return s if s not in ('-0', '') else '0'


def end_of_array(s, i):
    """s[i] == '['; returns the index just after the matching ']'"""
    depth = 0
    q = None
    for j in range(i, len(s)):
        c = s[j]
        if q:
            if c == '\\':
                continue
            if c == q:
                q = None
        elif c in '"\'':
            q = c
        elif c == '[':
            depth += 1
        elif c == ']':
            depth -= 1
            if depth == 0:
                return j + 1
    raise ValueError('unclosed array')


def apply(mid, fit):
    path = os.path.join(MAPS, mid, 'data.js')
    with open(path, encoding='utf-8', newline='') as f:
        s = f.read()
    for name, pts in fit.get('roads', {}).items():
        key = 'name:' + json.dumps(name, ensure_ascii=False)
        hits = [m.start() for m in re.finditer(re.escape(key), s)]
        if len(hits) != 1:
            raise SystemExit('%s: road %r found %d times' % (mid, name, len(hits)))
        m = re.compile(r'pts\s*:\s*\[').search(s, hits[0])
        a = m.end() - 1
        b = end_of_array(s, a)
        s = s[:a] + '[' + ','.join(tok(t) for t in pts) + ']' + s[b:]
    sea = fit.get('sea', {})
    s = re.sub(r'\n// sea lanes traced around the land[^\n]*\nconst SEA_ROUTES = [^\n]*\n', '\n', s)
    if sea:
        def lane(v):
            if isinstance(v, dict):   # {p: points, a/b: where the ship's part begins and ends, counting the two places}
                return '{p:[%s],a:%d,b:%d}' % (','.join(tok(p) for p in v['p']), v['a'], v['b'])
            return '[%s]' % ','.join(tok(p) for p in v)
        body = ','.join('%s:%s' % (json.dumps(k), lane(v)) for k, v in sea.items())
        s = s.rstrip('\n') + '\n// sea lanes traced around the land by tools/route-fit.html (between the two places, both directions)\nconst SEA_ROUTES = {' + body + '};\n'
    with open(path, 'w', encoding='utf-8', newline='') as f:
        f.write(s)
    print('%s: %d roads, %d sea lanes' % (mid, len(fit.get('roads', {})), len(sea)))


def main():
    folder = sys.argv[1]
    only = set(sys.argv[2:])
    for fn in sorted(os.listdir(folder)):
        if not fn.endswith('.json'):
            continue
        mid = fn[:-5]
        if only and mid not in only:
            continue
        with open(os.path.join(folder, fn), encoding='utf-8') as f:
            apply(mid, json.load(f))


if __name__ == '__main__':
    main()

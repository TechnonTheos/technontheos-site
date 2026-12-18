"""Builds plan.json: a one-year reading plan in two tracks a day.
  Track 1, Old Testament: Genesis to Malachi in book order, without the Psalms.
  Track 2, New Testament and Psalms: Matthew to Revelation, with the Psalms woven in evenly.
Each track is cut into 365 days of whole chapters (Psalm 119 in four parts) as near equal in verses as possible.
Each day also lists the maps (bible/steps/) that have a passage in its chapters, read from every map's data.js TRACKS.

Usage: python make-plan.py <OSHB wlc dir> <MorphGNT dir>     (the same clones tools/coverage.py uses)"""
import json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'tools'))
import bibletext as bt

DAYS = 365
VERSES, _, _, _ = bt.read(sys.argv[1], sys.argv[2])
def nverses(b, c): return sum(1 for cc, v in VERSES[b] if cc == c and v > 0)
def chapters(b): return sorted({c for c, v in VERSES[b]})

# units: (book, chapter, first verse or None, last verse or None, verses)
ot = [(b, c, None, None, nverses(b, c)) for b, _ in bt.OT if b != 'Psalm' for c in chapters(b)]
nt = [(b, c, None, None, nverses(b, c)) for b in bt.NT for c in chapters(b)]
ps = []
for c in chapters('Psalm'):
    if c == 119:
        for a, z in [(1, 48), (49, 96), (97, 136), (137, 176)]: ps.append(('Psalm', 119, a, z, z - a + 1))
    else: ps.append(('Psalm', c, None, None, nverses('Psalm', c)))

def positions(units):
    tot = sum(u[4] for u in units); run = 0; out = []
    for u in units: out.append((run + u[4] / 2) / tot); run += u[4]
    return out
# weave: each unit placed by how far through its own sequence it falls
track2 = [u for _, _, u in sorted([(p, 0, u) for p, u in zip(positions(nt), nt)] + [(p, 1, u) for p, u in zip(positions(ps), ps)], key=lambda x: (x[0], x[1]))]

def split(units, days=DAYS):
    """Cut units into `days` runs, minimising the squared difference from an even share (dynamic programming)."""
    n = len(units); pre = [0]
    for u in units: pre.append(pre[-1] + u[4])
    T = pre[-1] / days; INF = float('inf')
    best = [[INF] * (n + 1) for _ in range(days + 1)]; back = [[0] * (n + 1) for _ in range(days + 1)]
    best[0][0] = 0
    for d in range(1, days + 1):
        lo, hi = d, n - (days - d)
        for i in range(lo, hi + 1):
            j = i - 1
            while j >= d - 1:
                w = pre[i] - pre[j]
                if w > 3.5 * T and i - j > 1: break
                c = best[d - 1][j] + (w - T) ** 2
                if c < best[d][i]: best[d][i] = c; back[d][i] = j
                j -= 1
    cuts = [n]
    for d in range(days, 0, -1): cuts.append(back[d][cuts[-1]])
    cuts.reverse()
    return [units[cuts[k]:cuts[k + 1]] for k in range(days)]

def label(units):
    """[(text, query)]: consecutive chapters of one book together, e.g. Genesis 1-3, Obadiah, Psalm 119:1-48."""
    out = []; i = 0
    while i < len(units):
        b, c, a, z, _ = units[i]
        if a is not None:
            t = '%s %d:%d-%d' % (b, c, a, z)
            # the next part of Psalm 119 the same day joins it
            while i + 1 < len(units) and units[i + 1][1] == 119 and units[i + 1][2] == z + 1:
                i += 1; z = units[i][3]; t = '%s %d:%d-%d' % (b, c, a, z)
            if a == 1 and z == 176: t = 'Psalm 119'
            out.append(t); i += 1; continue
        j = i
        while j + 1 < len(units) and units[j + 1][0] == b and units[j + 1][2] is None and units[j + 1][1] == units[j][1] + 1: j += 1
        if b in bt.ONE_CHAPTER: t = b
        elif j == i: t = '%s %d' % (b, c)
        else: t = '%s %d-%d' % (b, c, units[j][1])
        out.append(t); i = j + 1
    return out

# maps: which chapters each map's passages touch
node = r'''
const fs=require('fs'),vm=require('vm'),dir=process.argv[1],out={};
for(const d of fs.readdirSync(dir)){const p=dir+'/'+d+'/data.js',mj=dir+'/'+d+'/map.json';if(!fs.existsSync(p)||!fs.existsSync(mj))continue;
 const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(p,'utf8')+';this.__T=TRACKS;',ctx);
 const m=JSON.parse(fs.readFileSync(mj));out[d]={title:m.title,sources:m.sources.map(s=>({id:s.id,book:s.book||null,abbr:s.abbr,chapters:s.chapters})),tracks:{}};
 for(const k in ctx.__T) out[d].tracks[k]=ctx.__T[k].map(e=>e[0]);}
console.log(JSON.stringify(out));'''
maps_dir = os.path.join(HERE, '..', 'maps')
M = json.loads(subprocess.run(['node', '-e', node, maps_dir], capture_output=True, text=True, check=True).stdout)
live = set(os.listdir(os.path.join(HERE, '..', '..', 'bible', 'steps')))
def book_of(s):
    s = s.strip().lower().replace('.', '')
    if s in bt.ALIAS: return bt.ALIAS[s]
    s2 = re.sub(r'^(\d)\s*', r'\1 ', s)
    return bt.ALIAS.get(s2)
TOUCH = {}   # (book, chapter) -> set of map slugs
for slug, m in M.items():
    if slug not in live: continue
    for s in m['sources']:
        home = book_of(s['abbr']) or book_of(s['book'] or '')
        # an Old Testament person's chapters (Jeremiah 1-52, Joseph = Genesis 30-50) count whole, when the map names that book;
        # in the New Testament only the passages themselves (Peter's 'In the Gospels' spans all of Matthew)
        if s['book'] and home and home not in bt.NT:
            ch = s['chapters'] if isinstance(s['chapters'], list) else [1, s['chapters']]
            for c in range(ch[0], ch[1] + 1): TOUCH.setdefault((home, c), set()).add(slug)
        for ref in m['tracks'].get(s['id'], []):
            r = re.match(r'^\s*((?:[1-3]\s?)?[A-Za-z][A-Za-z ]*?)\.?\s+(\d.*)$', ref)
            bk, rest = (book_of(r.group(1)), r.group(2)) if r else (home, ref.strip())
            if not bk: continue
            # 4:23-5:31 -> chapters 4..5;  9:1 -> 9;  12 (whole chapter) -> 12
            cs = [int(x) for x in re.findall(r'(\d+):', rest)] or [int(re.match(r'\d+', rest).group())]
            if bk in bt.ONE_CHAPTER: cs = [1]
            for c in range(min(cs), max(cs) + 1): TOUCH.setdefault((bk, c), set()).add(slug)
# the gospels are on both the Jesus map and the maps of people in them: Jesus first
ORDER = ['jesus'] + sorted(M)
days = []
for d, (a, b) in enumerate(zip(split(ot), split(track2)), 1):
    maps = set()
    for u in a + b: maps |= TOUCH.get((u[0], u[1]), set())
    first = {}
    for u in a + b:
        for s in TOUCH.get((u[0], u[1]), ()): first.setdefault(s, '%s %d' % (u[0], u[1]))
    days.append({'d': d, 'ot': label(a), 'nt': label(b), 'v': [sum(u[4] for u in a), sum(u[4] for u in b)],
                 'maps': [[s, M[s]['title'], first[s]] for s in sorted(maps, key=ORDER.index)]})
json.dump({'days': days}, open(os.path.join(HERE, 'plan.json'), 'w'), ensure_ascii=False, indent=0)
# checks: every chapter once
seen = [(u[0], u[1], u[2]) for part in (ot, track2) for u in part]
assert len(seen) == len(set(seen))
print('days', len(days), 'OT verses/day', round(sum(u[4] for u in ot) / DAYS, 1), 'NT+Ps verses/day', round(sum(u[4] for u in track2) / DAYS, 1))
vs = [x['v'] for x in days]; print('OT min/max', min(v[0] for v in vs), max(v[0] for v in vs), 'NT min/max', min(v[1] for v in vs), max(v[1] for v in vs))
print('days with a map', sum(1 for x in days if x['maps']))

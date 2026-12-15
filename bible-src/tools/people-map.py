"""The "Everyone else" map (bible/steps/people/): every named person in the Bible who has no map of their own, each with
the places named in the verses that name them, on a relief map.

People and their verses come from maps/other-people.json (tools/other-people.py). Places and where they are come from
STEPBible's TIPNR (STEPBible.org, Tyndale House, CC BY 4.0), the same file other-people.py reads: each PLACE record
gives its verses and a latitude and longitude. A place goes on a person's map when a verse names them both.
Places TIPNR leaves unlocated (0, 14) or only guesses at far away (Ophir, Uphaz), and the Holy Place and Most Holy Place
(rooms of the tabernacle and temple, which TIPNR pins on Jerusalem), are left off the map.

Usage: python -I people-map.py <TIPNR file> <maps dir> <relief dir> <out dir>
  <relief dir> holds relief.json and the relief-*.jpg pictures from tools/people-relief.py
  <out dir> is bible/steps/people: writes people-data.js, copies people/index.html (the page) and the pictures
"""
import sys, os, re, json, shutil
tipnr_path, maps_dir, relief_dir, out_dir = sys.argv[1:5]
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.dont_write_bytecode = True
from bibletext import ORDER, show

STEP = dict(zip(['Gen','Exo','Lev','Num','Deu','Jos','Jdg','Rut','1Sa','2Sa','1Ki','2Ki','1Ch','2Ch','Ezr','Neh','Est','Job','Psa',
                 'Pro','Ecc','Sng','Isa','Jer','Lam','Ezk','Dan','Hos','Jol','Amo','Oba','Jon','Mic','Nam','Hab','Zep','Hag','Zec','Mal',
                 'Mat','Mrk','Luk','Jhn','Act','Rom','1Co','2Co','Gal','Eph','Php','Col','1Th','2Th','1Ti','2Ti','Tit','Phm','Heb','Jas',
                 '1Pe','2Pe','1Jn','2Jn','3Jn','Jud','Rev'], ORDER))
UNKNOWN = {'Ophir', 'Uphaz'}
NOT_ON_MAP = {'Holy Place', 'Most Holy Place'}      # rooms of the tabernacle and temple, which TIPNR pins on Jerusalem

def verse_key(r):
    m = re.match(r'^(\w+)\.(\d+)\.(\d+)[a-z]?$', r.strip())
    if not m or m.group(1) not in STEP: return None
    return (STEP[m.group(1)], int(m.group(2)), int(m.group(3)))

# ---- places ----
places, cur, sect = [], None, None
for line in open(tipnr_path, encoding='utf-8').read().replace('\r', '').split('\n'):
    if line.startswith('$=========='):
        sect = 'PLACE' if 'PLACE' in line else 'OTHER'; cur = None; continue
    if sect != 'PLACE' or not line.strip(): continue
    f = line.split('\t')
    if not line.startswith(('–', '@', ' ')) and re.match(r'^[^@\s]+@\S*=\S+$', f[0]):
        m = re.search(r'google\.com/maps/@(-?[\d.]+),(-?[\d.]+)', line)
        name = f[0].split('@')[0].replace('_', ' ').replace('|', ' / ')
        ll = (float(m.group(1)), float(m.group(2))) if m else None
        if ll == (0.0, 14.0) or name in UNKNOWN or name in NOT_ON_MAP: ll = None
        cur = {'id': f[0].split('=')[0], 'name': name, 'll': ll, 'brief': '', 'verses': set()}
        places.append(cur); continue
    if cur is None: continue
    if line.startswith('@Brief='): cur['brief'] = line[7:].split('\t')[0].strip(); continue
    if line.startswith('–') and len(f) > 4 and f[0].strip('– ').strip() != 'Total':
        for r in f[4].split(';'):
            k = verse_key(r)
            if k: cur['verses'].add(show(k))
in_verse = {}
for i, p in enumerate(places):
    if not p['ll']: continue
    for v in p['verses']: in_verse.setdefault(v, []).append(i)

# ---- people ----
OP = json.load(open(os.path.join(maps_dir, 'other-people.json'), encoding='utf-8'))
used, PL, PP = {}, [], []
def place_index(i):
    if i not in used:
        p = places[i]; used[i] = len(PL)
        PL.append([p['name'], round(p['ll'][0], 4), round(p['ll'][1], 4), p['brief']])
    return used[i]
counts = {}
for t in ('ot', 'nt'):
    for e in OP[t]: counts[e['name']] = counts.get(e['name'], 0) + 1
n_with = 0
for t in ('ot', 'nt'):
    for e in OP[t]:
        verses = [v.replace(' †', '') for v in e['verses']]
        marks = ''.join('1' if v.endswith('†') else '0' for v in e['verses'])
        at = {}                                              # place -> indexes of this person's verses that name it
        for vi, v in enumerate(verses):
            for i in in_verse.get(v, []): at.setdefault(i, []).append(vi)
        pl = [[place_index(i), vs] for i, vs in sorted(at.items(), key=lambda kv: (-len(kv[1]), places[kv[0]]['name']))]
        if pl: n_with += 1
        label = e['name'] + (' (%s)' % verses[0] if counts[e['name']] > 1 else '')
        PP.append([label, e['who'], e.get('brief', ''), t, e['id'], verses, marks if '1' in marks else '', pl])
PP.sort(key=lambda r: (r[0].lower(), r[3]))

relief = json.load(open(os.path.join(relief_dir, 'relief.json')))
os.makedirs(out_dir, exist_ok=True)
with open(os.path.join(out_dir, 'people-data.js'), 'w', encoding='utf-8') as o:
    o.write('/* "Everyone else": built by bible-src/tools/people-map.py. Who is who and where each place is: STEPBible TIPNR\n'
            '   (STEPBible.org, Tyndale House, CC BY 4.0). Relief: SRTM via AWS Open Data Terrain Tiles (public domain). */\n')
    o.write('const RELIEF=%s;\n' % json.dumps(relief, separators=(',', ':')))
    o.write('// [name, lat, lon, about]\nconst PL=%s;\n' % json.dumps(PL, ensure_ascii=False, separators=(',', ':')))
    o.write('// [name, who, about, "ot"|"nt", TIPNR id, verses, verses not named in the text ("1" = †), [[place, [verse indexes]]]]\n')
    o.write('const PP=[\n%s\n];\n' % ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in PP))
for r in relief: shutil.copy(os.path.join(relief_dir, r['file']), os.path.join(out_dir, r['file']))
shutil.copy(os.path.join(HERE, '..', 'people', 'index.html'), os.path.join(out_dir, 'index.html'))
print('%d people (%d with a place on the map), %d places, people-data.js %d KB' % (
    len(PP), n_with, len(PL), os.path.getsize(os.path.join(out_dir, 'people-data.js')) // 1024))

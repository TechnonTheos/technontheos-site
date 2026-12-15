"""Other Old Testament people and other New Testament people: everyone named in the Bible who has no map yet, with
every verse that names them, checked against the Hebrew and Greek.

Who is who comes from STEPBible's TIPNR (Translators Individualised Proper Names with all References, STEPBible.org,
Tyndale House, CC BY 4.0), which tells apart people who share a name (the many Zechariahs, Johns and Marys) and lists
every verse for each one. Download it from github.com/STEPBible/STEPBible-Data ("Proper Nouns" folder); it is not
copied into this repository, as its licence asks. Each verse is then read in the OSHB Hebrew or SBLGNT Greek to confirm
the name is there; a verse where it isn't (a different spelling, a title, a verse numbered differently) is marked †.
People on a map are listed under "tipnr" in tools/people.json and left out here. A person goes in the Old Testament
list if they first appear there.

Usage: python -I other-people.py <TIPNR file> <hb dir> <gnt dir> <maps dir>
  writes <maps dir>/Other-OT-People.md, Other-NT-People.md and other-people.json (each person: name, who, verses),
  which tools/people-map.py turns into the "Everyone else" map.
"""
import sys, os, re, json
tipnr_path, hb_dir, gnt_dir, maps_dir = sys.argv[1:5]
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.dont_write_bytecode = True
from bibletext import OT, NT, ORDER, ONE_CHAPTER, fold, read, show
VERSES, WORDS, read_heb, read_gnt = read(hb_dir, gnt_dir)
PEOPLE = json.load(open(os.path.join(HERE, 'people.json'), encoding='utf-8'))
ON_MAP = {}
for map_id, cfg in PEOPLE.items():
    for t in cfg.get('tipnr', []) if isinstance(cfg, dict) else []: ON_MAP[t] = cfg['title']

STEP = dict(zip(['Gen','Exo','Lev','Num','Deu','Jos','Jdg','Rut','1Sa','2Sa','1Ki','2Ki','1Ch','2Ch','Ezr','Neh','Est','Job','Psa',
                 'Pro','Ecc','Sng','Isa','Jer','Lam','Ezk','Dan','Hos','Jol','Amo','Oba','Jon','Mic','Nam','Hab','Zep','Hag','Zec','Mal',
                 'Mat','Mrk','Luk','Jhn','Act','Rom','1Co','2Co','Gal','Eph','Php','Col','1Th','2Th','1Ti','2Ti','Tit','Phm','Heb','Jas',
                 '1Pe','2Pe','1Jn','2Jn','3Jn','Jud','Rev'], ORDER))
NT_SET = set(NT)

# ---- the people ----
people, cur, sect = [], None, None
for line in open(tipnr_path, encoding='utf-8').read().replace('\r', '').split('\n'):
    if line.startswith('$=========='):
        sect = 'PERSON' if 'PERSON' in line else 'OTHER'; cur = None; continue
    if sect != 'PERSON' or not line.strip(): continue
    f = line.split('\t')
    if not line.startswith(('–', '@', ' ')) and re.match(r'^[^@\s]+@\S*=\S+$', f[0]):
        cur = {'id': f[0], 'who': f[1].strip() if len(f) > 1 else '', 'type': f[8].strip() if len(f) > 8 else '', 'subs': [], 'brief': ''}
        people.append(cur); continue
    if cur is None: continue
    if line.startswith('@Brief='): cur['brief'] = line[7:].split('\t')[0].strip(); continue
    if line.startswith('–') and len(f) > 4:
        kind = f[0].strip('– ').strip()
        if kind == 'Total': continue
        cur['subs'].append((f[2], f[4]))

def verse_key(r):
    m = re.match(r'^(\w+)\.(\d+)\.(\d+)[a-z]?$', r.strip())
    if not m or m.group(1) not in STEP: return None
    return (STEP[m.group(1)], int(m.group(2)), int(m.group(3)))

out = {'ot': [], 'nt': []}
for p in people:
    if p['type'] not in ('Male', 'Female'): continue
    pid = p['id'].split('=')[0]
    if pid in ON_MAP: continue
    verses = {}                                            # key -> confirmed in the Hebrew/Greek?
    for strong, refs in p['subs']:
        code, _, word = strong.partition('«')[2].partition('=') if '«' in strong else ('', '', '')
        num = re.match(r'^H(\d+)', code)
        for r in refs.split(';'):
            k = verse_key(r)
            if not k: continue
            words = WORDS.get(k, set())
            ok = (int(num.group(1)) in words) if num else (fold(word) in words if word else False)
            verses[k] = verses.get(k, False) or ok
    if not verses: continue
    keys = sorted(verses, key=lambda k: (ORDER.index(k[0]), k[1], k[2]))
    name = pid.split('@')[0].replace('|', ' / ').replace('_', ' '); name = name[0].upper() + name[1:]
    entry = {'id': pid, 'name': name, 'who': p['who'], 'brief': p['brief'], 'first': show(keys[0]),
             'verses': [show(k) + ('' if verses[k] else ' †') for k in keys], 'confirmed': sum(verses.values())}
    out['nt' if keys[0][0] in NT_SET else 'ot'].append(entry)

def write(which, title, path):
    L = out[which]
    L.sort(key=lambda e: (e['name'].lower(), ORDER.index(e['first'].rsplit(' ', 1)[0]) if e['first'].rsplit(' ', 1)[0] in ORDER else 0))
    dup = {}
    for e in L: dup[e['name']] = dup.get(e['name'], 0) + 1
    nref = sum(len(e['verses']) for e in L); nok = sum(e['confirmed'] for e in L)
    lines = ['# %s' % title, '',
             'Everyone named in the %s who has no map yet, with every verse that names them. %d people, %d verses; in %d of them '
             '(%.1f%%) the name was found in the %s text itself. The rest are marked †: the verse speaks of the person without '
             'the name (\"his wife\", \"the king\"), uses another spelling, or is numbered differently.' % (
                 'Old Testament' if which == 'ot' else 'New Testament', len(L), nref, nok, 100.0 * nok / max(nref, 1),
                 'Hebrew or Greek'),
             '',
             'Who is who: STEPBible TIPNR (Translators Individualised Proper Names with all References, STEPBible.org, '
             'Tyndale House, CC BY 4.0). Text: %d Hebrew verses (OSHB) and %d Greek verses (SBLGNT), every verse of the Bible. '
             'Generated by `tools/other-people.py`.' % (read_heb, read_gnt), '',
             '## Named most often', '', '| Person | Who | Verses |', '|---|---|---:|']
    for e in sorted(L, key=lambda e: -len(e['verses']))[:50]:
        nm = e['name'] + (' (%s)' % e['first'] if dup[e['name']] > 1 else '')
        lines.append('| %s | %s | %d |' % (nm, e['brief'] or e['who'], len(e['verses'])))
    lines += ['', '## Everyone, A to Z', '']
    for e in L:
        nm = e['name'] + (' (%s)' % e['first'] if dup[e['name']] > 1 else '')
        groups, cur, buf = [], None, []
        for v in e['verses']:
            b = next(n for n in ORDER if v.startswith(n + ' '))
            if b != cur:
                if buf: groups.append('%s %s' % (cur, ', '.join(buf)))
                cur, buf = b, []
            buf.append(v[len(b) + 1:])
        if buf: groups.append('%s %s' % (cur, ', '.join(buf)))
        who = e['who'] + ('. ' + e['brief'] if e['brief'] and e['brief'] not in e['who'] else '')
        lines.append('- **%s** — %s · %d verse%s: %s' % (nm, who, len(e['verses']), '' if len(e['verses']) == 1 else 's', '; '.join(groups)))
    open(path, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    print('%s: %d people, %d verses, %d confirmed in the text' % (title, len(L), nref, nok))

write('ot', 'Other Old Testament people', os.path.join(maps_dir, 'Other-OT-People.md'))
write('nt', 'Other New Testament people', os.path.join(maps_dir, 'Other-NT-People.md'))
json.dump({k: [{'id': e['id'], 'name': e['name'], 'who': e['who'], 'brief': e['brief'], 'verses': e['verses']} for e in v] for k, v in out.items()},
          open(os.path.join(maps_dir, 'other-people.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('on a map (left out):', len(ON_MAP), '— missing from TIPNR:', [t for t in ON_MAP if t not in {p['id'].split('=')[0] for p in people}])

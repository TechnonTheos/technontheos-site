"""Coverage baseline: read every verse of the Bible and list, for each map, every verse that names its people but is not
on the map yet (not inside any route passage and not one of its "other references").

It reads all 23,213 verses of the Hebrew Bible (Westminster Leningrad Codex, OSHB, Strong's numbers) and all 7,927 verses
of the Greek New Testament (SBLGNT, MorphGNT lemmas). Each person is found by the Strong's numbers and Greek lemmas
in tools/people.json. A name search can't tell two people of the same name apart (John the Baptist and John the
apostle, the Marys, the Josephs, Saul the king and Saul of Tarsus), and it misses a verse that speaks of someone
without naming them, so every list needs a reader.

English verse numbers are used throughout; where the Hebrew numbers differ, the OSHB's KJV notes map them, and a
Psalm heading is listed as "Psalm 52 heading" (a map reference to the psalm's verse 1 covers it, as on the David map).

Usage: python -I coverage.py <hb dir> <gnt dir> <maps dir> [--update-baseline]
  writes <maps dir>/<map>/Coverage-Report.md for every map in people.json, and <maps dir>/Coverage-Baseline.md.
  With --update-baseline it also saves <maps dir>/coverage-baseline.json; later runs mark verses that are not in it as NEW.
"""
import sys, os, re, json, unicodedata

args = [a for a in sys.argv[1:] if not a.startswith('--')]
hb_dir, gnt_dir, maps_dir = args[:3]
UPDATE = '--update-baseline' in sys.argv
HERE = os.path.dirname(os.path.abspath(__file__))
PEOPLE = json.load(open(os.path.join(HERE, 'people.json'), encoding='utf-8'))

OT = [('Genesis','Gen'),('Exodus','Exod'),('Leviticus','Lev'),('Numbers','Num'),('Deuteronomy','Deut'),('Joshua','Josh'),
      ('Judges','Judg'),('Ruth','Ruth'),('1 Samuel','1Sam'),('2 Samuel','2Sam'),('1 Kings','1Kgs'),('2 Kings','2Kgs'),
      ('1 Chronicles','1Chr'),('2 Chronicles','2Chr'),('Ezra','Ezra'),('Nehemiah','Neh'),('Esther','Esth'),('Job','Job'),
      ('Psalm','Ps'),('Proverbs','Prov'),('Ecclesiastes','Eccl'),('Song of Solomon','Song'),('Isaiah','Isa'),('Jeremiah','Jer'),
      ('Lamentations','Lam'),('Ezekiel','Ezek'),('Daniel','Dan'),('Hosea','Hos'),('Joel','Joel'),('Amos','Amos'),('Obadiah','Obad'),
      ('Jonah','Jonah'),('Micah','Mic'),('Nahum','Nah'),('Habakkuk','Hab'),('Zephaniah','Zeph'),('Haggai','Hag'),
      ('Zechariah','Zech'),('Malachi','Mal')]
NT = ['Matthew','Mark','Luke','John','Acts','Romans','1 Corinthians','2 Corinthians','Galatians','Ephesians','Philippians',
      'Colossians','1 Thessalonians','2 Thessalonians','1 Timothy','2 Timothy','Titus','Philemon','Hebrews','James','1 Peter',
      '2 Peter','1 John','2 John','3 John','Jude','Revelation']
ORDER = [n for n, _ in OT] + NT
OSIS2NAME = {o: n for n, o in OT}
ONE_CHAPTER = {'Obadiah', 'Philemon', '2 John', '3 John', 'Jude'}
# every spelling of a book used in the maps' references -> its name
ALIAS = {}
for n, o in OT: ALIAS[n.lower()] = n; ALIAS[o.lower()] = n
for n in NT: ALIAS[n.lower()] = n
for a, n in {'psalms':'Psalm','ps':'Psalm','gen':'Genesis','ex':'Exodus','lev':'Leviticus','dt':'Deuteronomy','jos':'Joshua',
             '1 sam':'1 Samuel','2 sam':'2 Samuel','1 kgs':'1 Kings','2 kgs':'2 Kings','1 chr':'1 Chronicles','2 chr':'2 Chronicles',
             'isa':'Isaiah','jer':'Jeremiah','ezek':'Ezekiel','dan':'Daniel','hos':'Hosea','mic':'Micah','zech':'Zechariah','mal':'Malachi',
             'matt':'Matthew','mt':'Matthew','mk':'Mark','lk':'Luke','jn':'John','rom':'Romans','1 cor':'1 Corinthians',
             '2 cor':'2 Corinthians','gal':'Galatians','eph':'Ephesians','phil':'Philippians','col':'Colossians',
             '1 thess':'1 Thessalonians','2 thess':'2 Thessalonians','1 tim':'1 Timothy','2 tim':'2 Timothy','phlm':'Philemon',
             'heb':'Hebrews','jas':'James','1 pet':'1 Peter','2 pet':'2 Peter','rev':'Revelation','song of songs':'Song of Solomon'}.items():
    ALIAS[a] = n

fold = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn').lower()

# ---- read every verse ----
VERSES = {}        # book name -> sorted list of (chapter, verse) in English numbering (verse 0 = a Psalm heading)
WORDS = {}         # (book, c, v) -> set of Strong's numbers (Hebrew) or folded lemmas (Greek)
read_heb = read_gnt = 0
for fn in sorted(os.listdir(hb_dir)):
    if not fn.endswith('.xml'): continue
    xml = open(os.path.join(hb_dir, fn), encoding='utf-8').read()
    raw = []
    for m in re.finditer(r'<verse osisID="([^"]+)">(.*?)</verse>', xml, re.S):
        read_heb += 1
        vid, body = m.group(1), m.group(2)
        nums = set(int(x) for l in re.findall(r'lemma="([^"]*)"', body) for x in re.findall(r'\d+', l))
        notes = [k.split('!')[0] for k in re.findall(r'<note>KJV:([^<]+)</note>', body)]
        raw.append((vid, nums, notes))
    claimed = {n for _, _, notes in raw for n in notes}
    for vid, nums, notes in raw:
        b, c, v = vid.rsplit('.', 2)
        if notes: keys = notes
        elif vid in claimed: keys = ['%s.%s.0' % (b, c)]          # Hebrew heading verse whose number English gives to the psalm's text
        else: keys = [vid]
        for k in keys:
            kb, kc, kv = k.rsplit('.', 2); key = (OSIS2NAME[kb], int(kc), int(kv))
            WORDS.setdefault(key, set()).update(nums)
for fn in sorted(os.listdir(gnt_dir)):
    if not fn.endswith('.txt'): continue
    seen = set()
    for line in open(os.path.join(gnt_dir, fn), encoding='utf-8'):
        p = line.split()
        if len(p) < 7: continue
        if p[0] not in seen: seen.add(p[0]); read_gnt += 1
        key = (NT[int(p[0][:2]) - 1], int(p[0][2:4]), int(p[0][4:6]))
        WORDS.setdefault(key, set()).add(fold(p[6]))
for (b, c, v) in WORDS: VERSES.setdefault(b, []).append((c, v))
for b in VERSES: VERSES[b].sort()

def show(key):
    b, c, v = key
    if v == 0: return '%s %d heading' % (b, c)
    return ('%s %d' % (b, v)) if b in ONE_CHAPTER else ('%s %d:%d' % (b, c, v))

# ---- what each map already covers ----
def expand(text, default_book):
    """'Exodus 33:19-22; 34:6; 1 Kings 19:11' -> set of verse keys. Notes in brackets are ignored."""
    out, bad = set(), []
    text = re.sub(r'\([^)]*\)', '', text)
    book, chap = default_book, None
    for sep, part in re.findall(r'(^|[;,])([^;,]*)', text):
        part = re.sub(r'(\d)[ab]\b', r'\1', part.strip().rstrip('.'))   # "11:8-11a" = part of verse 11
        if not part: continue
        if sep == ',' and chap and re.match(r'^\d+(-\d+)?$', part): part = '%d:%s' % (chap, part)   # "12:1-13, 46"
        m = re.match(r'^(.*?)\s*(\d+(?::\d+)?(?:\s*[-–]\s*\d+(?::\d+)?)?)$', part)
        if not m: bad.append(part); continue
        name, rng = m.group(1).strip(), m.group(2).replace(' ', '').replace('–', '-')
        if name:
            if name.lower() not in ALIAS: bad.append(part); continue
            book = ALIAS[name.lower()]
        if not book: bad.append(part); continue
        if book in ONE_CHAPTER and ':' not in rng: rng = '1:' + rng.replace('-', '-1:') if '-' in rng else '1:' + rng
        a, _, z = rng.partition('-')
        if ':' in a:
            c1, v1 = map(int, a.split(':'))
            if not z: c2, v2 = c1, v1
            elif ':' in z: c2, v2 = map(int, z.split(':'))
            else: c2, v2 = c1, int(z)
        else:                                              # whole chapters: "Psalm 23", "Ruth 1-4"
            c1, v1 = int(a), 0; c2, v2 = (int(z) if z else c1), 999
        lo, hi = (c1, v1), (c2, v2); chap = c2
        if v1 == 1: lo = (c1, 0)                           # a reference from verse 1 also covers the psalm heading
        hit = [(book, c, v) for (c, v) in VERSES.get(book, []) if lo <= (c, v) <= hi]
        if not hit: bad.append(part + ' (no such verses in this text)')
        out.update(hit)
    return out, bad

def covered(map_id):
    d = os.path.join(maps_dir, map_id)
    js = open(os.path.join(d, 'data.js'), encoding='utf-8').read()
    meta = json.load(open(os.path.join(d, 'map.json'), encoding='utf-8-sig'))
    for b in meta.get('books', []): ALIAS.setdefault(b['abbr'].lower(), b['name'])
    src_book = {s['id']: ALIAS.get(s.get('book', s['name']).lower(), s.get('book', s['name'])) for s in meta['sources']}
    tsrc = js[js.index('const TRACKS'):js.index('const OTHER')]
    cov, bad = set(), []
    for m in re.finditer(r'\n\s*(\w+):\[(.*?)\n\s*\]', tsrc, re.S):
        for ref, _ in re.findall(r'\["([^"]+)","(\w+)"', m.group(2)):
            s, b = expand(ref, src_book.get(m.group(1))); cov |= s; bad += b
    osrc = js[js.index('const OTHER'):]
    osrc = osrc[:osrc.index('\n];')]
    for ref in re.findall(r'\n\s*\["([^"]+)","\w+","', osrc):
        s, b = expand(ref, None); cov |= s; bad += b
    return cov, bad

# ---- the lists ----
base_path = os.path.join(maps_dir, 'coverage-baseline.json')
BASE = json.load(open(base_path, encoding='utf-8')) if os.path.exists(base_path) and not UPDATE else None
summary, new_base = [], {}
for map_id, cfg in PEOPLE.items():
    if map_id.startswith('_'): continue
    cov, bad = covered(map_id)
    rows, uncovered_all = [], set()
    for person, forms in cfg['people'].items():
        heb, grc = set(forms.get('heb', [])), {fold(w) for w in forms.get('grc', [])}
        found = sorted((k for k, w in WORDS.items() if (w & heb) or (w & grc)), key=lambda k: (ORDER.index(k[0]), k[1], k[2]))
        miss = [k for k in found if k not in cov]
        uncovered_all.update(miss)
        rows.append((person, forms, found, miss))
    keys = sorted(uncovered_all, key=lambda k: (ORDER.index(k[0]), k[1], k[2]))
    new_base[map_id] = [show(k) for k in keys]
    old = set(BASE.get(map_id, [])) if BASE else None
    new = [show(k) for k in keys if old is not None and show(k) not in old]
    lines = ['# %s — coverage against the whole Bible' % cfg['title'], '',
             'Every verse of the Hebrew Bible (%d) and the Greek New Testament (%d) was read. These are the verses that name '
             'this map\'s people but are not inside one of its route passages or other references.' % (read_heb, read_gnt), '',
             'A name search lists every person of that name and misses verses that do not use the name, so each verse needs a reader. '
             'Generated by `tools/coverage.py`.', '']
    if cfg.get('note'): lines += ['_%s_' % cfg['note'], '']
    lines += ['| Person | Names searched | Verses naming them | On the map | Not on the map |', '|---|---|---:|---:|---:|']
    for person, forms, found, miss in rows:
        names = ', '.join(['H%d' % n for n in forms.get('heb', [])] + list(forms.get('grc', [])))
        lines.append('| %s | %s | %d | %d | %d |' % (person, names, len(found), len(found) - len(miss), len(miss)))
    if old is not None: lines += ['', '**New since the baseline: %d**%s' % (len(new), (' — ' + '; '.join(new)) if new else '')]
    if bad: lines += ['', '**References the script could not read:** ' + '; '.join(sorted(set(bad)))]
    for person, forms, found, miss in rows:
        lines += ['', '## %s: %d verse%s not on the map' % (person, len(miss), '' if len(miss) == 1 else 's'), '']
        cur = None; buf = []
        for k in miss:
            if k[0] != cur:
                if buf: lines.append('- **%s:** %s' % (cur, ', '.join(buf)))
                cur, buf = k[0], []
            buf.append(show(k)[len(k[0]) + 1:])
        if buf: lines.append('- **%s:** %s' % (cur, ', '.join(buf)))
    open(os.path.join(maps_dir, map_id, 'Coverage-Report.md'), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    summary.append((map_id, cfg['title'], rows, len(keys), len(new) if old is not None else None, bad))
    print('%-18s not on the map: %4d%s%s' % (map_id, len(keys), '' if old is None else '  new: %d' % len(new),
                                            ('  UNREAD: %s' % bad) if bad else ''))

lines = ['# Coverage baseline — every verse naming each map\'s people', '',
         'Read: %d Hebrew verses (OSHB) and %d Greek verses (SBLGNT), every verse of the Bible. '
         'Each map\'s list is in its own `Coverage-Report.md`.' % (read_heb, read_gnt), '',
         '| Map | People | Verses naming them | Not on the map |', '|---|---|---:|---:|']
for map_id, title, rows, n, nn, bad in summary:
    tot = len({k for r in rows for k in r[2]})
    lines.append('| [%s](%s/Coverage-Report.md) | %s | %d | %d%s |' % (title, map_id, ', '.join(r[0] for r in rows), tot, n,
                                                                    '' if nn is None else ' (new: %d)' % nn))
open(os.path.join(maps_dir, 'Coverage-Baseline.md'), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
if UPDATE:
    json.dump(new_base, open(base_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('verses read: Hebrew %d, Greek %d' % (read_heb, read_gnt))

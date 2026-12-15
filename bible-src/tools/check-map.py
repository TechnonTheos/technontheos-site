"""Check an Old Testament map against the original texts (used for every map after the Jesus map).
 - every passage on every route exists in the Hebrew (Westminster Leningrad Codex, OSHB); English verse numbers
   are mapped to Hebrew where they differ;
 - where the place is named, its Hebrew name (a Strong's number) occurs in the passage, or in the verse given by
   the event's at:"c:v" (or at:"Book c:v") when the passage itself does not name it;
 - every "other reference" exists in the Hebrew Bible or the Greek New Testament (SBLGNT / MorphGNT) and contains
   its key word.
What counts as the place's name and each reference's key word is set in the map's check.json:
  {"place": {placeId: [Strong's...]}, "key_ot": {eventId: [Strong's...]}, "key_nt": {eventId: [Greek lemma...]}}
Usage: python -I check-map.py <hb dir> <gnt dir> <map dir>     (writes <map dir>/Verification-Report.md)"""
import sys, os, re, json, unicodedata
hb_dir, gnt_dir, map_dir = sys.argv[1:4]
MAP = json.load(open(os.path.join(map_dir, 'map.json'), encoding='utf-8-sig'))
CFG = json.load(open(os.path.join(map_dir, 'check.json'), encoding='utf-8-sig'))
js = open(os.path.join(map_dir, 'data.js'), encoding='utf-8').read()

OT = {'Genesis':'Gen','Exodus':'Exod','Leviticus':'Lev','Numbers':'Num','Deuteronomy':'Deut','Joshua':'Josh','Judges':'Judg','Ruth':'Ruth',
      '1 Samuel':'1Sam','2 Samuel':'2Sam','1 Kings':'1Kgs','2 Kings':'2Kgs','1 Chronicles':'1Chr','2 Chronicles':'2Chr','Ezra':'Ezra',
      'Nehemiah':'Neh','Esther':'Esth','Job':'Job','Psalm':'Ps','Psalms':'Ps','Proverbs':'Prov','Ecclesiastes':'Eccl','Song of Solomon':'Song',
      'Isaiah':'Isa','Jeremiah':'Jer','Lamentations':'Lam','Ezekiel':'Ezek','Daniel':'Dan','Hosea':'Hos','Joel':'Joel','Amos':'Amos',
      'Obadiah':'Obad','Jonah':'Jonah','Micah':'Mic','Nahum':'Nah','Habakkuk':'Hab','Zephaniah':'Zeph','Haggai':'Hag','Zechariah':'Zech','Malachi':'Mal'}
NT = {'Matthew':'01','Mark':'02','Luke':'03','John':'04','Acts':'05','Romans':'06','1 Corinthians':'07','2 Corinthians':'08','Galatians':'09',
      'Ephesians':'10','Philippians':'11','Colossians':'12','1 Thessalonians':'13','2 Thessalonians':'14','1 Timothy':'15','2 Timothy':'16',
      'Titus':'17','Philemon':'18','Hebrews':'19','James':'20','1 Peter':'21','2 Peter':'22','1 John':'23','2 John':'24','3 John':'25',
      'Jude':'26','Revelation':'27'}
ONE_CHAPTER = {'Obadiah','Philemon','2 John','3 John','Jude'}

# ---- Hebrew ----
heb = {}; kjv2heb = {}; eng_ids = {}
for fn in os.listdir(hb_dir):
    xml = open(os.path.join(hb_dir, fn), encoding='utf-8').read()
    for m in re.finditer(r'<verse osisID="([^"]+)">(.*?)</verse>', xml, re.S):
        vid, body = m.group(1), m.group(2)
        heb[vid] = set(int(x) for l in re.findall(r'lemma="([^"]*)"', body) for x in re.findall(r'\d+', l))
        notes = [k.split('!')[0] for k in re.findall(r'<note>KJV:([^<]+)</note>', body)]   # 'Num.25.19!b' = part of a verse
        for k in notes: kjv2heb.setdefault(k, vid)
        eng = notes[0] if notes else vid
        b, c, v = eng.rsplit('.', 2)
        eng_ids.setdefault((b, int(c)), set()).add(int(v))
def heb_range(book, c1, v1, c2, v2):
    out = []
    for c in range(c1, c2 + 1):
        for v in sorted(eng_ids.get((book, c), ())):
            if (c == c1 and v < v1) or (c == c2 and v > v2): continue
            e = '%s.%d.%d' % (book, c, v); out.append(kjv2heb.get(e, e))
    return out
def parse(r):
    m = re.match(r'^(\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$', r)
    if not m:
        m2 = re.match(r'^(\d+)(?:-(\d+))?$', r)          # one-chapter book: "Jude 7"
        return (1, int(m2.group(1)), 1, int(m2.group(2) or m2.group(1))) if m2 else None
    c1, v1 = int(m.group(1)), int(m.group(2)); c2 = int(m.group(3)) if m.group(3) else c1; v2 = int(m.group(4)) if m.group(4) else v1
    return c1, v1, c2, v2
def split_ref(ref):
    m = re.match(r'^(.*?) (\d+(?::\d+)?(?:-\d+(?::\d+)?)?)$', ref)
    return m.group(1), m.group(2)

# ---- Greek ----
fold = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn').lower()
gnt = {}
for fn in os.listdir(gnt_dir):
    for line in open(os.path.join(gnt_dir, fn), encoding='utf-8'):
        p = line.split()
        if len(p) >= 7: gnt.setdefault(p[0], set()).add(fold(p[6]))
def gnt_range(book, c1, v1, c2, v2):
    return [k for c in range(c1, c2 + 1) for v in range(1, 200) for k in ['%s%02d%02d' % (NT[book], c, v)]
            if k in gnt and not (c == c1 and v < v1) and not (c == c2 and v > v2)]

# ---- the map ----
H = {m.group(1): m.group(2) for m in re.finditer(r'\{id:"(\w+)",p:"(\w+)"', js)}
NOTES = dict(re.findall(r'\{id:"(\w+)",p:"\w+"(?:,alt:\{[^}]*\})?,t:"[^"]*",n:"([^"]*)"', js))
AT = dict(re.findall(r'\{id:"(\w+)".*?,at:"([^"]+)"\}', js))
tsrc = js[js.index('const TRACKS'):js.index('const OTHER')]
tracks = {m.group(1): re.findall(r'\["([^"]+)","(\w+)"', m.group(2)) for m in re.finditer(r'\n (\w+):\[(.*?)\n \]', tsrc, re.S)}
other = re.findall(r'\n \["([^"]+)","(\w+)","', js[js.index('const OTHER'):js.index('const BC')])
OSIS2NAME = {v: k for k, v in OT.items()}
BOOKNAME = {b['abbr']: b['name'] for b in MAP.get('books', [])}       # map.json abbreviations -> book names
def bookref(n):
    """A book name, map.json abbreviation or OSIS code -> ('ot', OSIS, name) or ('nt', name, name)."""
    n = BOOKNAME.get(n, n)
    if n in OT: return ('ot', OT[n], n)
    if n in NT: return ('nt', n, n)
    if n in OSIS2NAME: return ('ot', n, OSIS2NAME[n])
    raise KeyError('unknown book: ' + n)
BOOK = {s['id']: bookref(s.get('book', s['name'])) for s in MAP['sources']}
BOOKABBR = {b['abbr']: OT[b['name']] for b in MAP.get('books', []) if b['name'] in OT}   # map.json abbreviations -> OSIS
PLACE, KOT, KNT = CFG.get('place', {}), CFG.get('key_ot', {}), CFG.get('key_nt', {})
def verses(bk, r):
    """The verse keys of a passage, and the words found in it (Strong's numbers or folded Greek lemmas)."""
    if bk[0] == 'ot':
        vids = heb_range(bk[1], *r); ok = vids and all(v in heb for v in vids)
        return vids, (set().union(*(heb[v] for v in vids)) if ok else None)
    keys = gnt_range(bk[1], *r)
    return keys, (set().union(*(gnt[k] for k in keys)) if keys else None)
def hits(want, found, bk): return [w for w in want if (w in found if bk[0] == 'ot' else fold(str(w)) in found)]
def tag(bk, w): return ('H%s' % w) if bk[0] == 'ot' else ('Greek %s' % w)

lines = ['# %s — original-language check' % MAP['title'], '',
         "Hebrew: Westminster Leningrad Codex (OSHB morphhb), Strong's-number lemmas. Greek: SBLGNT (MorphGNT lemmas).",
         'English verse numbers are used on the map; where Hebrew numbering differs it is mapped automatically and shown.', '']
problems = 0
lines += ['## Passages on the routes', '', '| Route | Passage | Event | Place | Original-language check |', '|---|---|---|---|---|']
for src, items in tracks.items():
    for ref0, hid in items:
        bk, ref = BOOK[src], ref0
        mb = re.match(r'^([1-3]?\s?[A-Za-z]+)\s+(\d.*)$', ref0)          # a passage from another book: "Num 13:21"
        if mb: bk, ref = bookref(mb.group(1)), mb.group(2)
        r = parse(ref); vids, found = verses(bk, r) if r else ([], None)
        label = '%s %s' % (bk[2], ref)
        if found is None:
            lines.append('| %s | %s | %s | %s | **MISSING verses** |' % (src, label, hid, H.get(hid))); problems += 1; continue
        place = H[hid]; want = PLACE.get(place)
        if want is None:
            res = 'place not named, not located (see the event and place notes)'
        elif hits(want, found, bk):
            res = 'OK — place named (%s)' % tag(bk, hits(want, found, bk)[0])
        elif hid in AT:
            res = None
            for a in AT[hid].split(';'):                                  # at:"24:22; 26:1" = more than one verse
                a = a.strip(); abk = bk
                if ' ' in a: n, a = a.rsplit(' ', 1); abk = bookref(n)   # map.json abbreviation (1 Sam), book name or OSIS (Num)
                _, af = verses(abk, parse(a)); ah = hits(want, af or set(), abk)
                if ah:
                    res = 'OK — place named in context, %s %s (%s)' % (abk[2], a, tag(abk, ah[0])) + ('; not named for this event itself' if 'not named' in NOTES.get(hid, '') else '')
                    break
            if res is None: res = '**place not found at %s %s**' % (bk[2], AT[hid]); problems += 1
        else: res = '**place not found in passage**'; problems += 1
        hv = '' if bk[0] == 'nt' or vids[0] == '%s.%d.%d' % (bk[1], r[0], r[1]) else ' — Hebrew %s' % vids[0].split('.', 1)[1].replace('.', ':')
        lines.append('| %s | %s | %s | %s | %s (%d verses%s) |' % (src, label, hid, place, res, len(vids), hv))
lines += ['', '## Other references', '', '| Reference | Event | Check |', '|---|---|---|']
for ref, hid in other:
    book, rr = split_ref(ref); r = parse(rr)
    if book in NT:
        keys = gnt_range(book, *r)
        if not keys: lines.append('| %s | %s | **MISSING in the Greek NT** |' % (ref, hid)); problems += 1; continue
        words = set().union(*(gnt[k] for k in keys)); want = KNT.get(hid, [])
        hit = [w for w in want if fold(w) in words]
        if want and not hit: res = '**key word %s not found**' % want; problems += 1
        else: res = 'OK — Greek %s' % hit[0] if hit else 'exists (%d verses)' % len(keys)
        lines.append('| %s | %s | %s |' % (ref, hid, res))
    else:
        bk = OT[book]; vids = heb_range(bk, *r)
        if not vids or any(v not in heb for v in vids): lines.append('| %s | %s | **MISSING in the Hebrew** |' % (ref, hid)); problems += 1; continue
        found = set().union(*(heb[v] for v in vids)); want = KOT.get(hid, [])
        hit = [w for w in want if w in found]
        if want and not hit: res = '**key word %s not found**' % want; problems += 1
        else: res = 'OK — Hebrew H%s' % hit[0] if hit else 'exists'
        hv = '' if vids[0] == '%s.%d.%d' % (bk, r[0], r[1]) else ' (Hebrew %s)' % vids[0].split('.', 1)[1].replace('.', ':')
        lines.append('| %s | %s | %s%s |' % (ref, hid, res, hv))
lines += ['', '**Problems: %d**' % problems]
open(os.path.join(map_dir, 'Verification-Report.md'), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print(MAP['id'], 'problems:', problems)

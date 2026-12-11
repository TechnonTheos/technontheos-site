"""Checks every drawn move and every place against what its passages say, read in Hebrew (OSHB) and Greek (MorphGNT).

Input: one <map>-steps.json per map, written from the built map by window.__steps() plus place facts (height,
distance to water, local relief); see "Roads and voyages" in bible-src/README.md. Output: a Markdown list of possible
mismatches to review by hand (a word in a passage can belong to someone else, or to another part of the story).

 up/down   the passage says "went up" (H5927 / ἀναβαίνω) but the route goes down more than 150 m, or the reverse
           (H3381 / καταβαίνω); "went up into the boat" is not counted
 boat      drawn by boat with no boat or ship word in the passages, or a boat or ship in the passages but drawn on foot
 side      "the other side" (πέραν, διαπεράω / H5676) on a lake crossing that ends on the same shore it left
 sea       the place's own passage is by the sea or lake (θάλασσα, λίμνη, αἰγιαλός / H3220 with a preposition of place)
           but the place is more than 3 km from water
 mountain  the passage puts it on a mountain (ὄρος / H2022) but the place is less than 80 m above the low ground near it
 wilderness the passage puts it in the wilderness (ἔρημος / H4057) but the place is a town
 time      the date says "next day", "that night" and so on, but the route takes more than a day and a half on foot

Usage: python -I text-check.py <hb dir> <gnt dir> <steps dir> <out.md>
"""
import sys, os, re, json, glob, unicodedata, collections

hb_dir, gnt_dir, steps_dir, out_path = sys.argv[1:5]

OT = {'Genesis':'Gen','Exodus':'Exod','Leviticus':'Lev','Numbers':'Num','Deuteronomy':'Deut','Joshua':'Josh','Judges':'Judg','Ruth':'Ruth',
      '1 Samuel':'1Sam','2 Samuel':'2Sam','1 Kings':'1Kgs','2 Kings':'2Kgs','1 Chronicles':'1Chr','2 Chronicles':'2Chr','Ezra':'Ezra',
      'Nehemiah':'Neh','Esther':'Esth','Job':'Job','Psalm':'Ps','Psalms':'Ps','Proverbs':'Prov','Ecclesiastes':'Eccl','Song of Solomon':'Song',
      'Isaiah':'Isa','Jeremiah':'Jer','Lamentations':'Lam','Ezekiel':'Ezek','Daniel':'Dan','Hosea':'Hos','Joel':'Joel','Amos':'Amos',
      'Obadiah':'Obad','Jonah':'Jonah','Micah':'Mic','Nahum':'Nah','Habakkuk':'Hab','Zephaniah':'Zeph','Haggai':'Hag','Zechariah':'Zech','Malachi':'Mal'}
NT = {'Matthew':1,'Mark':2,'Luke':3,'John':4,'Acts':5,'Romans':6,'1 Corinthians':7,'2 Corinthians':8,'Galatians':9,'Ephesians':10,
      'Philippians':11,'Colossians':12,'1 Thessalonians':13,'2 Thessalonians':14,'1 Timothy':15,'2 Timothy':16,'Titus':17,'Philemon':18,
      'Hebrews':19,'James':20,'1 Peter':21,'2 Peter':22,'1 John':23,'2 John':24,'3 John':25,'Jude':26,'Revelation':27}
ALIAS = {'Matt':'Matthew','Mt':'Matthew','Mk':'Mark','Lk':'Luke','Jn':'John','Gen':'Genesis','Exod':'Exodus','Ex':'Exodus','Num':'Numbers',
         'Deut':'Deuteronomy','Dt':'Deuteronomy','Josh':'Joshua','Judg':'Judges','1 Sam':'1 Samuel','2 Sam':'2 Samuel','1 Kgs':'1 Kings',
         '2 Kgs':'2 Kings','1 Chr':'1 Chronicles','2 Chr':'2 Chronicles','Neh':'Nehemiah','Esth':'Esther','Isa':'Isaiah','Jer':'Jeremiah',
         'Ezek':'Ezekiel','Dan':'Daniel','Rev':'Revelation','Gal':'Galatians','Rom':'Romans','1 Cor':'1 Corinthians','2 Cor':'2 Corinthians',
         'Phil':'Philippians','Col':'Colossians','1 Thess':'1 Thessalonians','2 Thess':'2 Thessalonians','1 Tim':'1 Timothy','2 Tim':'2 Timothy',
         'Heb':'Hebrews','1 Pet':'1 Peter','2 Pet':'2 Peter','Ps':'Psalm','Philem':'Philemon','Lev':'Leviticus','Hos':'Hosea','Mic':'Micah',
         'Zech':'Zechariah','Mal':'Malachi','Kings':'1 Kings'}

# ---- Hebrew: verse -> list of Strong's numbers in order ----
heb = {}; kjv2heb = {}; eng_ids = collections.defaultdict(set)
for fn in os.listdir(hb_dir):
    xml = open(os.path.join(hb_dir, fn), encoding='utf-8').read()
    for m in re.finditer(r'<verse osisID="([^"]+)">(.*?)</verse>', xml, re.S):
        vid, body = m.group(1), m.group(2)
        heb[vid] = [int(x) for l in re.findall(r'lemma="([^"]*)"', body) for x in re.findall(r'\d+', l)]
        notes = [k.split('!')[0] for k in re.findall(r'<note>KJV:([^<]+)</note>', body)]
        for k in notes: kjv2heb.setdefault(k, vid)
        eng = notes[0] if notes else vid
        b, c, v = eng.rsplit('.', 2); eng_ids[(b, int(c))].add(int(v))
# ---- Greek: (book, ch, v) -> list of lemmas ----
fold = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn').lower()
gnt = collections.defaultdict(list)
for fn in os.listdir(gnt_dir):
    for line in open(os.path.join(gnt_dir, fn), encoding='utf-8'):
        p = line.split()
        if len(p) < 7: continue
        gnt[(int(p[0][0:2]), int(p[0][2:4]), int(p[0][4:6]))].append(fold(p[6]))

def verses(book, c1, v1, c2, v2):
    """lists of words (Strong's numbers or folded Greek lemmas) for each verse"""
    book = ALIAS.get(book, book)
    if book in NT:
        b = NT[book]; return [gnt[k] for k in sorted(gnt) if k[0] == b and (c1, v1) <= (k[1], k[2]) <= (c2, v2)]
    if book in OT:
        bk = OT[book]; out = []
        for c in range(c1, c2 + 1):
            for v in sorted(eng_ids.get((bk, c), ())):
                if (c == c1 and v < v1) or (c == c2 and v > v2): continue
                e = '%s.%d.%d' % (bk, c, v); out.append(heb.get(kjv2heb.get(e, e), []))
        return out
    return None

def parse_refs(text, book=None):
    """'Mark 6:45-52', '6:45-52' (with book), 'Acts 22:6-10; 26:12-18', 'Exodus 14' -> [(book,c1,v1,c2,v2)]"""
    out = []; cur = book
    for part in re.split(r';\s*', text):
        m = re.match(r'^\s*((?:[1-3] )?[A-Z][A-Za-z]+(?: of [A-Za-z]+)?)?\s*(\d+)(?::(\d+))?(?:-(?:(\d+):)?(\d+))?', part)
        if not m: continue
        if m.group(1): cur = m.group(1)
        if not cur: continue
        c1 = int(m.group(2)); v1 = int(m.group(3) or 1)
        if m.group(3):
            c2 = int(m.group(4)) if m.group(4) else c1; v2 = int(m.group(5)) if m.group(5) else v1
        else:
            c2 = int(m.group(5)) if m.group(5) else c1; v2 = 200
        out.append((cur, c1, v1, c2, v2))
    return out

G = lambda *w: set(fold(x) for x in w)
UP_G, DOWN_G = G('ἀναβαίνω'), G('καταβαίνω')
BOAT_G = G('πλοῖον', 'πλοιάριον', 'πλέω', 'ἀποπλέω', 'ἐκπλέω', 'καταπλέω', 'ὑποπλέω', 'παραπλέω', 'διαπλέω', 'βραδυπλοέω', 'ναῦς', 'ναύτης', 'ἐπιβαίνω', 'ἀνάγω', 'διαπεράω')
SIDE_G = G('πέραν', 'διαπεράω', 'ἀντιπέρα')
SEA_G = G('θάλασσα', 'λίμνη', 'αἰγιαλός')
MTN_G, WILD_G = G('ὄρος'), G('ἔρημος', 'ἐρημία')
UP_H, DOWN_H, BOAT_H, SIDE_H, SEA_H, MTN_H, WILD_H = {5927}, {3381}, {591, 5600, 6716, 7347}, {5676}, {3220}, {2022}, {4057}
IN_BOAT = G('πλοῖον', 'πλοιάριον')
# verbs of travel: a move of more than 15 km whose passages have none of these may be a line between two events, not a journey
GO_G = G('ἔρχομαι', 'πορεύομαι', 'ἀπέρχομαι', 'εἰσέρχομαι', 'ἐξέρχομαι', 'ὑπάγω', 'ἀναβαίνω', 'καταβαίνω', 'διέρχομαι', 'ἀνάγω',
         'πλέω', 'κατέρχομαι', 'παραγίνομαι', 'ἀναχωρέω', 'ἐκπορεύομαι', 'φεύγω', 'ἀπαίρω', 'μεταβαίνω', 'ὑποστρέφω', 'ἐπιστρέφω',
         'καταντάω', 'διαπεράω', 'περιάγω', 'διοδεύω', 'ἐκπλέω', 'ἀποπλέω', 'καταπλέω', 'ἔξειμι', 'εἴσειμι', 'ἄπειμι', 'πέμπω',
         'ἀποστέλλω', 'προάγω', 'συμπορεύομαι', 'ἀνέρχομαι', 'ἥκω', 'ἐπανέρχομαι', 'ἀπολύω', 'ἐκβάλλω', 'καθίστημι', 'ἄγω', 'ἀπάγω', 'φέρω')
GO_H = {1980, 3212, 935, 3318, 5927, 3381, 5265, 7725, 5674, 1272, 5127, 2583, 7971, 5437, 3947, 5090, 1540, 7291, 5381, 6213}

def has(vs, gset, hset):
    return any((w in gset) if isinstance(w, str) else (w in hset) for v in vs for w in v)
def up_into_boat(vs):
    """ἀναβαίνω/καταβαίνω with a boat word within 4 words: 'got into the boat' (not a climb)"""
    for v in vs:
        for i, w in enumerate(v):
            if isinstance(w, str) and (w in UP_G or w in DOWN_G) and any(x in IN_BOAT for x in v[i:i + 5] if isinstance(x, str)): return True
    return False

TIME_RE = re.compile(r'next day|following day|same day|that day|that night|same night|that evening|next morning|the morning|at dawn|that hour|immediately', re.I)

rows = collections.defaultdict(list); seen = set(); unread = collections.Counter()
for fn in sorted(glob.glob(os.path.join(steps_dir, '*-steps.json'))):
    D = json.load(open(fn, encoding='utf-8')); mid = D['id']; P = D['places']
    for s in D['steps']:
        # the passages: the route's own (with its book) and, in "All together", every source's
        vs = []; refs = []
        for r in s['refs']:
            if r['src'] == 'ot': continue        # other references are not the account of the move
            refs.append(r['ref'])
            if r['book'] and r['c1']:
                v = verses(r['book'], r['c1'], r['v1'], r['c2'], r['v2'])
            else:
                v = None
                for (b, c1, v1, c2, v2) in parse_refs(r['ref']):
                    x = verses(b, c1, v1, c2, v2); v = (v or []) + (x or [])
            if v is None: unread[mid + ': ' + r['ref']] += 1; continue
            vs += v
        if not vs: continue
        pl = P.get(s['place'], {}); L = s['leg']; key0 = (mid, s['hid'], s['place'], L and L['a'], s['theory'])
        def flag(kind, msg):
            k = key0 + (kind,)
            if k in seen: return
            seen.add(k); rows[mid].append((kind, s['hid'], ', '.join(dict.fromkeys(refs)), s['title'][:90], msg, s['theory']))
        A = P.get(L['a'], {}) if L else {}
        if L and not L['special']:
            pr = L['prof']
            if pr and not up_into_boat(vs):
                net = pr['end'] - pr['start']
                if has(vs, UP_G, UP_H) and not has(vs, DOWN_G, DOWN_H) and net < -150:
                    flag('up/down', 'says "went up" but the route from %s goes down %d m (%d → %d m)' % (A.get('name', L['a']), -net, pr['start'], pr['end']))
                if has(vs, DOWN_G, DOWN_H) and not has(vs, UP_G, UP_H) and net > 150:
                    flag('up/down', 'says "went down" but the route from %s climbs %d m (%d → %d m)' % (A.get('name', L['a']), net, pr['start'], pr['end']))
            if L['boat'] and not has(vs, BOAT_G, BOAT_H):
                flag('boat', 'drawn by boat from %s (%.0f km) but no boat or ship word in the passage' % (A.get('name', L['a']), L['km']))
            if not L['boat'] and L['km'] > 3 and has(vs, BOAT_G, BOAT_H) and (A.get('water') is not None and A['water'] < 2) and (pl.get('water') is not None and pl['water'] < 2):
                flag('boat', 'a boat or ship in the passage, but drawn on foot from %s (%.0f km)' % (A.get('name', L['a']), L['km']))
            # (a move that starts out on the water, e.g. from the disciples' boat, has no shore to compare)
            if L['boat'] and A.get('kind') != 'water' and has(vs, SIDE_G, SIDE_H) and A.get('lon') and pl.get('lon') and 32.68 < pl['lat'] < 32.95 and 35.45 < pl['lon'] < 35.72:
                ea, eb = A['lon'] > 35.6, pl['lon'] > 35.6
                if ea == eb and abs(A['lat'] - pl['lat']) < 0.06:
                    flag('side', '"the other side", but from %s it lands on the same shore' % A.get('name', L['a']))
            if L['km'] > 15 and not has(vs, GO_G, GO_H):
                flag('journey', 'drawn as a %.0f km move from %s, but the passage has no verb of travel' % (L['km'], A.get('name', L['a'])))
            d = s.get('date') or {}; w = (d.get('w') or '')
            if TIME_RE.search(w) and not L['boat']:
                hrs = L['km'] / 4.5 + ((pr or {}).get('up') or 0) / 600
                if hrs > 11:
                    flag('time', 'date "%s", but on foot from %s is about %.0f hours (%.0f km)' % (w, A.get('name', L['a']), hrs, L['km']))
        # where the place is (the step's own passage; only its first verse range, to keep to its own setting)
        if pl.get('kind') not in (None, 'off', 'area', 'water', 'ctx'):
            if has(vs, SEA_G, SEA_H) and pl.get('water') is None:
                flag('sea', 'the passage mentions the sea/lake; %s is more than 5 km from water' % pl['name'])
            if has(vs, MTN_G, MTN_H) and pl.get('kind') != 'mtn' and (pl.get('relief5') or 0) < 80 and (pl.get('above5') or 0) < 150:
                flag('mountain', 'the passage mentions a mountain; %s stands only %d m above the low ground within 5 km' % (pl['name'], pl.get('relief5') or 0))
            if has(vs, WILD_G, WILD_H) and pl.get('kind') == 'town':
                flag('wilderness', 'the passage mentions the wilderness; %s is drawn as a town' % pl['name'])

with open(out_path, 'w', encoding='utf-8') as f:
    total = sum(len(v) for v in rows.values())
    f.write('# Text check: possible mismatches (%d)\n\nEach line is a lead to read, not a verdict.\n\n' % total)
    for mid in sorted(rows):
        f.write('## %s (%d)\n\n| check | event | passages | what the map shows |\n|---|---|---|---|\n' % (mid, len(rows[mid])))
        for kind, hid, refs, title, msg, th in sorted(rows[mid]):
            f.write('| %s | %s%s — %s | %s | %s |\n' % (kind, hid, ' (%s)' % th if th else '', title.replace('|', '/'), refs, msg))
        f.write('\n')
    if unread:
        f.write('## Passages not read\n\n' + '\n'.join('- %s (%d)' % kv for kv in unread.most_common()) + '\n')
print('%d leads in %d maps; %d passages not read' % (sum(len(v) for v in rows.values()), len(rows), len(unread)))
for mid in sorted(rows): print(' ', mid, collections.Counter(r[0] for r in rows[mid]).most_common())

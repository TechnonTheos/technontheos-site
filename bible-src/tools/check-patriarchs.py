"""Check the Patriarchs map against the original texts.
 - every Genesis reference exists in the Hebrew (Westminster Leningrad Codex, OSHB), English verse numbers
   mapped to Hebrew where they differ;
 - where the place is named, its Hebrew name (Strong's number) occurs in the cited passage;
 - every Old Testament "other reference" exists and contains its key word; every New Testament one exists in
   the Greek New Testament (SBLGNT / MorphGNT) and contains its key word.
Usage: python -I check-patriarchs.py <hb dir> <gnt dir> <data.js> <report.md>"""
import sys, os, re, unicodedata
hb_dir, gnt_dir, data_js, out_path = sys.argv[1:5]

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
    """Hebrew verse ids for an English range"""
    out = []
    for c in range(c1, c2 + 1):
        for v in sorted(eng_ids.get((book, c), ())):
            if (c == c1 and v < v1) or (c == c2 and v > v2): continue
            e = '%s.%d.%d' % (book, c, v); out.append(kjv2heb.get(e, e))
    return out
def parse(r):
    m = re.match(r'^(\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$', r)
    if not m: m2 = re.match(r'^(\d+)$', r); return (1, int(m2.group(1)), 1, int(m2.group(1))) if m2 else None
    c1, v1 = int(m.group(1)), int(m.group(2)); c2 = int(m.group(3)) if m.group(3) else c1; v2 = int(m.group(4)) if m.group(4) else v1
    return c1, v1, c2, v2

# ---- Greek ----
NT = {'Matthew':'01','Mark':'02','Luke':'03','John':'04','Acts':'05','Romans':'06','Galatians':'09','Hebrews':'19','James':'20','1 Peter':'21','2 Peter':'22','Jude':'26','Revelation':'27'}
fold = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn').lower()
gnt = {}
for fn in os.listdir(gnt_dir):
    for line in open(os.path.join(gnt_dir, fn), encoding='utf-8'):
        p = line.split()
        if len(p) < 7: continue
        gnt.setdefault(p[0], set()).add(fold(p[6]))
OTB = {'Genesis':'Gen','Exodus':'Exod','Joshua':'Josh','1 Samuel':'1Sam','1 Chronicles':'1Chr','2 Chronicles':'2Chr','Nehemiah':'Neh','Psalm':'Ps',
       'Isaiah':'Isa','Jeremiah':'Jer','Ezekiel':'Ezek','Hosea':'Hos','Micah':'Mic','Malachi':'Mal'}

js = open(data_js, encoding='utf-8').read()
H = dict(re.findall(r'\{id:"(\w+)",p:"(\w+)"', js))
notes = dict(re.findall(r'\{id:"(\w+)",p:"\w+",t:"[^"]*",n:"([^"]*)"', js))
AT = dict(re.findall(r'\{id:"(\w+)".*?,at:"([^"]+)"\}', js))   # verse where the place is named, when the passage itself does not name it
tracks_src = js[js.index('const TRACKS'):js.index('const OTHER')]
tracks = {}
for m in re.finditer(r'\n (\w+):\[(.*?)\n \]', tracks_src, re.S):
    tracks[m.group(1)] = re.findall(r'\["([^"]+)","(\w+)"', m.group(2))
other = re.findall(r'\n \["([^"]+)","(\w+)","', js[js.index('const OTHER'):js.index('const BC')])

# Hebrew name(s) of each place (any one is enough)
PLACE = {'ararat':[780],'babel':[894,8152],'ur':[218],'haran':[2771],'shechem':[7927],'bethelai':[1008,5857],'negev':[5045],
 'egyptcourt':[4714,6547],'mamre':[4471],'dan':[1835],'hobah':[2327],'salem':[8004,7740],'lookout':[5467],'gerar':[1642],
 'beersheba':[884],'moriah':[4179],'machpelah':[4375],'hebron':[2275,7153],'beerlahairoi':[883],'gerarwells':[6230,7856,1642],
 'rehoboth':[7344],'bethel':[1008,3870],'galeed':[1567,4709,1568],'mahanaim':[4266],'penuel':[6439],'succoth':[5523],
 'rachelstomb':[672,1035],'migdaleder':[4029],'dothan':[1886],'goshen':[1657],'atad':[329,67],'haran2':[2771]}
# key word expected in each other reference: Strong's numbers (OT) or Greek lemmas (NT)
KEY_OT = {'covenantbow':[5146],'nations':[5248],'ur':[218,8646,85],'call':[85],'salem':[4442,8004],'moriah':[4179],'twins':[3290],
 'marriages':[3290],'peniel':[1008,4397],'rachel':[7354],'sold':[3130],'prison':[3525,1270,5315],'pharaoh':[4428],'beforepharaoh':[4714,3290],'bones':[3130]}
KEY_NT = {'flood':['νωε'],'ur':['αβρααμ'],'toharan':['χαρραν'],'call':['αβρααμ'],'moreh':['αβρααμ','σπερμα'],'salem':['μελχισεδεκ'],
 'covenant':['αβρααμ'],'hagar':['αγαρ'],'circumcision':['αβρααμ'],'visitors':['φιλοξενια'],'sodom':['σοδομα','λωτ'],
 'isaacborn':['ισαακ','σαρρα'],'hagar2':['παιδισκη'],'moriah':['ισαακ','αβρααμ'],'sarah':['πιστις'],'twins':['ιακωβ','ησαυ'],
 'birthright':['ησαυ'],'blessing':['ισαακ'],'bethel1':['αγγελος'],'shechem':['ιακωβ','συχαρ'],'rachel':['ραχηλ'],'sold':['ιωσηφ'],
 'pharaoh':['φαραω'],'sendsons':['ιακωβ','αιγυπτος'],'brothers2':['ιωσηφ'],'goshenmeet':['ιακωβ'],'ephraim':['ιακωβ'],
 'blessings':['ιουδα','ιουδας'],'jacobburied':['συχεμ'],'josephdies':['ιωσηφ']}

lines = ['# Patriarchs map — original-language check', '',
         'Hebrew: Westminster Leningrad Codex (OSHB morphhb), Strong\'s-number lemmas. Greek: SBLGNT (MorphGNT lemmas).',
         'English verse numbers are used on the map; Hebrew numbering differs in Genesis 31:55–32:32 and in several prophets and psalms, and is mapped automatically.', '']
problems = 0
lines.append('## Genesis passages (each person\'s route)'); lines.append('')
lines.append('| Person | Passage | Event | Place | Hebrew check |'); lines.append('|---|---|---|---|---|')
for person, items in tracks.items():
    for ref, hid in items:
        r = parse(ref)
        vids = heb_range('Gen', *r) if r else []
        if not vids or any(v not in heb for v in vids):
            lines.append('| %s | Gen %s | %s | %s | **MISSING verses** |' % (person, ref, hid, H.get(hid))); problems += 1; continue
        place = H[hid]; want = PLACE.get(place, [])
        found = set().union(*(heb[v] for v in vids))
        hit = [w for w in want if w in found]
        if hit: res = 'OK — place named (H%s)' % hit[0]
        elif hid in AT:
            av = heb_range('Gen', *parse(AT[hid])); ah = [w for w in want if any(w in heb[v] for v in av)]
            if ah: res = 'OK — place named in context, Gen %s (H%s)' % (AT[hid], ah[0]) + ('; not named for this event itself' if hid in notes and 'not named' in notes[hid] else '')
            else: res = '**place not found at Gen %s**' % AT[hid]; problems += 1
        else: res = '**place not found in passage**'; problems += 1
        lines.append('| %s | Gen %s | %s | %s | %s (%d verses) |' % (person, ref, hid, place, res, len(vids)))
lines.append(''); lines.append('## Other references'); lines.append('')
lines.append('| Reference | Event | Check |'); lines.append('|---|---|---|')
for ref, hid in other:
    m = re.match(r'^(.*?) (\d+(?::\d+(?:-\d+)?)?)$', ref)
    book, rr = m.group(1), m.group(2)
    if book in NT:
        r = parse(rr) if ':' in rr else (1, int(rr), 1, int(rr))
        keys = ['%s%02d%02d' % (NT[book], c, v) for c in range(r[0], r[2] + 1) for v in range(1, 200)
                if '%s%02d%02d' % (NT[book], c, v) in gnt and not (c == r[0] and v < r[1]) and not (c == r[2] and v > r[3])]
        if not keys: lines.append('| %s | %s | **MISSING in Greek NT** |' % (ref, hid)); problems += 1; continue
        words = set().union(*(gnt[k] for k in keys)); want = KEY_NT.get(hid, [])
        hit = [w for w in want if w in words]
        res = 'OK — Greek %s' % hit[0] if hit else ('exists (%d verses)' % len(keys) if not want else '**key word %s not found**' % want)
        if want and not hit: problems += 1
        lines.append('| %s | %s | %s |' % (ref, hid, res))
    else:
        r = parse(rr); vids = heb_range(OTB[book], *r)
        if not vids or any(v not in heb for v in vids): lines.append('| %s | %s | **MISSING in Hebrew** |' % (ref, hid)); problems += 1; continue
        found = set().union(*(heb[v] for v in vids)); want = KEY_OT.get(hid, [])
        hit = [w for w in want if w in found]
        hv = vids[0] if len(vids) == 1 else vids[0] + '–' + vids[-1].split('.')[-1]
        heb_note = '' if vids[0].split('.', 1)[1] == '%d.%d' % (r[0], r[1]) else ' (Hebrew %s)' % hv
        res = ('OK — Hebrew H%s' % hit[0] if hit else 'exists') if (hit or not want) else '**key word %s not found**' % want
        if want and not hit: problems += 1
        lines.append('| %s | %s | %s%s |' % (ref, hid, res, heb_note))
lines.append(''); lines.append('**Problems: %d**' % problems)
open(out_path, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
print('problems:', problems)

"""Shared by coverage.py and other-people.py: book names, and every verse of the Bible read from the Hebrew (OSHB)
and Greek (MorphGNT) texts, keyed by English book name, chapter and verse."""
import os, re, unicodedata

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

def read(hb_dir, gnt_dir):
    """Returns (VERSES, WORDS, Hebrew verses read, Greek verses read)."""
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
    return VERSES, WORDS, read_heb, read_gnt

def show(key):
    b, c, v = key
    if v == 0: return '%s %d heading' % (b, c)
    return ('%s %d' % (b, v)) if b in ONE_CHAPTER else ('%s %d:%d' % (b, c, v))


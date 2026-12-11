"""Verse-by-verse check of the Greek NT (SBLGNT/MorphGNT) against the map data (data.js)."""
import sys, os, re, collections
gnt_dir, data_js, out_path = sys.argv[1], sys.argv[2], sys.argv[3]

BOOK = {'Mt':'mt','Mk':'mk','Lk':'lk','Jn':'jn'}
verses = collections.OrderedDict()   # (book, ch, v) -> list of (word, lemma)
order = []
for fn in sorted(os.listdir(gnt_dir)):
    bk = fn.split('-')[1]
    for line in open(os.path.join(gnt_dir, fn), encoding='utf-8'):
        p = line.split()
        if len(p) < 7: continue
        key = (bk, int(p[0][2:4]), int(p[0][4:6]))
        if key not in verses: verses[key] = []; order.append(key)
        verses[key].append((p[3], p[6]))

PLACE_LEMMAS = {
 'Γαλιλαία':'galilee','Γαλιλαῖος':'galilee','Ἱεροσόλυμα':'jerusalem','Ἰερουσαλήμ':'jerusalem','Ἱεροσολυμίτης':'jerusalem',
 'Βηθλέεμ':'bethlehem','Ναζαρά':'nazareth','Ναζαρέθ':'nazareth','Ναζαρέτ':'nazareth','Καφαρναούμ':'capernaum','Κανά':'cana',
 'Ναΐν':'nain','Βηθσαϊδά':'bethsaida','Βηθσαϊδάν':'bethsaida','Χοραζίν':'chorazin','Γεννησαρέτ':'gennesaret','Μαγαδάν':'magdala',
 'Δαλμανουθά':'magdala','Μαγδαληνή':'magdala','Τύρος':'tyre','Σιδών':'sidon','Συροφοινίκισσα':'tyre','Δεκάπολις':'decapolis',
 'Καισάρεια':'caesarea','Ἰεριχώ':'jericho','Βηθανία':'bethany','Βηθφαγή':'bethphage','Γεθσημανί':'gethsemane','Γολγοθᾶ':'golgotha',
 'Ἐμμαοῦς':'emmaus','Ἐφραίμ':'ephraim','Αἴγυπτος':'egypt','Ἰορδάνης':'jordan','Γαδαρηνός':'kursi','Γερασηνός':'kursi',
 'Τιβεριάς':'sea','Κεδρών':'gethsemane','Σιλωάμ':'siloam','Βηθεσδά':'bethesda','Γαββαθα':'praetorium','Ἁριμαθαία':'arimathea',
 'Ἰδουμαία':'idumea','Σαμάρεια':'samaria','Σαμαρίτης':'samaria','Σαμαρῖτις':'samaria','Συχάρ':'sychar','Ἰουδαία':'judea',
 'Δαμασκός':'damascus','Κόρινθος':'corinth','Πάτμος':'patmos','Σιών':'zion','Αἰνών':'aenon','Ῥαμά':'ramah','Φοινίκη':'phoenicia',
 'Συρία':'syria','Ἰόππη':'joppa','Λύδδα':'lydda','Σάρεπτα':'sarepta','Σινᾶ':'sinai','Ἁκελδαμάχ':'akeldama','Ἐλαιών':'mtolives',
}
FEATURE_LEMMAS = {'θάλασσα':'sea','λίμνη':'lake','ὄρος':'mountain','ἔρημος':'wilderness','πλοῖον':'boat','ἱερόν':'temple',
 'πέραν':'across','ἐλαία':'olives','ἐλαιών':'mtolives','πραιτώριον':'praetorium','κρανίον':'golgotha','κῆπος':'garden',
 'μνημεῖον':'tomb','μνῆμα':'tomb','στοά':'porch','συναγωγή':'synagogue','κώμη':'village','πόλις':'city','ἀνάγαιον':'upper room','ὑπερῷον':'upper room','αὐλή':'courtyard'}
JESUS = {'Ἰησοῦς','κύριος','Χριστός'}
APPEAR = {'ὁράω','ὅραμα','ὀπτασία','φαίνω','ἐφίστημι','παρίστημι','ἐμφανίζω','φανερόω','ἀποκάλυψις'}

# ---- read map data ----
js = open(data_js, encoding='utf-8').read()
gos = {}
for k in ['mk','mt','lk','jn']:
    m = re.search(r'\n %s:\[(.*?)\n \]' % k, js, re.S)
    gos[k] = re.findall(r'\["([^"]+)","(\w+)"', m.group(1))
def rng(r):
    m = re.match(r'^(\d+):(\d+)[a-z]?(?:-(?:(\d+):)?(\d+)[a-z]?)?$', r)
    c1, v1 = int(m.group(1)), int(m.group(2)); c2 = int(m.group(3)) if m.group(3) else c1; v2 = int(m.group(4)) if m.group(4) else v1
    return (c1, v1), (c2, v2)
other_refs = re.findall(r'\n \["([^"]+)","(\w+)","', js[js.index('const OTHER'):js.index('const GEO')])

out = open(out_path, 'w', encoding='utf-8')
W = lambda s='': out.write(s + '\n')
W('GREEK NEW TESTAMENT CHECK (SBLGNT / MorphGNT lemmas)')
W('Total verses read: %d' % len(verses))

for bk, key in BOOK.items():
    ranges = [rng(r) for r, h in gos[key]]
    covered = lambda c, v: any(a <= (c, v) <= b for a, b in ranges)
    keys = [k for k in order if k[0] == bk]
    W('\n==== %s: %d verses, %d entries in map ====' % (bk, len(keys), len(gos[key])))
    # gaps
    gaps, run = [], None
    for k in keys:
        if not covered(k[1], k[2]):
            if run and run[1] == prev: run[1] = (k[1], k[2])
            else: run = [(k[1], k[2]), (k[1], k[2])]; gaps.append(run)
        prev = (k[1], k[2])
    W('Verse ranges not covered by any map entry:')
    W('  ' + ', '.join('%d:%d' % a + ('' if a == b else '-' + ('%d:%d' % b if b[0] != a[0] else str(b[1]))) for a, b in gaps))
    W('Uncovered verses that name a place or setting:')
    for k in keys:
        if covered(k[1], k[2]): continue
        lem = [l for w, l in verses[k]]
        hits = sorted({PLACE_LEMMAS[l] for l in lem if l in PLACE_LEMMAS} | {FEATURE_LEMMAS[l] for l in lem if l in FEATURE_LEMMAS})
        if hits:
            j = 'J' if 'Ἰησοῦς' in lem else ' '
            W('  %s %d:%d [%s] %s' % (j, k[1], k[2], ','.join(hits), ' '.join(w for w, l in verses[k])[:150]))
    # inverse: is the mapped place named in the passage (or the 3 verses before)?
    W('Entries whose place name does not appear in the passage (place inferred from context - review):')
    hmap = dict(re.findall(r'\{id:"(\w+)",p:"(\w+)"', js))
    for (r, h), (a, b) in zip(gos[key], ranges):
        seg = re.search(r'\["%s","%s"(,\{[^}]*\})?\]' % (re.escape(r), h), js)
        place = hmap[h]
        if seg and seg.group(1):
            pm = re.search(r'p:"(\w+)"', seg.group(1)); place = pm.group(1) if pm else place
        names = set()
        for k in keys:
            if (a[0], a[1] - 3) <= (k[1], k[2]) <= b:
                for w, l in verses[k]:
                    if l in PLACE_LEMMAS: names.add(PLACE_LEMMAS[l])
                    if l in FEATURE_LEMMAS: names.add(FEATURE_LEMMAS[l])
        alias = {'shore':{'sea','lake'}, 'sea':{'sea','lake','boat'}, 'temple':{'temple','jerusalem','porch'}, 'mtolives':{'mtolives','olives','mountain'},
                 'mtbeatitudes':{'mountain'}, 'transfig':{'mountain'}, 'wilderness':{'wilderness'}, 'bethabara':{'jordan','bethany','across'},
                 'kursi':{'kursi'}, 'feed5000':{'bethsaida','wilderness','sea'}, 'golgotha':{'golgotha','tomb','garden'}, 'upperroom':{'upper room','city','jerusalem'},
                 'praetorium':{'praetorium'}, 'perea':{'jordan','across','judea'}, 'decapolis':{'decapolis','sea','mountain'}, 'galilee':{'galilee','synagogue','village','city'},
                 'gennesaret':{'gennesaret'}, 'praymount':{'mountain'}, 'boatmeet':{'sea','boat'}, 'caiaphas':{'courtyard'}, 'annas':{'courtyard'}, 'samvillage':{'samaria','village'}, 'samaria':{'samaria'},
                 'judeacountry':{'judea'}, 'border':{'samaria','galilee'}, 'galileemtn':{'galilee','mountain'}, 'hasmonean':{'jerusalem'}, 'judea':set(), 'einkarem':{'judea','city'}}
        want = alias.get(place, {place})
        if not (want & names):
            W('  %-12s %-14s -> %-13s found nearby: %s' % (r, h, place, ','.join(sorted(names)) or '-'))

# ---- Acts .. Revelation: Jesus + place / appearance ----
W('\n==== Acts - Revelation: verses naming Jesus/Lord/Christ together with a place or an appearance word ====')
for k in order:
    if k[0] in BOOK: continue
    lem = [l for w, l in verses[k]]
    if not (JESUS & set(lem)): continue
    pl = sorted({PLACE_LEMMAS[l] for l in lem if l in PLACE_LEMMAS})
    ap = sorted({l for l in lem if l in APPEAR})
    if pl or ap:
        W('  %s %d:%d [%s|%s] %s' % (k[0], k[1], k[2], ','.join(pl), ','.join(ap), ' '.join(w for w, l in verses[k])[:160]))
out.close()
print('ok')

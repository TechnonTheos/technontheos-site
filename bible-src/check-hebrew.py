"""Check the Old Testament references against the Hebrew/Aramaic text (Westminster Leningrad Codex, OSHB morphhb)."""
import sys, os, re, collections
hb_dir, out_path = sys.argv[1], sys.argv[2]
verses = {}      # 'Mic.5.1' -> (strongs set, text)
kjv2heb = {}     # 'Mic.5.2' -> 'Mic.5.1'
for fn in sorted(os.listdir(hb_dir)):
    xml = open(os.path.join(hb_dir, fn), encoding='utf-8').read()
    for m in re.finditer(r'<verse osisID="([^"]+)">(.*?)</verse>', xml, re.S):
        vid, body = m.group(1), m.group(2)
        strongs = set(int(x) for l in re.findall(r'lemma="([^"]*)"', body) for x in re.findall(r'\d+', l))
        words = re.findall(r'<w [^>]*>([^<]*)</w>', body)
        text = ' '.join(w.replace('/', '') for w in words)
        verses[vid] = (strongs, text)
        for k in re.findall(r'<note>KJV:([^<]+)</note>', body):
            kjv2heb[k] = vid
print('Hebrew verses:', len(verses))

BK = {'Gen':'Gen','Exod':'Exod','Num':'Num','Deut':'Deut','2Sam':'2Sam','Ps':'Ps','Isa':'Isa','Jer':'Jer','Dan':'Dan','Hos':'Hos','Jonah':'Jonah','Mic':'Mic','Hag':'Hag','Zech':'Zech','Mal':'Mal'}
CHECKS = [  # English ref, expected Strong's numbers, what they mean
 ('Gen.3.15',[2233,5175],'seed, serpent'), ('Gen.14.18',[4442,8004],'Melchizedek, Salem'), ('Gen.22.2',[4179],'Moriah'),
 ('Gen.22.18',[2233],'seed'), ('Gen.49.10',[3063,7886],'Judah, Shiloh'), ('Exod.12.46',[6106,7665],'bone, break'),
 ('Exod.16.15',[4478],'manna'), ('Exod.17.6',[6697,2722],'rock, Horeb'), ('Num.21.9',[5175,5178],'serpent, bronze'),
 ('Deut.18.15',[5030],'prophet'), ('2Sam.7.13',[3678],'throne'), ('Ps.2.6',[6726],'Zion'), ('Ps.110.2',[6726],'Zion'),
 ('Ps.110.4',[4442],'Melchizedek'), ('Ps.22.16',[3738],'pierced (karah)'), ('Ps.69.9',[7068,1004],'zeal, house'),
 ('Ps.118.26',[1288,935],'blessed, comes'), ('Isa.6.1',[1964],'temple'), ('Isa.7.14',[5959,6005],'virgin, Immanuel'),
 ('Isa.9.1',[1551,2074,5321],'Galilee, Zebulun, Naphtali'), ('Isa.9.2',[216],'light'), ('Isa.11.1',[5342],'branch (netzer)'),
 ('Isa.40.3',[4057],'wilderness'), ('Isa.53.5',[2490],'pierced/wounded'), ('Isa.53.9',[6223,6913],'rich, grave'),
 ('Isa.56.7',[8605,1004],'prayer, house'), ('Isa.61.1',[1319],'good news'), ('Jer.7.11',[6530],'robbers'),
 ('Jer.23.5',[6780],'Branch'), ('Jer.31.15',[7414,7354],'Ramah, Rachel'), ('Jer.31.31',[2319,1285],'new, covenant'),
 ('Dan.7.13',[1247,606],'son of man (Aramaic)'), ('Dan.9.25',[4899,3389],'anointed, Jerusalem'), ('Hos.11.1',[4714,1121],'Egypt, son'),
 ('Jonah.1.17',[1709],'great fish'), ('Mic.5.2',[1035,672],'Bethlehem, Ephrathah'), ('Hag.2.7',[1004],'house'),
 ('Zech.3.8',[6780],'Branch'), ('Zech.6.12',[6780,1964],'Branch, temple'), ('Zech.9.9',[6726,2543],'Zion, donkey'),
 ('Zech.11.13',[3335,3701],'potter, silver'), ('Zech.12.10',[1856],'pierced'), ('Zech.13.7',[7462],'shepherd'),
 ('Zech.14.4',[2132,2022],'Olives, mount'), ('Mal.3.1',[1964],'temple'), ('Mal.4.5',[452],'Elijah'),
]
out = open(out_path, 'w', encoding='utf-8')
W = lambda s='': out.write(s + '\n')
W('HEBREW / ARAMAIC OLD TESTAMENT CHECK (Westminster Leningrad Codex, OSHB lemmas = Strong\'s numbers)')
for eng, want, meaning in CHECKS:
    heb = kjv2heb.get(eng, eng)
    if heb not in verses: W('  %-11s NOT FOUND' % eng); continue
    s, t = verses[heb]
    miss = [w for w in want if w not in s]
    W('  %-11s = Hebrew %-11s %s  [%s]%s' % (eng, heb, 'OK ' if not miss else 'CHECK', meaning,
      '' if not miss else '  missing %s' % miss))
    if miss: W('       ' + t[:200])

def scan(title, pred):
    hits = [v for v, (s, t) in verses.items() if pred(s)]
    W('\n%s: %d verses' % (title, len(hits)))
    W('  ' + ', '.join(hits))
W('\n---- Whole-OT scans for places tied to Jesus ----')
scan('Bethlehem (1035)', lambda s: 1035 in s)
scan('Galilee (1551)', lambda s: 1551 in s)
scan('Mount of Olives (2132 olives + 2022 mount)', lambda s: 2132 in s and 2022 in s)
scan('Ephrathah (672)', lambda s: 672 in s)
scan('Zion (6726) + king (4428)', lambda s: 6726 in s and 4428 in s)
scan('Egypt (4714) + my son (1121) + called (7121)', lambda s: 4714 in s and 1121 in s and 7121 in s)
scan('Branch: netzer (5342) or tsemach (6780)', lambda s: 5342 in s or 6780 in s)
scan('Ramah (7414) + Rachel (7354)', lambda s: 7414 in s and 7354 in s)
scan('Moriah (4179)', lambda s: 4179 in s)
scan('Melchizedek (4442)', lambda s: 4442 in s)
out.close()
print('ok')

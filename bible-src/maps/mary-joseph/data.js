/* ============================================================
   DATA — Mary and Joseph map (Matthew 1–2, Luke 1–2, John 2 and 19, Mark 3, Acts 1)
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx | mtnctx | off | unk (location unknown: listed, not drawn)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   Two routes: Mary (from the annunciation to the upper room) and Joseph (from his dream to the boy Jesus in the temple,
   the last time he appears). Both follow the birth story together, harmonizing Luke and Matthew: the presentation in the
   temple, then the Magi in Bethlehem, the flight to Egypt, and the return to Nazareth.
   Positions match the Footsteps of Jesus map.
   ============================================================ */
const PLACES = {
  nazareth:["Nazareth",32.7019,35.2978,"town",1,"A small village in Lower Galilee, home of Mary and of Joseph (Luke 1:26–27; 2:4, 39)."],
  einkarem:["Hill country of Judea (trad. Ein Karem)",31.7680,35.1610,"site",2,"Mary “went with haste into the hill country, to a town of Judah” (Luke 1:39); the town is not named. Ein Karem, 7 km west of Jerusalem, is the traditional home of Zechariah and Elizabeth."],
  bethlehem:["Bethlehem",31.7054,35.2024,"town",1,"The town of David, about 9 km south of Jerusalem, where Joseph went to be registered “because he was of the house and lineage of David” (Luke 2:4)."],
  jerusalem:["Jerusalem",31.7778,35.2315,"town",1,"The holy city, “going up” from Galilee for the feasts (Luke 2:41–42)."],
  temple:["The temple",31.7782,35.2355,"site",2,"Herod's temple, still being rebuilt. Here Simeon and Anna met the child (Luke 2:22–38), and twelve years later his parents found him among the teachers (2:46)."],
  egypt:["Egypt",30.70,31.35,"area",1,"Matthew names no city. Many Jews lived in Egypt, two weeks' walk from Bethlehem beyond Herod's reach. Tradition traces the Holy Family through the Nile Delta to Heliopolis and Old Cairo."],
  cana:["Cana",32.7470,35.3390,"town",2,"Where Mary told the servants, “Do whatever he tells you” (John 2:5). Traditional site Kafr Kanna; many scholars favor Khirbet Qana, 8 km north."],
  capernaum:["Capernaum",32.8810,35.5750,"town",1,"Jesus' base on the Sea of Galilee; Mary and his brothers went down here with him after Cana (John 2:12)."],
  golgotha:["Golgotha",31.7785,35.2296,"site",2,"“Standing by the cross of Jesus were his mother and his mother's sister, Mary the wife of Clopas, and Mary Magdalene” (John 19:25). Traditional site: the Church of the Holy Sepulchre."],
  upperroom:["The upper room (trad.)",31.7718,35.2292,"site",2,"After the ascension the apostles devoted themselves to prayer in the upper room, “together with the women and Mary the mother of Jesus, and his brothers” (Acts 1:13–14). The house is not identified; the Cenacle on Mount Zion is the traditional site."],
  shechem:["Shechem (Sychar)",32.2135,35.2817,"ctx",3,"On the ridge road through Samaria."],
  jericho:["Jericho",31.8711,35.4439,"ctx",3,"On the Jordan Valley road that Galilean pilgrims often took to avoid Samaria."],
  gaza:["Gaza",31.5040,34.4640,"ctx",3,"The last town on the coast road before the desert crossing to Egypt."]
};

/* ============================================================
   NAMES — [Greek (New Testament), Hebrew or Aramaic, transliteration, meaning, source]
   ============================================================ */
const NAMES = {
  nazareth:["Ναζαρέτ","נָצְרַת","Natzrat","perhaps from netzer, 'branch' (Isa 11:1)","later"],
  einkarem:["ἡ ὀρεινή","עֵין כֶּרֶם","ʿEin Kerem","'spring of the vineyard'; Luke says 'the hill country'","later"],
  bethlehem:["Βηθλέεμ","בֵּית לֶחֶם","Beit Leḥem","'house of bread'","OT"],
  jerusalem:["Ἱεροσόλυμα / Ἰερουσαλήμ","יְרוּשָׁלִַם","Yerushalayim","","OT"],
  temple:["ἱερόν","בֵּית הַמִּקְדָּשׁ","Beit HaMiqdash","'house of the sanctuary'","later"],
  egypt:["Αἴγυπτος","מִצְרַיִם","Mitzrayim","","OT"],
  cana:["Κανά","קָנָה","Qanah","'reed'","later"],
  capernaum:["Καφαρναούμ","כְּפַר נַחוּם","Kefar Naḥum","'village of Nahum'","later"],
  golgotha:["Γολγοθᾶ / Κρανίον","גֻּלְגָּלְתָּא","Gulgalta (Aramaic)","'skull'","later"],
  upperroom:["ὑπερῷον","עֲלִיָּה","ʿAliyyah","'upper room' (Acts 1:13)","later"]
};

/* ============================================================
   H — events in time order: {id, p, t, n, m: places mentioned, at: where an unnamed place is named}
   ============================================================ */
const H = [
 /* ---- The announcement ---- */
 {id:"annunciation",p:"nazareth",t:"The angel Gabriel is sent to a city of Galilee named Nazareth, to a virgin betrothed to a man named Joseph, of the house of David; the virgin's name is Mary. “Greetings, O favored one, the Lord is with you … you will conceive in your womb and bear a son, and you shall call his name Jesus.” — “How will this be?” — “The Holy Spirit will come upon you … nothing will be impossible with God.” — “Behold, I am the servant of the Lord; let it be to me according to your word”"},
 {id:"elizabeth",p:"einkarem",t:"Mary goes with haste into the hill country, to a town of Judah, to her relative Elizabeth, six months pregnant. At her greeting the baby leaps in Elizabeth's womb: “Blessed are you among women, and blessed is the fruit of your womb!” Mary's song: “My soul magnifies the Lord, and my spirit rejoices in God my Savior … he has brought down the mighty from their thrones and exalted those of humble estate”"},
 {id:"home",p:"nazareth",t:"Mary stays with Elizabeth about three months and returns to her home",at:"Luke 1:26"},
 {id:"dream",p:"nazareth",t:"Before they come together Mary is found to be with child from the Holy Spirit. Joseph, a just man, resolves to divorce her quietly; an angel of the Lord appears to him in a dream: “Joseph, son of David, do not fear to take Mary as your wife … She will bear a son, and you shall call his name Jesus, for he will save his people from their sins.” He wakes and does as the angel commanded",at:"Luke 1:26"},
 /* ---- The birth in Bethlehem ---- */
 {id:"census",p:"bethlehem",t:"A decree goes out from Caesar Augustus that all the world should be registered. Joseph goes up from Nazareth in Galilee to Judea, to the city of David called Bethlehem, to be registered with Mary, his betrothed, who is with child",m:["nazareth"]},
 {id:"birth",p:"bethlehem",t:"While they are there, the time comes for her to give birth. She gives birth to her firstborn son, wraps him in swaddling cloths and lays him in a manger, “because there was no place for them in the inn”",at:"Luke 2:4"},
 {id:"shepherds",p:"bethlehem",t:"Shepherds out in the field keeping watch over their flock by night: “Unto you is born this day in the city of David a Savior, who is Christ the Lord … Glory to God in the highest.” They go with haste and find Mary and Joseph, and the baby lying in a manger. “Mary treasured up all these things, pondering them in her heart”"},
 {id:"presentation",p:"temple",t:"On the eighth day he is circumcised and named Jesus. After forty days they bring him up to Jerusalem to present him to the Lord, with the offering of the poor: a pair of turtledoves or two young pigeons. Simeon takes him in his arms — “Lord, now you are letting your servant depart in peace … for my eyes have seen your salvation” — and says to Mary, “A sword will pierce through your own soul also.” The prophetess Anna, eighty-four, gives thanks",m:["jerusalem"]},
 /* ---- The Magi and Egypt ---- */
 {id:"magi",p:"bethlehem",t:"Wise men from the east come to Jerusalem: “Where is he who has been born king of the Jews?” Herod is troubled; the scribes answer from Micah: “In Bethlehem of Judea.” The star goes before them to the place where the child is; they enter the house, see the child with Mary his mother, fall down and worship him, and offer gold, frankincense and myrrh. Warned in a dream, they go home another way",m:["jerusalem"]},
 {id:"egypt",p:"egypt",t:"An angel appears to Joseph in a dream: “Rise, take the child and his mother, and flee to Egypt, and remain there until I tell you, for Herod is about to search for the child, to destroy him.” He rises by night and departs. Herod kills all the male children in Bethlehem two years old and under. “Out of Egypt I called my son”",m:["bethlehem"]},
 {id:"nazarethreturn",p:"nazareth",t:"When Herod dies, an angel tells Joseph in a dream in Egypt to go to the land of Israel. Hearing that Archelaus reigns over Judea in place of his father, he is afraid to go there and withdraws to the district of Galilee, to a city called Nazareth. “And the child grew and became strong, filled with wisdom. And the favor of God was upon him”"},
 /* ---- Nazareth ---- */
 {id:"boyjesus",p:"temple",t:"Every year his parents go to Jerusalem at the Passover. When he is twelve, the boy stays behind; after a day's journey they look for him among their relatives, and after three days find him in the temple, sitting among the teachers. “Son, why have you treated us so? Your father and I have been searching for you in great distress.” — “Did you not know that I must be in my Father's house?” He goes down with them to Nazareth and is submissive to them; his mother treasures up all these things in her heart. This is the last time Joseph appears",m:["jerusalem","nazareth"]},
 /* ---- With Jesus in his ministry ---- */
 {id:"cana",p:"cana",t:"A wedding at Cana in Galilee; the mother of Jesus is there. “They have no wine.” — “Woman, what does this have to do with me? My hour has not yet come.” — “Do whatever he tells you.” Six stone water jars filled to the brim become the good wine: the first of his signs"},
 {id:"capernaum",p:"capernaum",t:"After this he goes down to Capernaum, with his mother and his brothers and his disciples, and they stay there for a few days"},
 {id:"family",p:"capernaum",t:"The crowd is so great that they cannot even eat; his family go out to seize him, saying, “He is out of his mind.” His mother and his brothers stand outside and call him. “Who are my mother and my brothers? … Whoever does the will of God, he is my brother and sister and mother”",at:"Mark 2:1"},
 /* ---- The cross and the upper room ---- */
 {id:"cross",p:"golgotha",t:"Standing by the cross of Jesus are his mother and his mother's sister, Mary the wife of Clopas, and Mary Magdalene. Seeing his mother and the disciple whom he loved standing nearby: “Woman, behold, your son!” — “Behold, your mother!” From that hour the disciple takes her to his own home",at:"John 19:17"},
 {id:"upperroom",p:"upperroom",t:"After the ascension the apostles return from the Mount of Olives to Jerusalem and go up to the upper room; all these with one accord devote themselves to prayer, together with the women and Mary the mother of Jesus, and his brothers. It is the last time Scripture names her",m:["jerusalem"]}
];

/* each person's own passages, in time order: [reference, event id]. Bare references are in the person's own book. */
const TRACKS = {
 mary:[
  ["1:26-38","annunciation"],["1:39-55","elizabeth"],["1:56","home"],["2:1-5","census"],["2:6-7","birth"],["2:8-20","shepherds"],
  ["2:21-38","presentation"],["Matt 2:1-12","magi"],["Matt 2:13-18","egypt"],["2:39-40","nazarethreturn"],["2:41-52","boyjesus"],
  ["John 2:1-11","cana"],["John 2:12","capernaum"],["Mark 3:20-35","family"],["John 19:25-27","cross"],["Acts 1:12-14","upperroom"]
 ],
 joseph:[
  ["1:18-25","dream"],["Luke 2:1-5","census"],["Luke 2:6-7","birth"],["Luke 2:8-20","shepherds"],["Luke 2:21-38","presentation"],
  ["2:1-12","magi"],["2:13-18","egypt"],["2:19-23","nazarethreturn"],["Luke 2:41-52","boyjesus"]
 ]
};

/* other Scripture about these events: [reference, event id, what it says] */
const OTHER = [
 ["Isaiah 7:14","dream","“Behold, the virgin shall conceive and bear a son, and shall call his name Immanuel” — quoted in Matthew 1:23"],
 ["1 Samuel 2:1-10","elizabeth","Hannah's song, which Mary's song echoes: “My heart exults in the LORD … He raises up the poor from the dust”"],
 ["Galatians 4:4-5","birth","“When the fullness of time had come, God sent forth his Son, born of woman, born under the law”"],
 ["Micah 5:2","magi","“But you, O Bethlehem Ephrathah … from you shall come forth for me one who is to be ruler in Israel” — quoted by the scribes to Herod"],
 ["Hosea 11:1","egypt","“Out of Egypt I called my son” — quoted in Matthew 2:15"],
 ["Jeremiah 31:15","egypt","“A voice is heard in Ramah … Rachel weeping for her children” — quoted for Herod's slaughter of the children of Bethlehem (Matthew 2:17–18)"],
 ["John 1:45-46","nazarethreturn","“Jesus of Nazareth, the son of Joseph.” — “Can anything good come out of Nazareth?”"],
 ["Matthew 13:54-56","family","In his hometown: “Is not this the carpenter's son? Is not his mother called Mary? And are not his brothers James and Joseph and Simon and Judas?”"],
 ["Acts 2:1-4","upperroom","On the day of Pentecost they were all together in one place, and they were all filled with the Holy Spirit"],
 ["Mark 6:1-3","family","In his hometown: Is not this the carpenter, the son of Mary?"],
 ["Luke 4:16-22","family","In the synagogue at Nazareth: Is not this Joseph's son?"],
 ["John 6:42","family","Is not this Jesus, the son of Joseph, whose father and mother we know?"]
];

/* ============================================================
   DATES — [year, "when" phrase]. BC(n) = the start of the year n BC; AD years are plain numbers.
   Herod the Great died in 4 BC, so Jesus was born before that, about 6–5 BC. The Passover visit at twelve is about AD 8;
   the ministry about AD 27–30.
   ============================================================ */
const BC = n => 1 - n;   // the start of the year n BC: BC(n)+0.0 … +0.99 runs through that year
const DATES = {
 annunciation:[BC(6)+0.2,"in the days of Herod, king of Judea (Luke 1:5)"], elizabeth:[BC(6)+0.22,"in the sixth month of Elizabeth's pregnancy (1:36)"],
 home:[BC(6)+0.47,"about three months later (1:56)"], dream:[BC(6)+0.5,""],
 census:[BC(5)+0.75,"the registration under Augustus (2:1)"], birth:[BC(5)+0.8,""], shepherds:[BC(5)+0.8,"that night (2:8)"],
 presentation:[BC(5)+0.91,"after forty days (2:22; Leviticus 12:2–4)"], magi:[BC(4)+0.05,"before Herod's death"], egypt:[BC(4)+0.08,""],
 nazarethreturn:[BC(4)+0.4,"after Herod died (2:19)"], boyjesus:[8.25,"when he was twelve (Luke 2:42)"],
 cana:[27.9,"the third day (John 2:1)"], capernaum:[27.92,""], family:[28.5,""], cross:[30.26,"the Passover"], upperroom:[30.36,"after the ascension (Acts 1:12)"]
};

/* periods used as headers in the Both together list: [first event id, title] */
const PERIODS = [
 ["annunciation","The announcement"],
 ["census","The birth in Bethlehem"],
 ["magi","The Magi and Egypt"],
 ["boyjesus","Nazareth"],
 ["cana","With Jesus in his ministry"],
 ["cross","The cross and the upper room"]
];

/* timeline bands: the birth years wide, the hidden years squeezed, the ministry */
function TIMELINE(minY, maxY){
  const segs=[{a:BC(6),b:BC(3),f:.45,name:'The birth'},{a:BC(3),b:27,f:.17,name:'Nazareth'},{a:27,b:31,f:.38,name:"Jesus' ministry"}];
  const ticks=[[BC(6),'6 BC'],[BC(5),'5 BC'],[BC(4),'4 BC'],[8,'AD 8'],[28,'AD 28'],[30,'AD 30']];
  return {segs, ticks};
}

/* ============================================================
   GEOGRAPHY — coastlines, lakes, rivers [lat, lon]
   ============================================================ */
const GEO = {
 sea:[
  [[30.80,30.40],[30.83,30.95],[31.20,29.90],[31.32,30.07],[31.45,30.36],[31.58,30.90],[31.52,31.84],[31.27,32.30],[31.07,32.60],[31.15,33.10],[31.13,33.80],[31.30,34.24],[31.52,34.43],[31.67,34.55],[32.05,34.75],[32.33,34.85],[32.50,34.89],[32.83,34.96],[32.92,35.07],[33.27,35.20],[33.56,35.37],[33.70,35.42],[33.70,30.40]],
  [[29.97,32.55],[29.60,32.36],[29.11,32.66],[28.36,33.08],[27.25,33.83],[26.60,33.95],[26.60,36.40],[27.35,35.69],[28.03,35.23],[28.40,34.80],[29.29,34.94],[29.53,35.00],[29.55,34.95],[29.49,34.90],[28.97,34.66],[28.49,34.51],[27.91,34.33],[27.73,34.25],[28.24,33.62],[28.90,33.18],[29.04,33.10],[29.59,32.70],[29.93,32.58]]
 ],
 lakes:[
  [[30.47,32.33],[30.40,32.40],[30.30,32.45],[30.22,32.47],[30.24,32.40],[30.33,32.34],[30.42,32.30]],
  [[31.770,35.535],[31.700,35.585],[31.500,35.585],[31.330,35.565],[31.250,35.490],[31.150,35.480],[31.040,35.440],[31.150,35.395],[31.350,35.395],[31.550,35.420],[31.720,35.480]],
  [[32.905,35.622],[32.870,35.650],[32.815,35.648],[32.755,35.635],[32.712,35.590],[32.720,35.560],[32.770,35.546],[32.830,35.520],[32.872,35.548],[32.890,35.598]]
 ],
 rivers:{
  nile:[[29.0,31.05],[29.5,31.2],[30.05,31.23],[30.2,31.15]],
  rosetta:[[30.2,31.15],[30.5,30.95],[30.8,30.75],[31.1,30.50],[31.45,30.36]],
  damietta:[[30.2,31.15],[30.5,31.2],[30.8,31.35],[31.1,31.55],[31.3,31.7],[31.52,31.84]],
  pelusiac:[[30.2,31.15],[30.45,31.45],[30.70,31.75],[30.85,32.05],[31.04,32.55]],
  jordanUpper:[[33.25,35.69],[33.20,35.645],[33.15,35.62],[33.115,35.61],[33.055,35.615],[32.95,35.635],[32.905,35.623]],
  jordanLower:[[32.709,35.573],[32.55,35.558],[32.40,35.553],[32.25,35.545],[32.10,35.535],[31.95,35.535],[31.84,35.540],[31.77,35.555]]
 },
 regions:[]
};

/* peoples and lands: [text, lat, lon, size] */
const REGION_LABELS = [
 ["GALILEE",32.85,35.30,1.0],["SAMARIA",32.25,35.15,0.9],["JUDEA",31.55,35.05,1.0],["IDUMEA",31.25,34.85,0.7],["PEREA",31.95,35.70,0.75],
 ["DECAPOLIS",32.55,35.80,0.7],["EGYPT",30.10,31.10,1.4],["SINAI",29.85,33.60,1.1],["NABATEA",30.80,35.60,0.8]
];
/* feature labels: [text, lat, lon, size, class, minZoom, rotation] */
const FEATURE_LABELS = [
 ["Mediterranean Sea",32.30,33.60,1.2,"sea",0,-70],["Sea of Galilee",32.82,35.60,0.7,"lake",300,0],["Dead Sea",31.50,35.49,0.7,"lake",250,-75],
 ["Jordan River",32.25,35.585,0.7,"lake",350,-85],["Nile",29.60,31.20,0.8,"lake",0,-80],["Gulf of Suez",29.30,32.70,0.7,"sea",0,-55],["Gulf of Aqaba",29.10,34.85,0.7,"sea",0,-70]
];

/* ============================================================
   ROADS — Roman-era routes (best guesses); points are place ids or [lat, lon]
   ============================================================ */
const ROADS = [
 {name:"Ridge road through Samaria",kind:"road",note:"The direct way from Galilee to Jerusalem, about three days: down into the Jezreel Valley, through the hills of Samaria by Shechem and Bethel.",pts:["nazareth",[32.6927,35.2993],[32.6847,35.3078],[32.6811,35.3044],[32.62,35.3],[32.46,35.3],[32.4228,35.2912],[32.3917,35.2682],[32.3664,35.2597],[32.3375,35.2418],[32.3332,35.2503],[32.33,35.25],[32.3177,35.2625],[32.3076,35.2582],[32.2446,35.2988],[32.228,35.2972],"shechem",[32.05,35.25],[31.93,35.24],[31.82,35.23],"jerusalem"]},
 {name:"Jordan Valley road",kind:"road",note:"The way Galilean pilgrims often took to avoid Samaria: down the Jordan Valley to Jericho, then up to Jerusalem.",pts:["nazareth",[32.69,35.3009],[32.6842,35.3094],[32.6856,35.3239],[32.6597,35.3947],[32.66,35.42],[32.5,35.5],[32.3,35.54],[32.1,35.53],[31.95,35.48],"jericho",[31.84,35.4],[31.82,35.33],[31.79,35.27],"jerusalem"]},
 {name:"Jerusalem to Bethlehem",kind:"road",note:"South along the ridge, about 9 km.",pts:["jerusalem",[31.74,35.22],"bethlehem"]},
 {name:"Jerusalem to the hill country (Ein Karem)",kind:"road",note:"",pts:["jerusalem",[31.77,35.19],"einkarem"]},
 {name:"Jerusalem: the city",kind:"street",note:"",pts:["upperroom","jerusalem","golgotha","temple"]},
 {name:"Bethlehem down to Gaza",kind:"road",note:"West through the Shephelah to the coast.",pts:["bethlehem",[31.66,35.05],[31.60,34.85],[31.55,34.65],"gaza"]},
 {name:"Coast road to Egypt",kind:"road",note:"The Way of the Sea along the coast by Raphia and Pelusium into the Nile Delta, about two weeks from Bethlehem.",pts:["gaza",[31.28,34.24],[31.13,33.8],[31.1282,33.7963],[31.1282,33.7882],[31.1212,33.7705],[31.1212,33.7625],[31.1185,33.7528],[31.1171,33.7045],[31.1143,33.6948],[31.1143,33.6513],[31.1101,33.6417],[31.1101,33.5611],[31.1087,33.5579],[31.1087,33.5305],[31.1046,33.5193],[31.1046,33.4049],[31.099,33.392],[31.0976,33.3824],[31.0851,33.3534],[31.0851,33.3373],[31.0782,33.3212],[31.0782,33.2922],[31.0754,33.2841],[31.0754,33.268],[31.0476,33.2004],[31.0476,33.1875],[31.0435,33.1778],[31.0435,33.1698],[31.0338,33.1472],[31.0338,33.1424],[31.05,33.1],[31.0333,33.057],[31.0333,33.0452],[31.0384,33.0275],[31.0394,32.737],[31.0363,32.7288],[31.0363,32.6898],[31.0404,32.6532],[31.04,32.55],[30.9636,32.3811],[30.9516,32.3437],[30.8953,32.2854],[30.8869,32.266],[30.8846,32.2425],[30.875,32.2203],[30.8726,32.1662],[30.851,32.0969],[30.85,32.05],[30.75,31.7],"egypt"]},
 {name:"Nazareth to Cana and Capernaum",kind:"road",note:"North-east over the hills of Lower Galilee and down to the lake.",pts:["nazareth",[32.72,35.32],"cana",[32.79,35.45],[32.84,35.52],[32.8421,35.5193],[32.8666,35.5355],[32.8688,35.5415],[32.8738,35.5475],[32.876,35.5595],[32.8817,35.5689],"capernaum"]}
];

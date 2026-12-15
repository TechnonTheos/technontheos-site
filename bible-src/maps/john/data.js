/* ============================================================
   DATA — John the apostle map (the Gospels, Acts, Galatians, Revelation)
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx | mtnctx | off | unk (location unknown: listed, not drawn)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   Two routes: John's life with Jesus and in the Jerusalem church, and Revelation — Patmos and the seven churches, in the
   order of the letters, which follows the circular road a messenger would take from Ephesus.
   Positions in Galilee and Jerusalem match the Footsteps of Jesus map.
   ============================================================ */
const PLACES = {
  // Galilee and Judea
  shore:["Lakeshore near Capernaum (Tabgha)",32.8730,35.5490,"site",1,"Jesus called James and John, the sons of Zebedee, mending their nets in the boat; they left their father with the hired servants and followed him (Mark 1:19–20)."],
  capernaum:["Capernaum",32.8810,35.5750,"town",1,"Jesus' base on the lake; Zebedee's fishing business worked here with Simon and Andrew (Luke 5:10)."],
  tabor:["Mount Tabor (traditional)",32.6866,35.3906,"mtn",2,"“A high mountain” of the transfiguration (Mark 9:2); Tabor by tradition, many prefer Hermon."],
  samvillage:["A Samaritan village (unnamed)",32.4607,35.3005,"site",2,"The village that would not receive Jesus on his way to Jerusalem (Luke 9:52–53). Not named; Ginae (Jenin), on the border of Galilee and Samaria where Josephus says Galilean pilgrims were once attacked, is shown."],
  jericho:["Jericho",31.8711,35.4439,"town",2,"On the road up to Jerusalem James and John asked to sit at Jesus' right and left in his glory (Mark 10:35–46)."],
  jerusalem:["Jerusalem",31.7778,35.2315,"town",1,"With Peter, John led the first church here; Paul called him one of its “pillars” (Galatians 2:9)."],
  olives:["Mount of Olives",31.7785,35.2445,"mtn",2,"Peter, James, John and Andrew asked Jesus privately about the temple's end (Mark 13:3)."],
  upperroom:["The upper room (trad.)",31.7718,35.2292,"site",2,"Peter and John prepared the Passover (Luke 22:8); “one of his disciples, whom Jesus loved,” reclined at his side (John 13:23). The house is not identified; the Cenacle on Mount Zion is the traditional site."],
  gethsemane:["Gethsemane",31.7795,35.2397,"site",2,"Jesus took Peter, James and John with him and began to be greatly distressed and troubled (Mark 14:33)."],
  golgotha:["Golgotha & the tomb (trad.)",31.7785,35.2296,"site",2,"“Woman, behold, your son!” (John 19:26). The disciple whom Jesus loved outran Peter to the tomb (20:4). Traditional site: the Church of the Holy Sepulchre."],
  temple:["The temple",31.7782,35.2355,"site",2,"Peter and John going up at the hour of prayer healed the lame man at the Beautiful Gate (Acts 3:1–10)."],
  samaria:["Samaria (Sebaste)",32.2760,35.1970,"town",2,"Peter and John prayed for the new believers of Samaria to receive the Holy Spirit (Acts 8:14–17) — the same John who once asked to call down fire on a Samaritan village."],
  // Asia
  patmos:["Patmos",37.3127,26.5469,"town",1,"A small rocky island off the coast of Asia: “I, John, your brother … was on the island called Patmos on account of the word of God and the testimony of Jesus” (Revelation 1:9). The Cave of the Apocalypse is shown by tradition above Skala."],
  ephesus:["Ephesus",37.9411,27.3419,"town",1,"“You have abandoned the love you had at first” (Revelation 2:4). Early tradition (Irenaeus) says John lived in Ephesus to old age; his tomb was venerated here."],
  smyrna:["Smyrna",38.4237,27.1428,"town",1,"İzmir. “Be faithful unto death, and I will give you the crown of life” (Revelation 2:10)."],
  pergamum:["Pergamum",39.1320,27.1840,"town",1,"“Where Satan's throne is” (Revelation 2:13) — a center of the imperial cult, with the great altar of Zeus."],
  thyatira:["Thyatira",38.9200,27.8400,"town",1,"Akhisar, a town of trade guilds; Lydia the seller of purple came from here (Acts 16:14). “That woman Jezebel” (Revelation 2:20)."],
  sardis:["Sardis",38.4881,28.0400,"town",1,"“You have the reputation of being alive, but you are dead” (Revelation 3:1)."],
  philadelphia:["Philadelphia",38.3500,28.5200,"town",1,"Alaşehir. “I have set before you an open door, which no one is able to shut” (Revelation 3:8)."],
  laodicea:["Laodicea",37.8358,29.1078,"town",1,"Rich banking city of the Lycus valley, fed by lukewarm water from distant springs: “Because you are lukewarm, and neither hot nor cold, I will spit you out of my mouth … Behold, I stand at the door and knock” (Revelation 3:16, 20)."]
};

/* ============================================================
   NAMES — [Greek (New Testament), Hebrew or Aramaic, transliteration, meaning, source]
   ============================================================ */
const NAMES = {
  shore:["θάλασσα τῆς Γαλιλαίας","יָם כִּנֶּרֶת","Yam Kinneret","the Sea of Galilee","OT"],
  capernaum:["Καφαρναούμ","כְּפַר נַחוּם","Kefar Naḥum","'village of Nahum'","later"],
  jerusalem:["Ἰερουσαλήμ / Ἱεροσόλυμα","יְרוּשָׁלִַם","Yerushalayim","","OT"],
  olives:["τὸ ὄρος τῶν ἐλαιῶν","הַר הַזֵּיתִים","Har ha-Zeitim","'the mountain of olives'","OT"],
  gethsemane:["Γεθσημανί","גַּת שְׁמָנִים","Gat Shemanim","'oil press'","later"],
  golgotha:["Γολγοθᾶ","גֻּלְגָּלְתָּא","Gulgalta (Aramaic)","'skull'","later"],
  patmos:["Πάτμος","","","","later"],
  ephesus:["Ἔφεσος","","","","later"],
  smyrna:["Σμύρνα","","","'myrrh'","later"],
  pergamum:["Πέργαμος","","","","later"],
  thyatira:["Θυάτειρα","","","","later"],
  sardis:["Σάρδεις","","","","later"],
  philadelphia:["Φιλαδέλφεια","","","'brotherly love'","later"],
  laodicea:["Λαοδίκεια","","","","later"]
};

/* ============================================================
   H — events in time order: {id, p, t, n, m: places mentioned, at: where an unnamed place is named}
   ============================================================ */
const H = [
 /* ---- Called by the lake ---- */
 {id:"calling",p:"shore",t:"Going on a little farther along the Sea of Galilee, Jesus sees James the son of Zebedee and John his brother, in their boat mending the nets. He calls them, and they leave their father Zebedee in the boat with the hired servants and follow him"},
 {id:"motherinlaw",p:"capernaum",t:"From the synagogue at Capernaum they enter the house of Simon and Andrew, with James and John; Simon's mother-in-law lies ill with a fever, and Jesus takes her by the hand and lifts her up",at:"Mark 1:21"},
 {id:"jairus",p:"capernaum",t:"Jairus, a ruler of the synagogue, begs Jesus to come to his dying daughter. Word comes that she has died. “Do not fear, only believe.” He allows no one to follow him except Peter and James and John the brother of James; taking the child by the hand: “Talitha cumi” (“Little girl, I say to you, arise”). She gets up and walks",n:"The town is not named; Capernaum, “his own city”, is likely (Matthew 9:1).",at:"Matthew 4:13"},
 {id:"transfig",p:"tabor",t:"Jesus takes with him Peter and James and John, and leads them up a high mountain by themselves; he is transfigured before them, his clothes radiant, intensely white. Elijah with Moses appears, talking with Jesus. A voice from the cloud: “This is my beloved Son; listen to him”"},
 /* ---- Toward Jerusalem ---- */
 {id:"exorcist",p:"capernaum",t:"In the house at Capernaum, after the disciples argue on the way about who is the greatest, John says: “Teacher, we saw someone casting out demons in your name, and we tried to stop him, because he was not following us.” — “Do not stop him, for no one who does a mighty work in my name will be able soon afterward to speak evil of me. For the one who is not against us is for us”",at:"9:33"},
 {id:"samvillage",p:"samvillage",t:"When the days draw near for him to be taken up, Jesus sets his face to go to Jerusalem; a village of the Samaritans will not receive him. James and John: “Lord, do you want us to tell fire to come down from heaven and consume them?” He turns and rebukes them, and they go on to another village"},
 {id:"request",p:"jericho",t:"On the road up to Jerusalem James and John come to him: “Grant us to sit, one at your right hand and one at your left, in your glory.” — “Are you able to drink the cup that I drink?” — “We are able.” — “Whoever would be great among you must be your servant … For even the Son of Man came not to be served but to serve, and to give his life as a ransom for many”",at:"Mark 10:46"},
 /* ---- The last days in Jerusalem ---- */
 {id:"olivet",p:"olives",t:"As he sits on the Mount of Olives opposite the temple, Peter and James and John and Andrew ask him privately: “Tell us, when will these things be, and what will be the sign?”"},
 {id:"prep",p:"upperroom",t:"Jesus sends Peter and John: “Go and prepare the Passover for us.” They find a man carrying a jar of water, and a large upper room furnished. At the supper the disciple whom Jesus loved reclines at his side: “Lord, who is it?”"},
 {id:"gethsemane",p:"gethsemane",t:"In Gethsemane he takes with him Peter and James and John, and begins to be greatly distressed and troubled: “My soul is very sorrowful, even to death. Remain here and watch.” Three times he finds them sleeping"},
 {id:"cross",p:"golgotha",t:"Standing by the cross are his mother and her sister, Mary the wife of Clopas, and Mary Magdalene. Jesus sees his mother and the disciple whom he loved standing nearby: “Woman, behold, your son!” — “Behold, your mother!” From that hour the disciple takes her to his own home",at:"John 19:17"},
 {id:"tomb",p:"golgotha",t:"Told the tomb is empty, Peter and the other disciple, the one whom Jesus loved, run together; the other disciple outruns Peter and reaches the tomb first, stoops and sees the linen cloths. Then he too goes in, “and he saw and believed”"},
 {id:"lake",p:"shore",t:"By the Sea of Tiberias the sons of Zebedee are among the seven who go fishing. At daybreak, 153 fish: the disciple whom Jesus loved says, “It is the Lord!” Peter asks, “Lord, what about this man?” — “If it is my will that he remain until I come, what is that to you?” “This is the disciple who is bearing witness about these things, and who has written these things”"},
 /* ---- In Jerusalem ---- */
 {id:"upperroom",p:"upperroom",t:"After the ascension the apostles return from the Mount of Olives to Jerusalem and go up to the upper room where they are staying: Peter and John and James and Andrew, and the rest. All these with one accord devote themselves to prayer, together with the women and Mary the mother of Jesus, and his brothers",m:["olives"]},
 {id:"temple",p:"temple",t:"Peter and John go up to the temple at the hour of prayer. At the Beautiful Gate a man lame from birth asks for alms. Peter, with John, directs his gaze at him: “Look at us … In the name of Jesus Christ of Nazareth, rise up and walk!” He clings to Peter and John in Solomon's Portico"},
 {id:"council",p:"jerusalem",t:"Arrested and brought before the rulers in Jerusalem: “Whether it is right in the sight of God to listen to you rather than to God, you must judge, for we cannot but speak of what we have seen and heard.” The council sees the boldness of Peter and John and recognizes that they had been with Jesus"},
 {id:"samaria",p:"samaria",t:"The apostles in Jerusalem hear that Samaria has received the word of God and send Peter and John, who pray for them to receive the Holy Spirit. Returning to Jerusalem, they preach the gospel to many villages of the Samaritans"},
 {id:"pillar",p:"jerusalem",t:"Fourteen years after his conversion Paul goes up to Jerusalem: “James and Cephas and John, who seemed to be pillars, perceived the grace that was given to me, they gave the right hand of fellowship to Barnabas and me, that we should go to the Gentiles and they to the circumcised”",at:"Gal 2:1"},
 /* ---- Patmos ---- */
 {id:"patmos",p:"patmos",t:"“I, John, your brother and partner in the tribulation and the kingdom and the patient endurance that are in Jesus, was on the island called Patmos on account of the word of God and the testimony of Jesus. I was in the Spirit on the Lord's day.” A loud voice like a trumpet: “Write what you see in a book and send it to the seven churches.” One like a son of man among seven golden lampstands: “Fear not, I am the first and the last, and the living one. I died, and behold I am alive forevermore”"},
 /* ---- The seven churches ---- */
 {id:"ephesus",p:"ephesus",t:"To Ephesus: “I know your works, your toil and your patient endurance … But I have this against you, that you have abandoned the love you had at first. Remember therefore from where you have fallen; repent”"},
 {id:"smyrna",p:"smyrna",t:"To Smyrna: “I know your tribulation and your poverty (but you are rich) … Do not fear what you are about to suffer … Be faithful unto death, and I will give you the crown of life”"},
 {id:"pergamum",p:"pergamum",t:"To Pergamum: “I know where you dwell, where Satan's throne is. Yet you hold fast my name … even in the days of Antipas my faithful witness, who was killed among you … To the one who conquers I will give some of the hidden manna, and a white stone, with a new name written on the stone”"},
 {id:"thyatira",p:"thyatira",t:"To Thyatira: “I know your works, your love and faith and service and patient endurance, and that your latter works exceed the first. But I have this against you, that you tolerate that woman Jezebel … I will give him the morning star”"},
 {id:"sardis",p:"sardis",t:"To Sardis: “I know your works. You have the reputation of being alive, but you are dead. Wake up, and strengthen what remains … Yet you have still a few names in Sardis, people who have not soiled their garments”"},
 {id:"philadelphia",p:"philadelphia",t:"To Philadelphia: “Behold, I have set before you an open door, which no one is able to shut. I know that you have but little power, and yet you have kept my word and have not denied my name … I am coming soon. Hold fast what you have”"},
 {id:"laodicea",p:"laodicea",t:"To Laodicea: “I know your works: you are neither cold nor hot … because you are lukewarm, I will spit you out of my mouth. For you say, I am rich … not realizing that you are wretched, pitiable, poor, blind, and naked … Behold, I stand at the door and knock. If anyone hears my voice and opens the door, I will come in to him and eat with him, and he with me”"}
];

/* each route's passages, in time order: [reference, event id]. Bare references are in the route's own book. */
const TRACKS = {
 life:[
  ["1:16-20","calling"],["1:29-31","motherinlaw"],["5:21-43","jairus"],["9:2-8","transfig"],["9:38-41","exorcist"],["Luke 9:51-56","samvillage"],["10:35-45","request"],["13:1-4","olivet"],
  ["Luke 22:7-13","prep"],["14:32-42","gethsemane"],["John 19:25-27","cross"],["John 20:1-10","tomb"],["John 21:1-24","lake"],
  ["Acts 1:12-14","upperroom"],["Acts 3:1-11","temple"],["Acts 4:1-22","council"],["Acts 8:14-25","samaria"],["Gal 2:9","pillar"]
 ],
 rev:[
  ["1:9-20","patmos"],["2:1-7","ephesus"],["2:8-11","smyrna"],["2:12-17","pergamum"],["2:18-29","thyatira"],["3:1-6","sardis"],
  ["3:7-13","philadelphia"],["3:14-22","laodicea"]
 ]
};

/* other Scripture about these events: [reference, event id, what it says] */
const OTHER = [
 ["Mark 3:17","calling","“James the son of Zebedee and John the brother of James (to whom he gave the name Boanerges, that is, Sons of Thunder)”"],
 ["John 13:23-25","prep","“One of his disciples, whom Jesus loved, was reclining at table at Jesus' side”"],
 ["1 John 1:1-3","tomb","“That which was from the beginning, which we have heard, which we have seen with our eyes, which we looked upon and have touched with our hands, concerning the word of life”"],
 ["Acts 12:1-2","pillar","Herod the king “killed James the brother of John with the sword” — the first of the apostles to die, as Jesus had said they would drink his cup"],
 ["Daniel 7:13-14","patmos","“With the clouds of heaven there came one like a son of man … and to him was given dominion” — echoed in John's vision"],
 ["Revelation 21:1-4","laodicea","“I saw a new heaven and a new earth … the holy city, new Jerusalem, coming down out of heaven from God … He will wipe away every tear from their eyes”"],
 ["Revelation 22:20","laodicea","“He who testifies to these things says, ‘Surely I am coming soon.’ Amen. Come, Lord Jesus!”"],
 ["Matthew 4:21-22","calling","James son of Zebedee and John his brother, in the boat with their father, mending their nets"],
 ["Luke 5:10","calling","James and John, sons of Zebedee, partners with Simon"],
 ["Matthew 17:1-8","transfig","He takes Peter, James and John his brother up a high mountain"],
 ["Luke 9:28-36","transfig","He takes Peter, John and James up the mountain to pray"],
 ["Matthew 20:20-28","request","The mother of the sons of Zebedee asks for her sons to sit at his right and left"],
 ["Matthew 26:36-46","gethsemane","He takes Peter and the two sons of Zebedee"],
 ["Luke 8:49-56","jairus","He allows no one to enter with him except Peter and John and James, and the child's father and mother"],
 ["Luke 9:49-50","exorcist","John answered: Master, we saw someone casting out demons in your name, and we tried to stop him"]
];

/* ============================================================
   DATES — [year, "when" phrase]. AD years are plain numbers; the Gospel and Acts years follow the Jesus, Peter and Paul maps.
   Revelation is usually dated about AD 95, late in the reign of Domitian (Irenaeus, Against Heresies 5.30.3); some date it near 68.
   ============================================================ */
const BC = n => 1 - n;
const DATES = {
 calling:[27.3,""], motherinlaw:[27.35,"a Sabbath (Mark 1:21)"], jairus:[27.7,""], transfig:[28.62,""], exorcist:[28.64,"in the house at Capernaum (Mark 9:33)"], samvillage:[29.75,"setting his face to Jerusalem (Luke 9:51)"],
 request:[30.24,"on the road up to Jerusalem (Mark 10:32)"], olivet:[30.262,"Tuesday"], prep:[30.264,"Thursday"], gethsemane:[30.2645,"that night"],
 cross:[30.2675,"Friday"], tomb:[30.27,"the first day of the week"], lake:[30.3,"after the resurrection"], upperroom:[30.36,"after the ascension"], temple:[30.5,""], council:[30.55,""],
 samaria:[34.0,""], pillar:[48.9,"fourteen years after Paul's conversion (Galatians 2:1)"],
 patmos:[95.0,"the Lord's day, under Domitian (tradition)"], ephesus:[95.02,""], smyrna:[95.03,""], pergamum:[95.04,""], thyatira:[95.05,""],
 sardis:[95.06,""], philadelphia:[95.07,""], laodicea:[95.08,""]
};

/* periods used as headers in the Both together list: [first event id, title] */
const PERIODS = [
 ["calling","Called by the lake"],
 ["samvillage","Toward Jerusalem"],
 ["olivet","The last days in Jerusalem"],
 ["lake","After the resurrection"],
 ["temple","In the Jerusalem church"],
 ["patmos","Patmos"],
 ["ephesus","The seven churches"]
];

/* timeline bands */
function TIMELINE(minY, maxY){
  const segs=[{a:27,b:30.25,f:.3,name:'With Jesus'},{a:30.25,b:30.45,f:.12,name:'The cross'},{a:30.45,b:50,f:.22,name:'Jerusalem'},{a:50,b:94.9,f:.1,name:'Ephesus (tradition)'},{a:94.9,b:95.2,f:.26,name:'Revelation'}];
  const ticks=[[27.3,'AD 27'],[30.27,'AD 30'],[34,'AD 34'],[48.9,'AD 49'],[95,'c. AD 95']];
  return {segs, ticks};
}

/* the sea: to Patmos, and the letter carried to the mainland */
const LAKESIDE = ["jerusalem","patmos","ephesus"];
const BOAT_ARRIVALS = ["patmos","ephesus"];
const BOAT_NOTE = "By sea. How and when John came to Patmos is not said; early tradition says he was banished there.";

/* ============================================================
   GEOGRAPHY — a rough sea outline (used only when the relief cannot be drawn; the relief shows the true coasts)
   ============================================================ */
const GEO = {
 sea:[[[30.9,25.0],[30.9,32.4],[31.13,33.80],[31.52,34.43],[32.05,34.75],[32.83,34.96],[33.27,35.20],[33.90,35.48],[34.45,35.82],[35.52,35.77],[36.20,35.95],[36.58,36.17],[36.70,35.20],
   [36.20,33.90],[36.15,32.50],[36.60,30.60],[36.30,29.30],[36.70,27.80],[37.50,27.20],[38.40,26.30],[39.30,26.20],[40.00,26.10],[40.2,25.0]]],
 lakes:[
  [[32.905,35.622],[32.870,35.650],[32.815,35.648],[32.755,35.635],[32.712,35.590],[32.720,35.560],[32.770,35.546],[32.830,35.520],[32.872,35.548],[32.890,35.598]],
  [[31.770,35.535],[31.700,35.585],[31.500,35.585],[31.330,35.565],[31.250,35.490],[31.150,35.480],[31.040,35.440],[31.150,35.395],[31.350,35.395],[31.550,35.420],[31.720,35.480]]
 ],
 rivers:{
  jordanUpper:[[33.25,35.69],[33.20,35.645],[33.15,35.62],[33.115,35.61],[33.055,35.615],[32.95,35.635],[32.905,35.623]],
  jordanLower:[[32.709,35.573],[32.55,35.558],[32.40,35.553],[32.25,35.545],[32.10,35.535],[31.95,35.535],[31.84,35.540],[31.77,35.555]],
  maeander:[[37.60,29.90],[37.85,29.20],[37.90,28.60],[37.85,28.00],[37.65,27.45],[37.55,27.20]],
  hermus:[[38.75,28.90],[38.55,28.20],[38.70,27.70],[38.60,27.10],[38.60,26.85]]
 },
 regions:[]
};

/* peoples and lands: [text, lat, lon, size] */
const REGION_LABELS = [
 ["GALILEE",32.85,35.30,0.9],["SAMARIA",32.25,35.15,0.8],["JUDEA",31.55,35.05,0.9],["ASIA",38.60,28.40,1.2],["LYDIA",38.70,28.20,0.7],
 ["PHRYGIA",38.60,30.30,0.8],["CARIA",37.30,28.30,0.7],["MYSIA",39.60,27.80,0.7],["CYPRUS",35.10,33.20,0.8]
];
/* feature labels: [text, lat, lon, size, class, minZoom, rotation] */
const FEATURE_LABELS = [
 ["Mediterranean Sea",34.00,30.00,1.2,"sea",0,0],["Aegean Sea",38.60,25.70,0.9,"sea",0,-70],["Sea of Galilee",32.82,35.60,0.6,"lake",300,0],
 ["Dead Sea",31.45,35.49,0.6,"lake",250,-75],["Maeander",37.85,28.70,0.55,"lake",150,-5],["Hermus",38.62,27.60,0.55,"lake",150,-5]
];

/* ============================================================
   ROADS — Roman roads (best guesses); points are place ids or [lat, lon]
   ============================================================ */
const ROADS = [
 {name:"Along the north shore",kind:"road",note:"",pts:["shore",[32.8817,35.5688],"capernaum"]},
 {name:"Capernaum to Mount Tabor",kind:"road",note:"",pts:["shore",[32.8722,35.5437],[32.8678,35.5395],[32.8685,35.5352],[32.8664,35.5318],[32.8563,35.5249],[32.8476,35.5155],[32.8389,35.5104],[32.8331,35.5036],[32.8288,35.501],[32.8266,35.5036],[32.823,35.495],[32.8208,35.4942],[32.82,35.5],[32.76,35.45],[32.7521,35.4348],[32.7262,35.4041],[32.6938,35.3846],[32.6902,35.3786],[32.6909,35.3803],[32.6887,35.3803],[32.6894,35.3837],[32.688,35.3829],[32.6858,35.388],"tabor"]},
 {name:"Through Samaria",kind:"road",note:"South from Galilee by Ginae.",pts:["tabor",[32.6859,35.3881],[32.6866,35.3864],[32.6852,35.3872],[32.6866,35.383],[32.6852,35.3847],[32.6859,35.3821],[32.6837,35.3838],[32.6852,35.3804],[32.6837,35.3813],[32.6852,35.3779],[32.6823,35.377],[32.6512,35.3404],[32.6368,35.3302],[32.6296,35.3217],[32.6267,35.32],[32.6,35.32],"samvillage",[32.4427,35.2939],[32.4232,35.2931],[32.3921,35.2693],[32.3502,35.2557],[32.3379,35.2439],[32.3336,35.2507],[32.33,35.25],"samaria",[32.21,35.28],[32.05,35.25],[31.93,35.24],[31.82,35.23],"jerusalem"]},
 {name:"Jordan Valley road",kind:"road",note:"The way Galilean pilgrims often took to avoid Samaria.",pts:["samvillage",[32.4753,35.362],[32.4818,35.3773],[32.4876,35.4062],[32.4868,35.4198],[32.5006,35.4411],[32.5,35.5],[32.3,35.54],[32.1,35.53],[31.95,35.48],"jericho",[31.84,35.4],[31.82,35.33],[31.79,35.27],"olives"]},
 {name:"Jerusalem: the city",kind:"street",note:"",pts:["olives","gethsemane","temple","jerusalem","golgotha","upperroom"]},
 {name:"The circuit of the seven churches",kind:"road",note:"The Roman roads of Asia join the seven cities in the order of the letters: north from Ephesus by Smyrna to Pergamum, south-east by Thyatira, Sardis and Philadelphia to Laodicea, and back down the Maeander valley to Ephesus.",pts:["ephesus",[38.18,27.25],[38.2668,27.1969],[38.3557,27.1337],[38.4063,27.1291],"smyrna",[38.4437,27.1645],[38.4545,27.1654],[38.495,27.1232],[38.5029,27.1122],[38.5037,27.1003],[38.5203,27.0857],[38.6041,27.0921],[38.6258,27.1058],[38.6649,27.1058],[38.6844,27.0875],[38.7,27.1],[38.7257,27.0878],[38.7499,27.0891],[38.7499,27.0852],[38.755,27.0814],[38.764,27.0956],[38.7741,27.0969],[38.7852,27.1046],[38.7953,27.1033],[38.8075,27.0956],[38.8277,27.0956],[38.8458,27.1072],[38.8539,27.1072],[38.865,27.1149],[38.8751,27.1149],[38.8862,27.1227],[38.9226,27.1227],[38.9296,27.1188],[38.9579,27.1188],[38.966,27.1239],[38.9942,27.1252],[39.0134,27.1368],[39.0346,27.1394],[39.0599,27.1484],[39.1215,27.1859],[39.1245,27.1871],[39.1285,27.182],[39.1275,27.1846],"pergamum",[39.1271,27.1869],[39.1314,27.1915],[39.1249,27.1989],[39.1249,27.2499],[39.1069,27.2962],[39.1062,27.3138],[39.0968,27.3378],[39.0939,27.3971],[39.0838,27.436],[39.0506,27.5175],[39.0462,27.5369],[39.05,27.55],"thyatira",[38.7,27.95],"sardis",[38.42,28.3],"philadelphia",[38.1,28.85],"laodicea",[37.9,28.6],[37.85,28],[37.88,27.65],"ephesus"]}
];
// sea lanes traced around the land by tools/route-fit.html (between the two places, both directions)
const SEA_ROUTES = {"patmos>ephesus":{p:[[37.3194,26.5547],[37.3194,26.5637],[37.3266,26.5819],[37.3266,26.6],[37.3303,26.6091],[37.3375,26.6136],[37.3483,26.6136],[37.4207,26.5683],[37.6088,26.5683],[37.6233,26.5592],[37.7318,26.5592],[37.7535,26.5728],[37.7788,26.6045],[37.9489,27.0305],[37.9489,27.0532],[37.9525,27.0622],[37.9525,27.2707],[37.9561,27.2797]],a:0,b:18},"jerusalem>patmos":{p:[[32.0148,34.728],[33.4462,33.0013],[34.4175,30.6579],[36.4111,28.2529],[36.5134,28.0063],[36.7434,27.7288],[36.7945,27.6979],[36.9223,27.3896],[36.9223,27.2971],[37.0246,27.0504],[37.2035,26.8346],[37.3057,26.5879]],a:1,b:12}};

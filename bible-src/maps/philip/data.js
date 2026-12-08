/* ============================================================
   DATA — Philip the evangelist map (Acts 6, 8, 21), with the Ethiopian official
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx | mtnctx | off | unk (location unknown: listed, not drawn)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   Two routes in time order: Philip, one of the Seven (not the apostle Philip), and the Ethiopian official he baptized.
   When “the Spirit of the Lord carried Philip away” (Acts 8:39) the leg is marked as such, not as a walk.
   ============================================================ */
const PLACES = {
  jerusalem:["Jerusalem",31.7778,35.2315,"town",1,"Philip was chosen here as one of the Seven to serve the Greek-speaking widows (Acts 6:1–6); the Ethiopian official had come here to worship (8:27)."],
  samaria:["Samaria (Sebaste)",32.2760,35.1970,"town",1,"“Philip went down to the city of Samaria and proclaimed to them the Christ” (Acts 8:5); some manuscripts read “a city of Samaria”. The old capital, rebuilt by Herod as Sebaste, is shown."],
  gazaroad:["The road to Gaza (trad. Beth-zur spring)",31.590,35.094,"site",1,"“Rise and go toward the south to the road that goes down from Jerusalem to Gaza. This is a desert place” (Acts 8:26). Where on the road is not said; Eusebius placed the baptism at a spring by Beth-zur on the Hebron road ('Ain ed-Dirweh), and a later tradition at Ein Hanniya near Jerusalem."],
  gaza:["Gaza",31.5040,34.4640,"ctx",2,"The old city of Gaza, the last stop before the desert road to Egypt."],
  azotus:["Azotus (Ashdod)",31.7547,34.6644,"town",1,"“Philip found himself at Azotus, and as he passed through he preached the gospel to all the towns until he came to Caesarea” (Acts 8:40)."],
  jamnia:["Jamnia",31.8700,34.7450,"ctx",3,"On the coast road north from Azotus."],
  joppa:["Joppa",32.0540,34.7520,"ctx",2,"On the coast road north."],
  apollonia:["Apollonia",32.1930,34.8070,"ctx",3,"On the coast road north."],
  caesarea:["Caesarea",32.5000,34.8920,"town",1,"Philip settled here. About twenty years later Paul's company stayed in “the house of Philip the evangelist, who was one of the seven”; he had four unmarried daughters who prophesied (Acts 21:8–9)."],
  ethiopia:["Kush (Meroë)",16.938,33.749,"off",2,"The “Ethiopia” of Acts 8:27 is the kingdom of Kush on the Nile, ruled from Meroë in today's Sudan; “Candace” (Kandake) was the title of its queens. About 2,000 km from Jerusalem. Off the map."]
};

/* ============================================================
   NAMES — [Greek (New Testament), Hebrew or Aramaic, transliteration, meaning, source]
   ============================================================ */
const NAMES = {
  jerusalem:["Ἰερουσαλήμ","יְרוּשָׁלִַם","Yerushalayim","","OT"],
  samaria:["Σαμάρεια","שֹׁמְרוֹן","Shomron","'watch-mountain'","OT"],
  gazaroad:["ἡ ὁδὸς ἡ καταβαίνουσα ἀπὸ Ἰερουσαλὴμ εἰς Γάζαν","","","'the road going down from Jerusalem to Gaza' (Acts 8:26)","later"],
  gaza:["Γάζα","עַזָּה","Azzah","","OT"],
  azotus:["Ἄζωτος","אַשְׁדּוֹד","Ashdod","","OT"],
  caesarea:["Καισάρεια","קֵיסָרְיָה","Qeisariyya","'Caesar's city', built by Herod","later"],
  ethiopia:["Αἰθιοπία","כּוּשׁ","Kush","Greek 'land of burnt faces'","OT"]
};

/* ============================================================
   H — events in time order: {id, p, t, n, m: places mentioned, at: where an unnamed place is named}
   ============================================================ */
const H = [
 /* ---- One of the Seven ---- */
 {id:"chosen",p:"jerusalem",t:"The Hellenists complain that their widows are neglected in the daily distribution. “Pick out from among you seven men of good repute, full of the Spirit and of wisdom.” They choose Stephen, a man full of faith and of the Holy Spirit, and Philip, Prochorus, Nicanor, Timon, Parmenas and Nicolaus; the apostles pray and lay their hands on them. The word of God continues to increase, and the number of the disciples multiplies greatly in Jerusalem"},
 {id:"scattered",p:"jerusalem",t:"On the day Stephen is stoned a great persecution arises against the church in Jerusalem, and all except the apostles are scattered throughout the regions of Judea and Samaria. Those who were scattered went about preaching the word"},
 /* ---- Samaria ---- */
 {id:"samaria",p:"samaria",t:"Philip goes down to the city of Samaria and proclaims to them the Christ. The crowds with one accord pay attention, hearing him and seeing the signs: unclean spirits come out crying with a loud voice, and many who were paralyzed or lame are healed. “So there was much joy in that city”"},
 {id:"simon",p:"samaria",t:"Simon, who had practiced magic and amazed the people of Samaria, saying that he himself was somebody great, believes when they believe Philip preaching the good news about the kingdom of God and the name of Jesus Christ; he is baptized and continues with Philip, amazed at the signs and great miracles. (Peter and John come from Jerusalem, and Peter rebukes Simon, 8:14–24.)"},
 /* ---- The road to Gaza ---- */
 {id:"worship",p:"jerusalem",t:"An Ethiopian, a eunuch, a court official of Candace, queen of the Ethiopians, in charge of all her treasure, has come to Jerusalem to worship and is returning, seated in his chariot, reading the prophet Isaiah",m:["ethiopia"]},
 {id:"angel",p:"gazaroad",t:"An angel of the Lord says to Philip, “Rise and go toward the south to the road that goes down from Jerusalem to Gaza.” This is a desert place. And he rises and goes",m:["gaza"]},
 {id:"chariot",p:"gazaroad",t:"The Spirit says, “Go over and join this chariot.” Philip runs to him and hears him reading Isaiah the prophet: “Do you understand what you are reading?” — “How can I, unless someone guides me?” The passage: “Like a sheep he was led to the slaughter.” — “About whom does the prophet say this, about himself or about someone else?” Beginning with this Scripture Philip tells him the good news about Jesus",at:"Acts 8:26"},
 {id:"baptism",p:"gazaroad",t:"As they go along the road they come to some water. “See, here is water! What prevents me from being baptized?” He commands the chariot to stop, and they both go down into the water, Philip and the eunuch, and he baptizes him",at:"Acts 8:26"},
 {id:"home",p:"ethiopia",t:"When they come up out of the water, the Spirit of the Lord carries Philip away, and the eunuch sees him no more, and goes on his way rejoicing",at:"Acts 8:27"},
 {id:"azotus",p:"azotus",t:"Philip finds himself at Azotus, and as he passes through he preaches the gospel to all the towns"},
 {id:"caesarea",p:"caesarea",t:"He preaches along the coast until he comes to Caesarea, where he makes his home",m:["jamnia","joppa","apollonia"]},
 /* ---- Caesarea, years later ---- */
 {id:"paulvisit",p:"caesarea",t:"About twenty years later Paul and his companions come to Caesarea and enter the house of Philip the evangelist, who was one of the Seven, and stay with him. He has four unmarried daughters who prophesy. The prophet Agabus binds his own hands and feet with Paul's belt; Paul: “I am ready not only to be imprisoned but even to die in Jerusalem for the name of the Lord Jesus.” — “Let the will of the Lord be done”"}
];

/* each person's passages, in time order: [reference, event id]. Bare references are in Acts. */
const TRACKS = {
 philip:[
  ["6:1-7","chosen"],["8:1-4","scattered"],["8:5-8","samaria"],["8:9-13","simon"],["8:26","angel"],["8:29-35","chariot"],
  ["8:36-38","baptism"],["8:39-40","azotus"],["8:40","caesarea"],["21:8-14","paulvisit"]
 ],
 ethiopian:[
  ["8:27-28","worship"],["8:29-35","chariot"],["8:36-38","baptism"],["8:39","home"]
 ]
};

/* other Scripture about these events: [reference, event id, what it says] */
const OTHER = [
 ["Acts 1:8","scattered","“You will be my witnesses in Jerusalem and in all Judea and Samaria, and to the end of the earth”"],
 ["Isaiah 53:7-8","chariot","“Like a lamb that is led to the slaughter, and like a sheep that before its shearers is silent, so he opened not his mouth” — the passage the official was reading"],
 ["Isaiah 56:3-5","baptism","“Let not the eunuch say, ‘Behold, I am a dry tree.’ … I will give in my house and within my walls a monument and a name better than sons and daughters”"],
 ["Psalm 68:31","home","“Cush shall hasten to stretch out her hands to God”"],
 ["Ephesians 4:11","paulvisit","“He gave the apostles, the prophets, the evangelists, the shepherds and teachers”"],
 ["Joel 2:28","paulvisit","“I will pour out my Spirit on all flesh; your sons and your daughters shall prophesy”"]
];

/* ============================================================
   DATES — [year, "when" phrase]. AD years are plain numbers; the same chronology as the Paul and Peter maps.
   ============================================================ */
const BC = n => 1 - n;
const DATES = {
 chosen:[31.8,""], scattered:[33.55,"the day Stephen died (8:1)"], samaria:[33.7,""], simon:[33.8,""],
 worship:[34.18,""], angel:[34.2,""], chariot:[34.21,""], baptism:[34.22,""], home:[34.23,""], azotus:[34.24,""], caesarea:[34.4,""],
 paulvisit:[57.41,"many days (21:10)"]
};

/* periods used as headers in the Both together list: [first event id, title] */
const PERIODS = [
 ["chosen","One of the Seven"],
 ["samaria","Samaria"],
 ["worship","The road to Gaza"],
 ["azotus","Along the coast to Caesarea"],
 ["paulvisit","Caesarea, years later"]
];

/* timeline bands */
function TIMELINE(minY, maxY){
  const segs=[{a:31.5,b:35,f:.78,name:'Jerusalem, Samaria, the Gaza road'},{a:35,b:58,f:.22,name:'Caesarea'}];
  const ticks=[[31.8,'AD 31'],[33.55,'AD 33'],[34.2,'AD 34'],[57.41,'AD 57']];
  return {segs, ticks};
}

/* the Spirit carries Philip away to Azotus (Acts 8:39–40): drawn, but not walked */
const LAKESIDE = ["gazaroad","azotus"];
const SEA_LEGS = {azotus:{how:"Carried away by the Spirit of the Lord (Acts 8:39)", icon:"✨", time:"suddenly",
  note:"“The Spirit of the Lord carried Philip away … but Philip found himself at Azotus” (8:39–40), about 45 km to the west."}};

/* ============================================================
   GEOGRAPHY — coastlines, lakes, rivers [lat, lon]
   ============================================================ */
const GEO = {
 sea:[[[31.13,33.80],[31.30,34.24],[31.52,34.43],[31.67,34.55],[32.05,34.75],[32.33,34.85],[32.50,34.89],[32.83,34.96],[32.92,35.07],[33.27,35.20],[33.40,35.25],[33.40,33.80]]],
 lakes:[
  [[31.770,35.535],[31.700,35.585],[31.500,35.585],[31.330,35.565],[31.250,35.490],[31.150,35.480],[31.040,35.440],[31.150,35.395],[31.350,35.395],[31.550,35.420],[31.720,35.480]],
  [[32.905,35.622],[32.870,35.650],[32.815,35.648],[32.755,35.635],[32.712,35.590],[32.720,35.560],[32.770,35.546],[32.830,35.520],[32.872,35.548],[32.890,35.598]]
 ],
 rivers:{
  jordanLower:[[32.709,35.573],[32.55,35.558],[32.40,35.553],[32.25,35.545],[32.10,35.535],[31.95,35.535],[31.84,35.540],[31.77,35.555]]
 },
 regions:[]
};

/* peoples and lands: [text, lat, lon, size] */
const REGION_LABELS = [
 ["JUDEA",31.65,35.05,1.0],["SAMARIA",32.25,35.15,0.9],["GALILEE",32.85,35.30,0.8],["IDUMEA",31.30,34.90,0.75],["PEREA",31.90,35.75,0.7],["PLAIN OF SHARON",32.30,34.92,0.55]
];
/* feature labels: [text, lat, lon, size, class, minZoom, rotation] */
const FEATURE_LABELS = [
 ["Mediterranean Sea",31.90,34.30,1.1,"sea",0,-70],["Dead Sea",31.45,35.49,0.7,"lake",250,-75],["Shephelah",31.62,34.92,0.6,"plain",300,-70]
];

/* ============================================================
   ROADS — Roman-era routes (best guesses); points are place ids or [lat, lon]
   ============================================================ */
const ROADS = [
 {name:"Ridge road to Samaria",kind:"road",note:"North along the watershed by Bethel and Shechem.",pts:["jerusalem",[31.82,35.23],[31.93,35.24],[32.05,35.25],[32.2135,35.2817],"samaria"]},
 {name:"Jerusalem down toward Gaza",kind:"road",note:"South on the Hebron road past Beth-zur, then west down through the Shephelah by Beth Guvrin to Gaza — one of the roads “that goes down from Jerusalem to Gaza”.",pts:["jerusalem",[31.70,35.20],[31.64,35.14],"gazaroad",[31.61,34.89],[31.58,34.70],"gaza"]},
 {name:"Coast road north",kind:"road",note:"From Gaza by Azotus, Jamnia, Joppa and Apollonia to Caesarea.",pts:["gaza",[31.62,34.55],"azotus","jamnia","joppa",[32.0567,34.7536],[32.0582,34.7553],[32.0647,34.7587],[32.0668,34.7613],[32.0697,34.763],[32.0726,34.7655],[32.0784,34.7689],[32.082,34.7689],[32.0921,34.7748],[32.0935,34.7748],[32.0993,34.7782],[32.1022,34.7782],[32.1065,34.7808],[32.1138,34.7816],[32.1224,34.7867],[32.1246,34.7867],[32.126,34.7876],[32.1296,34.7876],[32.1412,34.7935],[32.1455,34.7935],[32.147,34.7943],[32.1498,34.7943],[32.1527,34.796],[32.1542,34.796],[32.1643,34.802],[32.1715,34.802],[32.1744,34.8037],[32.1758,34.8037],[32.1773,34.8045],[32.1809,34.8045],[32.1838,34.8062],[32.1867,34.8062],[32.1881,34.8071],"apollonia",[32.33,34.86],"caesarea"]},
 {name:"Samaria to Caesarea",kind:"road",note:"",pts:["samaria",[32.38,35.05],"caesarea"]}
];

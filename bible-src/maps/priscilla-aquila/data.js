/* ============================================================
   DATA — Priscilla and Aquila map (Acts 18, Romans 16, 1 Corinthians 16, 2 Timothy 4), with Apollos
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx | mtnctx | off | unk (location unknown: listed, not drawn)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   Two routes in time order: Priscilla (Prisca) and Aquila, the tentmaking couple, and Apollos, whom they taught at Ephesus.
   Sea passages are drawn as ship legs between ports. Positions and dates follow the Paul map.
   ============================================================ */
const PLACES = {
  rome:["Rome",41.8902,12.4922,"town",1,"The couple left Rome when Claudius expelled the Jews (Acts 18:2), and were back there, with a church meeting in their house, when Paul wrote to the Romans (Romans 16:3–5)."],
  corinth:["Corinth",37.9057,22.8783,"town",1,"Capital of Achaia. Paul lived and worked with Aquila and Priscilla here, “for he was of the same trade, and they worked, for they were tentmakers by trade” (Acts 18:3). Apollos later watered what Paul had planted (1 Corinthians 3:6)."],
  cenchreae:["Cenchreae",37.8836,22.9928,"town",3,"Corinth's eastern port, where they set sail with Paul for Syria (Acts 18:18)."],
  ephesus:["Ephesus",37.9411,27.3419,"town",1,"Capital of the province of Asia. The couple stayed here when Paul sailed on (Acts 18:19), taught Apollos (18:26), and hosted a church in their house (1 Corinthians 16:19). Timothy was told to greet them here (2 Timothy 4:19)."],
  alexandria:["Alexandria",31.1990,29.8946,"town",1,"Apollos was “a native of Alexandria, an eloquent man, competent in the Scriptures” (Acts 18:24) — the great Greek city of Egypt, home of a large Jewish community and of Philo."],
  crete:["Crete",35.25,24.9,"area",2,"“Do your best to speed Zenas the lawyer and Apollos on their way; see that they lack nothing” (Titus 3:13) — Titus was then in Crete (1:5)."],
  athens:["Athens",37.9715,23.7257,"ctx",2,"Paul came from Athens to Corinth (Acts 18:1)."],
  puteoli:["Puteoli",40.8222,14.1214,"ctx",3,"Rome's grain port on the bay of Naples."],
  pontus:["Pontus",40.6,36.4,"off",2,"Aquila was “a native of Pontus” on the Black Sea coast of Asia Minor (Acts 18:2). Off the map."]
};

/* ============================================================
   NAMES — [Greek (New Testament), Hebrew or Aramaic, transliteration, meaning, source]
   ============================================================ */
const NAMES = {
  rome:["Ῥώμη","","","","later"],
  corinth:["Κόρινθος","","","","later"],
  cenchreae:["Κεγχρεαί","","","","later"],
  ephesus:["Ἔφεσος","","","","later"],
  alexandria:["Ἀλεξάνδρεια","","","named for Alexander the Great","later"],
  crete:["Κρήτη","כְּרֵתִים","Kretim","the Cherethites (1 Samuel 30:14)","OT"]
};

/* ============================================================
   H — events in time order: {id, p, t, n, m: places mentioned, at: where an unnamed place is named}
   ============================================================ */
const H = [
 /* ---- Out of Rome ---- */
 {id:"expelled",p:"rome",t:"Aquila, a Jew, a native of Pontus, and his wife Priscilla leave Italy, “because Claudius had commanded all the Jews to leave Rome.” (The Roman writer Suetonius says Claudius expelled the Jews because of disturbances “at the instigation of Chrestus”.)",m:["pontus"]},
 /* ---- Corinth ---- */
 {id:"corinth",p:"corinth",t:"After Athens Paul comes to Corinth and finds Aquila and Priscilla, lately come from Italy. Because he is of the same trade he stays with them, and they work, for they are tentmakers by trade. Every Sabbath he reasons in the synagogue; he stays a year and six months, teaching the word of God",m:["athens"]},
 /* ---- Ephesus ---- */
 {id:"alexandria",p:"alexandria",t:"A Jew named Apollos, a native of Alexandria, an eloquent man, competent in the Scriptures, instructed in the way of the Lord and fervent in spirit, sets out for Asia"},
 {id:"cenchreae",p:"cenchreae",t:"After many days Paul takes leave of the brothers and sets sail for Syria, and with him Priscilla and Aquila. At Cenchreae he has cut his hair, for he is under a vow"},
 {id:"ephesus",p:"ephesus",t:"They come to Ephesus, and Paul leaves them there. He goes into the synagogue and reasons with the Jews; asked to stay longer he declines — “I will return to you if God wills” — and sets sail"},
 {id:"apollos",p:"ephesus",t:"Apollos speaks and teaches accurately the things concerning Jesus, though he knows only the baptism of John. He begins to speak boldly in the synagogue, “but when Priscilla and Aquila heard him, they took him aside and explained to him the way of God more accurately”"},
 /* ---- Apollos in Corinth ---- */
 {id:"achaia",p:"corinth",t:"Wishing to cross to Achaia, Apollos is encouraged by the brothers, who write to the disciples to welcome him. When he arrives he greatly helps those who through grace have believed, “for he powerfully refuted the Jews in public, showing by the Scriptures that the Christ was Jesus”",at:"Acts 19:1"},
 {id:"watered",p:"corinth",t:"Factions form in Corinth: “I follow Paul,” “I follow Apollos.” Paul writes: “What then is Apollos? What is Paul? Servants through whom you believed … I planted, Apollos watered, but God gave the growth”",at:"1 Cor 1:2"},
 /* ---- Ephesus again ---- */
 {id:"letter",p:"ephesus",t:"Paul, staying in Ephesus until Pentecost, writes to Corinth: “The churches of Asia send you greetings. Aquila and Prisca, together with the church in their house, send you hearty greetings in the Lord”",at:"1 Cor 16:8"},
 {id:"notnow",p:"ephesus",t:"“Now concerning our brother Apollos, I strongly urged him to visit you with the other brothers, but it was not at all his will to come now. He will come when he has opportunity”",at:"1 Cor 16:8"},
 /* ---- Rome, and after ---- */
 {id:"romehome",p:"rome",t:"Back in Rome when Paul writes to the Romans: “Greet Prisca and Aquila, my fellow workers in Christ Jesus, who risked their necks for my life, to whom not only I give thanks but all the churches of the Gentiles give thanks as well. Greet also the church in their house”",at:"Rom 1:7"},
 {id:"crete",p:"crete",t:"To Titus in Crete: “Do your best to speed Zenas the lawyer and Apollos on their way; see that they lack nothing.” The last time Apollos is named",at:"Titus 1:5"},
 {id:"greet",p:"ephesus",t:"In Paul's last letter, to Timothy in Ephesus: “Greet Prisca and Aquila, and the household of Onesiphorus.” The last time the couple is named",at:"1 Tim 1:3"}
];

/* each route's passages, in time order: [reference, event id]. Bare references are in Acts. */
const TRACKS = {
 couple:[
  ["18:2","expelled"],["18:1-11","corinth"],["18:18","cenchreae"],["18:19-21","ephesus"],["18:24-26","apollos"],["1 Cor 16:19","letter"],
  ["Rom 16:3-5","romehome"],["2 Tim 4:19","greet"]
 ],
 apollos:[
  ["18:24-25","alexandria"],["18:24-26","apollos"],["18:27-28","achaia"],["1 Cor 3:4-9","watered"],["1 Cor 16:12","notnow"],["Titus 3:13","crete"]
 ]
};

/* other Scripture about these events: [reference, event id, what it says] */
const OTHER = [
 ["1 Thessalonians 2:9","corinth","Written from Corinth in those days: “You remember, brothers, our labor and toil: we worked night and day, that we might not be a burden to any of you”"],
 ["Acts 20:34","corinth","“You yourselves know that these hands ministered to my necessities and to those who were with me”"],
 ["Acts 19:1","achaia","“And it happened that while Apollos was at Corinth, Paul passed through the inland country and came to Ephesus”"],
 ["1 Corinthians 1:12","watered","“Each one of you says, ‘I follow Paul,’ or ‘I follow Apollos,’ or ‘I follow Cephas,’ or ‘I follow Christ.’ Is Christ divided?”"],
 ["1 Corinthians 4:6","watered","“I have applied all these things to myself and Apollos for your benefit, brothers, that you may learn by us not to go beyond what is written”"]
];

/* ============================================================
   DATES — [year, "when" phrase]. AD years are plain numbers; the same chronology as the Paul map.
   Claudius expelled the Jews from Rome about AD 49 (Suetonius, Claudius 25; Orosius); Gallio was proconsul in 51–52.
   ============================================================ */
const BC = n => 1 - n;
const DATES = {
 expelled:[49.0,"the edict of Claudius"], corinth:[50.3,"a year and six months (18:11)"], alexandria:[51.5,""], cenchreae:[51.85,""], ephesus:[51.9,""],
 apollos:[52.2,""], achaia:[52.6,""], watered:[54.5,""], letter:[55.3,"until Pentecost (1 Corinthians 16:8)"], notnow:[55.31,""],
 romehome:[56.8,"when Paul wrote to the Romans"], crete:[63.0,""], greet:[65.5,"Paul's last letter"]
};

/* periods used as headers in the Both together list: [first event id, title] */
const PERIODS = [
 ["expelled","Out of Rome"],
 ["corinth","Corinth"],
 ["alexandria","Ephesus"],
 ["achaia","Apollos in Corinth"],
 ["letter","Ephesus again"],
 ["romehome","Rome, and after"]
];

/* timeline bands */
function TIMELINE(minY, maxY){
  const segs=[{a:48.8,b:52.4,f:.45,name:'Rome, Corinth, Ephesus'},{a:52.4,b:57,f:.35,name:'Apollos; Ephesus; Rome'},{a:57,b:66,f:.2,name:'Later'}];
  const ticks=[[49,'AD 49'],[50.3,'AD 50'],[52.2,'AD 52'],[55.3,'AD 55'],[56.8,'AD 56'],[65.5,'AD 65']];
  return {segs, ticks};
}

/* the sea: legs between ports are sailed */
const LAKESIDE = ["rome","corinth","cenchreae","ephesus","alexandria","crete"];
const BOAT_ARRIVALS = ["corinth","ephesus","apollos","achaia","notnow","romehome","crete","greet","letter"];
const BOAT_NOTE = "Under sail on the Mediterranean.";

/* ============================================================
   GEOGRAPHY — a rough sea outline (used only when the relief cannot be drawn; the relief shows the true coasts)
   ============================================================ */
const GEO = {
 sea:[
  [[30.9,10.5],[30.9,32.0],[31.13,33.80],[36.20,33.90],[36.15,32.50],[36.60,30.60],[36.30,29.30],[36.70,27.80],[37.50,27.20],[38.40,26.30],[39.30,26.20],[40.00,26.10],[40.60,26.60],[40.90,25.00],[40.60,22.90],
   [39.60,23.00],[38.50,24.00],[37.70,24.00],[37.90,22.90],[36.50,22.40],[36.80,21.60],[38.30,21.10],[39.60,19.90],[40.40,19.30],[41.80,19.40],[42.60,18.10],[42.60,10.5]]
 ],
 lakes:[],
 rivers:{
  nile:[[30.05,31.23],[30.2,31.15]],
  rosetta:[[30.2,31.15],[30.5,30.95],[30.8,30.75],[31.1,30.50],[31.45,30.36]],
  damietta:[[30.2,31.15],[30.5,31.2],[30.8,31.35],[31.1,31.55],[31.3,31.7],[31.52,31.84]],
  tiber:[[42.40,12.50],[42.10,12.55],[41.90,12.47],[41.74,12.24]]
 },
 regions:[]
};

/* peoples and lands: [text, lat, lon, size] */
const REGION_LABELS = [
 ["ITALY",41.20,15.40,1.1],["SICILY",37.50,14.20,0.9],["ACHAIA",37.70,22.10,0.9],["MACEDONIA",40.90,22.60,0.9],["ASIA",38.60,28.00,1.0],
 ["EGYPT",30.40,30.60,1.0],["CRETE",35.30,24.60,0.8],["ILLYRICUM",42.20,19.50,0.8]
];
/* feature labels: [text, lat, lon, size, class, minZoom, rotation] */
const FEATURE_LABELS = [
 ["Mediterranean Sea",34.00,22.00,1.3,"sea",0,0],["Aegean Sea",38.80,25.00,1.0,"sea",0,-60],["Ionian Sea",37.80,18.50,1.0,"sea",0,-60],
 ["Adriatic Sea",42.20,16.50,0.9,"sea",0,-35],["Tyrrhenian Sea",40.00,12.50,0.9,"sea",0,-60]
];

/* ============================================================
   ROADS — Roman roads (best guesses); points are place ids or [lat, lon]
   ============================================================ */
const ROADS = [
 {name:"Corinth and its port",kind:"road",note:"Cenchreae on the Saronic Gulf, about 10 km east.",pts:["corinth","cenchreae"]},
 {name:"Athens to Corinth",kind:"road",note:"Along the coast by Megara and over the Isthmus, about 80 km.",pts:["athens",[37.9684,23.6719],[37.954,23.6354],[37.9547,23.5424],[37.9922,23.4449],[37.9922,23.402],[38.0002,23.3747],[38,23.35],[37.95,23],"corinth"]},
 {name:"The Appian Way",kind:"road",note:"Rome to Puteoli.",pts:["rome",[41.62,12.83],[41.43,13.06],[41.4095,13.0756],[41.3423,13.1646],[41.3293,13.1751],[41.3025,13.2086],[41.29,13.25],[41.3022,13.3391],[41.2546,13.4723],[41.2546,13.706],[41.2412,13.7412],[41.2412,13.7915],[41.2012,13.9272],[41.08,14.25],"puteoli"]}
];
// sea lanes traced around the land by tools/route-fit.html (between the two places, both directions)
const SEA_ROUTES = {"rome>corinth":{p:[[41.7661,12.2942],[41.7166,12.2622],[40.133,13.286],[40.0588,13.35],[38.3515,15.5576],[38.2525,15.6216],[38.0298,15.6216],[37.9804,15.6536],[37.9309,15.7176],[37.9061,15.7816],[37.9061,17.8932],[37.9309,17.9572],[37.9309,20.6767],[38.203,21.3806],[38.203,21.4446],[38.3515,21.8285],[38.3268,21.8925],[38.3268,21.9885],[38.0051,22.8203],[37.9556,22.8843]],a:1,b:20},"cenchreae>ephesus":{p:[[37.8733,23.0706],[37.7777,23.3115],[37.7777,23.5633],[37.6301,23.9575],[37.6301,24.1765],[37.6996,24.3516],[37.6996,24.8991],[37.6822,24.9429],[37.6909,24.9648],[37.6909,25.1181],[37.9427,25.7531],[37.9427,25.8517],[37.9514,25.8736],[37.9514,27.275]],a:0,b:14},"ephesus>rome":{p:[[37.9326,27.242],[37.9326,26.9954],[37.7424,26.5024],[37.6066,26.3263],[37.4979,26.0446],[37.4979,25.9037],[36.4656,23.2273],[36.4113,23.1217],[36.4113,22.4878],[37.1991,20.4453],[37.1991,17.5928],[37.9326,15.6911],[38.0412,15.6207],[38.2585,15.6207],[38.3129,15.5855],[39.9428,13.4725],[41.6814,12.3456]],a:1,b:17},"alexandria>ephesus":{p:[[31.2289,29.9058],[33.064,28.7987],[33.6824,28.7987],[33.7223,28.7747],[33.7622,28.7747],[33.8619,28.7265],[33.9018,28.7265],[34.0016,28.6784],[34.0415,28.6784],[34.1412,28.6303],[34.1811,28.6303],[34.2808,28.5822],[34.3207,28.5822],[34.4204,28.534],[34.4603,28.534],[34.5601,28.4859],[34.6,28.4859],[34.6598,28.4618],[36.4949,27.3548],[36.854,27.3548],[36.8939,27.3307],[36.9537,27.2585],[37.3527,27.0179],[37.4524,27.0179],[37.4923,26.9938],[37.6718,26.9938],[37.6918,27.0419],[37.8115,27.1141],[37.9311,27.2585]],a:1,b:29},"ephesus>corinth":{p:[[37.9456,27.2706],[37.9456,25.6139],[37.6788,24.9422],[37.6966,24.3489],[37.6343,24.1922],[37.6343,23.9571],[37.8834,23.3302],[37.8834,23.0055]],a:1,b:8},"ephesus>crete":{p:[[37.9476,27.2657],[37.9476,27.0182],[37.7974,26.6469],[37.7873,26.6345],[37.7673,26.585],[37.3867,26.1148],[35.4238,24.9019]],a:1,b:7}};

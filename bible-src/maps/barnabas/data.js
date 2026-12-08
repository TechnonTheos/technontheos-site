/* ============================================================
   DATA — Barnabas map (Acts 4–15, Galatians 2), with John Mark
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx | mtnctx | off | unk (location unknown: listed, not drawn)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   Two routes in time order: Barnabas, “son of encouragement”, and his cousin John Mark (Colossians 4:10).
   Positions and dates follow the Paul map. Sea passages are drawn as ship legs between ports.
   ============================================================ */
const PLACES = {
  jerusalem:["Jerusalem",31.7778,35.2315,"town",1,"Barnabas sold a field and laid the money at the apostles' feet (Acts 4:36–37); John Mark's mother Mary had a house here where the church prayed for Peter (12:12)."],
  antioch:["Antioch (Syrian)",36.2021,36.1600,"town",1,"Sent here by the church in Jerusalem, Barnabas “saw the grace of God” and was glad (Acts 11:22–23); the church that sent him and Saul out (13:1–3)."],
  tarsus:["Tarsus",36.9184,34.8920,"town",1,"Barnabas went to Tarsus to look for Saul (Acts 11:25)."],
  seleucia:["Seleucia",36.1225,35.9223,"town",3,"Antioch's port (Acts 13:4)."],
  salamis:["Salamis (Cyprus)",35.1850,33.9019,"town",1,"The chief city of Cyprus, Barnabas's homeland (Acts 4:36). They preached here on the first journey (13:5); later Barnabas took Mark and sailed to Cyprus (15:39). An old tradition says he was martyred and buried at Salamis; a monastery of St Barnabas stands near the site."],
  paphos:["Paphos",34.7586,32.4080,"town",2,"The proconsul Sergius Paulus believed (Acts 13:6–12)."],
  perga:["Perga",36.9614,30.8539,"town",2,"John Mark left them here and returned to Jerusalem (Acts 13:13)."],
  attalia:["Attalia",36.8841,30.7056,"town",3,"The port they sailed home from (Acts 14:25–26)."],
  pisidia:["Antioch in Pisidia",38.3061,31.1892,"town",1,"“Paul and Barnabas spoke out boldly … we are turning to the Gentiles” (Acts 13:46)."],
  iconium:["Iconium",37.8746,32.4932,"town",1,"(Acts 14:1–6)"],
  lystra:["Lystra",37.5786,32.4528,"town",1,"The crowd called Barnabas Zeus and Paul Hermes (Acts 14:12)."],
  derbe:["Derbe",37.357,33.395,"town",2,"(Acts 14:20–21)"],
  rome:["Rome",41.8902,12.4922,"off",1,"Mark was with Paul in his imprisonment (Colossians 4:10; Philemon 24) and later with Peter in “Babylon” (1 Peter 5:13). Off the map."]
};

/* ============================================================
   NAMES — [Greek (New Testament), Hebrew or Aramaic, transliteration, meaning, source]
   ============================================================ */
const NAMES = {
  jerusalem:["Ἰερουσαλήμ / Ἱεροσόλυμα","יְרוּשָׁלִַם","Yerushalayim","","OT"],
  antioch:["Ἀντιόχεια","","","named for Antiochus","later"],
  tarsus:["Ταρσός","","","","later"],
  salamis:["Σαλαμίς · Κύπρος","","","Cyprus, Barnabas's homeland","later"],
  paphos:["Πάφος","","","","later"],
  perga:["Πέργη","","","","later"],
  pisidia:["Ἀντιόχεια ἡ Πισιδία","","","","later"],
  lystra:["Λύστρα","","","","later"]
};

/* ============================================================
   H — events in time order: {id, p, t, n, m: places mentioned, at: where an unnamed place is named}
   ============================================================ */
const H = [
 /* ---- In Jerusalem ---- */
 {id:"field",p:"jerusalem",t:"Joseph, a Levite, a native of Cyprus, whom the apostles call Barnabas (which means son of encouragement), sells a field that belongs to him and brings the money and lays it at the apostles' feet",m:["salamis"],at:"Acts 4:16"},
 {id:"saul",p:"jerusalem",t:"When Saul comes to Jerusalem the disciples are all afraid of him, not believing that he is a disciple. Barnabas takes him and brings him to the apostles, and tells them how on the road he had seen the Lord, and how at Damascus he had preached boldly in the name of Jesus"},
 /* ---- Antioch ---- */
 {id:"sentantioch",p:"antioch",t:"Hearing that in Antioch Greeks are believing, the church in Jerusalem sends Barnabas. When he comes and sees the grace of God, he is glad, and exhorts them all to remain faithful to the Lord with steadfast purpose, “for he was a good man, full of the Holy Spirit and of faith.” A great many people are added to the Lord",m:["jerusalem"]},
 {id:"tarsus",p:"tarsus",t:"Barnabas goes to Tarsus to look for Saul"},
 {id:"antioch",p:"antioch",t:"Having found him, he brings him to Antioch. For a whole year they meet with the church and teach a great many people; in Antioch the disciples are first called Christians"},
 {id:"markhouse",p:"jerusalem",t:"Freed from prison by the angel, Peter goes to the house of Mary, the mother of John whose other name is Mark, where many are gathered together and praying. The servant girl Rhoda, recognizing his voice, runs in without opening the gate",at:"Acts 12:25"},
 {id:"famine",p:"jerusalem",t:"Agabus foretells a great famine over all the world; the disciples, each according to his ability, send relief to the brothers in Judea by the hand of Barnabas and Saul"},
 {id:"toantioch",p:"antioch",t:"Barnabas and Saul return from Jerusalem when they have completed their service, bringing with them John, whose other name is Mark",m:["jerusalem"],at:"Acts 13:1"},
 /* ---- The first journey ---- */
 {id:"sent",p:"antioch",t:"Among the prophets and teachers at Antioch — Barnabas, Simeon called Niger, Lucius of Cyrene, Manaen, and Saul — the Holy Spirit says, “Set apart for me Barnabas and Saul for the work to which I have called them.” They lay their hands on them and send them off"},
 {id:"seleucia",p:"seleucia",t:"They go down to Seleucia, and from there sail to Cyprus"},
 {id:"salamis",p:"salamis",t:"At Salamis, in Barnabas's homeland, they proclaim the word of God in the synagogues of the Jews; John Mark is with them to assist them"},
 {id:"paphos",p:"paphos",t:"Through the whole island as far as Paphos: the proconsul Sergius Paulus, a man of intelligence, summons Barnabas and Saul and seeks to hear the word of God; Elymas the magician is struck blind, and the proconsul believes"},
 {id:"perga",p:"perga",t:"Setting sail from Paphos they come to Perga in Pamphylia"},
 {id:"markleaves",p:"jerusalem",t:"John leaves them and returns to Jerusalem"},
 {id:"pisidia",p:"pisidia",t:"At Antioch in Pisidia Paul preaches in the synagogue. When the Jews contradict him, “Paul and Barnabas spoke out boldly, saying, ‘It was necessary that the word of God be spoken first to you. Since you thrust it aside … behold, we are turning to the Gentiles.’” Driven out of the district, they shake off the dust from their feet"},
 {id:"iconium",p:"iconium",t:"At Iconium they speak so that a great number of Jews and Greeks believe; the Lord bears witness to the word of his grace, granting signs and wonders to be done by their hands. Learning of a plot to stone them, they flee"},
 {id:"lystra",p:"lystra",t:"At Lystra, after the healing of a lame man, the crowds cry, “The gods have come down to us in the likeness of men!” Barnabas they call Zeus, and Paul Hermes. When the priest of Zeus brings oxen and garlands, the apostles Barnabas and Paul tear their garments and rush out: “We also are men, of like nature with you … turn from these vain things to a living God”"},
 {id:"derbe",p:"derbe",t:"After Paul is stoned and dragged out of Lystra, the next day he goes on with Barnabas to Derbe, where they preach the gospel and make many disciples"},
 {id:"return1",p:"attalia",t:"They return through Lystra, Iconium and Antioch, strengthening the souls of the disciples, appointing elders in every church with prayer and fasting, and come down through Pisidia and Pamphylia to Perga and Attalia",m:["lystra","iconium","pisidia","perga"]},
 {id:"report1",p:"antioch",t:"They sail to Antioch, where they had been commended to the grace of God, gather the church and declare all that God has done with them, and how he has opened a door of faith to the Gentiles"},
 /* ---- The council and the parting ---- */
 {id:"council",p:"jerusalem",t:"When men from Judea teach that the Gentile believers must be circumcised, Paul and Barnabas have no small dissension with them and are appointed to go up to Jerusalem. All the assembly falls silent and listens to Barnabas and Paul as they relate the signs and wonders God had done through them among the Gentiles. The apostles and elders send the letter back “with our beloved Barnabas and Paul, men who have risked their lives for the name of our Lord Jesus Christ”"},
 {id:"antiochreturn",p:"antioch",t:"At Antioch they deliver the letter, and the church rejoices; Paul and Barnabas remain in Antioch, teaching and preaching the word of the Lord, with many others also"},
 {id:"antiochpeter",p:"antioch",t:"When Cephas comes to Antioch and draws back from eating with Gentiles for fear of the circumcision party, “the rest of the Jews acted hypocritically along with him, so that even Barnabas was led astray by their hypocrisy.” Paul opposes Cephas to his face"},
 {id:"parting",p:"antioch",t:"“Let us return and visit the brothers in every city.” Barnabas wants to take John called Mark; Paul thinks it best not to take one who had withdrawn from them in Pamphylia. There arises a sharp disagreement, so that they separate from each other",at:"Acts 15:35"},
 {id:"cyprus",p:"salamis",t:"Barnabas takes Mark with him and sails away to Cyprus — the last time Acts mentions Barnabas. Paul still names him with respect: “Or is it only Barnabas and I who have no right to refrain from working for a living?” (1 Corinthians 9:6). Tradition says he was martyred at Salamis"},
 /* ---- Mark later ---- */
 {id:"markrome",p:"rome",t:"Years later Mark is with Paul in his imprisonment: “Aristarchus my fellow prisoner greets you, and Mark the cousin of Barnabas (concerning whom you have received instructions — if he comes to you, welcome him).” — “Get Mark and bring him with you, for he is very useful to me for ministry” (2 Timothy 4:11)",at:"Acts 28:16"},
 {id:"babylon",p:"rome",t:"With Peter: “She who is at Babylon, who is likewise chosen, sends you greetings, and so does Mark, my son.” Early tradition (Papias) says Mark wrote down Peter's preaching in his Gospel"}
];

/* each person's passages, in time order: [reference, event id]. Bare references are in Acts. */
const TRACKS = {
 barnabas:[
  ["4:36-37","field"],["9:26-27","saul"],["11:22-24","sentantioch"],["11:25","tarsus"],["11:26","antioch"],["11:27-30","famine"],
  ["12:25","toantioch"],["13:1-3","sent"],["13:4","seleucia"],["13:5","salamis"],["13:6-12","paphos"],["13:13","perga"],
  ["13:14-52","pisidia"],["14:1-7","iconium"],["14:8-19","lystra"],["14:20-21","derbe"],["14:21-25","return1"],["14:26-28","report1"],
  ["15:1-29","council"],["15:30-35","antiochreturn"],["Gal 2:11-13","antiochpeter"],["15:36-38","parting"],["15:39","cyprus"]
 ],
 mark:[
  ["12:12-17","markhouse"],["12:25","toantioch"],["13:4","seleucia"],["13:5","salamis"],["13:6-12","paphos"],["13:13","perga"],
  ["13:13","markleaves"],["15:37-38","parting"],["15:39","cyprus"],["Col 4:10","markrome"],["1 Pet 5:13","babylon"]
 ]
};

/* other Scripture about these events: [reference, event id, what it says] */
const OTHER = [
 ["Galatians 2:1-10","council","“I went up again to Jerusalem with Barnabas, taking Titus along with me … they gave the right hand of fellowship to Barnabas and me, that we should go to the Gentiles”"],
 ["1 Corinthians 9:6","cyprus","“Or is it only Barnabas and I who have no right to refrain from working for a living?”"],
 ["Philemon 23-24","markrome","“Epaphras, my fellow prisoner in Christ Jesus, sends greetings to you, and so do Mark, Aristarchus, Demas, and Luke, my fellow workers”"],
 ["2 Timothy 4:11","markrome","“Luke alone is with me. Get Mark and bring him with you, for he is very useful to me for ministry”"],
 ["Mark 14:51-52","markhouse","“A young man followed him, with nothing but a linen cloth about his body. And they seized him, but he left the linen cloth and ran away naked” — often thought to be Mark himself"]
];

/* ============================================================
   DATES — [year, "when" phrase]. AD years are plain numbers; the same chronology as the Paul map.
   ============================================================ */
const BC = n => 1 - n;
const DATES = {
 field:[31.5,""], saul:[36.7,"Saul's first visit to Jerusalem (Galatians 1:18)"], sentantioch:[42.5,""], tarsus:[42.9,""], antioch:[43.0,"a whole year (11:26)"],
 markhouse:[44.25,"the days of Unleavened Bread (12:3)"], famine:[45.5,"under Claudius (11:28)"], toantioch:[45.8,""],
 sent:[46.3,""], seleucia:[46.32,""], salamis:[46.35,""], paphos:[46.45,""], perga:[46.55,""], markleaves:[46.56,""], pisidia:[46.6,""], iconium:[46.9,""],
 lystra:[47.3,""], derbe:[47.32,""], return1:[47.8,""], report1:[48.0,""], council:[49.0,""], antiochreturn:[49.2,""], antiochpeter:[49.3,"date debated"],
 parting:[49.4,"some days later (15:36)"], cyprus:[49.45,""], markrome:[61.0,"Paul's imprisonment"], babylon:[63.5,"about AD 62–64"]
};

/* periods used as headers in the Both together list: [first event id, title] */
const PERIODS = [
 ["field","In Jerusalem"],
 ["sentantioch","Antioch"],
 ["sent","The first journey"],
 ["council","The council and the parting"],
 ["markrome","Mark later"]
];

/* timeline bands */
function TIMELINE(minY, maxY){
  const segs=[{a:31,b:42,f:.15,name:'Jerusalem'},{a:42,b:46.2,f:.2,name:'Antioch'},{a:46.2,b:48.2,f:.3,name:'First journey'},{a:48.2,b:50,f:.2,name:'Council; parting'},{a:50,b:64,f:.15,name:'Mark later'}];
  const ticks=[[31.5,'AD 31'],[43,'AD 43'],[46.3,'AD 46'],[49,'AD 49'],[61,'AD 61']];
  return {segs, ticks};
}

/* the sea: legs between ports are sailed */
const LAKESIDE = ["seleucia","salamis","paphos","perga","attalia","antioch","jerusalem"];
const BOAT_ARRIVALS = ["salamis","paphos","perga","report1","cyprus","markleaves"];
const BOAT_NOTE = "Under sail on the Mediterranean.";

/* ============================================================
   GEOGRAPHY — a rough sea outline (used only when the relief cannot be drawn; the relief shows the true coasts)
   ============================================================ */
const GEO = {
 sea:[[[30.9,29.0],[31.13,33.80],[31.52,34.43],[32.05,34.75],[32.83,34.96],[33.27,35.20],[33.90,35.48],[34.45,35.82],[35.52,35.77],[36.20,35.95],[36.58,36.17],[36.70,35.20],[36.20,33.90],[36.15,32.50],[36.60,30.60],[36.30,29.30],[36.60,29.0]]],
 lakes:[
  [[32.905,35.622],[32.870,35.650],[32.815,35.648],[32.755,35.635],[32.712,35.590],[32.720,35.560],[32.770,35.546],[32.830,35.520],[32.872,35.548],[32.890,35.598]],
  [[31.770,35.535],[31.700,35.585],[31.500,35.585],[31.330,35.565],[31.250,35.490],[31.150,35.480],[31.040,35.440],[31.150,35.395],[31.350,35.395],[31.550,35.420],[31.720,35.480]]
 ],
 rivers:{
  jordanLower:[[32.709,35.573],[32.55,35.558],[32.40,35.553],[32.25,35.545],[32.10,35.535],[31.95,35.535],[31.84,35.540],[31.77,35.555]],
  orontes:[[33.95,36.40],[34.30,36.45],[34.60,36.60],[34.85,36.65],[35.13,36.75],[35.45,36.50],[35.80,36.40],[36.10,36.30],[36.20,36.10],[36.05,35.97]]
 },
 regions:[]
};

/* peoples and lands: [text, lat, lon, size] */
const REGION_LABELS = [
 ["JUDEA",31.55,35.05,0.8],["SYRIA",34.80,36.70,1.0],["CILICIA",37.05,35.00,0.8],["CYPRUS",35.10,33.20,0.9],["PAMPHYLIA",37.05,31.20,0.7],
 ["PISIDIA",37.80,31.10,0.7],["LYCAONIA",37.70,33.00,0.7],["GALATIA",38.90,32.80,0.8],["PHOENICIA",33.45,35.40,0.6]
];
/* feature labels: [text, lat, lon, size, class, minZoom, rotation] */
const FEATURE_LABELS = [
 ["Mediterranean Sea",33.60,31.50,1.2,"sea",0,0],["Taurus Mountains",37.35,33.70,0.7,"plain",0,-15],["Sea of Galilee",32.82,35.60,0.5,"lake",400,0]
];

/* ============================================================
   ROADS — Roman roads (best guesses); points are place ids or [lat, lon]
   ============================================================ */
const ROADS = [
 {name:"Coast road north",kind:"road",note:"From Jerusalem down to the coast and north by Caesarea, Tyre, Sidon and Laodicea to Antioch.",pts:["jerusalem",[31.85,35.17],[31.97,34.97],[32.1924,34.9815],[32.2599,35.0013],[32.3948,35.0127],[32.5538,35.0496],[32.6622,35.1091],[32.9103,35.1006],[33.103,35.1148],[33.1295,35.1545],[33.1897,35.1998],[33.2331,35.2169],[33.2548,35.2169],[33.27,35.2],[33.2909,35.2208],[33.3083,35.2346],[33.3415,35.2544],[33.3673,35.2544],[33.3789,35.2613],[33.4005,35.2613],[33.4179,35.2702],[33.4478,35.288],[33.4536,35.2949],[33.4636,35.3008],[33.4893,35.3295],[33.5234,35.3601],[33.5475,35.3719],[33.56,35.37],[33.6004,35.3945],[33.609,35.3945],[33.621,35.4017],[33.6425,35.4017],[33.6545,35.4088],[33.6691,35.4242],[33.6923,35.4242],[33.7018,35.4335],[33.7052,35.4406],[33.7173,35.4488],[33.7499,35.453],[33.7895,35.4765],[33.8006,35.4806],[33.8101,35.4806],[33.8393,35.493],[33.8599,35.494],[33.89,35.5],[33.899,35.5666],[33.9177,35.5872],[33.974,35.6172],[33.9834,35.636],[34.0037,35.6472],[34.0412,35.636],[34.1006,35.6603],[34.1959,35.6603],[34.2569,35.6847],[34.2897,35.7034],[34.3116,35.7353],[34.3663,35.7596],[34.4007,35.8083],[34.43,35.83],[34.4707,35.9196],[34.5351,35.9927],[34.5684,36.0028],[34.6246,36.0053],[34.6412,35.9952],[34.6641,35.9927],[34.7369,35.9549],[34.7826,35.9473],[34.8575,35.902],[34.8783,35.902],[34.9032,35.8919],[34.9906,35.8919],[35.0114,35.9045],[35.1008,35.902],[35.2048,35.9574],[35.2651,35.9574],[35.2984,35.9398],[35.3338,35.9398],[35.3566,35.9297],[35.3941,35.9297],[35.4481,35.902],[35.496,35.834],[35.52,35.78],[35.5862,35.813],[35.7843,35.9355],[35.7964,35.9355],[35.8348,35.9528],[35.8752,35.9813],[35.9,35.95],[35.9444,36.0112],[35.9743,36.0278],[35.9833,36.04],[36.0438,36.0666],[36.1287,36.1199],[36.145,36.1199],"antioch"]},
 {name:"Antioch to Seleucia",kind:"road",note:"Down the Orontes to the port.",pts:["antioch",[36.1771,36.1007],[36.1569,36.0758],[36.1316,36.0189],[36.1309,36.0029],[36.1158,35.9754],[36.115,35.9381],"seleucia"]},
 {name:"Antioch to Tarsus",kind:"road",note:"Over the Amanus by the Syrian Gates and along the coast of Cilicia.",pts:["antioch",[36.45,36.2],[36.5365,36.1911],[36.572,36.2079],[36.7649,36.2163],[36.8885,36.1219],[36.9324,36.0359],[36.9308,35.8932],[36.98,35.75],[37,35.32],"tarsus"]},
 {name:"Across Cyprus",kind:"road",note:"From Salamis along the south of the island to Paphos.",pts:["salamis",[35.1308,33.8566],[34.962,33.654],[34.92,33.62],[34.7,33.05],"paphos"]},
 {name:"Perga up to Antioch in Pisidia",kind:"road",note:"North over the Taurus.",pts:["attalia","perga",[37.35,30.8],[37.368,30.821],[37.4132,30.8449],[37.5048,30.9358],[37.5905,30.9849],[37.6583,30.9879],[37.6821,31.0028],[37.7308,31.0028],[37.7546,31.0222],[37.8,31],[37.8185,30.9709],[37.8676,30.9481],[38.0369,30.9513],[38.064,30.9692],[38.1765,31.0897],"pisidia"]},
 {name:"The Via Sebaste and the Lycaonian road",kind:"road",note:"Antioch in Pisidia, Iconium, Lystra and Derbe.",pts:["pisidia",[38.2956,31.1963],[38.2807,31.2151],[38.279,31.236],[38.2575,31.2883],[38.2575,31.2946],[38.2426,31.3322],[38.2575,31.3741],[38.2575,31.4263],[38.2525,31.4452],[38.2525,31.4849],[38.2426,31.4995],[38.231,31.5309],[38.2145,31.5539],[38.1946,31.602],[38.1896,31.6083],[38.1433,31.7254],[38.1317,31.7568],[38.1301,31.7693],[38.1135,31.8112],[38.1135,31.8446],[38.0953,31.8906],[38.0837,31.9011],[38.0705,31.9178],[38.0672,31.9262],[38.0556,31.9387],[38.05,31.95],"iconium","lystra",[37.47,32.9],[37.469,32.9899],[37.46,33.02],[37.459,33.2025],[37.433,33.2488],[37.403,33.2888],"derbe"]}
];
// sea lanes traced around the land by tools/route-fit.html (between the two places, both directions)
const SEA_ROUTES = {"salamis>paphos":[[35.1844,33.9089],[35.1622,33.9358],[35.1178,33.9627],[35.103,33.9762],[35.0882,33.9941],[35.0808,33.9986],[35.0328,34.057],[34.9958,34.0794],[34.9736,34.0884],[34.9626,34.0839],[34.9626,33.9941],[34.5633,33.0248],[34.567,33.0158],[34.567,32.9934],[34.5707,32.9844],[34.5707,32.9485],[34.6373,32.787],[34.6373,32.6882],[34.6594,32.6299],[34.6594,32.6164],[34.7075,32.4998],[34.7112,32.4863],[34.726,32.4639],[34.7371,32.4369],[34.7519,32.41]],"paphos>perga":{p:[[34.9309,32.2898],[35.1265,32.0502],[36.6687,31.1011],[36.8568,30.8799]],a:0,b:4},"attalia>antioch":{p:[[36.8771,30.6983],[36.8532,30.7278],[36.2091,32.3198],[36.1614,32.3788],[36.1375,32.423],[36.1137,32.482],[36.1017,32.4967],[36.0182,32.7031],[36.0182,32.7916],[36.054,32.88],[36.054,35.784],[36.0898,35.8725],[36.0898,35.9462]],a:0,b:13},"antioch>salamis":{p:[[36.1037,35.9422],[35.4139,34.2564]],a:1,b:3},"perga>jerusalem":{p:[[36.8457,30.8756],[36.4093,31.4002],[33.1458,33.3621],[32.0073,34.7308]],a:1,b:4}};

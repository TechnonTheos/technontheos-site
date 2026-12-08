/* ============================================================
   DATA — Jonah map (the book of Jonah; 2 Kings 14:25)
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx | mtnctx | off | unk (location unknown: listed, not drawn)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   Jonah's route: Gath-hepher – Joppa – out to sea toward Tarshish – in the fish – the dry land – overland to Nineveh.
   Scripture does not say where the fish put him ashore or which way he went to Nineveh; the map shows one
   traditional landing place and the usual caravan road round the Fertile Crescent, and says so.
   ============================================================ */
const PLACES = {
  gathhepher:["Gath-hepher",32.742,35.327,"town",1,"Jonah's home town in Zebulun (2 Kings 14:25; Joshua 19:13): Tel Gat Hefer (Khirbet ez-Zurra') by the village of Mashhad, north-east of Nazareth, where a traditional tomb of Jonah is shown."],
  joppa:["Joppa",32.0544,34.7522,"town",1,"Jaffa, the port of the hill country. Jonah “found a ship going to Tarshish”, paid the fare and went down into it (Jonah 1:3)."],
  sea:["The storm at sea",32.25,34.35,"water",1,"The LORD hurled a great wind on the sea; the sailors cried each to his god, cast lots, and at last threw Jonah overboard, and the sea stopped raging (Jonah 1:4–15). Where on the sea is not said."],
  shore:["The dry land (by one tradition, Nabi Yunis at Jiyeh)",33.652,35.420,"site",1,"“The LORD spoke to the fish, and it vomited Jonah out upon the dry land” (Jonah 2:10). Where is not said. Shown at Jiyeh on the Lebanese coast, where a shrine of Nabi Yunis has long marked the spot; other traditions name the shore near Joppa or Nabi Yunis by Ashdod."],
  nineveh:["Nineveh",36.3594,43.1528,"town",1,"The great city of Assyria on the Tigris, opposite modern Mosul: “an exceedingly great city, three days' journey in breadth” (Jonah 3:3). Its walls ran about 12 km round; Sennacherib later made it the capital."],
  east:["East of the city (Jonah's booth)",36.356,43.185,"site",2,"Jonah went out and sat to the east of the city in a booth he made, to see what would become of it; the plant, the worm and the scorching east wind (Jonah 4:5–8)."],
  nebiyunus:["Nebi Yunus (traditional tomb of Jonah)",36.3456,43.1431,"ctx",3,"The southern mound of Nineveh, crowned by a mosque over the traditional tomb of Jonah, blown up in 2014; Assyrian palace remains were found beneath it."],
  tarshish:["Tarshish",36.85,-6.25,"off",2,"The far west, “away from the presence of the LORD” (Jonah 1:3): most likely Tartessos in southern Spain, about 3,700 km from Joppa; Tarsus in Cilicia and Sardinia have also been proposed. Off the map."],
  // the land in Jonah's day
  samaria:["Samaria",32.2764,35.1975,"ctx",2,"Capital of Jeroboam II, whose borders Jonah foretold (2 Kings 14:23–25)."],
  lebohamath:["Lebo-hamath (perhaps Lebweh)",34.199,36.355,"ctx",2,"“The entrance of Hamath”, the northern limit Jeroboam II restored as Jonah had said (2 Kings 14:25)."],
  arabahsea:["Sea of the Arabah (the Dead Sea)",31.50,35.49,"ctx",2,"The southern limit of Jeroboam's restored border (2 Kings 14:25)."],
  damascus:["Damascus",33.5115,36.3064,"ctx",2,"On the caravan road north; Jeroboam II recovered it for Israel (2 Kings 14:28)."],
  hamath:["Hamath",35.1318,36.7578,"ctx",2,"Hama on the Orontes (2 Kings 14:28)."],
  aleppo:["Aleppo (Halab)",36.2021,37.1343,"ctx",3,"Old caravan city on the road from the Orontes to the Euphrates."],
  carchemish:["Carchemish",36.8297,38.0119,"ctx",2,"The great crossing of the Euphrates."],
  harran:["Haran",36.8650,39.0306,"ctx",2,"Abraham's Haran (Genesis 11:31), on the road east across the Jazira."],
  gozan:["Gozan (Tell Halaf)",36.8264,40.0392,"ctx",3,"On the Habor; later Israel's exiles were settled here (2 Kings 17:6)."],
  nisibis:["Nisibis (Nusaybin)",37.0667,41.2167,"ctx",3,"On the road along the foot of the hills to the Tigris."]
};

/* ============================================================
   NAMES — [Greek (Septuagint / New Testament), Hebrew (Leningrad Codex), transliteration, meaning, source]
   ============================================================ */
const NAMES = {
  gathhepher:["","גַּת הַחֵפֶר","Gat ha-Ḥefer","“winepress of the well (or the digging)”","OT"],
  joppa:["Ἰόππη","יָפוֹ","Yafo","“beautiful”","OT"],
  sea:["","הַיָּם","ha-Yam","“the sea”","OT"],
  shore:["","הַיַּבָּשָׁה","ha-Yabbashah","“the dry land” (Jonah 2:10)","OT"],
  nineveh:["Νινευή","נִינְוֵה","Nineveh","","OT"],
  east:["","מִקֶּדֶם לָעִיר","mi-Qedem la-Ir","“east of the city” (Jonah 4:5)","OT"],
  tarshish:["","תַּרְשִׁישׁ","Tarshish","","OT"],
  samaria:["Σαμάρεια","שֹׁמְרוֹן","Shomron","","OT"],
  lebohamath:["","לְבוֹא חֲמָת","Levo Ḥamat","“the entrance of Hamath”","OT"],
  arabahsea:["","יָם הָעֲרָבָה","Yam ha-Aravah","“the sea of the Arabah”","OT"],
  damascus:["Δαμασκός","דַּמֶּשֶׂק","Dammeseq","","OT"],
  hamath:["","חֲמָת","Ḥamat","","OT"],
  carchemish:["","כַּרְכְּמִישׁ","Karkemish","","OT"],
  harran:["","חָרָן","Ḥaran","","OT"],
  gozan:["","גּוֹזָן","Gozan","","OT"]
};

/* ============================================================
   H — events in time order: {id, p, t, n, m: places mentioned, at: where an unnamed place is named}
   ============================================================ */
const H = [
 /* ---- The prophet of Gath-hepher ---- */
 {id:"prophet",p:"gathhepher",t:"Jeroboam II restores the border of Israel from Lebo-hamath as far as the Sea of the Arabah, “according to the word of the LORD, the God of Israel, which he spoke by his servant Jonah the son of Amittai, the prophet, who was from Gath-hepher.” The LORD saw how bitter Israel's affliction was",m:["samaria","lebohamath","arabahsea"]},
 /* ---- Running from the LORD ---- */
 {id:"call",p:"gathhepher",t:"The word of the LORD comes to Jonah son of Amittai: “Arise, go to Nineveh, that great city, and call out against it, for their evil has come up before me.” (Where he was is not said; his home was Gath-hepher.)",m:["nineveh"],at:"2 Kgs 14:25"},
 {id:"flee",p:"joppa",t:"But Jonah rises to flee to Tarshish from the presence of the LORD. He goes down to Joppa, finds a ship going to Tarshish, pays the fare and goes down into it",m:["tarshish"]},
 {id:"storm",p:"sea",t:"The LORD hurls a great wind on the sea; the ship threatens to break up. The sailors cry each to his god and throw the cargo overboard, while Jonah sleeps below. The lot falls on Jonah: “I am a Hebrew, and I fear the LORD, the God of heaven, who made the sea and the dry land.” — “Pick me up and hurl me into the sea.” They do, and the sea grows calm; the men fear the LORD greatly and offer a sacrifice"},
 {id:"fish",p:"sea",t:"The LORD appoints a great fish to swallow Jonah, and he is in its belly three days and three nights. He prays from the deep: “The waters closed in over me … weeds were wrapped about my head … yet you brought up my life from the pit, O LORD my God … Salvation belongs to the LORD!”"},
 {id:"dryland",p:"shore",t:"The LORD speaks to the fish, and it vomits Jonah out upon the dry land"},
 /* ---- Nineveh ---- */
 {id:"nineveh",p:"nineveh",t:"The word of the LORD comes to Jonah a second time, and this time he goes. Nineveh is an exceedingly great city, three days' journey in breadth. He goes a day's journey in and calls out: “Yet forty days, and Nineveh shall be overthrown!”"},
 {id:"repent",p:"nineveh",t:"The people of Nineveh believe God; they call a fast and put on sackcloth, from the greatest to the least. The king rises from his throne, covers himself with sackcloth and sits in ashes: “Who knows? God may turn and relent.” God sees their deeds, and relents of the disaster"},
 {id:"angry",p:"nineveh",t:"It displeases Jonah exceedingly. “Is not this what I said when I was yet in my country? … I knew that you are a gracious God and merciful, slow to anger and abounding in steadfast love … take my life from me.” — “Do you do well to be angry?”",at:"4:11"},
 {id:"plant",p:"east",t:"Jonah sits east of the city in a booth to see what will happen. God appoints a plant to shade him, and he is very glad; at dawn a worm attacks it and it withers, and a scorching east wind and the sun beat on his head. “You pity the plant … And should not I pity Nineveh, that great city, in which there are more than 120,000 persons who do not know their right hand from their left, and also much cattle?”",m:["nineveh"]}
];

/* the book's own passages, in order: [reference, event id] */
const TRACKS = {
 jonah:[
  ["2 Kgs 14:25","prophet"],["1:1-2","call"],["1:3","flee"],["1:4-16","storm"],["1:17-2:9","fish"],["2:10","dryland"],
  ["3:1-4","nineveh"],["3:5-10","repent"],["4:1-4","angry"],["4:5-11","plant"]
 ]
};

/* other Scripture about these events: [reference, event id, what it says] */
const OTHER = [
 ["Matthew 12:39-41","fish","“As Jonah was three days and three nights in the belly of the great fish, so will the Son of Man be three days and three nights in the heart of the earth.” The men of Nineveh will rise up at the judgment, “and behold, something greater than Jonah is here”"],
 ["Matthew 16:4","fish","“No sign will be given to it except the sign of Jonah”"],
 ["Luke 11:29-32","repent","“As Jonah became a sign to the people of Nineveh, so will the Son of Man be to this generation … they repented at the preaching of Jonah”"],
 ["2 Kings 19:36","plant","Some sixty years later Sennacherib king of Assyria went home and lived at Nineveh"],
 ["Nahum 1:1","plant","About a century after Jonah: “An oracle concerning Nineveh” — its fall foretold"],
 ["Zephaniah 2:13","plant","“He will make Nineveh a desolation, a dry waste like the desert.” Nineveh fell to the Babylonians and Medes in 612 BC"]
];

/* ============================================================
   DATES — [year, "when" phrase]. BC(n) = a value inside the year n BC.
   Jeroboam II reigned about 793–753 BC (2 Kings 14:23). The book of Jonah gives no date; the years of Ashur-dan III
   (773–755), troubled by revolts, plague and the eclipse of 763, are often suggested for Nineveh's repentance.
   ============================================================ */
const BC = n => 1.5 - n;
const DATES = {
 prophet:[BC(785),"in the reign of Jeroboam II"], call:[BC(762),"date unknown"], flee:[BC(762)+0.02,""], storm:[BC(762)+0.03,""],
 fish:[BC(762)+0.04,"three days and three nights (1:17)"], dryland:[BC(762)+0.05,""], nineveh:[BC(762)+0.2,"after a month or more on the road"],
 repent:[BC(762)+0.22,""], angry:[BC(762)+0.25,"after the forty days (3:4)"], plant:[BC(762)+0.27,""]
};

/* periods used as headers in the Overview list: [first event id, title] */
const PERIODS = [
 ["prophet","The prophet of Gath-hepher"],
 ["call","Running from the LORD"],
 ["nineveh","Nineveh"]
];

/* timeline bands: Jeroboam's long reign squeezed, Jonah's mission wide */
function TIMELINE(minY, maxY){
  const segs=[{a:BC(790),b:BC(763),f:.3,name:'Jeroboam II'},{a:BC(763),b:BC(761),f:.7,name:"Jonah's mission (date uncertain)"}];
  const ticks=[[BC(785),'c. 785 BC'],[BC(762),'c. 762 BC']];
  return {segs, ticks};
}

/* the sea: Jonah's passages over the water */
const LAKESIDE = ["joppa","sea","shore"];
const BOAT_ARRIVALS = ["storm","dryland"];
const BOAT_NOTE = "Out on the Mediterranean in a ship bound west for Tarshish.";
const SEA_LEGS = {dryland:{how:"In the belly of the great fish", icon:"🐋", time:"three days and three nights (Jonah 1:17)",
  note:"Where the fish carried him and where it put him ashore are not said; the map shows one traditional landing place."}};

/* ============================================================
   GEOGRAPHY — coastlines, lakes, rivers [lat, lon]
   ============================================================ */
const GEO = {
 sea:[
  // eastern Mediterranean, leaving Cyprus as land
  [[31.07,32.40],[31.15,33.10],[31.13,33.80],[31.30,34.24],[31.52,34.43],[31.67,34.55],[32.05,34.75],[32.33,34.85],[32.50,34.89],[32.83,34.96],[32.92,35.07],[33.27,35.20],[33.56,35.37],[33.90,35.48],[34.12,35.64],[34.45,35.82],[34.70,35.90],[35.10,35.92],[35.52,35.77],[35.85,35.83],[36.20,35.95],[36.58,36.17],[36.85,36.15],[36.80,35.60],[36.70,35.20],[36.55,34.60],[36.20,33.90],[36.15,33.40],[36.10,32.40],
   [35.35,32.40],[35.35,32.90],[35.38,33.60],[35.45,34.10],[35.66,34.58],[35.40,34.10],[35.10,33.95],[34.98,34.07],[34.65,33.00],[34.70,32.40]]
 ],
 lakes:[
  [[31.770,35.535],[31.700,35.585],[31.500,35.585],[31.330,35.565],[31.250,35.490],[31.150,35.480],[31.040,35.440],[31.150,35.395],[31.350,35.395],[31.550,35.420],[31.720,35.480]],
  [[32.905,35.622],[32.870,35.650],[32.815,35.648],[32.755,35.635],[32.712,35.590],[32.720,35.560],[32.770,35.546],[32.830,35.520],[32.872,35.548],[32.890,35.598]]
 ],
 rivers:{
  jordanUpper:[[33.25,35.69],[33.20,35.645],[33.15,35.62],[33.115,35.61]],
  jordanMid:[[33.055,35.615],[33.00,35.628],[32.95,35.635],[32.905,35.623]],
  jordanLower:[[32.709,35.573],[32.55,35.558],[32.40,35.553],[32.25,35.545],[32.10,35.535],[31.95,35.535],[31.84,35.540],[31.77,35.555]],
  orontes:[[33.95,36.40],[34.30,36.45],[34.60,36.60],[34.85,36.65],[35.13,36.75],[35.45,36.50],[35.80,36.40],[36.10,36.30],[36.20,36.10],[36.05,35.97]],
  euphrates:[[37.70,38.25],[37.25,38.00],[36.83,38.02],[36.40,38.07],[36.00,38.15],[35.95,38.60],[35.95,39.00],[35.75,39.55],[35.33,40.14],[34.95,40.55],[34.45,40.92],[34.20,41.20]],
  balikh:[[36.75,38.95],[36.40,39.00],[36.00,39.05],[35.92,39.05]],
  khabur:[[36.85,40.05],[36.70,40.35],[36.50,40.75],[36.00,40.70],[35.55,40.55],[35.15,40.43]],
  tigris:[[37.80,41.30],[37.50,41.90],[37.33,42.19],[37.05,42.45],[36.85,42.75],[36.60,42.95],[36.36,43.13],[36.10,43.30],[35.90,43.35],[35.46,43.26],[35.10,43.40],[34.60,43.70]],
  greatzab:[[36.90,44.10],[36.55,43.70],[36.20,43.45],[35.98,43.35]]
 },
 regions:[
  ["Nineveh's walls","#c9a3d6",[[36.3772,43.1394],[36.3810,43.1520],[36.3735,43.1690],[36.3555,43.1700],[36.3360,43.1640],[36.3355,43.1545],[36.3480,43.1400]]]
 ]
};

/* peoples and lands: [text, lat, lon, size] */
const REGION_LABELS = [
 ["ISRAEL",32.45,35.15,0.9],["JUDAH",31.55,35.05,0.8],["ARAM",33.70,36.80,1.0],["PHOENICIA",33.40,35.35,0.7],["HAMATH",35.30,37.10,0.8],
 ["ASSYRIA",36.10,43.70,1.4],["THE JAZIRA",36.40,40.60,1.0],["SYRIAN DESERT",34.30,38.80,1.1],["CYPRUS",35.10,33.30,0.8],["ANATOLIA",37.60,37.00,1.0]
];
/* feature labels: [text, lat, lon, size, class, minZoom, rotation] */
const FEATURE_LABELS = [
 ["Mediterranean Sea",33.20,33.90,1.3,"sea",0,-70],["Dead Sea",31.50,35.49,0.6,"lake",250,-75],["Sea of Galilee",32.82,35.60,0.6,"lake",500,0],
 ["Jordan",32.25,35.585,0.6,"lake",350,-85],["Euphrates",35.85,39.40,0.9,"lake",0,-20],["Tigris",36.75,42.85,0.9,"lake",0,-50],["Orontes",34.70,36.72,0.6,"lake",150,-75],
 ["Khabur (Habor)",36.30,40.85,0.6,"lake",150,-75],["Balikh",36.35,39.10,0.55,"lake",250,-85],["Great Zab",36.45,43.65,0.55,"lake",250,-40]
];

/* ============================================================
   ROADS — ancient routes (best guesses); points are place ids or [lat, lon]
   ============================================================ */
const ROADS = [
 {name:"Gath-hepher to Joppa",kind:"road",note:"Through the Jezreel Valley, past Megiddo and down the coastal plain.",pts:["gathhepher",[32.70,35.25],[32.5856,35.1844],[32.45,35.05],[32.30,34.95],[32.15,34.85],"joppa"]},
 {name:"Coastal road",kind:"road",note:"North along the coast past Dor, Akko and Tyre to Sidon.",pts:["joppa",[32.0651,34.7619],[32.0809,34.7685],[32.1644,34.8175],[32.2152,34.84],[32.2637,34.8678],[32.3189,34.8731],[32.3483,34.885],[32.3629,34.885],[32.3765,34.893],[32.4791,34.8956],[32.4859,34.8996],[32.5,34.9],[32.83,34.98],[32.8162,35.0022],[32.8104,35.0159],[32.8104,35.0313],[32.8198,35.0458],[32.8436,35.0646],[32.8638,35.0766],[32.8689,35.0766],[32.8819,35.0843],[32.8941,35.0843],[32.9071,35.0877],[32.92,35.08],[32.9598,35.0799],[32.9723,35.0873],[32.9892,35.0894],[32.9963,35.0936],[33.0078,35.0936],[33.0256,35.1041],[33.0434,35.1041],[33.0505,35.1084],[33.0799,35.1094],[33.0888,35.1052],[33.0968,35.1052],[33.1128,35.1168],[33.1279,35.1474],[33.1564,35.1632],[33.1661,35.1727],[33.1724,35.1801],[33.1786,35.197],[33.1839,35.2012],[33.1937,35.2065],[33.2115,35.2086],[33.2177,35.2117],[33.2444,35.2117],[33.2524,35.2107],[33.27,35.2],[33.334,35.2504],[33.3872,35.2544],[33.4221,35.2682],[33.4528,35.289],[33.5184,35.3551],[33.5367,35.366],[33.56,35.37],"shore"]},
 {name:"Sidon over the Lebanon to Damascus",kind:"road",note:"Up from the coast, across the Beqa' valley and the Anti-Lebanon.",pts:[[33.56,35.37],[33.5539,35.4712],[33.5604,35.51],[33.5496,35.522],[33.5532,35.5358],[33.5503,35.5564],[33.5395,35.5805],[33.55,35.6],[33.5385,35.6113],[33.5269,35.6337],[33.5349,35.6484],[33.5854,35.6802],[33.5969,35.6966],[33.6279,35.7827],[33.625,35.8387],[33.62,35.85],[33.6121,35.8896],[33.5926,35.931],[33.5962,35.994],[33.5738,36.0259],[33.5564,36.0379],[33.55,36.05],"damascus"]},
 {name:"Damascus to Hamath",kind:"road",note:"North past Qatna to the Orontes.",pts:["damascus",[33.75,36.55],[34.02,36.73],[34.3,36.65],[34.3359,36.703],[34.3598,36.7186],[34.3876,36.7246],[34.4911,36.7282],[34.73,36.72],[34.84,36.87],"hamath"]},
 {name:"Hamath to Aleppo",kind:"road",note:"",pts:["hamath",[35.45,36.85],[35.80,36.95],"aleppo"]},
 {name:"Aleppo to Carchemish",kind:"road",note:"To the great crossing of the Euphrates.",pts:["aleppo",[36.45,37.55],"carchemish"]},
 {name:"Across the Jazira to Nineveh",kind:"road",note:"The old caravan road east by Haran, Gozan and Nisibis along the foot of the hills, then down to the Tigris at Nineveh — the usual way round the Fertile Crescent, avoiding the desert. Which road Jonah took is not said.",pts:["carchemish",[36.85,38.50],"harran",[36.85,39.50],"gozan",[36.95,40.60],"nisibis",[36.85,41.90],[36.60,42.60],"nineveh"]},
 {name:"Nineveh: out of the east gate",kind:"street",note:"",pts:["nineveh",[36.357,43.170],"east"]}
];

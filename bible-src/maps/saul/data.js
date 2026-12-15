/* ============================================================
   DATA — Saul map (1 Samuel 9–31: Saul and Jonathan)
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx | mtnctx | off | unk (location unknown: listed, not drawn)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   ============================================================ */
const PLACES = {
  gibeah:["Gibeah of Saul",31.8233,35.2306,"town",1,"Saul's home and capital (10:26; 11:4). Usually Tell el-Ful, north of Jerusalem; some identify it with Geba."],
  shalishah:["Land of Shalishah and Shaalim","","","unk",3,"Where Saul searched for the donkeys (9:4); location unknown."],
  ramah:["Ramah (Samuel's town)",31.8517,35.2306,"town",1,"Samuel's home in “the land of Zuph” (9:5; 7:17). The marker is er-Ram; others place it at Nebi Samwil or at Rentis."],
  zelzah:["Rachel's tomb at Zelzah (location uncertain)",31.835,35.265,"site",2,"“In the territory of Benjamin at Zelzah” (10:2), north of Jerusalem; perhaps the stone monuments of Qubur Bene Israel near Hizma. Not the traditional tomb at Bethlehem."],
  mizpah:["Mizpah",31.8867,35.2172,"town",1,"Tell en-Nasbeh, where Saul was chosen by lot (10:17–24)."],
  bezek:["Bezek",32.377,35.409,"town",2,"Khirbet Ibziq, where Saul mustered 330,000 men (11:8)."],
  jabesh:["Jabesh-gilead",32.403,35.636,"town",1,"Usually Tell el-Maqlub on the Wadi Yabis, east of the Jordan; some prefer Tell Abu al-Kharaz nearer the river."],
  gilgal:["Gilgal",31.855,35.485,"site",1,"Near Jericho, where Saul was made king (11:15) and later rejected (13:8–15; 15:12–33). The exact site is unknown."],
  michmash:["Michmash",31.8722,35.2756,"town",1,"Mukhmas, on the north side of the gorge facing Geba (13:2, 5)."],
  geba:["Geba of Benjamin",31.8564,35.2614,"town",2,"Jaba', on the south side of the gorge (13:3, 16)."],
  pass:["Pass of Michmash (Bozez and Seneh)",31.865,35.270,"site",2,"The steep crags on either side of the Wadi Suweinit between Geba and Michmash, which Jonathan climbed (14:4–5)."],
  aijalon:["Valley of Aijalon",31.84,34.99,"site",2,"The Philistines were struck “from Michmash to Aijalon” (14:31)."],
  gibeon:["Gibeon",31.8475,35.1839,"ctx",3,""],
  bethhoron:["Beth-horon",31.886,35.123,"ctx",3,""],
  amalek:["Land of Amalek",30.95,34.80,"area",2,"The Amalekites roamed the Negev and northern Sinai, “from Havilah as far as Shur, east of Egypt” (15:7). The muster at Telaim and the city of Amalek have not been located."],
  carmel:["Carmel (in Judah)",31.4258,35.1311,"town",2,"Khirbet el-Kirmil, south of Hebron, where Saul set up a monument to himself (15:12); also the home of Nabal (25:2)."],
  elah:["Valley of Elah",31.69,34.96,"site",1,"Where Israel camped against the Philistines between Socoh and Azekah, and David killed Goliath (17:1–3)."],
  socoh:["Socoh",31.68,34.976,"ctx",3,""],
  azekah:["Azekah",31.7003,34.9350,"ctx",3,""],
  nob:["Nob, the city of the priests (location uncertain)",31.79,35.24,"ctx",2,"Near Jerusalem, perhaps on Mount Scopus (22:9–19; Isaiah 10:32)."],
  keilah:["Keilah",31.6122,35.0003,"ctx",3,""],
  ziph:["Ziph",31.4806,35.1311,"town",2,"Tel Zif, south-east of Hebron; the Ziphites twice betrayed David to Saul (23:19; 26:1)."],
  horesh:["Horesh (location uncertain)",31.465,35.150,"site",3,"In the wilderness of Ziph, where Jonathan last met David (23:15–18)."],
  maon:["Maon",31.4144,35.1153,"town",2,"Tel Ma'on; Saul nearly caught David here before the Rock of Escape (23:24–28)."],
  engedi:["En-gedi",31.4611,35.3889,"town",1,"The spring above the Dead Sea; David spared Saul in a cave nearby (24:1–7)."],
  gilboa:["Mount Gilboa",32.43,35.41,"mtn",1,"The ridge above the Jezreel Valley where Saul camped and died (28:4; 31:1–8)."],
  shunem:["Shunem",32.6075,35.3367,"ctx",2,"The Philistine camp before the last battle (28:4)."],
  jezreel:["Jezreel",32.5567,35.3292,"ctx",2,"Israel camped by the spring in Jezreel (29:1)."],
  endor:["En-dor",32.6331,35.4114,"town",1,"Behind the Philistine lines, where Saul went by night to the medium (28:7–8)."],
  bethshan:["Beth-shan",32.5039,35.5031,"town",1,"Where the Philistines fastened the bodies of Saul and his sons to the wall (31:10)."],
  zela:["Zela, tomb of Kish","","","unk",3,"In Benjamin; David reburied the bones of Saul and Jonathan there (2 Samuel 21:14). Location unknown."],
  jerusalem:["Jebus (Jerusalem)",31.7767,35.2345,"ctx",2,""],
  bethlehem:["Bethlehem",31.7054,35.2024,"ctx",2,"David's home (16:1; 17:12)."],
  hebron:["Hebron",31.5248,35.1020,"ctx",2,""],
  jericho:["Jericho",31.8711,35.4440,"ctx",3,""],
  shechem:["Shechem",32.2133,35.2819,"ctx",3,""],
  bethel:["Bethel",31.9306,35.2219,"ctx",3,""],
  beersheba:["Beersheba",31.2447,34.8406,"ctx",3,""]
};

/* ============================================================
   NAMES — [Greek (Septuagint / New Testament), Hebrew (Leningrad Codex), transliteration, meaning, source]
   ============================================================ */
const NAMES = {
  gibeah:["","גִּבְעַת שָׁאוּל","Giv'at Sha'ul","“Saul's hill”","OT"],
  ramah:["Ἀριμαθαία","הָרָמָה","ha-Ramah","“the height”","OT"],
  zelzah:["","קְבֻרַת רָחֵל · צֶלְצַח","Qevurat Raḥel · Tseltsaḥ","“Rachel's grave” (10:2)","OT"],
  mizpah:["","הַמִּצְפָּה","ha-Mitspah","“the watchtower”","OT"],
  bezek:["","בֶּזֶק","Bezeq","","OT"],
  jabesh:["","יָבֵשׁ גִּלְעָד","Yavesh Gil'ad","“dry (place) of Gilead”","OT"],
  gilgal:["","הַגִּלְגָּל","ha-Gilgal","“the circle”","OT"],
  michmash:["","מִכְמָשׂ","Mikhmas","","OT"],
  geba:["","גֶּבַע","Geva","“hill”","OT"],
  pass:["","בּוֹצֵץ · סֶנֶּה","Botsets · Seneh","the two crags: “shining” and “thorny” (14:4)","OT"],
  aijalon:["","אַיָּלוֹן","Ayyalon","“place of deer”","OT"],
  amalek:["","עֲמָלֵק","Amaleq","","OT"],
  carmel:["","כַּרְמֶל","Karmel","“garden land”","OT"],
  elah:["","עֵמֶק הָאֵלָה","Emeq ha-Elah","“valley of the terebinth”","OT"],
  nob:["","נֹב","Nov","","OT"],
  ziph:["","זִיף","Zif","","OT"],
  horesh:["","חֹרְשָׁה","Ḥoreshah","“wood, thicket”","OT"],
  maon:["","מָעוֹן","Ma'on","“dwelling”","OT"],
  engedi:["","עֵין גֶּדִי","Ein Gedi","“spring of the young goat”","OT"],
  gilboa:["","הַר הַגִּלְבֹּעַ","Har ha-Gilboa","","OT"],
  endor:["","עֵין דּוֹר","Ein Dor","","OT"],
  bethshan:["","בֵּית שַׁן","Beit Shan","","OT"]
};

/* ============================================================
   H — events in time order: {id, p, t, n, m: places mentioned, at: where an unnamed place is named}
   ============================================================ */
const H = [
 /* ---- Chosen king ---- */
 {id:"donkeys",p:"gibeah",t:"Kish, a Benjaminite, has a son Saul, “a handsome young man … taller than any of the people”. The donkeys are lost; Saul and a servant set out to find them",at:"10:26"},
 {id:"search",p:"shalishah",t:"They pass through the hill country of Ephraim, the land of Shalishah, the land of Shaalim and the land of Benjamin, and do not find them"},
 {id:"zuph",p:"ramah",t:"In the land of Zuph the servant suggests the man of God in the town. Samuel, told by the LORD the day before, seats Saul at the head of the feast and anoints him privately at dawn: “The LORD has anointed you to be prince over his heritage”",at:"7:17"},
 {id:"signs",p:"zelzah",t:"Three signs: two men at Rachel's tomb at Zelzah, three men at the oak of Tabor, and a band of prophets at Gibeath-elohim, where the Spirit rushes upon Saul and he prophesies",m:["gibeah"]},
 {id:"chosen",p:"mizpah",t:"Samuel gathers Israel at Mizpah; the lot falls on Benjamin, then on Saul, who is hiding among the baggage. “Long live the king!” Saul goes home to Gibeah",m:["gibeah"]},
 {id:"plowing",p:"gibeah",t:"Nahash the Ammonite besieges Jabesh-gilead. Saul, coming in from the field behind the oxen, hears; the Spirit rushes on him and he cuts up a yoke of oxen and sends the pieces through Israel",m:["jabesh"]},
 {id:"bezek",p:"bezek",t:"He musters the people at Bezek: 300,000 of Israel and 30,000 of Judah"},
 {id:"jabesh",p:"jabesh",t:"Marching through the night, Saul attacks in the morning watch and saves Jabesh-gilead"},
 {id:"gilgal",p:"gilgal",t:"At Gilgal they make Saul king before the LORD, offer peace offerings and rejoice greatly"},
 {id:"michmash",p:"michmash",t:"Saul keeps 2,000 men at Michmash and in the hill country of Bethel; 1,000 are with Jonathan in Gibeah of Benjamin",m:["bethel"]},
 {id:"geba",p:"geba",t:"Jonathan defeats the Philistine garrison at Geba; the Philistines gather at Michmash with chariots “like the sand on the seashore”",m:["michmash"]},
 {id:"gilgal2",p:"gilgal",t:"Saul blows the trumpet and calls the people to him at Gilgal; many hide in caves and cross the Jordan"},
 {id:"sacrifice",p:"gilgal",t:"Seven days pass and Samuel has not come; Saul offers the burnt offering himself. Samuel arrives: “You have done foolishly … the LORD has sought out a man after his own heart”"},
 {id:"gebacamp",p:"geba",t:"Saul and Jonathan stay at Geba of Benjamin with 600 men; the Philistine raiders go out in three companies. Only Saul and Jonathan have sword or spear",m:["michmash"]},
 {id:"pass",p:"pass",t:"Jonathan and his armor-bearer climb up between the crags Bozez and Seneh to the Philistine outpost: “Nothing can hinder the LORD from saving by many or by few.” They strike about twenty men; the ground trembles"},
 {id:"victory",p:"michmash",t:"Saul's watchmen in Gibeah see the camp melting away; Saul and his men join the battle, and the Philistines are routed past Beth-aven",m:["gibeah"],at:"14:5"},
 {id:"oath",p:"aijalon",t:"Saul's rash oath: no food until evening. Jonathan, not knowing, tastes honey in the forest. The people strike the Philistines from Michmash to Aijalon; the people rescue Jonathan from death",m:["michmash"]},
 {id:"wars",p:"gibeah",t:"Saul fights his enemies on every side — Moab, Ammon, Edom, the kings of Zobah, the Philistines and Amalek — and there is hard war with the Philistines all his days",at:"10:26"},
 /* ---- Rejected ---- */
 {id:"amalek",p:"amalek",t:"“Go and strike Amalek.” Saul musters 210,000 at Telaim and strikes the Amalekites from Havilah as far as Shur, but spares Agag and the best of the flocks"},
 {id:"carmel",p:"carmel",t:"Saul goes to Carmel and sets up a monument for himself, then turns and goes down to Gilgal"},
 {id:"rejected",p:"gilgal",t:"“To obey is better than sacrifice.” Saul tears Samuel's robe: “The LORD has torn the kingdom of Israel from you this day.” Samuel puts Agag to death at Gilgal"},
 {id:"gibeahhome",p:"gibeah",t:"Saul goes up to his house in Gibeah of Saul; Samuel does not see him again until the day of his death"},
 /* ---- Saul and David ---- */
 {id:"harp",p:"gibeah",t:"The Spirit of the LORD departs from Saul and a harmful spirit torments him; David son of Jesse of Bethlehem comes to play the lyre and becomes his armor-bearer",m:["bethlehem"],at:"15:34"},
 {id:"goliath",p:"elah",t:"The Philistines gather between Socoh and Azekah; Israel camps in the Valley of Elah. For forty days Goliath of Gath defies Israel, until David kills him with a sling and a stone",m:["socoh","azekah"]},
 {id:"covenant",p:"elah",t:"The soul of Jonathan is knit to the soul of David; he gives David his robe, his armor, his sword, bow and belt",at:"17:2"},
 {id:"jealous",p:"gibeah",t:"The women sing: “Saul has struck down his thousands, and David his ten thousands.” Saul eyes David from that day and hurls his spear at him twice",at:"15:34"},
 {id:"michal",p:"gibeah",t:"Saul offers his daughter Michal for a hundred Philistine foreskins, hoping David will fall; David brings two hundred",at:"15:34"},
 {id:"intercede",p:"gibeah",t:"Saul orders David killed. Jonathan pleads for him in the field: “Let not the king sin against his servant David.” Saul swears; David returns",at:"15:34"},
 {id:"window",p:"gibeah",t:"Saul's spear again; Michal lets David down through a window and puts an idol in his bed",at:"15:34"},
 {id:"naioth",p:"ramah",t:"Saul goes to Ramah, to the great cistern at Secu, then to Naioth; the Spirit comes on him too, and he lies naked before Samuel all day and night: “Is Saul also among the prophets?”"},
 {id:"arrows",p:"gibeah",t:"At the new moon feast Saul hurls his spear at Jonathan. Next morning Jonathan shoots the arrows in the field as the sign; David and Jonathan weep and part in peace",at:"15:34"},
 {id:"nob",p:"gibeah",t:"Saul sits under the tamarisk on the height at Gibeah. Doeg the Edomite tells of David at Nob; Saul has eighty-five priests killed and strikes Nob, the city of the priests",m:["nob"]},
 {id:"horesh",p:"horesh",t:"Jonathan goes to David at Horesh in the wilderness of Ziph and strengthens his hand in God: “You shall be king over Israel, and I shall be next to you.” They make a covenant"},
 {id:"maon",p:"maon",t:"The Ziphites betray David. Saul surrounds him in the wilderness of Maon, but a messenger comes: the Philistines have raided. The place is called the Rock of Escape",m:["ziph","keilah"]},
 {id:"engedi",p:"engedi",t:"With 3,000 men Saul seeks David among the Wildgoats' Rocks of En-gedi and goes into a cave to relieve himself; David cuts off a corner of his robe and spares him. Saul weeps: “You are more righteous than I”"},
 {id:"home24",p:"gibeah",t:"Saul goes home, but David and his men go up to the stronghold. There at Gibeah the Ziphites come to him again: “Is not David hiding himself on the hill of Hachilah?”",at:"24:22; 26:1"},
 {id:"hachilah",p:"ziph",t:"Again the Ziphites; Saul camps on the hill of Hachilah. By night David takes the spear and the water jar from beside the sleeping king. “Blessed be you, my son David!” They part for the last time"},
 /* ---- Gilboa ---- */
 {id:"gilboa",p:"gilboa",t:"The Philistines gather at Shunem; Saul camps on Gilboa. He sees their army and trembles; the LORD does not answer him by dreams, by Urim or by prophets",m:["shunem","jezreel"]},
 {id:"endor",p:"endor",t:"In disguise Saul goes by night to a medium at En-dor; Samuel appears: “Tomorrow you and your sons shall be with me.” Saul falls full length on the ground"},
 {id:"death",p:"gilboa",t:"The Philistines overtake Saul and his sons on Mount Gilboa; Jonathan, Abinadab and Malchi-shua are killed. Badly wounded by the archers, Saul falls on his own sword"},
 {id:"bethshan",p:"bethshan",t:"The Philistines cut off Saul's head, put his armor in the temple of Ashtaroth and fasten his body and his sons' to the wall of Beth-shan"},
 {id:"jabesh2",p:"jabesh",t:"The valiant men of Jabesh-gilead walk all night, take the bodies from the wall, burn them at Jabesh, bury the bones under the tamarisk and fast seven days"},
 {id:"reburial",p:"zela",t:"Years later David brings the bones of Saul and Jonathan from Jabesh-gilead and buries them in the tomb of Kish at Zela in Benjamin",m:["jabesh"]}
];

/* each person's own passages in 1 Samuel: [reference, event id] */
const TRACKS = {
 saul:[
  ["9:1-3","donkeys"],["9:4","search"],["9:5-10:1","zuph"],["10:2-16","signs"],["10:17-27","chosen"],["11:1-7","plowing"],["11:8","bezek"],
  ["11:9-11","jabesh"],["11:12-15","gilgal"],["13:1-2","michmash"],["13:3-4","gilgal2"],["13:5-15","sacrifice"],["13:16-23","gebacamp"],
  ["14:16-23","victory"],["14:24-46","oath"],["14:47-52","wars"],["15:1-9","amalek"],["15:10-12","carmel"],["15:13-33","rejected"],
  ["15:34-35","gibeahhome"],["16:14-23","harp"],["17:1-58","goliath"],["18:6-16","jealous"],["18:17-30","michal"],["19:1-7","intercede"],
  ["19:8-17","window"],["19:18-24","naioth"],["20:24-42","arrows"],["22:6-19","nob"],["23:19-28","maon"],["24:1-21","engedi"],["24:22","home24"],
  ["26:1-25","hachilah"],["28:4-6","gilboa"],["28:7-25","endor"],["31:1-7","death"],["31:8-10","bethshan"],["31:11-13","jabesh2"]
 ],
 jonathan:[
  ["13:2-3","geba"],["13:16-22","gebacamp"],["14:1-15","pass"],["14:24-46","oath"],["18:1-4","covenant"],["19:1-7","intercede"],
  ["20:1-42","arrows"],["23:15-18","horesh"],["31:1-7","death"],["31:8-10","bethshan"],["31:11-13","jabesh2"]
 ]
};

/* other Scripture about these events: [reference, event id, what it says] */
const OTHER = [
 ["Acts 13:21","chosen","They asked for a king, and God gave them Saul the son of Kish, a man of the tribe of Benjamin, for forty years"],
 ["Hosea 13:11","chosen","“I gave you a king in my anger, and I took him away in my wrath”"],
 ["Isaiah 10:28-29","michmash","The invader at Michmash crosses the pass; Geba trembles, Gibeah of Saul has fled"],
 ["Hosea 10:9","gibeahhome","“From the days of Gibeah you have sinned, O Israel”"],
 ["Matthew 12:3-4","nob","David entered the house of God and ate the bread of the Presence"],
 ["Mark 2:25-26","nob","In the time of Abiathar the high priest, David ate the bread of the Presence"],
 ["2 Samuel 1:17-27","death","David's lament: “How the mighty have fallen! … Saul and Jonathan, beloved and lovely”"],
 ["2 Samuel 1:1-16","death","An Amalekite brings Saul's crown to David at Ziklag"],
 ["1 Chronicles 10:1-14","death","Saul died for his breach of faith; he did not seek guidance from the LORD"],
 ["2 Samuel 2:4-7","jabesh2","David blesses the men of Jabesh-gilead for burying Saul"],
 ["2 Samuel 21:12-14","reburial","The bones of Saul and Jonathan buried in the tomb of Kish at Zela"],
 ["2 Samuel 9:1-13","covenant","For Jonathan's sake David shows kindness to his lame son Mephibosheth"],
 ["Psalm 52:1","nob","Psalm 52 heading: when Doeg the Edomite told Saul that David had come to the house of Ahimelech"],
 ["Psalm 54:1","maon","Psalm 54 heading: when the Ziphites went and told Saul, “Is not David hiding among us?”"],
 ["Psalm 59:1","window","Psalm 59 heading: when Saul sent men to watch his house in order to kill him"]
];

/* ============================================================
   DATES — [year, "when" phrase]. BC(n) = a value inside the year n BC.
   Saul reigned about 40 years (Acts 13:21) and died about 1010 BC, when David, 30, became king in Hebron
   (2 Samuel 5:4). The figures in 1 Samuel 13:1 are incomplete in the Hebrew text.
   ============================================================ */
const BC = n => 1.5 - n;
const DATES = {
 donkeys:[BC(1050)-0.3,"Saul a young man"], search:[BC(1050)-0.28,""], zuph:[BC(1050)-0.25,""], signs:[BC(1050)-0.2,""], chosen:[BC(1050)-0.1,""],
 plowing:[BC(1050),""], bezek:[BC(1050)+0.02,""], jabesh:[BC(1050)+0.04,""], gilgal:[BC(1050)+0.1,""],
 michmash:[BC(1048),"two years into his reign (13:1)"], geba:[BC(1048)+0.05,""], gilgal2:[BC(1048)+0.1,""], sacrifice:[BC(1048)+0.15,"after seven days"],
 gebacamp:[BC(1048)+0.2,""], pass:[BC(1048)+0.25,""], victory:[BC(1048)+0.27,""], oath:[BC(1048)+0.3,""], wars:[BC(1045),"all his days"],
 amalek:[BC(1030),""], carmel:[BC(1030)+0.1,""], rejected:[BC(1030)+0.2,""], gibeahhome:[BC(1030)+0.3,""],
 harp:[BC(1025),""], goliath:[BC(1024),"forty days of challenge (17:16)"], covenant:[BC(1024)+0.1,""], jealous:[BC(1023),""], michal:[BC(1022),""],
 intercede:[BC(1020),""], window:[BC(1020)+0.1,""], naioth:[BC(1020)+0.2,""], arrows:[BC(1020)+0.3,"the new moon"], nob:[BC(1019),""],
 horesh:[BC(1017),""], maon:[BC(1017)+0.2,""], engedi:[BC(1016),""], home24:[BC(1016)+0.3,""], hachilah:[BC(1015),""],
 gilboa:[BC(1010)-0.3,""], endor:[BC(1010)-0.29,"the night before the battle"], death:[BC(1010)-0.28,"after about forty years (Acts 13:21)"],
 bethshan:[BC(1010)-0.27,""], jabesh2:[BC(1010)-0.25,""], reburial:[BC(995),"in David's reign"]
};

/* periods used as headers in the All together list: [first event id, title] */
const PERIODS = [
 ["donkeys","Chosen king"],
 ["michmash","War with the Philistines"],
 ["amalek","Rejected"],
 ["harp","Saul and David"],
 ["gilboa","Gilboa"]
];

/* timeline bands */
function TIMELINE(minY, maxY){
  const segs=[
    {a:BC(1051),b:BC(1046),f:.3,name:'Chosen king'},{a:BC(1046),b:BC(1026),f:.12,name:'Rejected'},
    {a:BC(1026),b:BC(1011),f:.38,name:'Saul and David'},{a:BC(1011),b:BC(994),f:.2,name:'Gilboa'}];
  const ticks=[[BC(1050),'1050 BC'],[BC(1048),'1048 BC'],[BC(1030),'1030 BC'],[BC(1024),'1024 BC'],[BC(1020),'1020 BC'],[BC(1015),'1015 BC'],[BC(1010)-0.28,'1010 BC']];
  return {segs, ticks};
}

/* ============================================================
   GEOGRAPHY — coastlines, lakes, rivers [lat, lon]
   ============================================================ */
const GEO = {
 sea:[
  [[31.13,33.80],[31.30,34.24],[31.52,34.43],[31.67,34.55],[32.05,34.75],[32.33,34.85],[32.50,34.89],[32.83,34.96],[32.92,35.07],[33.27,35.20],[33.40,35.25],[33.40,33.80]]
 ],
 lakes:[
  [[31.770,35.535],[31.700,35.585],[31.500,35.585],[31.330,35.565],[31.250,35.490],[31.150,35.480],[31.040,35.440],[31.150,35.395],[31.350,35.395],[31.550,35.420],[31.720,35.480]],
  [[32.905,35.622],[32.870,35.650],[32.815,35.648],[32.755,35.635],[32.712,35.590],[32.720,35.560],[32.770,35.546],[32.830,35.520],[32.872,35.548],[32.890,35.598]]
 ],
 rivers:{
  jordanMid:[[33.055,35.615],[33.00,35.628],[32.95,35.635],[32.905,35.623]],
  jordanLower:[[32.709,35.573],[32.66,35.568],[32.62,35.563],[32.55,35.558],[32.47,35.566],[32.40,35.553],[32.32,35.562],[32.25,35.545],[32.17,35.540],[32.10,35.535],[32.03,35.525],[31.95,35.535],[31.88,35.545],[31.82,35.555],[31.77,35.555]],
  yarmuk:[[32.64,35.566],[32.68,35.65],[32.72,35.85],[32.70,36.05]],
  jabbok:[[32.10,35.535],[32.15,35.62],[32.20,35.72],[32.18,35.85],[32.08,35.95],[31.97,35.97]],
  yabis:[[32.39,35.57],[32.40,35.64],[32.42,35.72],[32.45,35.80]],
  kishon:[[32.81,35.04],[32.75,35.12],[32.68,35.22],[32.60,35.32],[32.55,35.40]],
  harodbrook:[[32.55,35.36],[32.52,35.42],[32.50,35.50]],
  elahbrook:[[31.66,35.03],[31.69,34.96],[31.71,34.90],[31.74,34.82]]
 },
 regions:[]
};

/* tribal territories and peoples: [text, lat, lon, size] */
const REGION_LABELS = [
 ["JUDAH",31.45,35.00,1.0],["BENJAMIN",31.90,35.33,0.7],["EPHRAIM",32.08,35.15,0.8],["MANASSEH",32.38,35.15,0.85],["ISSACHAR",32.62,35.45,0.65],
 ["GILEAD",32.30,35.90,0.8],["PHILISTINES",31.62,34.60,0.8],["AMMON",31.95,36.10,0.8],["MOAB",31.35,35.95,0.9],["NEGEV",31.05,34.90,0.8],
 ["WILDERNESS OF JUDAH",31.50,35.28,0.6]
];
/* feature labels: [text, lat, lon, size, class, minZoom, rotation] */
const FEATURE_LABELS = [
 ["Mediterranean Sea",32.30,34.25,1.2,"sea",0,-70],["Dead Sea (Salt Sea)",31.50,35.49,0.8,"lake",250,-75],["Jordan River",32.25,35.585,0.75,"lake",350,-85],
 ["Jezreel Valley",32.60,35.28,0.75,"plain",350,-25],["Wildgoats' Rocks",31.47,35.37,0.55,"plain",1500,0],["Rock of Escape (trad.)",31.40,35.16,0.55,"plain",2500,0]
];

/* ============================================================
   ROADS — ancient routes (best guesses); points are place ids or [lat, lon]
   ============================================================ */
const ROADS = [
 {name:"Ridge route",kind:"road",note:"Along the watershed of the hill country.",pts:["beersheba",[31.30,34.92],[31.40,35.00],"hebron",[31.62,35.13],"bethlehem","jerusalem","nob","gibeah","ramah","mizpah","bethel",[31.98,35.24],[32.06,35.28],[32.12,35.27],"shechem"]},
 {name:"Gibeah to Geba and Michmash",kind:"road",note:"East across the plateau to the gorge.",pts:["gibeah","zelzah","geba","pass","michmash"]},
 {name:"Michmash down to Gilgal",kind:"track",note:"Down the wadis to the Jordan Valley.",pts:["michmash",[31.88,35.35],"gilgal","jericho"]},
 {name:"Jericho to Jerusalem",kind:"road",note:"The ascent through the wilderness.",pts:["jericho",[31.84,35.39],[31.80,35.30],"jerusalem"]},
 {name:"Michmash to Gibeon and Beth-horon",kind:"road",note:"West along the plateau and down the descent of Beth-horon (14:31).",pts:["michmash",[31.88,35.22],"gibeon","bethhoron","aijalon"]},
 {name:"Bethlehem down to the Valley of Elah",kind:"road",note:"West from the hill country to the Shephelah.",pts:["bethlehem",[31.70,35.10],[31.67,35.03],"socoh","elah","azekah"]},
 {name:"Hebron to Ziph, Carmel and Maon",kind:"road",note:"South-east into the edge of the wilderness.",pts:["hebron","ziph","carmel","maon"]},
 {name:"Ziph to Horesh",kind:"track",note:"",pts:["ziph","horesh"]},
 {name:"Hebron to Keilah",kind:"road",note:"",pts:["hebron","keilah"]},
 {name:"Ascent to En-gedi",kind:"track",note:"Down through the wilderness to the spring.",pts:["ziph",[31.47,35.25],[31.4684,35.258],[31.4677,35.343],[31.4656,35.3464],[31.4648,35.3515],[31.4663,35.3515],[31.4648,35.3523],[31.4663,35.3531],[31.4627,35.3574],[31.4634,35.3548],[31.4605,35.3574],[31.4562,35.3666],[31.4555,35.3734],[31.4562,35.3801],"engedi"]},
 {name:"Hebron to the Negev",kind:"road",note:"South to Beersheba and the land of Amalek.",pts:["beersheba","amalek"]},
 {name:"Shechem to the Jezreel Valley",kind:"road",note:"Over the Dothan pass.",pts:["shechem",[32.2198,35.2915],[32.2313,35.2983],[32.2451,35.2983],[32.2704,35.2764],[32.2841,35.2705],[32.3,35.27],[32.41,35.24],[32.46,35.3],"jezreel"]},
 {name:"Shechem to Bezek",kind:"road",note:"North-east down the Wadi Far'ah side to Bezek.",pts:["shechem",[32.2196,35.2917],[32.2325,35.2993],[32.2571,35.2968],[32.2679,35.3044],[32.29,35.31],"bezek",[32.4135,35.4367],[32.4265,35.4384],[32.45,35.45],"bethshan"]},
 {name:"Bezek to Jabesh-gilead",kind:"track",note:"Saul's night march across the Jordan (11:9–11).",pts:["bezek",[32.3795,35.418],[32.3737,35.4315],[32.3867,35.4595],[32.3925,35.5248],[32.4,35.555],[32.4022,35.6061],[32.3993,35.618],[32.4022,35.6197],[32.4001,35.6256],"jabesh"]},
 {name:"Jezreel Valley road",kind:"road",note:"Along the valley below Gilboa.",pts:["jezreel","shunem","endor"]},
 {name:"Jezreel to Gilboa and Beth-shan",kind:"road",note:"",pts:["jezreel",[32.5219,35.3355],[32.4966,35.3551],[32.4612,35.3917],[32.4526,35.4054],[32.4439,35.4079],[32.4367,35.4037],"gilboa",[32.4316,35.4213],[32.4417,35.4239],[32.4439,35.4358],[32.4576,35.4536],"bethshan"]},
 {name:"Beth-shan to Jabesh-gilead",kind:"road",note:"Across the Jordan to the Wadi Yabis (31:12).",pts:["bethshan",[32.45,35.56],"jabesh"]},
 {name:"Gilgal up the Jordan Valley",kind:"road",note:"",pts:["gilgal",[31.95,35.50],[32.10,35.53],[32.33,35.56],[32.45,35.56]]}
];

/* ============================================================
   DATA — The Judges map (Judges 1–16, Ruth, 1 Samuel 1–25): every judge from Othniel to Samuel
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx | mtnctx | off | unk (location unknown: listed, not drawn)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   ============================================================ */
const PLACES = {
  // Othniel
  debir:["Debir (Kiriath-sepher)",31.4544,35.0153,"town",1,"Usually Khirbet Rabud, south-west of Hebron. Othniel took it and won Achsah, Caleb's daughter (Judges 1:11–13; Joshua 15:15–17)."],
  aramnaharaim:["Aram-naharaim (Mesopotamia)",36.5,39.0,"off",2,"“Aram of the two rivers”, the land of the upper Euphrates around Haran, home of Cushan-rishathaim (3:8). Off the map."],
  // Ehud and Shamgar
  idols:["The carved stones by Gilgal",31.857,35.49,"site",3,"Ehud “turned back at the idols near Gilgal” (3:19) and escaped past them (3:26). The Hebrew pesilim are carved images or perhaps boundary stones; the marker is beside Gilgal."],
  seirah:["Seirah","","","unk",3,"Ehud escaped to Seirah (3:26), on the way up to the hill country of Ephraim; location unknown."],
  ephraimhills:["Hill country of Ephraim",32.06,35.24,"area",2,"Ehud blew the trumpet here and led Israel down to the Jordan (3:27). The marker is near Shiloh."],
  moabfords:["Fords of the Jordan toward Moab",31.84,35.55,"site",2,"“They seized the fords of the Jordan against the Moabites and did not let anyone pass over” (3:28): the crossings east of Jericho."],
  philistia:["Philistine plain",31.62,34.62,"area",2,"Shamgar son of Anath struck down 600 Philistines with an oxgoad (3:31). No town is named."],
  // Abimelech
  gerizim:["Mount Gerizim",32.1995,35.2729,"mtn",1,"Jotham stood on its top and called out the parable of the trees to the lords of Shechem below (9:7)."],
  beer:["Beer","","","unk",3,"Jotham fled to Beer and lived there, out of Abimelech's reach (9:21); location unknown."],
  arumah:["Arumah (location uncertain)",32.136,35.342,"town",2,"Abimelech's base (9:31, 41); usually Khirbet el-'Urma, south-east of Shechem."],
  zalmon:["Mount Zalmon","","","unk",3,"Abimelech cut brushwood on Mount Zalmon to burn the stronghold of the tower of Shechem (9:48); near Shechem, perhaps Mount Ebal or a spur of Gerizim."],
  thebez:["Thebez",32.3208,35.3697,"town",1,"Usually Tubas, north-east of Shechem. A woman dropped a millstone on Abimelech from its tower (9:50–53)."],
  // Jephthah and the minor judges
  shamir:["Shamir in the hill country of Ephraim","","","unk",3,"Tola of Issachar lived, judged and was buried at Shamir (10:1–2); location unknown."],
  havvothjair:["Havvoth-jair, in Gilead",32.62,35.86,"area",2,"Jair's thirty sons had thirty towns, “called Havvoth-jair to this day, in the land of Gilead” (10:4); the tent villages of northern Gilead."],
  kamon:["Kamon (location uncertain)",32.583,35.817,"site",3,"Where Jair was buried (10:5); perhaps Qamm, south of the Yarmuk."],
  tob:["Land of Tob",32.62,36.05,"area",1,"Where Jephthah fled from his brothers and gathered raiders (11:3). North-east of Gilead toward the desert; et-Taiyibeh is one proposal."],
  mizpahgilead:["Mizpah of Gilead (location uncertain)",32.10,35.79,"town",1,"Jephthah's home, where Israel camped against Ammon (10:17; 11:11, 34). Perhaps near Khirbet Jal'ad, south of the Jabbok; others place it farther north."],
  abelkeramim:["Abel-keramim (location uncertain)",31.88,35.88,"site",2,"“From Aroer to the neighborhood of Minnith, twenty cities, and as far as Abel-keramim” (11:33): the edge of Ammon, near Rabbah. Aroer and Minnith are not located."],
  rabbah:["Rabbah of the Ammonites",31.954,35.934,"ctx",2,"The Ammonite capital (modern Amman)."],
  gilead:["Jephthah's city in Gilead",32.30,35.82,"area",3,"Jephthah “was buried in one of the cities of Gilead” (12:7); the town is not named, so the circle covers the hill country of Gilead."],
  pirathon:["Pirathon",32.167,35.167,"town",2,"Usually Far'ata, west of Shechem. Abdon son of Hillel judged from here and was buried here (12:13–15)."],
  aijalonz:["Aijalon in the land of Zebulun","","","unk",3,"Elon the Zebulunite was buried here (12:12); location unknown (not the Aijalon of Dan)."],
  // Deborah and Barak
  deborahpalm:["Palm of Deborah",31.895,35.225,"site",1,"“Between Ramah and Bethel in the hill country of Ephraim” (4:5), where Israel came to Deborah for judgment."],
  kedesh:["Kedesh-naphtali",33.1117,35.5297,"town",1,"Barak's home (4:6). Usually Tel Kedesh in Upper Galilee; some prefer a Kedesh above the Sea of Galilee, nearer the battle."],
  tabor:["Mount Tabor",32.6869,35.3900,"mtn",1,"The rounded mountain at the north-east corner of the Jezreel Valley, where Barak gathered 10,000 men (4:6, 12–14)."],
  kishon:["River Kishon (by Taanach and Megiddo)",32.60,35.24,"water",1,"“The torrent Kishon swept them away” (5:21); the battle was “at Taanach, by the waters of Megiddo” (5:19)."],
  megiddo:["Megiddo",32.5856,35.1844,"ctx",2,""],
  taanach:["Taanach",32.5175,35.2170,"ctx",3,""],
  harosheth:["Harosheth-hagoyim (location uncertain)",32.73,35.10,"ctx",3,"Sisera's base (4:2, 13, 16); perhaps in the narrow pass where the Kishon leaves the valley."],
  zaanannim:["Jael's tent, by the oak in Zaanannim","","","unk",3,"Near Kedesh (4:11, 17); location unknown."],
  // Gideon
  ophrah:["Ophrah (location uncertain)",32.6097,35.4339,"town",1,"Ophrah of the Abiezrites, Gideon's home (6:11). Location unknown; et-Taiyibeh above the Jezreel Valley is one proposal."],
  harod:["Spring of Harod",32.5506,35.3561,"site",1,"'Ein Harod at the foot of Mount Gilboa, where the 300 lapped the water (7:1–7)."],
  midiancamp:["Midian's camp, below the hill of Moreh",32.561,35.367,"site",2,"“North of them, by the hill of Moreh, in the valley” (7:1); the camp lay across the Jezreel Valley."],
  moreh:["Hill of Moreh",32.6167,35.3333,"mtnctx",3,"Giv'at HaMoreh."],
  bethshan:["Beth-shan",32.5039,35.5031,"ctx",3,""],
  abelmeholah:["Abel-meholah (location uncertain)",32.40,35.54,"ctx",3,"The Midianites fled toward it (7:22)."],
  jordanford:["Fords of the Jordan",32.20,35.555,"site",2,"Ephraim seized the waters “as far as Beth-barah, and also the Jordan” (7:24); Gideon crossed to Succoth (8:4–5). The marker is at the fords near Adam."],
  succoth:["Succoth",32.1966,35.6203,"town",1,"Tell Deir Alla, where the Jabbok enters the Jordan Valley (8:5)."],
  penuel:["Penuel",32.181,35.685,"town",2,"Probably Tell edh-Dhahab esh-Sharqi on the Jabbok (8:8)."],
  jogbehah:["Jogbehah (by the caravan road)",32.017,35.867,"site",2,"El-Jubeiha, north of Amman. Gideon went “by the caravan route east of Nobah and Jogbehah” and struck the camp at Karkor, whose location is unknown (8:10–11)."],
  // Samson
  zorah:["Zorah",31.7639,34.9858,"town",1,"Tel Tzora above the Sorek valley, Samson's home and burial place (13:2; 16:31)."],
  eshtaol:["Eshtaol",31.78,35.01,"ctx",3,"“Between Zorah and Eshtaol” (13:25; 16:31)."],
  timnah:["Timnah",31.7847,34.9136,"town",1,"Tel Batash in the Sorek valley, a Philistine town (14:1)."],
  sorek:["Valley of Sorek",31.775,34.96,"site",2,"Where Delilah lived (16:4); the broad valley running from the hills toward the Philistine plain."],
  bethshemesh:["Beth-shemesh",31.7516,34.9758,"ctx",2,"Where the ark returned from the Philistines (1 Samuel 6)."],
  ashkelon:["Ashkelon",31.6686,34.5527,"town",2,"Philistine city on the coast (14:19)."],
  etam:["Rock of Etam (location uncertain)",31.70,35.05,"site",2,"Samson lived “in the cleft of the rock of Etam” (15:8), in Judah's territory; exact place unknown."],
  lehi:["Lehi (location uncertain)",31.72,34.98,"site",2,"Ramath-lehi, “hill of the jawbone”, and the spring En-hakkore (15:9–19); probably near Beth-shemesh."],
  gaza:["Gaza",31.5040,34.4640,"town",1,"The southernmost Philistine city: its gates (16:3), the prison mill and the temple of Dagon (16:21–30)."],
  hebron:["Hebron",31.5248,35.1020,"ctx",2,"Samson carried the gates of Gaza “to the top of the hill that is in front of Hebron” (16:3)."],
  ekron:["Ekron",31.7786,34.8506,"ctx",3,""],
  ashdod:["Ashdod",31.7542,34.6603,"ctx",3,""],
  gath:["Gath",31.7006,34.8456,"ctx",3,""],
  // Ruth
  bethlehem:["Bethlehem",31.7054,35.2024,"town",1,"Bethlehem in Judah, “the house of bread” (Ruth 1:1)."],
  boazfield:["Boaz's field",31.700,35.215,"site",2,"The barley fields east of Bethlehem (Ruth 2:3); the traditional Shepherds' Fields lie here."],
  moab:["Fields of Moab",31.55,35.82,"area",1,"The plateau east of the Dead Sea, where Elimelech's family lived about ten years (Ruth 1:1–4)."],
  // Samuel
  shiloh:["Shiloh",32.0556,35.2897,"town",1,"Khirbet Seilun, where the tabernacle stood and Eli was priest (1 Samuel 1:3)."],
  ramah:["Ramah (Ramathaim-zophim)",31.8517,35.2306,"town",1,"Samuel's home and burial place (1:19; 25:1). The marker is er-Ram, north of Jerusalem; others place it at Nebi Samwil or at Rentis (Arimathea)."],
  mizpah:["Mizpah",31.8867,35.2172,"town",1,"Tell en-Nasbeh, where Samuel gathered Israel (7:5) and Saul was chosen by lot (10:17); some prefer Nebi Samwil."],
  bethel:["Bethel",31.9306,35.2219,"town",2,"On Samuel's yearly circuit (7:16)."],
  gilgal:["Gilgal",31.855,35.485,"site",1,"Near Jericho, on Samuel's circuit (7:16); where Saul's kingship was renewed (11:14). The exact site is unknown."],
  jericho:["Jericho (the City of Palms)",31.8711,35.4440,"town",2,"Eglon king of Moab took “the City of Palms” and held Israel eighteen years; Ehud killed him there (3:13–25)."],
  jerusalem:["Jebus (Jerusalem)",31.7767,35.2345,"ctx",2,"Still a Jebusite city (Judges 19:10–12)."],
  aphek:["Aphek and Ebenezer",32.1053,34.9300,"site",2,"Israel camped at Ebenezer and the Philistines at Aphek when the ark was captured (1 Samuel 4:1)."],
  kiriathjearim:["Kiriath-jearim",31.8065,35.1036,"town",2,"Deir el-Azar; the ark stayed here twenty years (1 Samuel 7:1–2)."],
  endor:["En-dor",32.6331,35.4114,"ctx",2,"Where Saul consulted the medium on the night before Gilboa (1 Samuel 28:7)."],
  shechem:["Shechem",32.2133,35.2819,"town",1,"Tell Balata, between Mount Gerizim and Mount Ebal. Abimelech was made king here “by the oak of the pillar” (9:6), and later razed it and sowed it with salt (9:45)."],
  hazor:["Hazor",33.0172,35.5683,"ctx",2,"City of Jabin king of Canaan (4:2)."],
  beersheba:["Beersheba",31.2447,34.8406,"ctx",3,""]
};

/* ============================================================
   NAMES — [Greek (Septuagint / New Testament), Hebrew (Leningrad Codex), transliteration, meaning, source]
   ============================================================ */
const NAMES = {
  debir:["","דְּבִר · קִרְיַת־סֵפֶר","Devir · Qiryat Sefer","Kiriath-sepher, “town of the book” (1:11)","OT"],
  aramnaharaim:["","אֲרַם נַהֲרָיִם","Aram Naharayim","“Aram of the two rivers”","OT"],
  idols:["","הַפְּסִילִים","ha-Pesilim","“the carved (stones)” (3:19)","OT"],
  seirah:["","הַשְּׂעִירָה","ha-Se'irah","","OT"],
  ephraimhills:["","הַר אֶפְרָיִם","Har Efrayim","","OT"],
  moabfords:["","מַעְבְּרוֹת הַיַּרְדֵּן","Ma'berot ha-Yarden","“the fords of the Jordan” (3:28)","OT"],
  philistia:["","פְּלִשְׁתִּים","Pelishtim","","OT"],
  jericho:["Ἰεριχώ","עִיר הַתְּמָרִים · יְרִיחוֹ","Ir ha-Temarim · Yeriḥo","“the City of Palms” (3:13)","OT"],
  shechem:["Συχέμ","שְׁכֶם","Shekhem","“shoulder”","OT"],
  gerizim:["","הַר גְּרִזִּים","Har Gerizim","","OT"],
  beer:["","בְּאֵר","Be'er","“well”","OT"],
  arumah:["","אֲרוּמָה","Arumah","","OT"],
  zalmon:["","הַר צַלְמוֹן","Har Tsalmon","","OT"],
  thebez:["","תֵּבֵץ","Tevets","","OT"],
  shamir:["","שָׁמִיר","Shamir","","OT"],
  havvothjair:["","חַוֺּת יָאִיר","Ḥavvot Ya'ir","“tent villages of Jair” (10:4)","OT"],
  kamon:["","קָמוֹן","Qamon","","OT"],
  tob:["","אֶרֶץ טוֹב","Erets Tov","“the good land”","OT"],
  mizpahgilead:["","מִצְפֵּה גִלְעָד · הַמִּצְפָּה","Mitspeh Gil'ad · ha-Mitspah","“the watchtower of Gilead” (11:29)","OT"],
  abelkeramim:["","אָבֵל כְּרָמִים","Avel Keramim","“meadow of vineyards”","OT"],
  gilead:["","גִּלְעָד","Gil'ad","","OT"],
  pirathon:["","פִּרְעָתוֹן","Pir'aton","","OT"],
  aijalonz:["","אַיָּלוֹן בְּאֶרֶץ זְבוּלֻן","Ayyalon be-Erets Zevulun","","OT"],
  deborahpalm:["","תֹּמֶר דְּבוֹרָה","Tomer Devorah","“the palm of Deborah” (4:5)","OT"],
  kedesh:["","קֶדֶשׁ נַפְתָּלִי","Qedesh Naftali","“holy (place) of Naphtali”","OT"],
  tabor:["","הַר תָּבוֹר","Har Tavor","","OT"],
  kishon:["","נַחַל קִישׁוֹן","Naḥal Qishon","","OT"],
  ophrah:["","עָפְרָה","Ofrah","","OT"],
  harod:["","עֵין חֲרֹד","Ein Ḥarod","“spring of trembling” — “whoever is fearful and trembling, let him return” (7:3)","OT"],
  midiancamp:["","גִּבְעַת הַמּוֹרֶה","Giv'at ha-Moreh","“hill of the teacher”","OT"],
  jordanford:["Ἰορδάνης","הַיַּרְדֵּן","ha-Yarden","","OT"],
  succoth:["","סֻכּוֹת","Sukkot","“booths”","OT"],
  penuel:["","פְּנוּאֵל","Penu'el","“face of God”","OT"],
  jogbehah:["","יָגְבְּהָה","Yogbehah","","OT"],
  zorah:["","צָרְעָה","Tsor'ah","","OT"],
  timnah:["","תִּמְנָה","Timnah","","OT"],
  sorek:["","נַחַל שֹׂרֵק","Naḥal Soreq","“valley of the choice vine”","OT"],
  ashkelon:["","אַשְׁקְלוֹן","Ashqelon","","OT"],
  etam:["","סֶלַע עֵיטָם","Sela Eitam","“rock of Etam”","OT"],
  lehi:["","לֶחִי · רָמַת לֶחִי","Leḥi · Ramat Leḥi","“jawbone” · “hill of the jawbone” (15:17)","OT"],
  gaza:["","עַזָּה","Azzah","“strong”","OT"],
  bethlehem:["Βηθλέεμ","בֵּית לֶחֶם · אֶפְרָתָה","Beit Leḥem · Efratah","“house of bread”","OT"],
  boazfield:["","שְׂדֵה בֹעַז","Sedeh Bo'az","“Boaz's field” (Ruth 2:3)","OT"],
  moab:["","שְׂדֵה מוֹאָב","Sedeh Mo'av","“the fields of Moab” (Ruth 1:1)","OT"],
  shiloh:["","שִׁלֹה","Shiloh","","OT"],
  ramah:["Ἀριμαθαία","הָרָמָה · רָמָתַיִם צוֹפִים","ha-Ramah · Ramatayim Tsofim","“the height”; in Greek Arimathea, home of Joseph (Luke 23:51)","OT"],
  mizpah:["","הַמִּצְפָּה","ha-Mitspah","“the watchtower”","OT"],
  bethel:["","בֵּית־אֵל","Beit-El","“house of God”","OT"],
  gilgal:["","הַגִּלְגָּל","ha-Gilgal","“the circle”","OT"],
  aphek:["","אֲפֵק · אֶבֶן הָעֵזֶר","Afeq · Even ha-Ezer","Ebenezer, “stone of help” — “till now the LORD has helped us” (7:12)","OT"],
  kiriathjearim:["","קִרְיַת יְעָרִים","Qiryat Ye'arim","“town of forests”","OT"],
  endor:["","עֵין דּוֹר","Ein Dor","“spring of Dor”","OT"]
};

/* ============================================================
   H — events in time order: {id, p, t, n, m: places mentioned, at: where an unnamed place is named}
   ============================================================ */
const H = [
 /* ---- Othniel ---- */
 {id:"debir",p:"debir",t:"Judah goes against Debir, formerly Kiriath-sepher. Caleb promises his daughter Achsah to whoever takes it; Othniel son of Kenaz, Caleb's younger brother, captures it and marries her",m:["hebron"]},
 {id:"springs",p:"debir",t:"Achsah asks her father for a field and a blessing: “You have set me in the land of the Negev; give me also springs of water.” Caleb gives her the upper springs and the lower springs",at:"1:11"},
 {id:"cushan",p:"aramnaharaim",t:"Israel serves the Baals and the Asheroth; the LORD sells them into the hand of Cushan-rishathaim king of Aram-naharaim for eight years. They cry out, and the LORD raises up Othniel: the Spirit of the LORD is upon him, he judges Israel, goes out to war and prevails. The land has rest forty years"},
 /* ---- Ehud ---- */
 {id:"palms",p:"jericho",t:"Eglon king of Moab gathers Ammon and Amalek, defeats Israel and takes the City of Palms; Israel serves him eighteen years"},
 {id:"tribute",p:"jericho",t:"The LORD raises up Ehud son of Gera, a left-handed Benjaminite. He makes a two-edged sword a cubit long, straps it to his right thigh under his clothes, and brings Israel's tribute to Eglon, a very fat man",at:"3:13"},
 {id:"idols",p:"idols",t:"Ehud sends the tribute-bearers away; he himself turns back at the carved stones near Gilgal: “I have a secret message for you, O king.” — “Silence!” And all his attendants go out"},
 {id:"eglon",p:"jericho",t:"In the cool roof chamber Ehud says, “I have a message from God for you,” draws the sword with his left hand and thrusts it into Eglon's belly; he locks the doors and leaves by the porch. The servants wait until they are ashamed, then find their lord dead",at:"3:13"},
 {id:"seirah",p:"seirah",t:"While they delay, Ehud escapes past the carved stones to Seirah"},
 {id:"ehudtrumpet",p:"ephraimhills",t:"He sounds the trumpet in the hill country of Ephraim: “Follow me, for the LORD has given your enemies the Moabites into your hand”"},
 {id:"ehudfords",p:"moabfords",t:"Israel seizes the fords of the Jordan toward Moab and lets no one cross; about 10,000 Moabites, all strong, able men, are killed. Moab is subdued, and the land has rest eighty years",m:["moab"]},
 /* ---- Shamgar ---- */
 {id:"shamgar",p:"philistia",t:"After Ehud comes Shamgar son of Anath, who strikes down 600 Philistines with an oxgoad; he too saves Israel"},
 /* ---- Deborah and Barak ---- */
 {id:"palm",p:"deborahpalm",t:"Jabin king of Canaan, who reigns in Hazor, oppresses Israel twenty years with 900 iron chariots. Deborah, a prophetess, judges Israel under her palm between Ramah and Bethel",m:["hazor"]},
 {id:"kedesh",p:"kedesh",t:"Deborah summons Barak from Kedesh-naphtali: “Go, gather your men at Mount Tabor.” — “If you will go with me, I will go.” She goes with him to Kedesh; Zebulun and Naphtali are called out"},
 {id:"tabor",p:"tabor",t:"Barak goes up Mount Tabor with 10,000 men. Sisera gathers his chariots at the Kishon. “Up! This is the day … Does not the LORD go out before you?”",m:["harosheth"]},
 {id:"battle",p:"kishon",t:"Barak comes down from Tabor; the LORD routs Sisera and all his chariots; Barak pursues to Harosheth-hagoyim, and not a man is left",m:["harosheth","megiddo","taanach"],at:"4:13"},
 {id:"jael",p:"zaanannim",t:"Sisera flees on foot to the tent of Jael, wife of Heber the Kenite; she gives him milk, and while he sleeps she drives a tent peg through his temple. Barak arrives to find him dead",at:"4:11"},
 {id:"song",p:"kishon",t:"The Song of Deborah and Barak: “The kings came, they fought … at Taanach, by the waters of Megiddo … the torrent Kishon swept them away.” The land has rest forty years",m:["megiddo","taanach","tabor"]},
 /* ---- Gideon ---- */
 {id:"ophrah",p:"ophrah",t:"Midian ravages the land for seven years. The angel of the LORD finds Gideon beating out wheat in a winepress at Ophrah: “The LORD is with you, O mighty man of valor.” Gideon builds an altar, “The LORD is Peace”"},
 {id:"baal",p:"ophrah",t:"By night Gideon tears down his father's altar of Baal and the Asherah pole; the town calls him Jerubbaal, “let Baal contend”",at:"6:24"},
 {id:"fleece",p:"ophrah",t:"Midian and Amalek camp in the Valley of Jezreel. The Spirit clothes Gideon; he calls out Manasseh, Asher, Zebulun and Naphtali, and asks for the sign of the fleece, wet and then dry",at:"6:24"},
 {id:"harod",p:"harod",t:"Camped at the spring of Harod: 22,000 fearful men go home; of 10,000, the 300 who lap the water like dogs are kept"},
 {id:"camp",p:"midiancamp",t:"By night Gideon and his servant Purah creep down to the Midianite camp and hear a dream: a barley loaf tumbling into the camp and flattening a tent — “the sword of Gideon”",at:"7:1"},
 {id:"trumpets",p:"midiancamp",t:"Three hundred men with trumpets, empty jars and torches surround the camp; “A sword for the LORD and for Gideon!” The Midianites turn on one another and flee toward Beth-shittah and Abel-meholah",m:["abelmeholah","bethshan"],at:"7:1"},
 {id:"ephraimwaters",p:"jordanford",t:"Ephraim seizes the fords of the Jordan and kills the Midianite princes Oreb and Zeeb; Gideon soothes their anger: “Is not the gleaning of Ephraim better than the vintage of Abiezer?”"},
 {id:"succoth",p:"succoth",t:"Exhausted yet pursuing, the 300 cross the Jordan. The officials of Succoth refuse bread: “Are Zebah and Zalmunna already in your hand?”"},
 {id:"penuel",p:"penuel",t:"Penuel answers the same; Gideon vows to break down its tower"},
 {id:"karkor",p:"jogbehah",t:"Up the caravan road east of Nobah and Jogbehah, Gideon strikes the camp at Karkor, which felt secure, and captures Zebah and Zalmunna"},
 {id:"punish",p:"succoth",t:"Returning by the ascent of Heres, Gideon punishes the elders of Succoth with thorns and breaks the tower of Penuel; he kills Zebah and Zalmunna",m:["penuel"]},
 {id:"ephod",p:"ophrah",t:"“I will not rule over you; the LORD will rule over you.” From the golden earrings Gideon makes an ephod and puts it in Ophrah, and Israel goes astray after it"},
 {id:"gideondies",p:"ophrah",t:"The land has rest forty years in the days of Gideon. He dies in a good old age and is buried in the tomb of his father Joash at Ophrah"},
 /* ---- Abimelech ---- */
 {id:"abmshechem",p:"shechem",t:"Abimelech, Gideon's son by his concubine in Shechem, persuades his mother's kinsmen: “Remember that I am your bone and your flesh.” They give him seventy pieces of silver from the house of Baal-berith, and he hires worthless and reckless men"},
 {id:"abmophrah",p:"ophrah",t:"He goes to his father's house at Ophrah and kills his seventy brothers, the sons of Jerubbaal, on one stone. Only Jotham, the youngest, survives, because he hid himself"},
 {id:"abmking",p:"shechem",t:"All the lords of Shechem and Beth-millo make Abimelech king by the oak of the pillar at Shechem"},
 {id:"jotham",p:"gerizim",t:"Jotham stands on top of Mount Gerizim and cries out the parable of the trees: the olive, the fig and the vine refuse to be king, but the bramble says, “Come and take refuge in my shade; if not, let fire come out of the bramble.” Then he flees to Beer",m:["shechem","beer"]},
 {id:"gaal",p:"shechem",t:"Abimelech rules three years; then God sends an evil spirit between him and the lords of Shechem. They set ambushes on the mountain tops; Gaal son of Ebed moves in and boasts at the harvest feast: “Who is Abimelech, that we should serve him?”"},
 {id:"arumah",p:"arumah",t:"Zebul, the governor of the city, sends word secretly to Abimelech. He comes by night in four companies and routs Gaal at the gate of Shechem; Abimelech stays at Arumah and Zebul drives Gaal out",m:["shechem"]},
 {id:"shechemfalls",p:"shechem",t:"The next day Abimelech ambushes the people going out to the fields, takes the city, kills its people, razes it and sows it with salt",at:"9:41"},
 {id:"tower",p:"shechem",t:"The lords of the tower of Shechem hide in the stronghold of the house of El-berith. Abimelech cuts brushwood on Mount Zalmon, piles it against the stronghold and burns it over them: about a thousand men and women die",m:["zalmon"]},
 {id:"thebez",p:"thebez",t:"At Thebez the people flee into a strong tower. As Abimelech comes near the door to burn it, a woman drops an upper millstone on his head and crushes his skull. “Draw your sword and kill me, lest they say, ‘A woman killed him.’” So God repays the evil Abimelech did to his father, and the curse of Jotham comes on Shechem"},
 /* ---- Tola ---- */
 {id:"tola",p:"shamir",start:1,t:"After Abimelech, Tola son of Puah, of Issachar, rises to save Israel. He lives at Shamir in the hill country of Ephraim, judges Israel twenty-three years, and is buried at Shamir"},
 /* ---- Ruth and Naomi ---- */
 {id:"leave",p:"bethlehem",t:"In the days when the judges ruled there is a famine; Elimelech of Bethlehem goes with Naomi and their sons Mahlon and Chilion to sojourn in Moab"},
 {id:"moab",p:"moab",t:"Elimelech dies; the sons marry Orpah and Ruth, women of Moab; after about ten years both sons die. Naomi sets out for home: “Where you go I will go … your people shall be my people, and your God my God”"},
 {id:"arrive",p:"bethlehem",t:"The two women come to Bethlehem at the beginning of barley harvest; the town is stirred: “Is this Naomi?” — “Call me Mara”"},
 {id:"gleaning",p:"boazfield",t:"Ruth gleans in the field of Boaz, a worthy man of Elimelech's clan. “The LORD be with you!” — “The LORD bless you!” He lets her glean among the sheaves",at:"2:4"},
 {id:"threshing",p:"boazfield",t:"At the threshing floor at night Ruth lies at Boaz's feet: “Spread your wings over your servant, for you are a redeemer”",at:"2:4"},
 {id:"gate",p:"bethlehem",t:"At the town gate before ten elders Boaz redeems Elimelech's land and takes Ruth as his wife: “May you act worthily in Ephrathah and be renowned in Bethlehem”"},
 {id:"obed",p:"bethlehem",t:"Ruth bears Obed; Naomi becomes his nurse. Obed is the father of Jesse, the father of David",at:"4:11"},
 /* ---- Jair ---- */
 {id:"jair",p:"havvothjair",start:1,t:"Jair the Gileadite judges Israel twenty-two years. He has thirty sons who ride on thirty donkeys and have thirty towns in Gilead, called Havvoth-jair to this day"},
 {id:"jairburied",p:"kamon",t:"Jair dies and is buried in Kamon"},
 /* ---- Jephthah ---- */
 {id:"mizpahcamp",p:"mizpahgilead",t:"Israel serves the Baals; the LORD sells them to the Philistines and the Ammonites, who crush Gilead for eighteen years. “We have sinned.” — “Go and cry out to the gods you have chosen.” They put away the foreign gods. Ammon camps in Gilead and Israel at Mizpah: “Who will begin the fight?”"},
 {id:"tob",p:"tob",t:"Jephthah the Gileadite, a mighty warrior, the son of a prostitute, was driven out by his half-brothers: “You shall not inherit in our father's house.” He fled to the land of Tob, and worthless men gathered to him and went raiding with him"},
 {id:"elders",p:"tob",t:"When Ammon makes war, the elders of Gilead go to the land of Tob to bring Jephthah back: “Come and be our leader.” — “Did you not hate me? … If the LORD gives them over to me, I will be your head”"},
 {id:"covenant",p:"mizpahgilead",t:"The people make him head and leader over them, and Jephthah speaks all his words before the LORD at Mizpah"},
 {id:"messages",p:"mizpahgilead",t:"Jephthah sends messengers to the king of Ammon, who claims the land from the Arnon to the Jabbok. Jephthah recounts how Israel went around Edom and Moab and took the land of the Amorite king Sihon, three hundred years ago: “The LORD, the Judge, decide this day between Israel and the Ammonites”",at:"11:11"},
 {id:"vow",p:"mizpahgilead",t:"The Spirit of the LORD comes upon Jephthah; he passes through Gilead and Manasseh to Mizpah of Gilead, and vows: “Whatever comes out from the doors of my house to meet me when I return in peace … I will offer it up for a burnt offering”"},
 {id:"victory",p:"abelkeramim",t:"He crosses over to fight the Ammonites, and the LORD gives them into his hand: a great blow from Aroer to the neighborhood of Minnith, twenty cities, and as far as Abel-keramim. Ammon is subdued",m:["rabbah"]},
 {id:"daughter",p:"mizpahgilead",t:"At his home in Mizpah his daughter, his only child, comes out to meet him with tambourines and dances. “Alas, my daughter!” — “Do to me according to what has gone out of your mouth.” She mourns two months on the mountains; he does to her according to his vow, and the daughters of Israel lament her four days a year"},
 {id:"shibboleth",p:"jordanford",t:"The men of Ephraim cross over and threaten to burn his house. Gilead strikes Ephraim and seizes the fords of the Jordan; whoever says “Sibboleth” for “Shibboleth” is killed there: 42,000 of Ephraim fall"},
 {id:"jephthahdies",p:"gilead",t:"Jephthah judges Israel six years; then he dies and is buried in his city in Gilead"},
 /* ---- Samuel and Samson ---- */
 {id:"hannah",p:"shiloh",t:"Elkanah of Ramathaim-zophim goes up each year to worship at Shiloh. Hannah, childless, weeps and vows: if given a son, she will give him to the LORD. Eli thinks she is drunk",m:["ramah"]},
 {id:"born",p:"ramah",t:"At Ramah the LORD remembers Hannah: she bears Samuel, “asked of God”"},
 {id:"dedicated",p:"shiloh",t:"Weaned, the child is brought to Eli at Shiloh: “For this child I prayed.” Hannah's song: “My heart exults in the LORD.” The boy ministers before the LORD"},
 {id:"ibzan",p:"bethlehem",start:1,t:"After Jephthah, Ibzan of Bethlehem judges Israel seven years. He has thirty sons and thirty daughters, gives his daughters in marriage outside his clan and brings in thirty wives for his sons; he dies and is buried at Bethlehem",n:"Perhaps Bethlehem in Zebulun (Joshua 19:15) rather than Bethlehem in Judah; the text does not say."},
 {id:"samsonborn",p:"zorah",t:"The angel of the LORD appears to Manoah's barren wife at Zorah: her son will be a Nazirite to begin to save Israel from the Philistines. Samson is born; the Spirit stirs him in Mahaneh-dan, between Zorah and Eshtaol",m:["eshtaol"]},
 {id:"call",p:"shiloh",t:"Eli's sons despise the offerings. In the night the LORD calls, “Samuel! Samuel!” — “Speak, for your servant hears.” All Israel from Dan to Beersheba knows Samuel is a prophet"},
 {id:"elon",p:"aijalonz",start:1,t:"After him Elon the Zebulunite judges Israel ten years; he dies and is buried at Aijalon in the land of Zebulun"},
 {id:"arkcaptured",p:"aphek",t:"Israel brings the ark from Shiloh into battle at Ebenezer; the Philistines capture it at Aphek; Eli's sons are killed and Eli, 98, falls and dies at Shiloh",m:["shiloh"]},
 {id:"arkreturn",p:"kiriathjearim",t:"The ark brings plagues on Ashdod, Gath and Ekron; cows carry it home to Beth-shemesh; it rests twenty years at Kiriath-jearim",m:["ashdod","gath","ekron","bethshemesh"]},
 {id:"abdon",p:"pirathon",start:1,t:"After him Abdon son of Hillel the Pirathonite judges Israel eight years; he has forty sons and thirty grandsons who ride on seventy donkeys. He dies and is buried at Pirathon in the land of Ephraim, in the hill country of the Amalekites"},
 {id:"timnah",p:"timnah",t:"Samson sees a Philistine woman at Timnah. Going down to Timnah, he tears apart a young lion with his bare hands; later he finds bees and honey in its carcass"},
 {id:"riddle",p:"timnah",t:"At the wedding feast: “Out of the eater came something to eat; out of the strong came something sweet.” His wife coaxes out the answer",at:"14:5"},
 {id:"ashkelon",p:"ashkelon",t:"The Spirit rushes on him; he goes down to Ashkelon, strikes thirty men and pays his wager with their garments"},
 {id:"foxes",p:"timnah",t:"His wife given to another, Samson ties torches to three hundred foxes and burns the Philistines' grain, vineyards and olive groves; they burn his wife and her father"},
 {id:"etam",p:"etam",t:"He strikes them hip and thigh and goes down to live in the cleft of the rock of Etam"},
 {id:"lehi",p:"lehi",t:"Bound by the men of Judah and handed over at Lehi, he breaks the ropes and kills a thousand men with a donkey's jawbone; God splits open a hollow and water comes out — En-hakkore. He judges Israel twenty years"},
 {id:"mizpah",p:"mizpah",t:"After twenty years Samuel calls Israel to put away the foreign gods and gathers them at Mizpah; the LORD thunders against the Philistines; Samuel sets up a stone, Ebenezer: “Till now the LORD has helped us”",m:["aphek"]},
 {id:"circuitbethel",p:"bethel",t:"Samuel's yearly circuit: Bethel"},
 {id:"circuitgilgal",p:"gilgal",t:"Samuel's yearly circuit: Gilgal"},
 {id:"circuitmizpah",p:"mizpah",t:"Samuel's yearly circuit: Mizpah"},
 {id:"ramahhome",p:"ramah",t:"Samuel returns to his home at Ramah, judges Israel there and builds an altar to the LORD"},
 {id:"gaza",p:"gaza",t:"At Gaza the men lie in wait at the gate; at midnight Samson takes the doors of the city gate, posts and bar, and carries them to the top of the hill in front of Hebron",m:["hebron"]},
 {id:"delilah",p:"sorek",t:"Samson loves Delilah in the Valley of Sorek. Bribed by the Philistine lords, she asks three times and then wins his secret; his hair is shaved and the LORD has left him"},
 {id:"grinding",p:"gaza",t:"The Philistines gouge out his eyes and bring him down to Gaza, bound in bronze shackles, to grind at the mill; his hair begins to grow again"},
 {id:"dagon",p:"gaza",t:"At the feast of Dagon he is brought out to entertain them; between the two middle pillars he prays, “O Lord GOD, strengthen me only this once,” and pulls the house down on the lords and the people",at:"16:21"},
 {id:"buried",p:"zorah",t:"His brothers bring him up and bury him between Zorah and Eshtaol in the tomb of Manoah his father; he had judged Israel twenty years",m:["eshtaol"]},
 /* ---- Samuel and the first king ---- */
 {id:"king",p:"ramah",t:"Samuel is old and his sons take bribes. The elders come to Ramah: “Appoint for us a king.” — “They have rejected me from being king over them,” says the LORD"},
 {id:"saul",p:"ramah",t:"Saul, searching for his father's donkeys, comes to the land of Zuph and the seer's town; Samuel seats him at the feast and next morning anoints him privately: “The LORD has anointed you to be prince over his heritage”",n:"The town is not named; it is usually taken to be Ramah.",at:"7:17"},
 {id:"mizpah2",p:"mizpah",t:"Samuel calls the people to Mizpah; Saul is chosen by lot and found hiding among the baggage; “Long live the king!”"},
 {id:"gilgal",p:"gilgal",t:"After Saul's victory at Jabesh-gilead the kingdom is renewed at Gilgal. Samuel's farewell: “Whose ox have I taken?” He calls for thunder and rain at wheat harvest"},
 {id:"rebuke",p:"gilgal",t:"Saul, tired of waiting seven days, offers the burnt offering himself. Samuel arrives: “You have done foolishly … the LORD has sought out a man after his own heart”"},
 {id:"obey",p:"gilgal",t:"Saul spares Agag and the best of Amalek's flocks. At Gilgal Samuel says: “To obey is better than sacrifice … because you have rejected the word of the LORD, he has also rejected you from being king”"},
 {id:"ramah2",p:"ramah",t:"Samuel goes to Ramah and does not see Saul again until the day of his death, but grieves over him"},
 {id:"anoint",p:"bethlehem",t:"“Fill your horn with oil, and go … to Jesse the Bethlehemite.” Seven sons pass by; the youngest, David, is brought in from the sheep and anointed, and the Spirit rushes upon him"},
 {id:"naioth",p:"ramah",t:"David flees to Samuel at Ramah; they stay at Naioth. Saul's messengers, and then Saul himself, prophesy before Samuel"},
 {id:"death",p:"ramah",t:"Samuel dies; all Israel assembles and mourns for him, and they bury him in his house at Ramah"},
 {id:"endor",p:"endor",t:"On the night before Gilboa Saul consults a medium at En-dor, and Samuel appears: “Tomorrow you and your sons shall be with me”"}
];

/* each person's own passages, in the order of their book: [reference, event id] */
const TRACKS = {
 othniel:[
  ["1:11-13","debir"],["1:14-15","springs"],["3:7-11","cushan"]
 ],
 ehud:[
  ["3:12-14","palms"],["3:15-18","tribute"],["3:19","idols"],["3:20-25","eglon"],["3:26","seirah"],["3:27","ehudtrumpet"],["3:28-30","ehudfords"]
 ],
 deborah:[
  ["4:1-5","palm"],["4:6-10","kedesh"],["4:11-14","tabor"],["4:15-16","battle"],["4:17-22","jael"],["4:23-5:31","song"]
 ],
 gideon:[
  ["6:1-24","ophrah"],["6:25-32","baal"],["6:33-40","fleece"],["7:1-8","harod"],["7:9-14","camp"],["7:15-22","trumpets"],
  ["7:23-8:3","ephraimwaters"],["8:4-7","succoth"],["8:8-9","penuel"],["8:10-12","karkor"],["8:13-21","punish"],["8:22-28","ephod"],
  ["8:29-35","gideondies"]
 ],
 abimelech:[
  ["9:1-4","abmshechem"],["9:5","abmophrah"],["9:6","abmking"],["9:7-21","jotham"],["9:22-29","gaal"],["9:30-41","arumah"],
  ["9:42-45","shechemfalls"],["9:46-49","tower"],["9:50-57","thebez"]
 ],
 jephthah:[
  ["10:6-18","mizpahcamp"],["11:1-3","tob"],["11:4-10","elders"],["11:11","covenant"],["11:12-28","messages"],["11:29-31","vow"],
  ["11:32-33","victory"],["11:34-40","daughter"],["12:1-6","shibboleth"],["12:7","jephthahdies"]
 ],
 minor:[
  ["3:31","shamgar"],["10:1-2","tola"],["10:3-4","jair"],["10:5","jairburied"],["12:8-10","ibzan"],["12:11-12","elon"],["12:13-15","abdon"]
 ],
 ruth:[
  ["1:1-2","leave"],["1:3-18","moab"],["1:19-22","arrive"],["2:1-23","gleaning"],["3:1-18","threshing"],["4:1-12","gate"],["4:13-22","obed"]
 ],
 samson:[
  ["13:1-25","samsonborn"],["14:1-9","timnah"],["14:10-18","riddle"],["14:19-20","ashkelon"],["15:1-6","foxes"],["15:7-8","etam"],
  ["15:9-20","lehi"],["16:1-3","gaza"],["16:4-20","delilah"],["16:21-22","grinding"],["16:23-30","dagon"],["16:31","buried"]
 ],
 samuel:[
  ["1:1-18","hannah"],["1:19-20","born"],["1:21-2:11","dedicated"],["2:12-3:21","call"],["7:3-14","mizpah"],["7:16","circuitbethel"],
  ["7:16","circuitgilgal"],["7:16","circuitmizpah"],["7:15-17","ramahhome"],["8:1-22","king"],["9:1-10:16","saul"],["10:17-27","mizpah2"],
  ["11:14-12:25","gilgal"],["13:8-15","rebuke"],["15:1-33","obey"],["15:34-35","ramah2"],["16:1-13","anoint"],["19:18-24","naioth"],["25:1","death"]
 ]
};

/* other Scripture about these events: [reference, event id, what it says] */
const OTHER = [
 ["Joshua 15:15-19","debir","Caleb's offer and Othniel's capture of Kiriath-sepher, told again: “Give me also springs of water”"],
 ["Judges 5:6","shamgar","“In the days of Shamgar son of Anath, in the days of Jael, the highways were abandoned”"],
 ["2 Samuel 11:21","thebez","“Who killed Abimelech the son of Jerubbesheth? Did not a woman cast an upper millstone on him from the wall, so that he died at Thebez?”"],
 ["1 Samuel 12:11","victory","“The LORD sent Jerubbaal and Barak and Jephthah and Samuel and delivered you out of the hand of your enemies on every side”"],
 ["Hebrews 11:32-34","victory","Time would fail me to tell of … Jephthah"],
 ["1 Samuel 14:3","arkcaptured","Ahijah, grandson of Phinehas son of Eli, the priest of the LORD in Shiloh, wearing the ephod with Saul"],
 ["1 Kings 2:27","arkcaptured","Solomon expels Abiathar, fulfilling the word of the LORD about the house of Eli in Shiloh"],
 ["Psalm 83:9-10","battle","“Do to them as you did to Midian, as to Sisera and Jabin at the river Kishon”"],
 ["Hebrews 11:32-34","battle","Time would fail me to tell of Gideon, Barak, Samson, Jephthah, of David and Samuel and the prophets"],
 ["Isaiah 9:4","trumpets","“The rod of their oppressor you have broken as on the day of Midian”"],
 ["Isaiah 10:26","ephraimwaters","As when he struck Midian at the rock of Oreb"],
 ["Psalm 83:11","ephraimwaters","“Make their nobles like Oreb and Zeeb, all their princes like Zebah and Zalmunna”"],
 ["Hebrews 11:32-34","trumpets","Gideon, who through faith conquered kingdoms"],
 ["Matthew 1:5","obed","Boaz the father of Obed by Ruth — in the line of Jesus"],
 ["Luke 3:32","obed","Jesse, the son of Obed, the son of Boaz"],
 ["Luke 1:46-55","dedicated","Mary's song echoes Hannah's: “He has brought down the mighty from their thrones and exalted those of humble estate”"],
 ["1 Samuel 4:1-22","arkcaptured","The ark of God is taken; “The glory has departed from Israel” — Ichabod"],
 ["1 Samuel 5:1-7:2","arkreturn","Dagon falls before the ark; the ark comes back to Beth-shemesh and Kiriath-jearim"],
 ["Psalm 78:60-61","arkcaptured","He forsook his dwelling at Shiloh and delivered his power to captivity"],
 ["Jeremiah 7:12","call","“Go now to my place that was in Shiloh … and see what I did to it”"],
 ["Hebrews 11:32-34","dagon","Samson, whose weakness was turned to strength"],
 ["Acts 3:24","call","All the prophets who have spoken, from Samuel and those who came after him"],
 ["Psalm 99:6","mizpah","Samuel also was among those who called upon his name; they called to the LORD, and he answered them"],
 ["Jeremiah 15:1","mizpah","“Though Moses and Samuel stood before me”"],
 ["Acts 13:20-21","king","He gave them judges until Samuel the prophet; then they asked for a king, and God gave them Saul"],
 ["1 Samuel 28:3-25","endor","Samuel, dead and buried in Ramah, appears to Saul at En-dor"],
 ["Hebrews 11:32-34","death","Samuel and the prophets, who through faith enforced justice"]
];

/* ============================================================
   DATES — [year, "when" phrase]. BC(n) = a value inside the year n BC.
   Default (early date): counted back from Solomon's fourth year (966 BC) by 1 Kings 6:1, with the judges
   overlapping where the text allows: Deborah about 1235 BC, Gideon about 1190, Ruth in the generation of
   David's great-grandparents (about 1140), Samson and Samuel about 1100–1015 BC, Saul anointed about 1050.
   ============================================================ */
const BC = n => 1.5 - n;
const DATES = {
 debir:[BC(1399),"when Caleb took Hebron (Joshua 15:13–17)"], springs:[BC(1399)+0.1,""],
 cushan:[BC(1367),"eight years under Cushan-rishathaim (3:8), then forty years of rest"],
 palms:[BC(1327),"eighteen years under Eglon (3:14)"], tribute:[BC(1309),""], idols:[BC(1309)+0.02,""], eglon:[BC(1309)+0.04,""],
 seirah:[BC(1309)+0.05,""], ehudtrumpet:[BC(1309)+0.07,""], ehudfords:[BC(1309)+0.1,"then eighty years of rest (3:30)"],
 shamgar:[BC(1250),"after Ehud (3:31)"],
 palm:[BC(1235),"twenty years under Jabin (4:3)"], kedesh:[BC(1235)+0.1,""], tabor:[BC(1235)+0.2,""], battle:[BC(1235)+0.3,""],
 jael:[BC(1235)+0.32,""], song:[BC(1235)+0.4,"then forty years of rest (5:31)"],
 ophrah:[BC(1192),"seven years under Midian (6:1)"], baal:[BC(1192)+0.1,""], fleece:[BC(1192)+0.2,""], harod:[BC(1192)+0.3,""],
 camp:[BC(1192)+0.32,""], trumpets:[BC(1192)+0.33,""], ephraimwaters:[BC(1192)+0.36,""], succoth:[BC(1192)+0.38,""], penuel:[BC(1192)+0.39,""],
 karkor:[BC(1192)+0.41,""], punish:[BC(1192)+0.44,""], ephod:[BC(1191),""], gideondies:[BC(1152),"after forty years of rest (8:28)"],
 abmshechem:[BC(1152)+0.2,""], abmophrah:[BC(1152)+0.25,""], abmking:[BC(1152)+0.3,""], jotham:[BC(1152)+0.32,""],
 gaal:[BC(1149),"after three years (9:22)"], arumah:[BC(1149)+0.05,""], shechemfalls:[BC(1149)+0.1,""], tower:[BC(1149)+0.12,""], thebez:[BC(1149)+0.3,""],
 tola:[BC(1148),"twenty-three years (10:2)"],
 leave:[BC(1147),"in the days when the judges ruled (Ruth 1:1)"], moab:[BC(1140),"about ten years (1:4)"], arrive:[BC(1140)+0.2,"beginning of barley harvest (1:22)"],
 gleaning:[BC(1140)+0.3,"barley and wheat harvests (2:23)"], threshing:[BC(1140)+0.45,""], gate:[BC(1139),""], obed:[BC(1138),"three generations before David"],
 jair:[BC(1125),"twenty-two years (10:3)"], jairburied:[BC(1113),""],
 mizpahcamp:[BC(1112),"eighteen years under Ammon (10:8)"], tob:[BC(1112)+0.1,"earlier, driven out by his brothers"], elders:[BC(1112)+0.2,""],
 covenant:[BC(1112)+0.25,""], messages:[BC(1112)+0.3,""], vow:[BC(1112)+0.4,""], victory:[BC(1112)+0.45,""], daughter:[BC(1112)+0.5,""],
 shibboleth:[BC(1112)+0.7,""], jephthahdies:[BC(1107)+0.5,"after six years (12:7)"],
 hannah:[BC(1106),""], born:[BC(1105),""], dedicated:[BC(1102),"weaned"], ibzan:[BC(1100)-0.1,"seven years (12:9)"], samsonborn:[BC(1100),""], call:[BC(1092),"Samuel a boy"],
 elon:[BC(1091),"ten years (12:11)"], arkcaptured:[BC(1084),"Eli 98 (4:15)"], arkreturn:[BC(1084)+0.4,"after seven months (6:1)"],
 abdon:[BC(1082),"eight years (12:14)"], timnah:[BC(1080),""], riddle:[BC(1080)+0.1,""], ashkelon:[BC(1080)+0.2,""], foxes:[BC(1079),"wheat harvest (15:1)"], etam:[BC(1079)+0.1,""],
 lehi:[BC(1079)+0.2,"then twenty years as judge (15:20)"], mizpah:[BC(1064),"twenty years after the ark came to Kiriath-jearim (7:2)"],
 circuitbethel:[BC(1063),"year by year"], circuitgilgal:[BC(1063)+0.1,""], circuitmizpah:[BC(1063)+0.2,""], ramahhome:[BC(1063)+0.3,""],
 gaza:[BC(1060),""], delilah:[BC(1059),""], grinding:[BC(1059)+0.3,""], dagon:[BC(1058),""], buried:[BC(1058)+0.1,""],
 king:[BC(1051),"Samuel old (8:1)"], saul:[BC(1050),""], mizpah2:[BC(1050)+0.2,""], gilgal:[BC(1050)+0.4,""], rebuke:[BC(1048),""],
 obey:[BC(1030),""], ramah2:[BC(1030)+0.2,""], anoint:[BC(1025),"David a youth"], naioth:[BC(1018),""], death:[BC(1015),""],
 endor:[BC(1011),"the night before Saul's death"]
};
/* The other reckoning (Dates section): with the Exodus about 1260 BC the judges fit between about 1200 and 1050 BC,
   so everything before 1050 BC is drawn closer to it (Saul's reign and Samuel's death stay where they are). */
function lateYear(n){ return n > 1050 ? 1050 + (n - 1050) * 0.45 : n; }
function DATE_ADJUST(hid, y, w, chron){ if(chron!=='late') return [y, w]; const n=1.5-y; return [1.5-lateYear(n), w]; }

/* periods used as headers in the All together list: [first event id, title] */
const PERIODS = [
 ["debir","Othniel"],
 ["palms","Ehud and Shamgar"],
 ["palm","Deborah and Barak"],
 ["ophrah","Gideon"],
 ["abmshechem","Abimelech"],
 ["tola","Tola"],
 ["leave","Ruth and Naomi"],
 ["jair","Jair"],
 ["mizpahcamp","Jephthah"],
 ["hannah","The Philistine years: Samuel, Samson, Ibzan, Elon and Abdon"],
 ["king","Samuel and the first king"]
];

/* timeline bands */
function TIMELINE(minY, maxY, chron){
  const T = n => chron==='late' ? BC(lateYear(n)) : BC(n), lab = n => Math.round((chron==='late' ? lateYear(n) : n)/5)*5+' BC';
  const segs=[
    {a:T(1405),b:T(1240),f:.17,name:'Othniel & Ehud'},{a:T(1240),b:T(1196),f:.1,name:'Deborah'},{a:T(1196),b:T(1150),f:.14,name:'Gideon & Abimelech'},
    {a:T(1150),b:T(1114),f:.12,name:'Ruth, Tola & Jair'},{a:T(1114),b:T(1052),f:.29,name:'Jephthah, Samson & Samuel'},{a:T(1052),b:T(1010),f:.18,name:'The first king'}];
  const ticks=[1400,1310,1235,1190,1150,1110,1050,1015].map(n=>[T(n),lab(n)]);
  return {segs, ticks};
}

/* ============================================================
   GEOGRAPHY — coastlines, lakes, rivers, regions [lat, lon]
   ============================================================ */
const GEO = {
 sea:[
  [[31.13,33.80],[31.30,34.24],[31.52,34.43],[31.67,34.55],[32.05,34.75],[32.33,34.85],[32.50,34.89],[32.83,34.96],[32.92,35.07],[33.27,35.20],[33.56,35.37],[33.80,35.46],[33.80,33.80]]
 ],
 lakes:[
  [[31.770,35.535],[31.700,35.585],[31.500,35.585],[31.330,35.565],[31.250,35.490],[31.150,35.480],[31.040,35.440],[31.150,35.395],[31.350,35.395],[31.550,35.420],[31.720,35.480]],
  [[32.905,35.622],[32.870,35.650],[32.815,35.648],[32.755,35.635],[32.712,35.590],[32.720,35.560],[32.770,35.546],[32.830,35.520],[32.872,35.548],[32.890,35.598]]
 ],
 huleh:[[33.115,35.605],[33.100,35.625],[33.075,35.628],[33.055,35.615],[33.065,35.597],[33.090,35.595]],
 rivers:{
  jordanUpper:[[33.25,35.69],[33.20,35.645],[33.15,35.62],[33.115,35.61]],
  jordanMid:[[33.055,35.615],[33.00,35.628],[32.95,35.635],[32.905,35.623]],
  jordanLower:[[32.709,35.573],[32.66,35.568],[32.62,35.563],[32.55,35.558],[32.47,35.566],[32.40,35.553],[32.32,35.562],[32.25,35.545],[32.17,35.540],[32.10,35.535],[32.03,35.525],[31.95,35.535],[31.88,35.545],[31.82,35.555],[31.77,35.555]],
  yarmuk:[[32.64,35.566],[32.68,35.65],[32.70,35.75],[32.72,35.85],[32.75,35.95],[32.70,36.05]],
  jabbok:[[32.10,35.535],[32.15,35.62],[32.20,35.72],[32.18,35.85],[32.08,35.95],[31.97,35.97]],
  arnon:[[31.46,35.585],[31.45,35.70],[31.44,35.82],[31.40,35.95]],
  kishon:[[32.81,35.04],[32.75,35.12],[32.68,35.22],[32.60,35.32],[32.55,35.40]],
  harodbrook:[[32.55,35.36],[32.52,35.42],[32.50,35.50]],
  sorek:[[31.73,35.10],[31.76,35.00],[31.78,34.92],[31.82,34.80],[31.92,34.70]]
 },
 regions:[]
};

/* tribal territories and peoples: [text, lat, lon, size] */
const REGION_LABELS = [
 ["JUDAH",31.45,35.00,1.0],["BENJAMIN",31.85,35.30,0.7],["DAN",31.83,34.90,0.6],["EPHRAIM",32.08,35.15,0.8],["MANASSEH",32.38,35.15,0.85],
 ["ISSACHAR",32.62,35.45,0.65],["ZEBULUN",32.78,35.25,0.65],["ASHER",33.00,35.17,0.7],["NAPHTALI",33.05,35.50,0.7],
 ["REUBEN",31.62,35.85,0.8],["GAD",32.05,35.75,0.8],["GILEAD",32.30,35.90,0.75],["PHILISTINES",31.55,34.55,0.8],["MOAB",31.35,35.95,1.0],["AMMON",31.95,36.15,0.8],["ARAM",33.30,36.20,0.8]
];
/* feature labels: [text, lat, lon, size, class, minZoom, rotation] */
const FEATURE_LABELS = [
 ["Mediterranean Sea",32.30,34.20,1.2,"sea",0,-70],["Dead Sea (Salt Sea)",31.50,35.49,0.8,"lake",250,-75],["Sea of Galilee (Kinnereth)",32.82,35.60,0.7,"lake",500,0],
 ["Jordan River",32.25,35.585,0.75,"lake",350,-85],["Jezreel Valley",32.60,35.28,0.75,"plain",350,-25],["Mount Gilboa",32.46,35.42,0.6,"plain",900,-30],
 ["Shephelah",31.62,34.88,0.7,"plain",450,-70],["Kishon R.",32.68,35.17,0.55,"lake",900,-35],["Sorek valley",31.80,34.84,0.55,"lake",900,-30],["Mount Ebal",32.233,35.272,0.5,"plain",1500,0]
];

/* ============================================================
   ROADS — ancient routes (best guesses); points are place ids or [lat, lon]
   ============================================================ */
const ROADS = [
 {name:"Hebron to Debir",kind:"road",note:"South-west from Hebron into the hills toward the Negev.",pts:["hebron",[31.49,35.06],"debir"]},
 {name:"Jericho to Gilgal and the fords",kind:"track",note:"Across the plain of Jericho to the crossings toward Moab (Judges 3:19, 28).",pts:["jericho","idols","gilgal",[31.85,35.52],"moabfords",[31.84,35.64]]},
 {name:"Shechem to Mount Gerizim",kind:"track",note:"Up from the town to the summit above it.",pts:["shechem",[32.2113,35.2792],[32.2098,35.2809],[32.2077,35.28],[32.2098,35.2758],[32.2085,35.2765],"gerizim"]},
 {name:"Shechem to Arumah",kind:"track",note:"South-east over the hills.",pts:["shechem",[32.18,35.31],"arumah"]},
 {name:"Shechem to Thebez",kind:"road",note:"North-east past Tirzah (Tell el-Far'ah) to the Jordan Valley road.",pts:["shechem",[32.25,35.32],[32.2501,35.3176],[32.2516,35.3193],[32.2516,35.3159],[32.253,35.3184],[32.2573,35.3159],[32.2631,35.3252],[32.2732,35.3311],[32.2761,35.3353],[32.287,35.338],"thebez",[32.36,35.42],[32.4,35.5],"abelmeholah"]},
 {name:"Shechem to Pirathon",kind:"track",note:"West down the valley.",pts:["shechem",[32.2197,35.2445],[32.2139,35.2352],[32.2,35.23],"pirathon"]},
 {name:"Gilead highway",kind:"road",note:"North and south through the hills of Gilead, from Rabbah past the Jabbok to the Yarmuk and the land of Tob.",pts:["rabbah","abelkeramim",[31.98,35.83],[32.0183,35.8096],[32.0263,35.7994],[32.0378,35.7926],[32.0841,35.7867],"mizpahgilead",[32.14,35.77],[32.17,35.8],[32.3,35.82],[32.45,35.83],"kamon","havvothjair",[32.62,35.98],"tob"]},
 {name:"Penuel to Mizpah of Gilead",kind:"track",note:"Up out of the Jabbok valley.",pts:["penuel",[32.1846,35.7062],[32.1795,35.7197],[32.1666,35.7323],[32.15,35.74],"mizpahgilead"]},
 {name:"Ridge route",kind:"road",note:"Along the watershed of the hill country.",pts:["beersheba",[31.3,34.92],[31.4,35],"hebron",[31.62,35.13],"bethlehem","jerusalem","ramah","deborahpalm","mizpah","bethel",[31.98,35.24],"shiloh",[32.0777,35.2702],[32.12,35.27],"shechem"]},
 {name:"Bethlehem to its fields",kind:"track",note:"",pts:["bethlehem","boazfield"]},
 {name:"Shechem over the Dothan pass to Jezreel",kind:"road",note:"North from the hill country into the Jezreel Valley.",pts:["shechem",[32.2198,35.2915],[32.2313,35.2983],[32.2451,35.2983],[32.2704,35.2764],[32.2841,35.2705],[32.3,35.27],[32.41,35.24],[32.46,35.3],[32.53,35.33],[32.5519,35.3418],"harod","bethshan"]},
 {name:"Jezreel Valley road",kind:"road",note:"Across the valley from Megiddo to Beth-shan.",pts:["megiddo","taanach",[32.56,35.28],"kishon","harod","midiancamp","bethshan"]},
 {name:"Megiddo to the coast",kind:"road",note:"Through the pass where the Kishon leaves the valley.",pts:["megiddo","harosheth",[32.81,35.04]]},
 {name:"Valley to Mount Tabor and Ophrah",kind:"track",note:"",pts:["midiancamp","ophrah",[32.6776,35.3949],[32.6826,35.4009],[32.6826,35.3958],[32.6884,35.3924],"tabor",[32.688,35.388],[32.6873,35.3854],[32.688,35.3837],[32.6865,35.3845],[32.6887,35.3811],[32.6901,35.382],[32.6887,35.3803],[32.6901,35.3794],[32.6909,35.3803],[32.6909,35.3794],[32.6937,35.3854],[32.7053,35.3922],[32.7082,35.3982],[32.714,35.4008],[32.7154,35.4025],[32.7486,35.423],[32.7667,35.4443],[32.7739,35.4452],[32.7782,35.4478],[32.78,35.45],[32.87,35.52],"hazor"]},
 {name:"Kishon to Mount Tabor",kind:"track",note:"Barak's descent (4:14).",pts:["kishon",[32.65,35.32],[32.6634,35.3359],[32.6756,35.3546],[32.685,35.3767],[32.6828,35.3818],[32.6886,35.3792],[32.6872,35.3818],[32.6886,35.3809],[32.6893,35.3843],[32.6879,35.3835],"tabor"]},
 {name:"Hazor to Kedesh",kind:"road",note:"North into Upper Galilee.",pts:["hazor",[33.07,35.55],"kedesh"]},
 {name:"Jordan Valley road",kind:"road",note:"Down the valley from Beth-shan to Jericho.",pts:["bethshan","abelmeholah",[32.33,35.56],"jordanford",[32.10,35.53],[31.95,35.50],"jericho","gilgal"]},
 {name:"Jordan ford to Succoth and Penuel",kind:"road",note:"Across the Jordan and up the Jabbok.",pts:["jordanford","succoth",[32.1982,35.6412],[32.1946,35.6565],[32.1989,35.6641],[32.1917,35.6818],"penuel",[32.17,35.8],[32.08,35.86],"jogbehah"]},
 {name:"Jericho to Jerusalem",kind:"road",note:"The ascent through the wilderness.",pts:["jericho",[31.84,35.39],[31.80,35.30],"jerusalem"]},
 {name:"Gilgal to Bethel",kind:"road",note:"Up the wadis to the ridge.",pts:["gilgal",[31.8578,35.4327],[31.8542,35.4276],[31.8549,35.4057],[31.88,35.35],[31.917,35.261],"bethel"]},
 {name:"Jericho fords to Moab",kind:"road",note:"Across the Jordan, through the plains of Moab and up past Heshbon onto the plateau.",pts:["jericho",[31.84,35.55],[31.84,35.64],[31.8327,35.6874],[31.8204,35.7254],[31.8189,35.7694],[31.816,35.7795],[31.8066,35.7863],[31.8,35.81],[31.72,35.79],"moab"]},
 {name:"Jerusalem to Kiriath-jearim and the Sorek valley",kind:"road",note:"West down to the Shephelah.",pts:["jerusalem",[31.80,35.17],"kiriathjearim",[31.78,35.03],"bethshemesh","zorah"]},
 {name:"Sorek valley road",kind:"road",note:"Down the valley past Beth-shemesh, Timnah and Ekron.",pts:["bethshemesh","sorek","timnah","ekron","ashdod","ashkelon","gaza"]},
 {name:"Zorah to Eshtaol",kind:"track",note:"",pts:["zorah","eshtaol",[31.78,35.03]]},
 {name:"Judean hills to Etam and Lehi",kind:"track",note:"",pts:["bethshemesh","lehi","etam","bethlehem"]},
 {name:"Gaza up to Hebron",kind:"road",note:"Inland from Gaza to the hill country.",pts:["gaza",[31.5,34.7],"gath",[31.55,34.95],[31.5493,35.0239],[31.5356,35.0634],[31.5349,35.0777],"hebron"]},
 {name:"Coastal road",kind:"road",note:"The Way of the Sea.",pts:["ashdod",[31.85,34.75],"aphek",[32.30,34.95],[32.45,35.05],"megiddo"]},
 {name:"Aphek up to Shiloh",kind:"track",note:"The road of the ark (1 Samuel 4).",pts:["aphek",[32.07,35.10],"shiloh"]},
 {name:"Jezreel to En-dor",kind:"track",note:"",pts:["harod",[32.6,35.4],"endor",[32.6373,35.4142],[32.6654,35.399],[32.6762,35.3982],[32.682,35.4024],[32.6841,35.4007],[32.6813,35.3982],[32.6827,35.399],[32.6827,35.3956],[32.6841,35.3965],[32.687,35.3939],"tabor"]}
];

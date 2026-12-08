/* ============================================================
   DATA — Joshua map (Joshua and Caleb: Exodus 17 – Judges 2)
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx | mtnctx | off | unk (location unknown: listed, not drawn)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   Passages from other books than Joshua carry the book: "Num 13:30".
   ============================================================ */
const PLACES = {
  // with Moses
  rephidim:["Rephidim (trad.)",28.70,33.63,"site",2,"Traditionally the Wadi Feiran oasis in southern Sinai (Exodus 17:1–16)."],
  sinai:["Mount Sinai (trad. Jebel Musa)",28.5394,33.9750,"mtn",1,"Horeb, the mountain of God; the traditional site in southern Sinai. The Moses map shows the other proposals."],
  kibroth:["Kibroth-hattaavah","","","unk",3,"The camp where the seventy elders received the Spirit (Numbers 11:24–34); location unknown."],
  paran:["Wilderness of Paran",30.05,34.30,"area",2,"Central Sinai and the southern Negev (Numbers 13:3, 26)."],
  kadesh:["Kadesh-barnea",30.6869,34.4947,"town",1,"Usually Tell el-Qudeirat, the great spring of northern Sinai, in the wilderness of Paran and of Zin."],
  rehob:["Rehob, toward Lebo-hamath (approx.)",34.195,36.354,"site",2,"The spies went as far as “Rehob, near Lebo-hamath” (Numbers 13:21), the northern limit of the land (34:8). Lebo-hamath is usually placed at Lebweh in the Beqaa Valley, the marker's position; Rehob itself is unknown."],
  eshcol:["Valley of Eshcol",31.55,35.08,"site",2,"Near Hebron, where the spies cut the great cluster of grapes (Numbers 13:23–24); traditionally north of the town."],
  shittim:["Plains of Moab (Abel-shittim)",31.840,35.640,"site",1,"Israel's last camp east of the Jordan, opposite Jericho (Numbers 33:49; Joshua 2:1; 3:1). Abel-shittim is often placed at Tall el-Hammam."],
  nebo:["Mount Nebo",31.7681,35.7256,"mtn",2,"Where Moses died (Deuteronomy 34:1–5)."],
  // the crossing and Jericho
  adam:["Adam (Tell ed-Damiyeh)",32.105,35.553,"ctx",3,"Upstream, where the waters of the Jordan stood up in a heap (3:16)."],
  jordanford:["Crossing of the Jordan",31.835,35.545,"site",2,"“Opposite Jericho” (3:16). The marker is at the fords east of Jericho."],
  gilgal:["Gilgal",31.855,35.485,"site",1,"“On the east border of Jericho” (4:19); Israel's base camp. Several sites have been proposed between Jericho and the Jordan; none is confirmed."],
  jericho:["Jericho",31.8711,35.4440,"town",1,"Tell es-Sultan, the oasis city by the Jordan."],
  achor:["Valley of Achor (trad.)",31.72,35.40,"site",3,"Where Achan was stoned (7:24–26); traditionally the Buqei'a valley in the Judean wilderness."],
  ai:["Ai",31.9167,35.2611,"town",1,"Usually et-Tell, east of Bethel; some prefer Khirbet el-Maqatir, about 2 km to the west, because et-Tell was unoccupied in the Late Bronze Age."],
  bethel:["Bethel",31.9306,35.2219,"ctx",2,"Beitin, beside Ai (8:12, 17)."],
  ebal:["Mount Ebal",32.2333,35.2733,"mtn",1,"North of Shechem. Joshua built an altar here and read the law, half the people facing Mount Gerizim and half Mount Ebal (8:30–35; Deuteronomy 27)."],
  gerizim:["Mount Gerizim",32.1997,35.2722,"mtnctx",2,"South of Shechem, the mount of blessing (Deuteronomy 11:29)."],
  shechem:["Shechem",32.2133,35.2819,"town",1,"Tell Balata, in the pass between Ebal and Gerizim."],
  // the southern campaign
  jerusalem:["Jerusalem (Jebus)",31.7767,35.2345,"ctx",2,"City of Adoni-zedek, who led the five kings (10:1)."],
  gibeon:["Gibeon",31.8475,35.1839,"town",1,"El-Jib, north-west of Jerusalem; its people tricked Israel into a treaty (9:3–27)."],
  bethhoron:["Beth-horon",31.886,35.123,"ctx",2,"The ascent and descent of Beth-horon, the road down from the hills to the Aijalon valley (10:10–11)."],
  aijalon:["Valley of Aijalon",31.84,34.99,"ctx",3,"“Moon, in the valley of Aijalon” (10:12)."],
  azekah:["Azekah",31.7003,34.9350,"ctx",2,"Tel Azekah above the Elah valley (10:10–11)."],
  makkedah:["Makkedah (location uncertain)",31.62,34.93,"site",2,"The kings hid in a cave at Makkedah (10:16–27). Location unknown; Khirbet el-Qom and Khirbet esh-Sheikh Ahmad el-Areini have been proposed, both in the Shephelah."],
  libnah:["Libnah (perhaps Tel Burna)",31.592,34.867,"site",2,"Location debated; Tel Burna is a recent proposal (10:29)."],
  lachish:["Lachish",31.5650,34.8486,"town",1,"Tel Lachish, a great city of the Shephelah (10:31)."],
  gezer:["Gezer",31.8590,34.9196,"ctx",2,"Its king Horam came to help Lachish (10:33)."],
  eglon:["Eglon (perhaps Tell 'Aitun)",31.48,34.92,"site",2,"Location debated: Tell 'Aitun or Tell el-Hesi (10:34)."],
  hebron:["Hebron (Kiriath-arba)",31.5248,35.1020,"town",1,"Tel Rumeida; the city of the Anakim, given to Caleb (14:13–15)."],
  debir:["Debir (Kiriath-sepher)",31.4544,35.0153,"town",2,"Usually Khirbet Rabud, south-west of Hebron (10:38; 15:15)."],
  // the northern campaign
  merom:["Waters of Merom",33.00,35.42,"site",2,"Where the northern kings gathered (11:5, 7). Location debated: springs near Meron in Upper Galilee (the marker), or near Lake Huleh."],
  hazor:["Hazor",33.0172,35.5683,"town",1,"Tel Hazor, “the head of all those kingdoms”, burned by Joshua (11:10–11)."],
  sidon:["Great Sidon",33.5630,35.3688,"ctx",2,"The chase went as far as Great Sidon (11:8)."],
  dan:["Dan (Laish)",33.2486,35.6522,"ctx",3,""],
  // dividing the land
  shiloh:["Shiloh",32.0556,35.2897,"town",1,"Khirbet Seilun, where the tent of meeting was set up and the land divided by lot (18:1–10)."],
  timnathserah:["Timnath-serah",32.0144,35.1114,"town",1,"Khirbet Tibnah in the hill country of Ephraim, Joshua's inheritance and burial place (19:49–50; 24:30)."],
  gaza:["Gaza",31.5040,34.4640,"ctx",3,""],
  beersheba:["Beersheba",31.2447,34.8406,"ctx",2,""]
};

/* ============================================================
   NAMES — [Greek (Septuagint / New Testament), Hebrew (Leningrad Codex), transliteration, meaning, source]
   ============================================================ */
const NAMES = {
  rephidim:["","רְפִידִם","Refidim","“resting places”","OT"],
  sinai:["Σινᾶ","סִינַי · חֹרֵב","Sinai · Ḥorev","Horeb means “dry, desolate”","OT"],
  paran:["","פָּארָן","Paran","","OT"],
  kadesh:["","קָדֵשׁ בַּרְנֵעַ","Qadesh Barne'a","“holy”","OT"],
  rehob:["","רְחֹב · לְבֹא חֲמָת","Reḥov · Levo Ḥamat","“open place” · “the entrance of Hamath”","OT"],
  eshcol:["","נַחַל אֶשְׁכּוֹל","Naḥal Eshkol","“valley of the cluster” (Numbers 13:24)","OT"],
  shittim:["","הַשִּׁטִּים · עַרְבֹת מוֹאָב","ha-Shittim · Arvot Mo'av","“the acacias” · “the plains of Moab”","OT"],
  nebo:["","נְבוֹ","Nevo","","OT"],
  adam:["","אָדָם","Adam","","OT"],
  jordanford:["Ἰορδάνης","הַיַּרְדֵּן","ha-Yarden","“the descender”","OT"],
  gilgal:["","הַגִּלְגָּל","ha-Gilgal","“the circle” — “today I have rolled away (galloti) the reproach of Egypt” (5:9)","OT"],
  jericho:["Ἰεριχώ","יְרִיחוֹ","Yeriḥo","","OT"],
  achor:["","עֵמֶק עָכוֹר","Emeq Akhor","“valley of trouble” (7:26)","OT"],
  ai:["","הָעַי","ha-Ai","“the ruin”","OT"],
  ebal:["","עֵיבָל","Eival","","OT"],
  gerizim:["","גְּרִזִים","Gerizim","","OT"],
  shechem:["Συχέμ","שְׁכֶם","Shekhem","“shoulder” (of the ridge)","OT"],
  jerusalem:["Ἰερουσαλήμ","יְרוּשָׁלִַם · יְבוּס","Yerushalayim · Yevus","","OT"],
  gibeon:["","גִּבְעוֹן","Giv'on","“hill”","OT"],
  bethhoron:["","בֵּית־חוֹרֹן","Beit Ḥoron","","OT"],
  aijalon:["","אַיָּלוֹן","Ayyalon","“place of deer”","OT"],
  azekah:["","עֲזֵקָה","Azeqah","","OT"],
  makkedah:["","מַקֵּדָה","Maqqedah","","OT"],
  libnah:["","לִבְנָה","Livnah","“white”","OT"],
  lachish:["","לָכִישׁ","Lakhish","","OT"],
  gezer:["","גֶּזֶר","Gezer","","OT"],
  eglon:["","עֶגְלוֹן","Eglon","","OT"],
  hebron:["Χεβρών","חֶבְרוֹן · קִרְיַת אַרְבַּע","Ḥevron · Qiryat Arba","“alliance” · “city of Arba”","OT"],
  debir:["","דְּבִר · קִרְיַת־סֵפֶר","Devir · Qiryat Sefer","Kiriath-sepher, “town of the book” (15:15)","OT"],
  merom:["","מֵי מֵרוֹם","Mei Merom","“waters of the height”","OT"],
  hazor:["","חָצוֹר","Ḥatsor","“enclosure”","OT"],
  sidon:["Σιδών","צִידוֹן","Tsidon","","OT"],
  shiloh:["","שִׁלֹה","Shiloh","","OT"],
  timnathserah:["","תִּמְנַת־סֶרַח","Timnat Seraḥ","“portion of abundance”; Judges 2:9 calls it Timnath-heres, “portion of the sun”","OT"]
};

/* ============================================================
   H — events in time order: {id, p, t, n, m: places mentioned, at: where an unnamed place is named}
   ============================================================ */
const H = [
 /* ---- With Moses ---- */
 {id:"amalek",p:"rephidim",t:"Joshua's first battle: Moses sends him to fight Amalek at Rephidim while Moses holds up the staff of God; “Write this as a memorial … in the ears of Joshua”"},
 {id:"sinaiup",p:"sinai",t:"Moses goes up the mountain of God with his assistant Joshua; they wait forty days below the cloud",at:"Exod 24:16"},
 {id:"calfnoise",p:"sinai",t:"Coming down with Moses, Joshua hears the noise of the golden calf: “There is a noise of war in the camp”",at:"Exod 31:18"},
 {id:"tent",p:"sinai",t:"Joshua son of Nun, Moses' young assistant, does not leave the tent of meeting",at:"Exod 33:6"},
 {id:"eldad",p:"kibroth",t:"Eldad and Medad prophesy in the camp. Joshua: “My lord Moses, stop them!” Moses: “Would that all the LORD's people were prophets”",at:"Num 11:34"},
 {id:"sent",p:"kadesh",t:"Twelve spies are sent from the wilderness of Paran, one from each tribe — Caleb son of Jephunneh for Judah, Hoshea son of Nun for Ephraim, whom Moses names Joshua",m:["paran"],at:"Num 13:26"},
 {id:"rehob",p:"rehob",t:"They spy out the land from the wilderness of Zin to Rehob, near Lebo-hamath"},
 {id:"eshcol",p:"eshcol",t:"Up through the Negev to Hebron, where the sons of Anak live; in the valley of Eshcol they cut a cluster of grapes carried on a pole between two men",m:["hebron"]},
 {id:"report",p:"kadesh",t:"After forty days they return to Kadesh: a land flowing with milk and honey, but strong cities and giants. Caleb quiets the people: “Let us go up at once”"},
 {id:"rebellion",p:"kadesh",t:"The people weep and want to stone them. Joshua and Caleb: “The LORD is with us; do not fear them.” Of that generation only Caleb and Joshua will enter the land",at:"Num 13:26"},
 {id:"commission",p:"shittim",t:"Forty years later, in the plains of Moab: Moses lays his hands on Joshua before Eleazar and all the people",at:"Num 26:63"},
 {id:"charge",p:"shittim",t:"“Be strong and courageous, for you shall bring the people into the land.” The LORD commissions Joshua at the tent of meeting",at:"Deut 1:5"},
 {id:"mosesdies",p:"shittim",t:"Moses dies on Mount Nebo; Israel weeps thirty days in the plains of Moab. Joshua is full of the spirit of wisdom, for Moses had laid his hands on him",m:["nebo"],at:"Deut 34:8"},
 /* ---- Crossing and conquest ---- */
 {id:"orders",p:"shittim",t:"“Moses my servant is dead. Now arise, go over this Jordan … Be strong and courageous … for the LORD your God is with you wherever you go.” Three days to prepare",at:"2:1"},
 {id:"rahab",p:"shittim",t:"Joshua sends two spies secretly from Shittim; Rahab hides them in Jericho and lets them down by a scarlet cord: “The LORD your God, he is God in the heavens above and on the earth beneath”",m:["jericho"]},
 {id:"crossjordan",p:"jordanford",t:"The priests carry the ark into the flooded Jordan; the waters stand up in a heap far away at Adam, and all Israel crosses on dry ground; twelve stones taken from the riverbed",m:["adam"]},
 {id:"gilgal",p:"gilgal",t:"On the tenth day of the first month they camp at Gilgal and set up the twelve stones; the new generation is circumcised; Passover is kept and the manna stops"},
 {id:"commander",p:"jericho",t:"By Jericho Joshua meets a man with a drawn sword, commander of the army of the LORD: “Take off your sandals, for the place where you are standing is holy”"},
 {id:"jerichofalls",p:"jericho",t:"Seven days around the city with the ark and the trumpets; on the seventh day the people shout and the wall falls down flat; Rahab and her family are spared"},
 {id:"achan",p:"achor",t:"Defeat at Ai. Joshua tears his clothes before the ark; Achan's hidden spoil is found, and he is stoned in the Valley of Achor, “trouble”",m:["ai"]},
 {id:"aifalls",p:"ai",t:"An ambush behind Ai; Joshua stretches out his javelin, the city is taken and burned, a heap of ruins to this day",m:["bethel"]},
 {id:"ebal",p:"ebal",t:"Joshua builds an altar of uncut stones on Mount Ebal, writes the law on stones and reads all of it, the blessings and curses, to all Israel standing on Gerizim and Ebal",m:["gerizim","shechem"]},
 {id:"gibeonites",p:"gilgal",t:"Men of Gibeon come to Gilgal in worn-out clothes with dry, crumbled bread, pretending to come from far away; Israel makes a treaty without asking the LORD",m:["gibeon"]},
 {id:"gibeon",p:"gibeon",t:"Five Amorite kings attack Gibeon. Joshua marches all night from Gilgal; the LORD throws them into panic, hailstones fall on the descent of Beth-horon. “Sun, stand still at Gibeon, and moon, in the valley of Aijalon”",m:["bethhoron","aijalon","azekah","jerusalem"]},
 {id:"makkedah",p:"makkedah",t:"The five kings hide in a cave at Makkedah; they are brought out and put to death, and Makkedah is taken"},
 {id:"libnah",p:"libnah",t:"Libnah is taken"},
 {id:"lachish",p:"lachish",t:"Lachish is taken on the second day; Horam king of Gezer comes to help and is struck down",m:["gezer"]},
 {id:"eglon",p:"eglon",t:"Eglon is taken"},
 {id:"hebron",p:"hebron",t:"Up from Eglon to Hebron, taken with its king and its towns"},
 {id:"debir",p:"debir",t:"Debir is taken"},
 {id:"southsum",p:"gilgal",t:"The whole land from Kadesh-barnea to Gaza and from Goshen to Gibeon is struck in one campaign; Joshua returns to the camp at Gilgal",m:["kadesh","gaza"]},
 {id:"merom",p:"merom",t:"Jabin king of Hazor gathers the northern kings with horses and chariots “as many as the sand on the seashore” at the waters of Merom; Joshua surprises them and chases them to Great Sidon",m:["sidon"]},
 {id:"hazor",p:"hazor",t:"Joshua turns back and takes Hazor, the head of all those kingdoms, and burns it; the other cities on their mounds are not burned"},
 {id:"longwar",p:"gilgal",t:"Joshua makes war a long time with all these kings; the Anakim are cut off from Hebron, Debir and the hill country; thirty-one kings defeated; “and the land had rest from war”",at:"14:6"},
 /* ---- Dividing the land ---- */
 {id:"oldjoshua",p:"gilgal",t:"Joshua is old: much land remains. The land east of the Jordan is confirmed to Reuben, Gad and half of Manasseh; the rest is divided by lot",at:"14:6"},
 {id:"calebgilgal",p:"gilgal",t:"At Gilgal Caleb, 85, reminds Joshua of Moses' promise at Kadesh: “I am still as strong today … give me this hill country.” Joshua blesses him and gives him Hebron"},
 {id:"calebhebron",p:"hebron",t:"Caleb drives out the three sons of Anak from Hebron. Othniel takes Debir (Kiriath-sepher) and marries Achsah, who asks her father for springs of water",m:["debir"]},
 {id:"shiloh",p:"shiloh",t:"The whole congregation assembles at Shiloh and sets up the tent of meeting; men walk the land and write it in a book; Joshua casts lots for the seven remaining tribes before the LORD"},
 {id:"timnath",p:"timnathserah",t:"The people give Joshua the town he asked for, Timnath-serah in the hill country of Ephraim; he rebuilds it and settles there"},
 {id:"refuge",p:"shiloh",t:"Six cities of refuge set apart; forty-eight towns given to the Levites. “Not one word of all the good promises … had failed; all came to pass”",at:"21:2"},
 {id:"eastern",p:"shiloh",t:"Joshua blesses the eastern tribes and sends them home from Shiloh; their altar by the Jordan, a witness, nearly brings war"},
 /* ---- Last years ---- */
 {id:"farewell",p:"timnathserah",t:"A long time afterward, Joshua, old, gathers all Israel: “Not one word has failed … Be very strong to keep all that is written in the Book of the Law of Moses”",n:"Place not named.",at:"19:50"},
 {id:"shechem",p:"shechem",t:"At Shechem Joshua recounts the story from Abraham to the conquest and renews the covenant: “Choose this day whom you will serve … as for me and my house, we will serve the LORD.” A great stone set up under the oak"},
 {id:"death",p:"timnathserah",t:"Joshua son of Nun, the servant of the LORD, dies at 110 and is buried in his own inheritance at Timnath-serah, north of Mount Gaash. Israel serves the LORD all the days of Joshua"}
];

/* each person's passages in order: [reference ("c:v" in Joshua, or "Book c:v"), event id] */
const TRACKS = {
 joshua:[
  ["Exod 17:8-16","amalek"],["Exod 24:12-18","sinaiup"],["Exod 32:15-20","calfnoise"],["Exod 33:7-11","tent"],["Num 11:24-30","eldad"],
  ["Num 13:1-20","sent"],["Num 13:21","rehob"],["Num 13:22-24","eshcol"],["Num 13:25-33","report"],["Num 14:1-38","rebellion"],
  ["Num 27:12-23","commission"],["Deut 31:1-23","charge"],["Deut 34:5-9","mosesdies"],
  ["1:1-18","orders"],["2:1-24","rahab"],["3:1-4:18","crossjordan"],["4:19-5:12","gilgal"],["5:13-15","commander"],["6:1-27","jerichofalls"],
  ["7:1-26","achan"],["8:1-29","aifalls"],["8:30-35","ebal"],["9:1-27","gibeonites"],["10:1-14","gibeon"],["10:16-28","makkedah"],
  ["10:29-30","libnah"],["10:31-33","lachish"],["10:34-35","eglon"],["10:36-37","hebron"],["10:38-39","debir"],["10:40-43","southsum"],
  ["11:1-9","merom"],["11:10-15","hazor"],["11:16-12:24","longwar"],["13:1-14:5","oldjoshua"],["14:6-15","calebgilgal"],
  ["18:1-10","shiloh"],["19:49-51","timnath"],["20:1-21:45","refuge"],["22:1-34","eastern"],["23:1-16","farewell"],["24:1-28","shechem"],
  ["24:29-31","death"]
 ],
 caleb:[
  ["Num 13:1-20","sent"],["Num 13:21","rehob"],["Num 13:22-24","eshcol"],["Num 13:25-33","report"],["Num 14:1-38","rebellion"],
  ["14:6-15","calebgilgal"],["15:13-19","calebhebron"]
 ]
};

/* other Scripture about these events: [reference, event id, what it says] */
const OTHER = [
 ["Numbers 32:11-12","rebellion","None shall see the land except Caleb and Joshua, for they wholly followed the LORD"],
 ["Deuteronomy 1:34-38","rebellion","Caleb shall see it … Joshua the son of Nun, who stands before you, shall enter"],
 ["Deuteronomy 3:21-28","charge","“Charge Joshua, and encourage and strengthen him, for he shall go over at the head of this people”"],
 ["Hebrews 11:31","rahab","By faith Rahab did not perish with those who were disobedient"],
 ["James 2:25","rahab","Rahab was justified by works when she received the messengers"],
 ["Matthew 1:5","rahab","Salmon the father of Boaz by Rahab — in the line of Jesus"],
 ["Psalm 114:3-5","crossjordan","The sea looked and fled; Jordan turned back"],
 ["Micah 6:5","crossjordan","Remember what happened from Shittim to Gilgal"],
 ["Hebrews 11:30","jerichofalls","By faith the walls of Jericho fell down after they had been encircled for seven days"],
 ["1 Kings 16:34","jerichofalls","Hiel rebuilt Jericho at the cost of his sons, as Joshua had said"],
 ["Hosea 2:15","achan","“I will make the Valley of Achor a door of hope”"],
 ["2 Samuel 21:1-2","gibeonites","Saul broke Israel's oath to the Gibeonites"],
 ["Habakkuk 3:11","gibeon","The sun and moon stood still in their place"],
 ["Isaiah 28:21","gibeon","As in the valley of Gibeon the LORD will rise up"],
 ["Acts 7:45","longwar","Our fathers brought the tent in with Joshua when they dispossessed the nations"],
 ["Acts 13:19","longwar","He destroyed seven nations in Canaan and gave them their land as an inheritance"],
 ["Psalm 44:2-3","longwar","Not by their own sword did they win the land, but your right hand"],
 ["Judges 1:10-15","calebhebron","Judah takes Hebron; Othniel takes Debir and marries Achsah"],
 ["Judges 1:20","calebhebron","Hebron was given to Caleb, as Moses had said"],
 ["Jeremiah 7:12","shiloh","“Go now to my place that was in Shiloh, where I made my name dwell at first”"],
 ["Hebrews 4:8","farewell","If Joshua had given them rest, God would not have spoken of another day later on"],
 ["Joshua 24:32","shechem","Joseph's bones, brought up from Egypt, are buried at Shechem"],
 ["Judges 2:6-9","death","Joshua dismissed the people; he died at 110 and was buried at Timnath-heres"],
 ["Nehemiah 8:17","death","Not since the days of Jeshua (Joshua) son of Nun had Israel kept the Feast of Booths like this"]
];

/* ============================================================
   DATES — [year, "when" phrase]. BC(n) = a value inside the year n BC; fractions = months.
   Default (early date): the Exodus in 1446 BC (1 Kings 6:1), the Jordan crossed in 1406 BC; Caleb was 40 at Kadesh
   and 85 when the land was divided, 45 years later (Joshua 14:7, 10) — about 1400 BC.
   ============================================================ */
const BC = n => 1.5 - n;
const DATES = {
 amalek:[BC(1446)-0.12,"soon after the Exodus"], sinaiup:[BC(1446)+0.2,""], calfnoise:[BC(1446)+0.3,""], tent:[BC(1446)+0.4,""],
 eldad:[BC(1445)-0.12,"second year after the Exodus"], sent:[BC(1445)+0.0,"Caleb 40 (Joshua 14:7)"], rehob:[BC(1445)+0.05,"forty days of spying"],
 eshcol:[BC(1445)+0.08,"the season of the first ripe grapes (Numbers 13:20)"], report:[BC(1445)+0.11,""], rebellion:[BC(1445)+0.12,""],
 commission:[BC(1407)+0.4,"the fortieth year"], charge:[BC(1406)-0.35,"Moses 120"], mosesdies:[BC(1406)-0.3,"thirty days of mourning"],
 orders:[BC(1406)-0.28,""], rahab:[BC(1406)-0.27,""], crossjordan:[BC(1406)-0.26,"10th day of the first month (4:19)"],
 gilgal:[BC(1406)-0.25,"Passover, 14th day of the first month (5:10)"], commander:[BC(1406)-0.24,""], jerichofalls:[BC(1406)-0.22,""],
 achan:[BC(1406)-0.18,""], aifalls:[BC(1406)-0.15,""], ebal:[BC(1406)-0.1,""], gibeonites:[BC(1406)+0.0,""],
 gibeon:[BC(1405)-0.4,""], makkedah:[BC(1405)-0.39,""], libnah:[BC(1405)-0.37,""], lachish:[BC(1405)-0.35,"two days' siege (10:32)"],
 eglon:[BC(1405)-0.33,""], hebron:[BC(1405)-0.31,""], debir:[BC(1405)-0.29,""], southsum:[BC(1405)-0.25,"one campaign (10:42)"],
 merom:[BC(1404),""], hazor:[BC(1404)+0.05,""], longwar:[BC(1402),"a long time (11:18)"],
 oldjoshua:[BC(1400)-0.3,"Joshua old"], calebgilgal:[BC(1400)-0.2,"Caleb 85, 45 years after Kadesh (14:10)"], calebhebron:[BC(1400),""],
 shiloh:[BC(1399),""], timnath:[BC(1398),""], refuge:[BC(1397),""], eastern:[BC(1396),""],
 farewell:[BC(1386),"a long time afterward (23:1)"], shechem:[BC(1385)-0.2,""], death:[BC(1385),"Joshua 110 (24:29)"]
};
/* The other reckoning (Dates section): the Exodus about 1260 BC and the conquest late in the 13th century. */
function DATE_ADJUST(hid, y, w, chron){ return [chron==='late' ? y+186 : y, w]; }

/* periods used as headers in the All together list: [first event id, title] */
const PERIODS = [
 ["amalek","With Moses in the wilderness"],
 ["commission","Joshua succeeds Moses"],
 ["orders","Across the Jordan: Jericho and Ai"],
 ["gibeonites","The southern campaign"],
 ["merom","The northern campaign"],
 ["oldjoshua","Dividing the land"],
 ["farewell","Joshua's last words"]
];

/* timeline: most of the width for the conquest years */
function TIMELINE(minY, maxY, chron){
  const s = chron==='late' ? 186 : 0, Y = v => v+s, lab = n => (n-s)+' BC';
  const segs=[
    {a:Y(BC(1446)-0.2),b:Y(BC(1407)+0.3),f:.2,name:'With Moses'},
    {a:Y(BC(1407)+0.3),b:Y(BC(1400)-0.35),f:.5,name:'Crossing and conquest'},
    {a:Y(BC(1400)-0.35),b:Y(BC(1395)),f:.15,name:'Dividing the land'},
    {a:Y(BC(1395)),b:Y(BC(1384)),f:.15,name:'Last years'}];
  const ticks=[[Y(BC(1446)),lab(1446)],[Y(BC(1445)),lab(1445)],[Y(BC(1406)-0.26),lab(1406)],[Y(BC(1405)-0.4),lab(1405)],[Y(BC(1402)),lab(1402)],[Y(BC(1400)),lab(1400)],[Y(BC(1385)),lab(1385)]];
  return {segs, ticks};
}

/* ============================================================
   GEOGRAPHY — coastlines, lakes, rivers, regions [lat, lon]
   ============================================================ */
const GEO = {
 sea:[
  [[31.27,32.30],[31.07,32.60],[31.15,33.10],[31.13,33.80],[31.30,34.24],[31.52,34.43],[31.67,34.55],[32.05,34.75],[32.33,34.85],[32.50,34.89],[32.83,34.96],[32.92,35.07],[33.27,35.20],[33.56,35.37],[33.90,35.48],[34.12,35.64],[34.45,35.82],[34.90,35.87],[34.90,32.30]],
  [[29.97,32.55],[29.60,32.36],[29.11,32.66],[28.36,33.08],[27.80,33.50],[27.80,34.30],[27.91,34.33],[28.24,33.62],[28.90,33.18],[29.04,33.10],[29.59,32.70],[29.93,32.58]],
  [[29.55,34.96],[29.52,35.00],[29.29,34.94],[28.40,34.80],[27.80,34.70],[27.80,34.40],[27.91,34.33],[28.49,34.51],[28.97,34.66],[29.49,34.90]]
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
  litani:[[33.34,35.25],[33.32,35.35],[33.33,35.48],[33.40,35.55],[33.55,35.65],[33.75,35.82],[33.90,35.95],[34.10,36.10]],
  orontes:[[34.30,36.40],[34.55,36.55],[34.75,36.65]]
 },
 regions:[]
};

/* tribal territories (Joshua 13–19) and peoples: [text, lat, lon, size] */
const REGION_LABELS = [
 ["JUDAH",31.45,35.00,1.0],["SIMEON",31.15,34.75,0.75],["BENJAMIN",31.85,35.30,0.7],["DAN",31.90,34.90,0.65],["EPHRAIM",32.08,35.15,0.8],
 ["MANASSEH",32.35,35.15,0.85],["ISSACHAR",32.62,35.42,0.65],["ZEBULUN",32.78,35.25,0.65],["ASHER",33.00,35.17,0.7],["NAPHTALI",33.05,35.50,0.7],
 ["REUBEN",31.62,35.85,0.8],["GAD",32.05,35.75,0.8],["EAST MANASSEH",32.75,36.05,0.75],["PHILISTINES",31.55,34.50,0.65],
 ["SINAI",29.40,33.60,1.2],["NEGEV",30.95,34.85,0.9],["EDOM",30.50,35.75,0.9],["MOAB",31.35,36.00,0.9],["LEBANON",33.90,35.85,0.9]
];
/* feature labels: [text, lat, lon, size, class, minZoom, rotation] */
const FEATURE_LABELS = [
 ["Mediterranean Sea",32.40,33.80,1.3,"sea",0,0],["Dead Sea (Salt Sea)",31.50,35.49,0.8,"lake",250,-75],["Sea of Galilee (Kinnereth)",32.82,35.60,0.7,"lake",500,0],
 ["Jordan River",32.25,35.585,0.75,"lake",350,-85],["Gulf of Aqaba",28.75,34.68,0.8,"sea",0,-70],["Gulf of Suez",29.10,32.85,0.8,"sea",0,-55],
 ["Shephelah",31.62,34.88,0.7,"plain",450,-70],["Beqaa Valley",33.90,36.05,0.7,"plain",200,-60],["Arabah",30.40,35.20,0.8,"plain",200,-70],
 ["Lake Huleh",33.085,35.665,0.6,"lake",1500,0]
];

/* ============================================================
   ROADS — ancient routes (best guesses); points are place ids or [lat, lon]
   ============================================================ */
const ROADS = [
 {name:"Wadi Feiran to Mount Sinai",kind:"road",note:"Through the oasis and over the Watiya pass.",pts:["rephidim",[28.7005,33.6352],[28.6918,33.645],[28.6708,33.6581],[28.6593,33.722],[28.6332,33.7629],[28.62,33.8],[28.6201,33.8106],[28.6259,33.8196],[28.6274,33.8671],[28.6209,33.8777],[28.6187,33.8867],[28.61,33.894],[28.5999,33.9145],[28.5949,33.9186],[28.5927,33.9259],[28.584,33.9358],[28.5718,33.9464],[28.5588,33.9521],[28.5559,33.9578],[28.5537,33.9562],[28.5458,33.9619],[28.5472,33.9628],[28.5414,33.9701],[28.5414,33.975],[28.54,33.9734],[28.5407,33.975],[28.5378,33.9742],"sinai"]},
 {name:"Mount Sinai to Kadesh",kind:"track",note:"North-east through the mountains, then across central Sinai.",pts:["sinai",[28.5394,33.9734],[28.5409,33.9742],[28.5387,33.9718],[28.5358,33.9734],[28.5358,33.9775],[28.5344,33.9767],[28.5301,33.9857],[28.5322,33.9865],[28.5272,33.989],[28.525,33.9971],[28.5286,34.0004],[28.5279,34.0028],[28.5301,34.0037],[28.538,34.0208],[28.5438,34.0249],[28.5626,34.0453],[28.5669,34.0453],[28.5719,34.0421],[28.5698,34.0478],[28.6088,34.0936],[28.624,34.1262],[28.6312,34.1344],[28.6413,34.1385],[28.65,34.15],[28.896,34.413],[29.3,34.45],[29.8,34.5],[30.3,34.48],"kadesh"]},
 {name:"Negev road (Kadesh to Hebron)",kind:"track",note:"North through the Negev past Beersheba to the hill country.",pts:["kadesh",[30.96,34.42],[31.10,34.65],"beersheba",[31.30,34.92],[31.40,35.00],"hebron"]},
 {name:"Ridge route",kind:"road",note:"Along the watershed of the hill country.",pts:["hebron","eshcol",[31.62,35.13],[31.7,35.2],"jerusalem",[31.85,35.22],"bethel",[31.98,35.24],"shiloh",[32.0777,35.2702],[32.12,35.27],"shechem"]},
 {name:"Jordan Valley road",kind:"road",note:"Up the valley from Jericho to Beth-shan and the north.",pts:["jericho",[31.95,35.5],[32.1,35.53],[32.33,35.56],[32.5,35.5],[32.5321,35.5184],[32.5725,35.5508],[32.5978,35.5508],[32.6419,35.5695],[32.6759,35.5695],[32.6889,35.5747],[32.6975,35.5747],[32.7,35.57],[32.7424,35.5678],[32.7475,35.5644],[32.7525,35.5644],[32.7908,35.5397],[32.7973,35.5397],[32.8045,35.5354],[32.8204,35.5243],[32.8312,35.5124],[32.8399,35.5133],[32.8442,35.5184],[32.863,35.5312],[32.87,35.54],"hazor"]},
 {name:"Hazor to Dan and the Beqaa",kind:"road",note:"North past the springs of the Jordan into the Beqaa toward Lebo-hamath.",pts:["hazor",[33.10,35.60],"dan",[33.40,35.75],[33.70,35.90],[34.00,36.15],"rehob"]},
 {name:"Hazor to Merom and Sidon",kind:"track",note:"West across Upper Galilee to the coast.",pts:["hazor",[33.0126,35.5455],[33.009,35.5421],[33.0104,35.5275],[33.0054,35.5173],[33.0068,35.4787],[32.9989,35.4608],[32.9989,35.4265],[33.0025,35.4197],"merom",[33.2,35.33],[33.4,35.33],[33.4346,35.33],[33.4959,35.3662],[33.5176,35.3662],[33.5248,35.3705],[33.5616,35.3705],"sidon"]},
 {name:"Wadi Far'ah (Adam to Shechem)",kind:"road",note:"From the ford at Adam up to Shechem.",pts:["adam",[32.2,35.43],[32.2374,35.3827],[32.2843,35.3327],[32.29,35.31],[32.2859,35.312],[32.2794,35.3044],[32.2599,35.3044],[32.2571,35.2993],[32.2506,35.3044],[32.2333,35.3036],[32.2188,35.2926],"shechem"]},
 {name:"Adam to the Jordan Valley road",kind:"road",note:"",pts:["adam",[32.10,35.53]]},
 {name:"Ascent from Jericho to Ai and Bethel",kind:"road",note:"Up the wadis from Gilgal and Jericho to the ridge.",pts:["gilgal","jericho",[31.8608,35.4299],[31.8608,35.4147],[31.8651,35.3877],[31.88,35.35],"ai","bethel"]},
 {name:"Jericho to Jerusalem",kind:"road",note:"The steep ascent through the wilderness.",pts:["jericho",[31.84,35.39],[31.80,35.30],"jerusalem"]},
 {name:"Gilgal to Gibeon",kind:"track",note:"Joshua's all-night march up from Gilgal (10:9).",pts:["gilgal",[31.86,35.38],[31.87,35.28],"gibeon"]},
 {name:"Descent of Beth-horon",kind:"road",note:"From Gibeon down past Beth-horon to the Aijalon valley.",pts:["gibeon","bethhoron","aijalon",[31.80,34.97],"azekah"]},
 {name:"Shephelah road",kind:"road",note:"Through the low hills from Azekah to Lachish.",pts:["azekah","makkedah","libnah","lachish","eglon"]},
 {name:"Lachish up to Hebron",kind:"road",note:"From the Shephelah up into the hill country.",pts:["eglon",[31.52,35.00],"hebron","debir"]},
 {name:"Gibeon to the ridge",kind:"road",note:"",pts:["gibeon",[31.85,35.22]]},
 {name:"Plains of Moab to the Jordan crossing",kind:"road",note:"From the camp at Shittim down to the fords opposite Jericho.",pts:["shittim","jordanford","gilgal"]},
 {name:"Shechem to Mount Ebal",kind:"track",note:"Up the north side of the pass.",pts:["shechem",[32.2147,35.2776],[32.2183,35.2751],[32.2211,35.2759],[32.2183,35.2784],[32.2204,35.2784],[32.2197,35.2801],[32.224,35.2784],[32.2276,35.2725],"ebal"]},
 {name:"Shiloh to Timnath-serah",kind:"track",note:"West across the hill country of Ephraim.",pts:["shiloh",[32.04,35.2],[32.0355,35.1811],[32.0175,35.1472],"timnathserah"]},
 {name:"Way of the Sea (coast)",kind:"road",note:"The coastal highway.",pts:["gaza",[31.67,34.57],[31.85,34.75],[32.10,34.93],[32.45,35.05],[32.58,35.18],[32.70,35.30],[32.87,35.54]]}
];

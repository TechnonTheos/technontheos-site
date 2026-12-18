/* ============================================================
   DATA — Kings of Israel and Judah (1 Kings 11 – 2 Kings 23, 2 Chronicles 10–35)
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx | mtnctx | off | unk (location unknown: listed, not drawn)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   ============================================================ */
const PLACES = {
  jerusalem:["Jerusalem",31.7767,35.2345,"town",1,"Capital of Judah and seat of David's line for all 345 years of the divided kingdom (1 Kings 12:21 to 2 Kings 25)."],
  temple:["The house of the LORD",31.7781,35.2354,"site",1,"Solomon's temple on Mount Moriah: stripped by Shishak, cleansed by Hezekiah, repaired by Josiah, where the Book of the Law was found (2 Kings 22:8)."],
  cityofdavid:["The City of David (the royal tombs)",31.7735,35.2355,"site",2,"The old city on the south-east ridge, where the kings of Judah were buried “with their fathers” (1 Kings 14:31; 2 Chronicles 16:14; 32:33). The tombs have not been found."],
  gihon:["Gihon spring (Hezekiah's tunnel)",31.7733,35.2369,"water",2,"Hezekiah “closed the upper outlet of the waters of Gihon and directed them down to the west side of the city of David” (2 Chronicles 32:30): the 533 m tunnel to the Siloam pool, with its Hebrew inscription found in 1880."],
  upperpool:["Conduit of the upper pool",31.7805,35.2295,"site",2,"“On the highway to the Washer's Field” (2 Kings 18:17; Isaiah 7:3), where the Rabshakeh shouted to the men on the wall. Location debated: north-west of the city, as here, or by the Gihon spring."],
  kidron:["Brook Kidron",31.77,35.2385,"water",2,"The valley east of the city, where Asa burned his grandmother's Asherah image (1 Kings 15:13) and Josiah burned the vessels made for Baal (2 Kings 23:4–6)."],
  hinnom:["Valley of Ben-hinnom (Topheth)",31.7695,35.23,"site",2,"South of the city, where children were burned at Topheth; Josiah defiled it (2 Kings 23:10)."],
  olives:["Mount of Corruption (Mount of Olives)",31.7789,35.2442,"mtn",2,"“East of Jerusalem, to the south of the Mount of Corruption”, Solomon's high places for Ashtoreth, Chemosh and Milcom stood until Josiah defiled them (2 Kings 23:13)."],
  secondquarter:["The Second Quarter",31.78,35.231,"site",3,"Huldah the prophetess lived in the Mishneh, the newer quarter on the western hill (2 Kings 22:14)."],
  ramah:["Ramah",31.8521,35.231,"town",2,"Er-Ram. Baasha of Israel fortified it to close the road to Jerusalem (1 Kings 15:17)."],
  geba:["Geba",31.8606,35.2597,"town",2,"Jaba'. Asa built it with the stones of Ramah, as Judah's northern border fort (1 Kings 15:22): “from Geba to Beersheba” (2 Kings 23:8)."],
  mizpah:["Mizpah",31.8853,35.2172,"town",2,"Tell en-Nasbeh, Asa's other fort against Israel (1 Kings 15:22). Its great wall and Asa's cistern (Jeremiah 41:9) belong to these years."],
  bethel:["Bethel",31.9294,35.2397,"town",1,"Beitin, on the border. Jeroboam set up a golden calf here and his own altar (1 Kings 12:29–33); Josiah tore it down three centuries later (2 Kings 23:15)."],
  zemaraim:["Mount Zemaraim (location uncertain)",31.955,35.285,"mtn",2,"“In the hill country of Ephraim” (2 Chronicles 13:4), where Abijah of Judah spoke to Jeroboam's army before the battle; perhaps Ras et-Tahuna or a hill near Bethel."],
  shiloh:["Shiloh",32.0556,35.2897,"town",2,"Home of the prophet Ahijah, who promised Jeroboam ten tribes and later foretold his son's death (1 Kings 11:29; 14:2)."],
  zeredah:["Zeredah (perhaps Deir Ghassaneh)",32.05,35.1,"town",2,"Jeroboam's home town in Ephraim (1 Kings 11:26); location uncertain."],
  shechem:["Shechem",32.2133,35.2819,"town",1,"Tell Balata. All Israel met here to make Rehoboam king and rejected him; Jeroboam rebuilt it as his first capital (1 Kings 12:1, 25)."],
  tirzah:["Tirzah",32.2867,35.3383,"town",1,"Tell el-Far'ah (north), Israel's capital from Jeroboam to Omri's sixth year (1 Kings 14:17; 16:23)."],
  penuel:["Penuel",32.181,35.685,"town",2,"On the Jabbok; Jeroboam fortified it (1 Kings 12:25). Probably Tell edh-Dhahab esh-Sharqi."],
  samaria:["Samaria",32.2764,35.1975,"town",1,"Sebastia. Omri bought the hill and built Israel's capital (1 Kings 16:24); Ahab's house of Baal stood here, and Jehu destroyed it (2 Kings 10:27)."],
  jezreel:["Jezreel",32.5567,35.3283,"town",1,"Ahab's second residence in the valley. Naboth's vineyard lay beside the palace (1 Kings 21:1); here Jehu killed Joram and Jezebel (2 Kings 9)."],
  carmel:["Mount Carmel",32.6678,35.0928,"mtn",2,"Where Ahab gathered all Israel and the prophets of Baal to meet Elijah (1 Kings 18:20)."],
  megiddo:["Megiddo",32.5856,35.1844,"town",1,"The fortress guarding the pass of the coastal road. Ahaziah of Judah died here of Jehu's arrow (2 Kings 9:27), and Josiah fell here before Pharaoh Neco in 609 BC (23:29)."],
  ibleam:["Ibleam (the ascent of Gur)",32.4392,35.2858,"town",2,"Khirbet Bel'ameh, south of Jenin. Ahaziah was shot “at the ascent of Gur, which is by Ibleam” as he fled from Jezreel (2 Kings 9:27)."],
  betheked:["Beth-eked of the shepherds (location uncertain)",32.47,35.34,"site",2,"On the road from Jezreel to Samaria, where Jehu killed forty-two kinsmen of Ahaziah at the pit (2 Kings 10:12–14); perhaps Beit Qad, east of Jenin."],
  bethhaggan:["Beth-haggan (Jenin)",32.4614,35.3017,"ctx",3,"Ahaziah fled “in the direction of Beth-haggan” (2 Kings 9:27)."],
  dan:["Dan",33.2486,35.6522,"town",1,"Tel Dan at the springs of the Jordan. Jeroboam's second golden calf stood here (1 Kings 12:29); the high place and its altar have been excavated."],
  ramothgilead:["Ramoth-gilead (Tell er-Rumeith)",32.4999,36.015,"town",1,"The border fortress against Aram. Ahab died fighting for it (1 Kings 22); Jehu was anointed here (2 Kings 9:1–6)."],
  aphek:["Aphek (Fiq)",32.776,35.696,"town",1,"Above the Sea of Galilee on the road to Damascus. Ahab defeated Ben-hadad here, and the city wall fell on 27,000 of his men (1 Kings 20:26–30)."],
  gilead:["Gilead and Bashan",32.4,35.85,"area",2,"“From the Jordan eastward, all the land of Gilead … from Aroer by the Arnon, that is, Gilead and Bashan”: what Hazael took from Jehu (2 Kings 10:33)."],
  damascus:["Damascus",33.5115,36.3064,"town",1,"Capital of Aram. Asa sent the temple's silver and gold here to buy Ben-hadad's help against Baasha (1 Kings 15:18)."],
  hazor:["Hazor",33.0172,35.5683,"ctx",3,""],
  abelbethmaacah:["Abel-beth-maacah",33.2583,35.5806,"ctx",3,"Ben-hadad struck Ijon, Dan and Abel-beth-maacah for Asa (1 Kings 15:20)."],
  ijon:["Ijon",33.33,35.58,"ctx",3,""],
  sidon:["Sidon",33.563,35.3688,"ctx",2,"Jezebel was the daughter of Ethbaal, king of the Sidonians (1 Kings 16:31)."],
  bethlehem:["Bethlehem",31.7047,35.2069,"ctx",3,""],
  etam:["Etam",31.69,35.18,"ctx",3,""],
  tekoa:["Tekoa",31.6364,35.2153,"town",1,"Khirbet Tequ'. Jehoshaphat's army went out “into the wilderness of Tekoa”: “Believe in the LORD your God, and you will be established” (2 Chronicles 20:20)."],
  beracah:["Valley of Beracah",31.645,35.17,"site",2,"“The Valley of Blessing” (2 Chronicles 20:26); the name survives in Wadi Berakhah and Khirbet Breikut, between Tekoa and Hebron."],
  engedi:["En-gedi (Hazazon-tamar)",31.461,35.388,"town",2,"The oasis on the Dead Sea where Moab, Ammon and the Meunites gathered against Jehoshaphat (2 Chronicles 20:2)."],
  bethzur:["Beth-zur",31.5906,35.0939,"ctx",3,""],
  hebron:["Hebron",31.5248,35.102,"ctx",2,""],
  ziph:["Ziph",31.4831,35.1206,"ctx",3,""],
  adoraim:["Adoraim",31.5097,35.0261,"ctx",3,""],
  soco:["Soco",31.6806,34.9744,"ctx",3,""],
  adullam:["Adullam",31.6497,34.9878,"ctx",3,""],
  azekah:["Azekah",31.7008,34.9353,"ctx",3,""],
  zorah:["Zorah",31.7639,34.9858,"ctx",3,""],
  aijalon:["Aijalon",31.8414,35.0236,"ctx",3,""],
  gath:["Gath",31.7006,34.8456,"ctx",3,""],
  lachish:["Lachish",31.5651,34.8486,"town",1,"Tell ed-Duweir, Judah's second city, fortified by Rehoboam (2 Chronicles 11:9). Sennacherib besieged it in 701 BC and Hezekiah sent his surrender here (2 Kings 18:14); the siege ramp and Sennacherib's palace reliefs of its fall survive."],
  libnah:["Libnah",31.6236,34.8706,"ctx",3,"Sennacherib moved on from Lachish to fight against Libnah (2 Kings 19:8)."],
  mareshah:["Mareshah (the valley of Zephathah)",31.5939,34.8986,"town",1,"Tel Maresha, one of Rehoboam's forts (2 Chronicles 11:8). Asa met Zerah the Cushite here “in the valley of Zephathah” (14:10)."],
  gerar:["Gerar",31.381,34.606,"town",2,"Tel Haror. Asa pursued Zerah's army as far as Gerar (2 Chronicles 14:13)."],
  beersheba:["Beersheba",31.2447,34.8406,"town",2,"The southern end of the land: Jehoshaphat went out among the people “from Beersheba to the hill country of Ephraim” (2 Chronicles 19:4)."],
  edomvalley:["The wilderness of Edom (the valley of ditches)",31,35.56,"site",2,"Israel, Judah and Edom marched seven days “by the way of the wilderness of Edom” and ran out of water; Elisha had the valley filled with pools (2 Kings 3:8–20). Perhaps by the Zered south of the Dead Sea."],
  kirhareseth:["Kir-hareseth (Kerak)",31.1808,35.7019,"town",1,"Moab's fortress. Besieged, King Mesha offered his eldest son on the wall and the allies withdrew (2 Kings 3:25–27)."],
  eziongeber:["Ezion-geber",29.5467,34.98,"town",1,"Solomon's port at the head of the Gulf of Aqaba. Jehoshaphat's ships for Tarshish (Ophir) were wrecked here (1 Kings 22:48; 2 Chronicles 20:36–37)."],
  edom:["Edom",30.55,35.65,"area",3,""],
  rabbah:["Rabbah of the Ammonites",31.954,35.934,"ctx",3,""],
  jericho:["Jericho",31.8711,35.4439,"ctx",3,"Rebuilt by Hiel of Bethel in Ahab's days, at the cost of his sons (1 Kings 16:34)."],
  egypt:["Egypt (Shishak's court)",30.05,31.25,"off",2,"Jeroboam fled to Shishak (Sheshonq I), king of Egypt, and stayed until Solomon died (1 Kings 11:40). Shishak's own list of the towns he took in this campaign is carved at Karnak. Off the map."],
  nineveh:["Nineveh",36.36,43.15,"off",2,"Sennacherib's capital on the Tigris, where he went home and was killed by his sons in the house of Nisroch (2 Kings 19:36–37). Off the map."]
};

/* NAMES — [Greek, Hebrew (Leningrad Codex), transliteration, meaning, source] */
const NAMES = {
  jerusalem:["Ἰερουσαλήμ","יְרוּשָׁלִַם","Yerushalayim","","OT"],
  temple:["","בֵּית יְהוָה","Beit YHWH","“the house of the LORD”","OT"],
  cityofdavid:["","עִיר דָּוִד","Ir David","“the city of David”","OT"],
  gihon:["","גִּחוֹן","Giḥon","“gushing”","OT"],
  upperpool:["","תְּעָלַת הַבְּרֵכָה הָעֶלְיוֹנָה","Te'alat ha-Berekhah ha-Elyonah","“the conduit of the upper pool”","OT"],
  kidron:["","נַחַל קִדְרוֹן","Naḥal Qidron","“dark”","OT"],
  hinnom:["","גֵּי בֶן־הִנֹּם · הַתֹּפֶת","Gei Ven-Hinnom · ha-Tofet","Gehenna in later Greek","OT"],
  olives:["","הַר הַמַּשְׁחִית","Har ha-Mashḥit","“the Mount of Corruption”","OT"],
  secondquarter:["","הַמִּשְׁנֶה","ha-Mishneh","“the second (quarter)”","OT"],
  ramah:["","הָרָמָה","ha-Ramah","“the height”","OT"],
  geba:["","גֶּבַע","Geva","“hill”","OT"],
  mizpah:["","הַמִּצְפָּה","ha-Mitspah","“the watchtower”","OT"],
  bethel:["","בֵּית־אֵל","Beit El","“house of God”","OT"],
  zemaraim:["","הַר צְמָרַיִם","Har Tsemarayim","","OT"],
  shiloh:["","שִׁילֹה","Shiloh","","OT"],
  zeredah:["","צְרֵדָה","Tseredah","","OT"],
  shechem:["Συχέμ","שְׁכֶם","Shekhem","“shoulder” (of the ridge)","OT"],
  tirzah:["","תִּרְצָה","Tirtsah","“delight”","OT"],
  penuel:["","פְּנוּאֵל","Penu'el","“face of God”","OT"],
  samaria:["Σαμάρεια","שֹׁמְרוֹן","Shomron","“watch-mountain”","OT"],
  jezreel:["","יִזְרְעֶאל","Yizre'el","“God sows”","OT"],
  carmel:["","הַר הַכַּרְמֶל","Har ha-Karmel","“the garden-land”","OT"],
  megiddo:["","מְגִדּוֹ","Megiddo","","OT"],
  ibleam:["","מַעֲלֵה גוּר אֲשֶׁר אֶת־יִבְלְעָם","Ma'aleh Gur asher et-Yivle'am","“the ascent of Gur, by Ibleam”","OT"],
  betheked:["","בֵּית־עֵקֶד הָרֹעִים","Beit Eqed ha-Ro'im","“house of binding of the shepherds”","OT"],
  dan:["","דָּן","Dan","“judge”","OT"],
  ramothgilead:["","רָמֹת גִּלְעָד","Ramot Gil'ad","“heights of Gilead”","OT"],
  aphek:["","אֲפֵק","Afeq","“stronghold”","OT"],
  gilead:["","הַגִּלְעָד","ha-Gil'ad","","OT"],
  damascus:["Δαμασκός","דַּמֶּשֶׂק","Dammeseq","","OT"],
  tekoa:["","תְּקוֹעַ","Teqoa","","OT"],
  beracah:["","עֵמֶק בְּרָכָה","Emeq Berakhah","“valley of blessing”","OT"],
  engedi:["","חַצְצוֹן תָּמָר · עֵין גֶּדִי","Ḥatsetson Tamar · Ein Gedi","“spring of the young goat”","OT"],
  lachish:["","לָכִישׁ","Lakhish","","OT"],
  mareshah:["","מָרֵשָׁה","Mareshah","","OT"],
  gerar:["","גְּרָר","Gerar","","OT"],
  beersheba:["","בְּאֵר שֶׁבַע","Be'er Sheva","“well of seven”","OT"],
  edomvalley:["","מִדְבַּר אֱדוֹם","Midbar Edom","“the wilderness of Edom”","OT"],
  kirhareseth:["","קִיר חֲרָשֶׂת","Qir Ḥareset","“wall of potsherds”","OT"],
  eziongeber:["","עֶצְיוֹן גֶּבֶר","Etsyon Gever","","OT"],
  egypt:["","מִצְרַיִם","Mitsrayim","","OT"],
  nineveh:["","נִינְוֵה","Nineveh","","OT"]
};

/* H — events in time order: {id, p, t, m: places mentioned, at: where the place is named, aside: no journey into it} */
const H = [
 {id:"zeredah",p:"zeredah",t:"Jeroboam son of Nebat, an Ephraimite of Zeredah, son of a widow named Zeruah, a servant of Solomon, lifts up his hand against the king"},
 {id:"millo",p:"jerusalem",t:"Solomon builds the Millo and closes the breach of the city of David. Seeing the young man is industrious, he puts Jeroboam in charge of all the forced labor of the house of Joseph",at:"11:29"},
 {id:"ahijah",p:"jerusalem",t:"As Jeroboam goes out of Jerusalem, the prophet Ahijah of Shiloh meets him on the road, tears his new cloak into twelve pieces and gives him ten: “I am about to tear the kingdom from the hand of Solomon … If you will listen to all that I command you, I will build you a sure house”",m:["shiloh"]},
 {id:"egypt",p:"egypt",t:"Solomon seeks to kill Jeroboam; he flees to Egypt, to Shishak king of Egypt, and stays there until Solomon's death"},
 {id:"assembly",p:"shechem",t:"All Israel comes to Shechem to make Rehoboam king; Jeroboam, back from Egypt, speaks for them: “Lighten the hard service of your father.” Rehoboam rejects the old men's counsel: “My father disciplined you with whips, but I will discipline you with scorpions.” — “To your tents, O Israel!”"},
 {id:"flight",p:"jerusalem",t:"Israel stones Adoram, the taskmaster; King Rehoboam hurries to mount his chariot and flees to Jerusalem. Israel makes Jeroboam king; only Judah follows the house of David",m:["shechem"]},
 {id:"muster",p:"jerusalem",t:"Rehoboam assembles 180,000 chosen warriors of Judah and Benjamin to fight Israel; the word of God comes to Shemaiah: “You shall not go up or fight against your relatives … for this thing is from me.” They obey and go home"},
 {id:"penuel",p:"penuel",t:"Jeroboam builds Shechem in the hill country of Ephraim and lives there; he goes out from there and builds Penuel",m:["shechem"]},
 {id:"calves",p:"bethel",t:"“If this people go up to offer sacrifices in the house of the LORD at Jerusalem, their heart will turn back.” Jeroboam makes two calves of gold: “Behold your gods, O Israel, who brought you up out of the land of Egypt.” He sets one in Bethel and the other in Dan",m:["dan"]},
 {id:"feast",p:"bethel",t:"He makes houses on high places and priests who are not Levites, and appoints a feast in the eighth month, a month of his own devising, and goes up to the altar at Bethel"},
 {id:"manofgod",p:"bethel",t:"A man of God from Judah cries against the altar: “O altar, altar … a son shall be born to the house of David, Josiah by name.” Jeroboam stretches out his hand — “Seize him!” — and it dries up; the altar splits apart. At the man's prayer the hand is restored"},
 {id:"forts",p:"lachish",aside:1,t:"Rehoboam lives in Jerusalem and builds cities for defense in Judah: Bethlehem, Etam, Tekoa, Beth-zur, Soco, Adullam, Gath, Mareshah, Ziph, Adoraim, Lachish, Azekah, Zorah, Aijalon and Hebron, with commanders and stores of food, oil and wine, shields and spears",m:["bethlehem","etam","tekoa","bethzur","soco","adullam","gath","mareshah","ziph","adoraim","azekah","zorah","aijalon","hebron"]},
 {id:"levites",p:"jerusalem",t:"The priests and Levites throughout Israel, cast out by Jeroboam, leave their pasturelands and come to Judah and Jerusalem; for three years they strengthen the kingdom of Judah"},
 {id:"shishak",p:"jerusalem",t:"In Rehoboam's fifth year Shishak king of Egypt comes up with 1,200 chariots, takes the fortified cities of Judah and comes to Jerusalem. Shemaiah: “You abandoned me.” The king and princes humble themselves; Shishak takes the treasures of the house of the LORD and the king's house and the shields of gold, and Rehoboam makes shields of bronze instead"},
 {id:"wife",p:"shiloh",t:"Jeroboam's son Abijah falls sick. Jeroboam sends his wife in disguise to the old, blind prophet Ahijah at Shiloh: “Why do you pretend to be another? … I am charged with unbearable news for you”"},
 {id:"abijahdies",p:"tirzah",t:"As she comes to the threshold of the house at Tirzah, the child dies, and all Israel mourns him, as the LORD said"},
 {id:"rehoboamdies",p:"cityofdavid",t:"Rehoboam, forty-one when he began, reigns seventeen years in Jerusalem; there is war between him and Jeroboam continually. He sleeps with his fathers and is buried in the city of David"},
 {id:"zemaraim",p:"zemaraim",t:"Abijah of Judah stands on Mount Zemaraim and calls to Jeroboam's army: “Do you not know that the LORD God of Israel gave the kingship over Israel forever to David?” Ambushed front and rear, Judah cries to the LORD and wins; Abijah takes Bethel, Jeshanah and Ephron",m:["bethel"]},
 {id:"jeroboamdies",p:"tirzah",t:"Jeroboam never recovers his strength in the days of Abijah. He reigns twenty-two years and sleeps with his fathers; Nadab his son reigns in his place",at:"14:17"},
 {id:"zerah",p:"mareshah",t:"Zerah the Cushite comes out with a vast army and 300 chariots as far as Mareshah. Asa draws up for battle in the valley of Zephathah: “O LORD, there is none like you to help, between the mighty and the weak.” The Cushites flee, and Judah pursues them as far as Gerar",m:["gerar"]},
 {id:"azariah",p:"jerusalem",t:"Returning, Asa is met by Azariah son of Oded: “The LORD is with you while you are with him. If you seek him, he will be found by you.” Asa takes courage and puts away the idols",at:"15:10"},
 {id:"covenant",p:"jerusalem",t:"In the third month of his fifteenth year Asa gathers Judah and Benjamin, and many from Ephraim, Manasseh and Simeon, at Jerusalem; they enter into a covenant to seek the LORD with all their heart and soul"},
 {id:"maacah",p:"kidron",t:"Asa removes Maacah his grandmother from being queen mother because she had made a detestable image for Asherah; he cuts it down, crushes it and burns it at the brook Kidron"},
 {id:"ramah",p:"ramah",t:"Baasha king of Israel goes up against Judah and builds Ramah, that no one may go out or come in to Asa king of Judah"},
 {id:"benhadad",p:"damascus",aside:1,t:"Asa takes silver and gold from the treasuries of the house of the LORD and the king's house and sends them to Ben-hadad king of Aram in Damascus: “Break your covenant with Baasha.” Ben-hadad strikes Ijon, Dan, Abel-maim and the store cities of Naphtali",m:["ijon","dan","abelbethmaacah"]},
 {id:"gebamizpah",p:"geba",t:"Baasha stops building Ramah. Asa calls up all Judah, carries away the stones and timber of Ramah, and with them builds Geba and Mizpah",m:["mizpah","ramah"]},
 {id:"hanani",p:"jerusalem",t:"Hanani the seer comes to Asa: “Because you relied on the king of Aram and did not rely on the LORD … the eyes of the LORD run to and fro throughout the whole earth.” Asa, angry, puts him in the stocks",at:"15:10"},
 {id:"ahabking",p:"samaria",t:"Ahab son of Omri reigns over Israel in Samaria twenty-two years. He marries Jezebel daughter of Ethbaal king of the Sidonians, serves Baal, and builds him a house and an altar in Samaria",m:["sidon"]},
 {id:"asadies",p:"cityofdavid",start:1,t:"In his thirty-ninth year Asa is diseased in his feet, yet he seeks help from physicians, not from the LORD. He dies in his forty-first year and is buried in the tomb he had cut for himself in the city of David, on a bier of spices"},
 {id:"teach",p:"jerusalem",t:"Jehoshaphat strengthens himself against Israel and walks in the earlier ways of David. In his third year he sends officials, Levites and priests with the Book of the Law of the LORD through all the cities of Judah to teach the people; the kingdoms around fear him"},
 {id:"obadiah",p:"samaria",t:"In the third year of drought the famine is severe in Samaria. Ahab and Obadiah, over his household, divide the land between them to look for grass for the horses and mules; Obadiah meets Elijah on the road"},
 {id:"carmel",p:"carmel",t:"Ahab gathers all Israel and the prophets of Baal to Mount Carmel. The fire of the LORD falls; “The LORD, he is God!” A cloud like a man's hand rises from the sea; Ahab rides to Jezreel in the rain, and Elijah runs ahead of him",m:["jezreel"]},
 {id:"siege",p:"samaria",t:"Ben-hadad king of Aram, with thirty-two kings, besieges Samaria. “Let not him who straps on his armor boast like him who takes it off.” At noon the young men of the district governors go out, and Aram flees"},
 {id:"aphek",p:"aphek",t:"In the spring Ben-hadad comes up to Aphek: “The LORD is a god of the hills, not of the valleys.” Israel strikes 100,000 in one day; the wall of Aphek falls on 27,000. Ahab spares Ben-hadad and makes a covenant with him"},
 {id:"rebuke",p:"samaria",t:"A son of the prophets, disguised as a wounded soldier, tells Ahab a parable: “Because you have let go out of your hand the man I had devoted to destruction, your life shall be for his life.” Ahab goes home to Samaria resentful and sullen"},
 {id:"naboth",p:"jezreel",t:"Naboth the Jezreelite will not sell Ahab the vineyard of his fathers beside the palace. Jezebel has him falsely accused and stoned. Elijah meets Ahab in the vineyard: “In the place where dogs licked up the blood of Naboth shall dogs lick your own blood.” Ahab humbles himself"},
 {id:"micaiah",p:"samaria",t:"Jehoshaphat comes down to Samaria and joins Ahab against Ramoth-gilead. Four hundred prophets at the threshing floor at the gate of Samaria say “Go up”; Micaiah son of Imlah says: “I saw all Israel scattered on the mountains, as sheep that have no shepherd.” He is put in prison",m:["ramothgilead"]},
 {id:"ramoth",p:"ramothgilead",t:"At Ramoth-gilead Ahab disguises himself; the Arameans chase Jehoshaphat in his robes until he cries out. A man draws his bow at random and strikes Ahab between the scale armor and the breastplate; he is propped up in his chariot facing Aram and dies at evening"},
 {id:"ahabburied",p:"samaria",t:"They bring the king to Samaria and bury him there. They wash his chariot by the pool of Samaria, and the dogs lick up his blood, according to the word of the LORD"},
 {id:"jehuseer",p:"jerusalem",t:"Jehoshaphat returns in safety to his house in Jerusalem. Jehu son of Hanani the seer meets him: “Should you help the wicked and love those who hate the LORD?”"},
 {id:"circuit",p:"beersheba",t:"Jehoshaphat goes out again among the people, from Beersheba to the hill country of Ephraim, and brings them back to the LORD. He appoints judges in every fortified city: “Consider what you do, for you judge not for man but for the LORD”"},
 {id:"court",p:"jerusalem",t:"In Jerusalem he appoints Levites, priests and heads of families to give judgment for the LORD and to decide disputed cases: “Deal courageously, and may the LORD be with the upright!”"},
 {id:"ships",p:"eziongeber",aside:1,t:"Jehoshaphat joins Ahaziah of Israel to build ships at Ezion-geber to go to Tarshish. Eliezer son of Dodavahu prophesies: “Because you have joined with Ahaziah, the LORD will destroy what you have made.” The ships are wrecked"},
 {id:"invasion",p:"engedi",aside:1,t:"Moab, Ammon and some of the Meunites come against Jehoshaphat: “A great multitude is coming against you from Edom, from beyond the sea; they are in Hazazon-tamar,” that is, En-gedi"},
 {id:"prayer",p:"temple",t:"Jehoshaphat proclaims a fast and stands in the house of the LORD: “We do not know what to do, but our eyes are on you.” The Spirit comes on Jahaziel: “The battle is not yours but God's … Tomorrow go down against them; they will come up by the ascent of Ziz”"},
 {id:"tekoa",p:"tekoa",t:"Early in the morning they go out into the wilderness of Tekoa. “Believe in the LORD your God, and you will be established.” Singers go before the army: “Give thanks to the LORD, for his steadfast love endures forever.” The invaders turn on one another"},
 {id:"beracah",p:"beracah",t:"Three days gathering the spoil; on the fourth they assemble in the Valley of Beracah and bless the LORD; then they return to Jerusalem with harps, lyres and trumpets to the house of the LORD",m:["jerusalem"]},
 {id:"moabmarch",p:"edomvalley",t:"Mesha king of Moab rebels. Jehoram of Israel, Jehoshaphat and the king of Edom march seven days by the way of the wilderness of Edom, and there is no water. Jehoshaphat asks for a prophet of the LORD; Elisha: “Were it not that I have regard for Jehoshaphat …”"},
 {id:"ditches",p:"edomvalley",t:"“Make this dry streambed full of pools.” In the morning water comes from the direction of Edom; the Moabites see it red as blood, rush to the spoil and are routed"},
 {id:"kirhareseth",p:"kirhareseth",t:"The allies overrun Moab until only Kir-hareseth is left. Mesha takes his eldest son and offers him as a burnt offering on the wall, and great wrath comes on Israel; they withdraw and return home",at:"3:25"},
 {id:"jehoshaphatdies",p:"cityofdavid",start:1,t:"Jehoshaphat sleeps with his fathers and is buried with them in the city of David; Jehoram his son reigns in his place"},
 {id:"anointed",p:"ramothgilead",t:"Elisha sends one of the sons of the prophets to Ramoth-gilead. In an inner room he pours oil on Jehu's head: “I anoint you king over the people of the LORD, over Israel. You shall strike down the house of Ahab.” The commanders spread their garments under him: “Jehu is king!”"},
 {id:"drive",p:"jezreel",t:"Jehu rides to Jezreel, where Joram lies wounded and Ahaziah of Judah is visiting. The watchman on the tower: “The driving is like the driving of Jehu the son of Nimshi, for he drives furiously”"},
 {id:"joram",p:"jezreel",t:"“Is it peace, Jehu?” — “What peace, so long as the whorings of your mother Jezebel continue?” Jehu draws his bow and shoots Joram between the shoulders; he is thrown on the plot of ground of Naboth the Jezreelite",at:"9:16"},
 {id:"ahaziah",p:"ibleam",t:"Ahaziah flees toward Beth-haggan; Jehu pursues: “Shoot him also.” He is struck at the ascent of Gur, by Ibleam, flees to Megiddo and dies there; his servants carry him to Jerusalem",m:["bethhaggan","megiddo"]},
 {id:"jezebel",p:"jezreel",t:"Jezebel paints her eyes and looks out of the window: “Is it peace, you Zimri, murderer of your master?” Two or three eunuchs throw her down; the horses trample her, and the dogs leave only her skull, feet and hands"},
 {id:"heads",p:"jezreel",t:"Jehu writes to the rulers of Samaria; they kill Ahab's seventy sons and send their heads in baskets to Jezreel. “Know then that nothing of the word of the LORD shall fall to the earth”",m:["samaria"]},
 {id:"betheked",p:"betheked",t:"On the way to Samaria, at Beth-eked of the shepherds, Jehu meets forty-two kinsmen of Ahaziah of Judah going down to greet the royal princes; he takes them alive and kills them at the pit"},
 {id:"jehonadab",p:"samaria",t:"He meets Jehonadab son of Rechab: “Is your heart true to my heart?” — “It is.” — “Come with me, and see my zeal for the LORD.” In Samaria he strikes all who remain of Ahab's house"},
 {id:"baal",p:"samaria",t:"“Ahab served Baal a little, but Jehu will serve him much.” All the worshipers of Baal fill the house of Baal from one end to the other; eighty men strike them down. They demolish the pillar and the house and make it a latrine",at:"10:17"},
 {id:"jehucalves",p:"bethel",t:"Jehu wipes out Baal from Israel, but does not turn aside from the sins of Jeroboam: the golden calves at Bethel and in Dan. “Your sons of the fourth generation shall sit on the throne of Israel”",m:["dan"]},
 {id:"hazael",p:"gilead",aside:1,t:"The LORD begins to cut off parts of Israel. Hazael strikes them in all their territory from the Jordan eastward, all the land of Gilead and Bashan"},
 {id:"jehudies",p:"samaria",t:"Jehu sleeps with his fathers and is buried in Samaria; he reigned over Israel in Samaria twenty-eight years"},
 {id:"cleanse",p:"temple",t:"In the first month of his first year Hezekiah opens the doors of the house of the LORD and repairs them: “Sanctify yourselves and sanctify the house of the LORD.” The Levites carry the filth out to the brook Kidron; sacrifice and song are restored",m:["kidron"]},
 {id:"reform",p:"jerusalem",t:"He removes the high places, breaks the pillars, cuts down the Asherah, and breaks in pieces the bronze serpent Moses had made, for the people burned incense to it; they called it Nehushtan. “He trusted in the LORD the God of Israel”"},
 {id:"passover",p:"jerusalem",t:"Couriers carry letters from Beersheba to Dan: “O people of Israel, return to the LORD.” Some laugh; some from Asher, Manasseh and Zebulun humble themselves and come. Passover is kept in the second month with great gladness: “since the time of Solomon there had been nothing like this in Jerusalem”",m:["beersheba","dan"]},
 {id:"tunnel",p:"gihon",t:"Hezekiah stops the springs outside the city and builds the pool and the conduit: he closes the upper outlet of the waters of Gihon and directs them down to the west side of the city of David",at:"2 Chronicles 32:30"},
 {id:"illness",p:"temple",t:"Hezekiah is sick to death. Isaiah: “Set your house in order.” He turns his face to the wall and weeps; “I have heard your prayer … on the third day you shall go up to the house of the LORD.” The shadow goes back ten steps on the stairs of Ahaz"},
 {id:"envoys",p:"jerusalem",t:"Merodach-baladan king of Babylon sends envoys with letters and a present; Hezekiah shows them all his treasure house. Isaiah: “Days are coming when all that is in your house … shall be carried to Babylon”",at:"18:2"},
 {id:"sennacherib",p:"jerusalem",t:"In Hezekiah's fourteenth year Sennacherib king of Assyria takes all the fortified cities of Judah. Hezekiah sends to him at Lachish: “I have done wrong; withdraw from me.” He pays 300 talents of silver and 30 of gold, stripping the gold from the temple doors",m:["lachish"],at:"18:17"},
 {id:"rabshakeh",p:"upperpool",t:"The Tartan, the Rab-saris and the Rabshakeh come from Lachish with a great army and stand by the conduit of the upper pool: “On whom do you now trust?” They shout in the language of Judah to the people on the wall",m:["lachish"]},
 {id:"isaiah",p:"temple",t:"Hezekiah tears his clothes, covers himself with sackcloth and goes into the house of the LORD; he sends to Isaiah: “This day is a day of distress.” — “Do not be afraid … I will put a spirit in him, and he shall hear a rumor and return to his own land”"},
 {id:"letter",p:"temple",t:"The Rabshakeh finds the king of Assyria fighting against Libnah. Hezekiah receives Sennacherib's letter, goes up to the house of the LORD and spreads it before the LORD: “Save us, please, from his hand, that all the kingdoms of the earth may know that you, O LORD, are God alone”",m:["libnah"]},
 {id:"angel",p:"nineveh",aside:1,t:"That night the angel of the LORD strikes 185,000 in the camp of the Assyrians. Sennacherib departs, goes home and lives at Nineveh; as he worships in the house of Nisroch his god, his sons strike him down with the sword"},
 {id:"hezekiahdies",p:"cityofdavid",t:"Hezekiah sleeps with his fathers, and they bury him in the upper part of the tombs of the sons of David; all Judah and Jerusalem do him honor at his death"},
 {id:"repair",p:"temple",t:"In his eighteenth year Josiah sends Shaphan the secretary to the house of the LORD: the silver is to go to the carpenters, builders and masons who repair the house"},
 {id:"book",p:"temple",t:"Hilkiah the high priest: “I have found the Book of the Law in the house of the LORD.” Shaphan reads it before the king, and Josiah tears his clothes: “Great is the wrath of the LORD that is kindled against us”"},
 {id:"huldah",p:"secondquarter",aside:1,t:"Hilkiah and the king's men go to Huldah the prophetess, who lives in Jerusalem in the Second Quarter: “I will bring disaster upon this place … but because your heart was penitent … you shall be gathered to your grave in peace”"},
 {id:"covenant2",p:"temple",t:"The king goes up to the house of the LORD with all Judah and Jerusalem, reads all the words of the Book of the Covenant, and stands by the pillar to make a covenant before the LORD; all the people join in it"},
 {id:"kidronburn",p:"kidron",t:"He brings out of the temple all the vessels made for Baal, for Asherah and for all the host of heaven, and burns them outside Jerusalem in the fields of the Kidron, carrying their ashes to Bethel",m:["bethel"]},
 {id:"topheth",p:"hinnom",t:"He defiles Topheth in the Valley of the Son of Hinnom, that no one may burn his son or daughter as an offering to Molech"},
 {id:"corruption",p:"olives",t:"He defiles the high places east of Jerusalem, south of the Mount of Corruption, which Solomon had built for Ashtoreth, Chemosh and Milcom, and fills their places with the bones of men"},
 {id:"bethelaltar",p:"bethel",t:"At Bethel he pulls down Jeroboam's altar and high place and burns it. Seeing the tombs on the mount, he burns their bones on the altar, according to the word of the man of God. “Let him be; let no man move his bones”"},
 {id:"samariacities",p:"samaria",t:"He removes all the shrines of the high places in the cities of Samaria, as he had done at Bethel, and returns to Jerusalem"},
 {id:"passover2",p:"jerusalem",t:"“Keep the Passover to the LORD your God, as it is written in this Book of the Covenant.” No such Passover had been kept since the days of the judges, but in Josiah's eighteenth year it is kept in Jerusalem"},
 {id:"josiahmegiddo",p:"megiddo",t:"Pharaoh Neco goes up to the king of Assyria at the river Euphrates. King Josiah goes to meet him, and Neco kills him at Megiddo. His servants carry him dead in a chariot to Jerusalem and bury him in his own tomb",m:["jerusalem"]}
];

/* each king's own passages, in the order of his book: [reference, event id] */
const TRACKS = {
 jeroboam:[
  ["11:26","zeredah"],["11:27-28","millo"],["11:29-39","ahijah"],["11:40","egypt"],["12:1-20","assembly"],["12:25","penuel"],["12:26-30","calves"],["12:31-33","feast"],["13:1-10","manofgod"],["14:1-16","wife"],["14:17-18","abijahdies"],["2 Chronicles 13:3-20","zemaraim"],["14:19-20","jeroboamdies"]
 ],
 rehoboam:[
  ["12:1-15","assembly"],["12:16-20","flight"],["12:21-24","muster"],["2 Chronicles 11:5-12","forts"],["2 Chronicles 11:13-17","levites"],["2 Chronicles 12:1-12","shishak"],["14:29-31","rehoboamdies"]
 ],
 asa:[
  ["14:9-15","zerah"],["15:1-8","azariah"],["15:9-15","covenant"],["15:16-18","maacah"],["16:1","ramah"],["16:2-5","benhadad"],["16:6","gebamizpah"],["16:7-10","hanani"],["16:11-14","asadies"]
 ],
 ahab:[
  ["16:29-33","ahabking"],["18:1-16","obadiah"],["18:17-46","carmel"],["20:1-21","siege"],["20:26-34","aphek"],["20:35-43","rebuke"],["21:1-29","naboth"],["22:1-28","micaiah"],["22:29-36","ramoth"],["22:37-40","ahabburied"]
 ],
 jehoshaphat:[
  ["17:1-19","teach"],["18:1-27","micaiah"],["18:28-34","ramoth"],["19:1-3","jehuseer"],["19:4-7","circuit"],["19:8-11","court"],["20:1-4","invasion"],["20:5-19","prayer"],["20:20-23","tekoa"],["20:24-30","beracah"],["2 Kings 3:6-12","moabmarch"],["2 Kings 3:13-25","ditches"],["2 Kings 3:26-27","kirhareseth"],["20:35-37","ships"],["21:1","jehoshaphatdies"]
 ],
 jehu:[
  ["9:1-13","anointed"],["9:14-20","drive"],["9:21-26","joram"],["9:27-29","ahaziah"],["9:30-37","jezebel"],["10:1-11","heads"],["10:12-14","betheked"],["10:15-17","jehonadab"],["10:18-28","baal"],["10:29-31","jehucalves"],["10:32-33","hazael"],["10:34-36","jehudies"]
 ],
 hezekiah:[
  ["18:1-8","reform"],["2 Chronicles 29:3-36","cleanse"],["2 Chronicles 30:1-27","passover"],["18:13-16","sennacherib"],["18:17-37","rabshakeh"],["19:1-7","isaiah"],["19:8-19","letter"],["19:35-37","angel"],["20:1-11","illness"],["20:12-19","envoys"],["20:20","tunnel"],["2 Chronicles 32:32-33","hezekiahdies"]
 ],
 josiah:[
  ["22:3-7","repair"],["22:8-13","book"],["22:14-20","huldah"],["23:1-3","covenant2"],["23:4-7","kidronburn"],["23:10","topheth"],["23:13-14","corruption"],["23:15-18","bethelaltar"],["23:19-20","samariacities"],["23:21-23","passover2"],["23:29-30","josiahmegiddo"]
 ]
};

/* other Scripture about these events: [reference, event id, what it says] */
const OTHER = [
 ["2 Chronicles 10:1-19","assembly","The division at Shechem told again: “What portion do we have in David? … Each of you to your tents, O Israel!”"],
 ["1 Kings 14:25-28","shishak","In the fifth year of Rehoboam, Shishak king of Egypt came up against Jerusalem and took away the shields of gold"],
 ["1 Kings 13:11-32","manofgod","The man of God is deceived by the old prophet of Bethel and killed by a lion on the road home"],
 ["2 Kings 23:15-18","manofgod","Three centuries later Josiah fulfills the man of God's word at Bethel"],
 ["1 Kings 15:13","maacah","He removed Maacah his mother from being queen mother; Asa burned her image at the brook Kidron"],
 ["1 Kings 15:16-22","benhadad","Asa's silver to Ben-hadad, told in Kings: Baasha leaves off building Ramah; Asa builds Geba of Benjamin and Mizpah"],
 ["Jeremiah 41:9","gebamizpah","The large cistern that King Asa had made for defense against Baasha king of Israel"],
 ["1 Kings 15:23-24","asadies","In his old age Asa was diseased in his feet; he was buried with his fathers in the city of David"],
 ["1 Kings 16:34","ahabking","In his days Hiel of Bethel rebuilt Jericho, at the cost of Abiram his firstborn and Segub his youngest"],
 ["Micah 6:16","ahabking","“You have kept the statutes of Omri, and all the works of the house of Ahab”"],
 ["2 Chronicles 18:1-34","micaiah","Micaiah and the four hundred prophets, told again in Chronicles"],
 ["1 Kings 22:41-50","ships","Jehoshaphat's reign in Kings: his ships of Tarshish broke at Ezion-geber, and he would not let Ahaziah's servants sail with his"],
 ["1 Kings 19:15-17","anointed","Elijah at Horeb: “Jehu the son of Nimshi you shall anoint to be king over Israel”"],
 ["2 Chronicles 22:7-9","ahaziah","Ahaziah's death in Chronicles: he was hiding in Samaria, was brought to Jehu and put to death"],
 ["Hosea 1:4","joram","“In just a little while I will punish the house of Jehu for the blood of Jezreel”"],
 ["2 Kings 8:28-29","drive","Joram was wounded by the Arameans at Ramah and went back to Jezreel to be healed; Ahaziah went down to see him there"],
 ["2 Chronicles 32:1-23","sennacherib","Sennacherib's invasion in Chronicles: “With him is an arm of flesh, but with us is the LORD our God”"],
 ["Isaiah 36:1-22","rabshakeh","The Rabshakeh at the conduit of the upper pool, told in Isaiah"],
 ["Isaiah 7:3","rabshakeh","Thirty years earlier Isaiah met Ahaz at the same spot: “at the end of the conduit of the upper pool on the highway to the Washer's Field”"],
 ["Isaiah 37:1-38","letter","Hezekiah's prayer and the Assyrian defeat, told in Isaiah"],
 ["Isaiah 38:1-22","illness","Hezekiah's sickness and his psalm: “I said, In the middle of my days I must depart”"],
 ["Isaiah 39:1-8","envoys","The envoys of Merodach-baladan, told in Isaiah"],
 ["2 Chronicles 32:30","tunnel","Hezekiah closed the upper outlet of the waters of Gihon and directed them down to the west side of the city of David"],
 ["2 Chronicles 32:24-31","illness","Hezekiah's sickness, his pride and the Babylonian envoys in Chronicles: God left him to himself, to test him"],
 ["Jeremiah 26:18-19","isaiah","“Did Hezekiah king of Judah and all Judah put him to death? Did he not fear the LORD?” — Micah's warning remembered a century later"],
 ["2 Chronicles 34:8-28","book","The finding of the Book of the Law, told in Chronicles"],
 ["2 Chronicles 34:3-7","kidronburn","Chronicles puts Josiah's purge earlier, from his twelfth year, as far as Naphtali"],
 ["2 Chronicles 35:1-19","passover2","Josiah's Passover in Chronicles: “No Passover like it had been kept in Israel since the days of Samuel”"],
 ["2 Chronicles 35:20-25","josiahmegiddo","Neco warns him; Josiah disguises himself and is shot by the archers in the plain of Megiddo; Jeremiah laments him"],
 ["Zechariah 12:11","josiahmegiddo","“As great as the mourning for Hadad-rimmon in the plain of Megiddo”"],
 ["Jeremiah 22:11-16","passover2","To Shallum son of Josiah: “Did not your father eat and drink and do justice and righteousness? … He judged the cause of the poor and needy”"],
 ["1 Kings 13:2","bethelaltar","“A son shall be born to the house of David, Josiah by name”"],
 ["Matthew 1:7-8","rehoboamdies","In the line of Jesus: Solomon the father of Rehoboam, and Rehoboam the father of Abijah, and Abijah the father of Asaph, and Asaph the father of Jehoshaphat"],
 ["Matthew 1:9-10","hezekiahdies","Ahaz the father of Hezekiah, and Hezekiah the father of Manasseh"],
 ["Matthew 1:10-11","josiahmegiddo","Amon the father of Josiah, and Josiah the father of Jechoniah"]
];

/* ============================================================
   DATES — [year, "when" phrase]. BC(n) = a value inside the year n BC.
   The reigns follow E. R. Thiele's chronology (division of the kingdom 931/930 BC, fall of Samaria 722,
   Sennacherib 701, Josiah's death 609), the one most used in evangelical reference works.
   ============================================================ */
const BC = n => 1.5 - n;
const DATES = {
 zeredah:[BC(934),"in Solomon's last years"],
 millo:[BC(934)+0.1,""],
 ahijah:[BC(934)+0.2,""],
 egypt:[BC(934)+0.3,""],
 assembly:[BC(931),"after Solomon's death"],
 flight:[BC(931)+0.1,""],
 muster:[BC(931)+0.15,""],
 penuel:[BC(930),""],
 calves:[BC(930)+0.2,""],
 feast:[BC(930)+0.3,""],
 manofgod:[BC(930)+0.35,""],
 forts:[BC(929),""],
 levites:[BC(929)+0.2,""],
 shishak:[BC(926),"Rehoboam's fifth year (1 Kings 14:25)"],
 wife:[BC(918),""],
 abijahdies:[BC(918)+0.1,""],
 rehoboamdies:[BC(913),"after seventeen years (12:13)"],
 zemaraim:[BC(912),"Abijah's reign (913–911 BC)"],
 jeroboamdies:[BC(910),"after twenty-two years (1 Kings 14:20)"],
 zerah:[BC(900),"perhaps Asa's tenth year"],
 azariah:[BC(897),""],
 covenant:[BC(896),"the fifteenth year (15:10)"],
 maacah:[BC(896)+0.1,""],
 ramah:[BC(895),"“the thirty-sixth year” (16:1), probably counted from the division"],
 benhadad:[BC(895)+0.1,""],
 gebamizpah:[BC(895)+0.2,""],
 hanani:[BC(895)+0.3,""],
 ahabking:[BC(874),"Ahab reigns 874–853 BC"],
 asadies:[BC(870),"the forty-first year (16:13)"],
 teach:[BC(869),"his third year (17:7)"],
 obadiah:[BC(863),"the third year of drought (1 Kings 18:1)"],
 carmel:[BC(863)+0.2,""],
 siege:[BC(857),""],
 aphek:[BC(856),""],
 rebuke:[BC(856)+0.1,""],
 naboth:[BC(855),""],
 micaiah:[BC(853),"Ahab's last year; three years of peace with Aram (22:1)"],
 ramoth:[BC(853)+0.1,""],
 ahabburied:[BC(853)+0.2,""],
 jehuseer:[BC(853)+0.25,""],
 circuit:[BC(852),""],
 court:[BC(852)+0.1,""],
 ships:[BC(852)+0.3,"with Ahaziah of Israel (853–852)"],
 invasion:[BC(851),""],
 prayer:[BC(851)+0.05,""],
 tekoa:[BC(851)+0.1,""],
 beracah:[BC(851)+0.15,""],
 moabmarch:[BC(849),"after Ahab's death (2 Kings 3:5)"],
 ditches:[BC(849)+0.05,""],
 kirhareseth:[BC(849)+0.1,""],
 jehoshaphatdies:[BC(848)+0.6,"after twenty-five years (20:31)"],
 anointed:[BC(841),"841 BC: Jehu pays tribute to Shalmaneser III that year"],
 drive:[BC(841)+0.02,""],
 joram:[BC(841)+0.03,""],
 ahaziah:[BC(841)+0.04,""],
 jezebel:[BC(841)+0.05,""],
 heads:[BC(841)+0.07,""],
 betheked:[BC(841)+0.08,""],
 jehonadab:[BC(841)+0.09,""],
 baal:[BC(841)+0.1,""],
 jehucalves:[BC(840),""],
 hazael:[BC(830),""],
 jehudies:[BC(814),"after twenty-eight years (10:36)"],
 cleanse:[BC(715),"his first year, first month (29:3)"],
 reform:[BC(715)+0.05,""],
 passover:[BC(715)+0.2,""],
 tunnel:[BC(703),"before the Assyrian invasion"],
 illness:[BC(702),"“in those days”; fifteen years are added (20:6)"],
 envoys:[BC(702)+0.1,""],
 sennacherib:[BC(701),"Hezekiah's fourteenth year (18:13)"],
 rabshakeh:[BC(701)+0.05,""],
 isaiah:[BC(701)+0.07,""],
 letter:[BC(701)+0.09,""],
 angel:[BC(701)+0.12,""],
 hezekiahdies:[BC(686),"after twenty-nine years (18:2)"],
 repair:[BC(622),"Josiah's eighteenth year (22:3)"],
 book:[BC(622)+0.05,""],
 huldah:[BC(622)+0.07,""],
 covenant2:[BC(622)+0.1,""],
 kidronburn:[BC(622)+0.12,""],
 topheth:[BC(622)+0.14,""],
 corruption:[BC(622)+0.16,""],
 bethelaltar:[BC(622)+0.2,""],
 samariacities:[BC(622)+0.25,""],
 passover2:[BC(622)+0.4,""],
 josiahmegiddo:[BC(609),"609 BC"]
};

/* periods used as headers in the All together list: [first event id, title] */
const PERIODS = [
 ["zeredah","The kingdom divides: Jeroboam and Rehoboam"],
 ["zerah","Asa"],
 ["ahabking","Ahab and Jehoshaphat"],
 ["anointed","Jehu"],
 ["cleanse","Hezekiah"],
 ["repair","Josiah"]
];


/* timeline bands */
function TIMELINE(minY, maxY){
  const segs=[
    {a:BC(936),b:BC(908),f:.2,name:'Jeroboam & Rehoboam'},{a:BC(908),b:BC(875),f:.1,name:'Asa'},{a:BC(875),b:BC(845),f:.24,name:'Ahab & Jehoshaphat'},
    {a:BC(845),b:BC(810),f:.13,name:'Jehu'},{a:BC(810),b:BC(718),f:.05,name:''},{a:BC(718),b:BC(684),f:.15,name:'Hezekiah'},{a:BC(684),b:BC(625),f:.03,name:''},{a:BC(625),b:BC(605),f:.1,name:'Josiah'}];
  const ticks=[930,900,870,850,841,815,715,701,622,609].map(n=>[BC(n),n+' BC']);
  return {segs, ticks};
}

/* ============================================================
   GEOGRAPHY — coastlines, lakes, rivers [lat, lon]
   ============================================================ */
const GEO = {
 sea:[
  [[31.07,32.60],[31.15,33.10],[31.13,33.80],[31.30,34.24],[31.52,34.43],[31.67,34.55],[32.05,34.75],[32.33,34.85],[32.50,34.89],[32.83,34.96],[32.92,35.07],[33.27,35.20],[33.56,35.37],[33.90,35.48],[34.30,35.70],[34.30,32.60]],
  [[29.53,35.00],[29.55,34.95],[29.49,34.90],[28.97,34.66],[28.60,34.55],[28.60,34.85],[29.29,34.94]]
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
  zered:[[31.05,35.47],[31.03,35.56],[31.00,35.66],[30.98,35.78]],
  kishon:[[32.81,35.04],[32.75,35.12],[32.68,35.22],[32.60,35.32],[32.55,35.40]],
  litani:[[33.34,35.25],[33.33,35.48],[33.55,35.65],[33.75,35.82]]
 },
 regions:[]
};

/* kingdoms and peoples: [text, lat, lon, size] */
const REGION_LABELS = [
 ["JUDAH",31.45,35.00,1.0],["ISRAEL",32.35,35.15,1.0],["BENJAMIN",31.87,35.33,0.6],["PHILISTIA",31.55,34.55,0.65],["AMMON",31.95,36.15,0.8],["MOAB",31.35,35.90,0.8],
 ["EDOM",30.55,35.65,0.8],["ARAM",33.30,36.30,0.9],["PHOENICIA",33.30,35.30,0.6],["GILEAD",32.30,35.88,0.7],["NEGEV",30.85,34.85,0.8]
];
/* feature labels: [text, lat, lon, size, class, minZoom, rotation] */
const FEATURE_LABELS = [
 ["Mediterranean Sea",32.30,34.20,1.2,"sea",0,-70],["Dead Sea",31.50,35.49,0.7,"lake",250,-75],["Sea of Galilee",32.82,35.60,0.6,"lake",500,0],
 ["Jordan River",32.25,35.585,0.7,"lake",350,-85],["Gulf of Aqaba",29.20,34.85,0.7,"sea",0,-70],["Jezreel Valley",32.60,35.28,0.7,"plain",350,-25],
 ["Shephelah",31.62,34.88,0.65,"plain",450,-70],["Arabah",30.40,35.15,0.7,"plain",150,-75],["Kidron",31.768,35.2395,0.45,"lake",12000,-75],["Hinnom",31.7688,35.2315,0.45,"lake",12000,15]
];

/* ============================================================
   ROADS — ancient routes (best guesses); points are place ids or [lat, lon]
   ============================================================ */
const ROADS = [
 {name:"Jerusalem: the city and the temple",kind:"street",note:"",pts:["hinnom","cityofdavid","jerusalem","temple"]},
 {name:"Jerusalem: the western hill",kind:"street",note:"",pts:["jerusalem","secondquarter","upperpool"]},
 {name:"Jerusalem: down to the Gihon",kind:"street",note:"",pts:["cityofdavid","gihon","kidron"]},
 {name:"Jerusalem: over the Kidron",kind:"track",note:"",pts:["kidron","olives"]},
 {name:"Ridge route",kind:"road",note:"Along the watershed of the hill country, from Beersheba to Shechem.",pts:["beersheba",[31.3,34.92],[31.4,35],"hebron",[31.62,35.13],"bethlehem",[31.74,35.22],"jerusalem",[31.82,35.23],"ramah","mizpah","bethel",[31.98,35.24],"shiloh",[32.0777,35.2702],[32.12,35.27],"shechem"]},
 {name:"Ramah to Geba",kind:"road",note:"East across Benjamin, the road Baasha meant to close.",pts:["ramah","geba"]},
 {name:"Bethel to Mount Zemaraim",kind:"track",note:"",pts:["bethel","zemaraim"]},
 {name:"Bethel down to Zeredah",kind:"track",note:"West to the edge of the hills.",pts:["bethel",[31.97,35.18],[32.0125,35.143],[32.0284,35.1134],"zeredah"]},
 {name:"Shechem to Samaria",kind:"road",note:"North-west through the valley to Omri's hill.",pts:["shechem",[32.24,35.24],"samaria"]},
 {name:"Shechem to Tirzah",kind:"road",note:"North-east down the Wadi Far'ah.",pts:["shechem",[32.25,35.32],[32.2472,35.3123],[32.2522,35.3107],[32.2601,35.3182],[32.263,35.3283],"tirzah"]},
 {name:"Tirzah to the Jordan and Penuel",kind:"road",note:"Down the Wadi Far'ah to the ford at Adam and up the Jabbok.",pts:["tirzah",[32.22,35.42],[32.1,35.535],[32.18,35.62],[32.1989,35.663],[32.1931,35.6799],"penuel"]},
 {name:"Samaria to Jezreel",kind:"road",note:"North by Dothan, Ibleam and the Jenin pass.",pts:["samaria",[32.33,35.21],[32.4167,35.2389],"ibleam","bethhaggan","betheked",[32.52,35.33],"jezreel"]},
 {name:"Jezreel Valley road",kind:"road",note:"Across the valley from Megiddo to Jezreel and Beth-shan.",pts:["megiddo",[32.57,35.25],"jezreel",[32.53,35.42],[32.50,35.50]]},
 {name:"Ibleam to Megiddo",kind:"road",note:"Ahaziah's flight.",pts:["ibleam",[32.48,35.22],"megiddo"]},
 {name:"Megiddo to Mount Carmel",kind:"track",note:"Up the ridge to the place of sacrifice.",pts:["megiddo",[32.62,35.13],[32.6428,35.1211],[32.6508,35.1135],[32.6565,35.1008],[32.6609,35.0966],[32.6623,35.1],[32.6666,35.0974],"carmel"]},
 {name:"Beth-shan to Ramoth-gilead",kind:"road",note:"Across the Jordan and up through Gilead.",pts:[[32.50,35.50],[32.45,35.58],[32.46,35.70],[32.48,35.85],"ramothgilead"]},
 {name:"Beth-shan to Aphek",kind:"road",note:"North up the valley and onto the plateau above the Sea of Galilee.",pts:[[32.5,35.5],[32.62,35.56],[32.7,35.62],[32.7629,35.6516],[32.773,35.6652],"aphek"]},
 {name:"Aphek to Damascus",kind:"road",note:"Across the Golan.",pts:["aphek",[32.95,35.85],[33.20,36.05],"damascus"]},
 {name:"Ramoth-gilead to Damascus",kind:"road",note:"The King's Highway north.",pts:["ramothgilead",[32.75,36.10],[33.10,36.20],"damascus"]},
 {name:"Jezreel north to Hazor and Dan",kind:"road",note:"",pts:["jezreel",[32.7,35.42],[32.7228,35.4229],[32.7488,35.4374],[32.7633,35.4501],[32.7756,35.451],[32.7987,35.474],[32.8219,35.486],[32.8269,35.4954],[32.87,35.54],"hazor",[33.14,35.58],"abelbethmaacah","dan"]},
 {name:"Jerusalem to Lachish",kind:"road",note:"West through the Elah valley past Azekah.",pts:["jerusalem",[31.78,35.15],[31.756,35.1169],[31.7559,35.0956],[31.7508,35.0872],[31.7487,35.0669],[31.75,35.06],"azekah",[31.63,34.89],"lachish"]},
 {name:"Lachish to Mareshah and Libnah",kind:"road",note:"",pts:["libnah","lachish","mareshah"]},
 {name:"Mareshah to Gerar",kind:"road",note:"Down to the western Negev.",pts:["mareshah",[31.48,34.75],"gerar",[31.30,34.75],"beersheba"]},
 {name:"Jerusalem to Tekoa",kind:"road",note:"South past Bethlehem.",pts:["bethlehem","tekoa"]},
 {name:"Tekoa to the Valley of Beracah",kind:"track",note:"",pts:["tekoa","beracah",[31.58,35.13],"hebron"]},
 {name:"Tekoa to En-gedi",kind:"track",note:"Down through the wilderness of Judah to the Dead Sea.",pts:["tekoa",[31.58,35.28],[31.5765,35.2806],[31.5736,35.2839],[31.5693,35.2957],[31.5614,35.305],[31.5585,35.31],[31.5512,35.3142],[31.5418,35.3235],[31.5274,35.3403],[31.5252,35.3454],[31.5194,35.3538],[31.5093,35.374],[31.5078,35.379],[31.4883,35.3908],[31.484,35.3866],[31.4811,35.3883],[31.4804,35.3899],[31.476,35.3908],[31.4739,35.3891],[31.4717,35.3841],[31.4702,35.3874],[31.4688,35.3883],[31.4674,35.3874],[31.4674,35.3883],[31.4609,35.3841],[31.4623,35.3874],"engedi"]},
 {name:"Hebron by the wilderness of Edom",kind:"road",note:"South round the Dead Sea to the Zered and up into Moab (2 Kings 3:8).",pts:["hebron",[31.3,35.15],[31.15,35.3],[31.14,35.3123],[31.1327,35.3324],[31.02,35.4],[31.0125,35.4372],[31.0118,35.5202],[31.0161,35.5362],[31.0111,35.5471],[31.0017,35.5496],"edomvalley",[31.0001,35.5636],[31.0016,35.5644],[31.0023,35.5627],[31.0045,35.5619],[31.0037,35.5602],[31.0052,35.5619],[31.003,35.5644],[31.0037,35.5661],[31.0009,35.5728],[30.9987,35.5745],[30.9994,35.577],[31.0001,35.5753],[31.0001,35.5761],[31.0059,35.5795],[31.0095,35.5778],[31.0138,35.5795],[31.0131,35.5803],[31.0153,35.5803],[31.0131,35.582],[31.0153,35.5837],[31.016,35.5853],[31.0153,35.587],[31.0167,35.5878],[31.0174,35.587],[31.0167,35.5895],[31.0153,35.5904],[31.0282,35.5987],[31.0297,35.6021],[31.0297,35.6079],[31.0347,35.6196],[31.0347,35.6255],[31.0362,35.6288],[31.0412,35.6347],[31.05,35.65],"kirhareseth"]},
 {name:"Down the Arabah to Ezion-geber",kind:"road",note:"From the Negev past Tamar to the Gulf of Aqaba.",pts:["beersheba",[31.10,35.00],[30.78,35.25],[30.40,35.17],[29.95,35.05],"eziongeber"]},
 {name:"King's Highway in Moab",kind:"road",note:"",pts:["kirhareseth",[31.178,35.7027],[31.1853,35.717],[31.1932,35.7145],[31.2236,35.7347],[31.3581,35.8052],[31.3797,35.8111],[31.392,35.8102],[31.4007,35.8153],[31.4275,35.8127],[31.4477,35.7976],[31.45,35.78],[31.72,35.8],"rabbah"]},
 {name:"Jerusalem to Jericho",kind:"road",note:"",pts:["jerusalem",[31.79,35.27],[31.82,35.33],[31.84,35.40],"jericho"]}
];

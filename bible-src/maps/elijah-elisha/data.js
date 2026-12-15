/* ============================================================
   DATA — Elijah and Elisha map (1 Kings 17 – 2 Kings 13)
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx | mtnctx | off | unk (location unknown: listed, not drawn)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   Two routes: Elijah (1 Kings 17–21, 2 Kings 1–2) and Elisha (from his call in 1 Kings 19 to his death in 2 Kings 13).
   Their last journey together, Gilgal – Bethel – Jericho – the Jordan, is on both.
   ============================================================ */
const PLACES = {
  // the kingdom of Israel
  samaria:["Samaria",32.2764,35.1975,"town",1,"Ahab's capital (1 Kings 16:24, 29). Elisha's home in later years: “the prophet who is in Samaria” (2 Kings 5:3)."],
  jezreel:["Jezreel",32.5567,35.3283,"town",1,"Ahab's second residence in the valley; Naboth's vineyard lay beside the palace (1 Kings 21:1)."],
  carmel:["Mount Carmel (el-Muhraqa)",32.6678,35.0928,"mtn",1,"The contest with the prophets of Baal (1 Kings 18). The traditional spot, el-Muhraqa (“the place of burning”), looks over the Jezreel Valley toward Jezreel. Elisha also stayed on Carmel (2 Kings 2:25; 4:25)."],
  kishon:["Brook Kishon",32.69,35.14,"water",2,"Elijah brought the prophets of Baal down to the brook Kishon and killed them there (1 Kings 18:40)."],
  shunem:["Shunem",32.6083,35.3336,"town",1,"Sulam, across the valley from Jezreel: home of the Shunammite woman who built Elisha an upper room (2 Kings 4:8–10)."],
  dothan:["Dothan",32.4167,35.2389,"town",1,"Tel Dothan, on the road north from Samaria. The Arameans surrounded Elisha here; the hills were full of horses and chariots of fire (2 Kings 6:13–17)."],
  abelmeholah:["Abel-meholah (perhaps Tel Abu Sus)",32.3743,35.5609,"town",1,"Elisha's home, where Elijah found him plowing with twelve yoke of oxen (1 Kings 19:16, 19). Tel Abu Sus in the Jordan Valley is the usual identification; Tell el-Hilu and others are also proposed."],
  cherith:["Brook Cherith (perhaps Wadi el-Yabis)",32.395,35.62,"water",2,"“The brook Cherith, which is east of the Jordan” (1 Kings 17:3). Often placed in the Wadi el-Yabis in Gilead, near Elijah's home country; a later tradition puts it in the Wadi Qelt near Jericho."],
  tishbe:["Tishbe (traditional: Tell Mar Elias)",32.3622,35.7222,"ctx",2,"Elijah “the Tishbite, of the settlers of Gilead” (1 Kings 17:1). The Greek reads “from Tishbe of Gilead”; tradition places it at Listib, by Tell Mar Elias near Ajloun, where a Byzantine church honours him."],
  gilgal:["Gilgal (perhaps Jiljilya)",32.027,35.214,"town",2,"Elijah and Elisha “went down” from this Gilgal to Bethel (2 Kings 2:1–2), so it lay in the hills above Bethel, perhaps Jiljilya; others think of the Gilgal near Jericho. Elisha later fed the sons of the prophets here in a famine (4:38)."],
  bethel:["Bethel",31.9294,35.2397,"town",1,"Beitin. A company of the sons of the prophets lived here (2 Kings 2:3); one of Jeroboam's golden calves stood here (1 Kings 12:29)."],
  jericho:["Jericho",31.8711,35.4439,"town",1,"Tell es-Sultan. The spring beside it, Ein es-Sultan, is still called Elisha's Spring (2 Kings 2:19–22)."],
  jordancross:["The Jordan opposite Jericho",31.8377,35.5394,"water",2,"Elijah struck the water with his cloak and the two crossed on dry ground (2 Kings 2:8); Elisha struck it again on his return (2:14). Here too, perhaps, the borrowed axe head floated (6:1–7) — the text says only “the Jordan”."],
  ascension:["Elijah's Hill (traditional)",31.8395,35.5600,"site",1,"East of the Jordan opposite Jericho, “a chariot of fire and horses of fire” parted the two and Elijah went up by a whirlwind into heaven (2 Kings 2:11). Tradition marks the place at Tell al-Kharrar in the Wadi al-Kharrar, beside Bethany beyond the Jordan."],
  jordanadam:["The Jordan (where Naaman washed?)",32.105,35.546,"water",2,"Naaman dipped seven times in the Jordan (2 Kings 5:14). Where is not said; the ford of Adam (Damiya), the nearest to Samaria, is shown."],
  ramothgilead:["Ramoth-gilead (Tell er-Rumeith)",32.4999,36.0150,"town",1,"Border fortress against Aram; Ahab died fighting for it (1 Kings 22). A son of the prophets sent by Elisha anointed Jehu king here (2 Kings 9:1–6)."],
  // to the south
  beersheba:["Beersheba",31.2447,34.8406,"town",1,"“Beersheba, which belongs to Judah”, at the southern edge of the land; Elijah left his servant here (1 Kings 19:3)."],
  broom:["A day's journey into the wilderness",30.98,34.78,"site",2,"Elijah sat down under a broom tree and asked to die; an angel touched him: “Arise and eat” (1 Kings 19:4–7). The place is not named; it lay a day's walk south of Beersheba."],
  horeb:["Horeb, the mountain of God (traditional: Jebel Musa)",28.5394,33.9750,"mtn",1,"Forty days and forty nights from Beersheba (1 Kings 19:8). Elijah heard the LORD not in the wind, the earthquake or the fire, but in “a sound of a low whisper” (19:12). Jebel Musa in south Sinai is the traditional mountain; Jebel al-Lawz in Arabia and Har Karkom in the Negev are other proposals."],
  edomvalley:["The valley of ditches (perhaps the Zered)",31.00,35.56,"site",2,"Israel, Judah and Edom marched seven days “by the way of the wilderness of Edom” and ran out of water. “Make this valley full of ditches,” said Elisha; by morning water came from the direction of Edom (2 Kings 3:8–20). Often placed in the Wadi el-Hasa (the Zered), on the border of Moab and Edom."],
  kirhareseth:["Kir-hareseth (Kerak)",31.1808,35.7019,"town",1,"Moab's fortress on its crag. Besieged, King Mesha offered his eldest son as a burnt offering on the wall, and Israel withdrew (2 Kings 3:25–27)."],
  // the north
  zarephath:["Zarephath",33.4550,35.2970,"town",1,"Sarepta (Sarafand), “which belongs to Sidon”, Jezebel's own country. Elijah lived with a widow here; her flour and oil did not run out, and he raised her son (1 Kings 17:9–24; Luke 4:26)."],
  sidon:["Sidon",33.5630,35.3688,"ctx",2,"Jezebel was the daughter of Ethbaal king of the Sidonians (1 Kings 16:31)."],
  damascus:["Damascus",33.5115,36.3064,"town",1,"Capital of Aram. Naaman came from here (2 Kings 5:12); Elisha came here and told Hazael he would be king (8:7–13). Elijah had been sent to the wilderness of Damascus to anoint Hazael (1 Kings 19:15)."],
  aphek:["Aphek (Fiq)",32.776,35.696,"ctx",2,"“You shall strike the Syrians in Aphek until you have made an end of them” — the arrow of victory (2 Kings 13:17)."],
  ekron:["Ekron",31.7786,34.8506,"ctx",2,"King Ahaziah sent to ask Baal-zebub, the god of Ekron, whether he would recover; Elijah met the messengers (2 Kings 1:2–3)."],
  philistia:["Land of the Philistines",31.62,34.62,"area",2,"The Shunammite lived here seven years during the famine Elisha foretold (2 Kings 8:2)."],
  baalshalishah:["Baal-shalishah","","","unk",3,"A man from Baal-shalishah brought twenty barley loaves; a hundred men ate and had some left (2 Kings 4:42–44). Perhaps Kafr Thulth, west of Samaria."],
  jerusalem:["Jerusalem",31.7767,35.2345,"ctx",2,"Jehoshaphat king of Judah joined Jehoram of Israel against Moab (2 Kings 3:7)."]
};

/* ============================================================
   NAMES — [Greek (Septuagint / New Testament), Hebrew (Leningrad Codex), transliteration, meaning, source]
   ============================================================ */
const NAMES = {
  samaria:["Σαμάρεια","שֹׁמְרוֹן","Shomron","“watch-mountain”","OT"],
  jezreel:["","יִזְרְעֶאל","Yizre'el","“God sows”","OT"],
  carmel:["","הַר הַכַּרְמֶל","Har ha-Karmel","“the garden-land”","OT"],
  kishon:["","נַחַל קִישׁוֹן","Naḥal Qishon","","OT"],
  shunem:["","שׁוּנֵם","Shunem","","OT"],
  dothan:["","דֹּתָן","Dotan","","OT"],
  abelmeholah:["","אָבֵל מְחוֹלָה","Avel Meḥolah","“meadow of dancing”","OT"],
  cherith:["","נַחַל כְּרִית","Naḥal Kerit","“cutting”","OT"],
  tishbe:["Θεσβών","הַתִּשְׁבִּי","ha-Tishbi","“the Tishbite”","OT"],
  gilgal:["","הַגִּלְגָּל","ha-Gilgal","“the circle (of stones)”","OT"],
  bethel:["","בֵּית־אֵל","Beit El","“house of God”","OT"],
  jericho:["Ἰεριχώ","יְרִיחוֹ","Yeriḥo","","OT"],
  jordancross:["Ἰορδάνης","הַיַּרְדֵּן","ha-Yarden","“the descender”","OT"],
  jordanadam:["Ἰορδάνης","הַיַּרְדֵּן","ha-Yarden","","OT"],
  ramothgilead:["","רָמֹת גִּלְעָד","Ramot Gil'ad","“heights of Gilead”","OT"],
  beersheba:["","בְּאֵר שֶׁבַע","Be'er Sheva","“well of seven” or “of the oath”","OT"],
  broom:["","רֹתֶם","Rotem","the broom tree (1 Kings 19:4)","OT"],
  horeb:["","הַר הָאֱלֹהִים חֹרֵב","Har ha-Elohim Ḥorev","“the mountain of God, Horeb” (1 Kings 19:8)","OT"],
  edomvalley:["","מִדְבַּר אֱדוֹם","Midbar Edom","“the wilderness of Edom” (2 Kings 3:8)","OT"],
  kirhareseth:["","קִיר חֲרָשֶׂת","Qir Ḥareset","“wall of potsherds”","OT"],
  zarephath:["Σάρεπτα","צָרְפַת","Tsarfat","“smelting place”","OT"],
  sidon:["Σιδών","צִידוֹן","Tsidon","","OT"],
  damascus:["Δαμασκός","דַּמֶּשֶׂק","Dammeseq","","OT"],
  aphek:["","אֲפֵק","Afeq","“stronghold”","OT"],
  ekron:["","עֶקְרוֹן","Eqron","","OT"],
  philistia:["","אֶרֶץ פְּלִשְׁתִּים","Erets Pelishtim","","OT"],
  baalshalishah:["","בַּעַל שָׁלִשָׁה","Ba'al Shalishah","","OT"]
};

/* ============================================================
   H — events in time order: {id, p, t, n, m: places mentioned, at: where an unnamed place is named}
   ============================================================ */
const H = [
 /* ---- The drought ---- */
 {id:"drought",p:"samaria",t:"Elijah the Tishbite, of the settlers of Gilead, stands before King Ahab, who serves Baal with his wife Jezebel: “As the LORD the God of Israel lives, there shall be neither dew nor rain these years, except by my word”",m:["tishbe"],at:"16:29"},
 {id:"cherith",p:"cherith",t:"“Hide yourself by the brook Cherith, east of the Jordan.” Ravens bring him bread and meat morning and evening, and he drinks from the brook — until it dries up"},
 {id:"zarephath",p:"zarephath",t:"Sent to Zarephath in the land of Sidon, he asks a widow gathering sticks for a little water and a morsel of bread. She has only a handful of flour and a little oil; “The jar of flour shall not be spent, and the jug of oil shall not be empty.” They do not run out",m:["sidon"]},
 {id:"widowson",p:"zarephath",t:"The widow's son falls ill and stops breathing. Elijah carries him to the upper room, stretches himself on the child three times and cries to the LORD; the boy lives. “Now I know that you are a man of God”",at:"17:10"},
 /* ---- Fire on Carmel ---- */
 {id:"obadiah",p:"samaria",t:"In the third year the famine is severe in Samaria. Ahab and Obadiah, who had hidden a hundred prophets in caves, divide the land to look for grass. Elijah meets Obadiah on the road: “Go, tell your lord, ‘Behold, Elijah is here’”"},
 {id:"carmel",p:"carmel",t:"On Mount Carmel, before all Israel and 450 prophets of Baal: “How long will you go limping between two opinions?” Baal does not answer all day. Elijah repairs the altar with twelve stones, drenches it three times — and the fire of the LORD falls and consumes the offering, the stones and the water. The prophets of Baal are killed at the brook Kishon",m:["kishon"]},
 {id:"rain",p:"jezreel",t:"Elijah prays on the top of Carmel with his face between his knees; the seventh time his servant sees a cloud as small as a man's hand rising from the sea. The sky grows black, heavy rain falls, and the hand of the LORD is on Elijah: he runs before Ahab's chariot to the entrance of Jezreel",m:["carmel"]},
 /* ---- Flight to Horeb ---- */
 {id:"flight",p:"beersheba",t:"Jezebel swears to take his life by tomorrow. Afraid, he runs for his life to Beersheba of Judah and leaves his servant there",m:["jezreel"]},
 {id:"broom",p:"broom",t:"A day's journey into the wilderness he sits under a broom tree: “It is enough; now, O LORD, take away my life.” An angel touches him twice: “Arise and eat, for the journey is too great for you.” There is a cake baked on hot stones and a jar of water"},
 {id:"horeb",p:"horeb",t:"In the strength of that food he goes forty days and forty nights to Horeb, the mountain of God, and lodges in a cave. A great wind, an earthquake, a fire — the LORD is not in them; then a sound of a low whisper. He is sent back to anoint Hazael, Jehu and Elisha; seven thousand in Israel have not bowed to Baal",at:"19:8"},
 {id:"call",p:"abelmeholah",t:"Elijah finds Elisha son of Shaphat plowing with twelve yoke of oxen and throws his cloak over him. Elisha kisses his parents, sacrifices the oxen, boils their flesh on the yoke and feeds the people, then follows Elijah and serves him",at:"1 Kgs 19:16"},
 /* ---- Ahab and Ahaziah ---- */
 {id:"naboth",p:"jezreel",t:"Naboth will not sell his vineyard beside the palace: “The LORD forbid that I should give you the inheritance of my fathers.” Jezebel has him stoned on false witness. Elijah meets Ahab in the vineyard: “Have you found me, O my enemy?” — “I have found you.” Ahab humbles himself"},
 {id:"ahaziah",p:"samaria",t:"King Ahaziah falls through the lattice of his upper room in Samaria and sends to ask Baal-zebub, god of Ekron. Elijah turns the messengers back: “Is it because there is no God in Israel?” Fire falls on two captains with their fifties; the third begs for mercy, and Elijah goes down with him to the king",m:["ekron"]},
 /* ---- The chariot of fire ---- */
 {id:"gilgal",p:"gilgal",t:"When the LORD is about to take Elijah up by a whirlwind, Elijah and Elisha set out from Gilgal. “Stay here, for the LORD has sent me as far as Bethel.” — “As the LORD lives, and as you yourself live, I will not leave you”"},
 {id:"bethel",p:"bethel",t:"They go down to Bethel. The sons of the prophets ask Elisha, “Do you know that today the LORD will take away your master?” — “Yes, I know it; keep quiet”"},
 {id:"jericho",p:"jericho",t:"Sent on to Jericho, Elisha again will not leave him; the sons of the prophets at Jericho say the same, and he answers the same"},
 {id:"jordan",p:"jordancross",t:"Fifty of the sons of the prophets watch from a distance as the two stand by the Jordan. Elijah rolls up his cloak and strikes the water; it parts, and they cross on dry ground"},
 {id:"chariot",p:"ascension",t:"“Ask what I shall do for you.” — “Let me inherit a double portion of your spirit.” As they walk and talk, a chariot of fire and horses of fire separate them, and Elijah goes up by a whirlwind into heaven. “My father, my father! The chariots of Israel and its horsemen!” Elisha tears his clothes",at:"2 Kgs 2:7"},
 /* ---- Elisha takes up the cloak ---- */
 {id:"mantle",p:"jordancross",t:"Elisha takes up the cloak that fell from Elijah, strikes the Jordan — “Where is the LORD, the God of Elijah?” — and the water parts. “The spirit of Elijah rests on Elisha,” say the sons of the prophets"},
 {id:"search",p:"jericho",t:"Fifty strong men search three days in the hills for Elijah and do not find him. “Did I not say to you, ‘Do not go’?”"},
 {id:"water",p:"jericho",t:"The men of the city: “The water is bad, and the land is unfruitful.” Elisha throws salt into the spring from a new bowl: “I have healed this water.” It is wholesome to this day",at:"2:18"},
 {id:"bears",p:"bethel",t:"Going up to Bethel, small boys come out of the city and jeer, “Go up, you baldhead!” He curses them in the name of the LORD, and two she-bears come out of the woods. From there he goes to Mount Carmel, and then returns to Samaria",m:["carmel","samaria"]},
 /* ---- The war with Moab ---- */
 {id:"moab",p:"edomvalley",t:"Mesha king of Moab rebels. Jehoram of Israel, Jehoshaphat of Judah and the king of Edom march seven days round by the wilderness of Edom and run out of water. Elisha calls for a musician: “Make this valley full of ditches.” By morning water fills the land; the Moabites see it red as blood and rush on to their defeat",m:["samaria","jerusalem"]},
 {id:"kir",p:"kirhareseth",t:"Israel overruns Moab, stops up its springs and fells its trees, until only Kir-hareseth stands. Mesha offers his eldest son as a burnt offering on the wall, and there comes great wrath against Israel; they withdraw home"},
 /* ---- Signs among the people ---- */
 {id:"oil",p:"samaria",t:"A widow of one of the sons of the prophets: the creditor is coming to take her two boys as slaves. Borrow every empty vessel, shut the door, pour. The oil flows until the last jar is full — enough to pay the debt and live on. (Where is not said.)",at:"2:25"},
 {id:"shunammite",p:"shunem",t:"At Shunem a wealthy woman presses Elisha to eat whenever he passes, and builds him a small walled upper room with a bed, a table, a chair and a lamp. She has no son; “At this season, about this time next year, you shall embrace a son.” She does"},
 {id:"carmel2",p:"carmel",t:"Years later the boy cries “My head, my head!” in the harvest field and dies on his mother's lap. She lays him on the prophet's bed, saddles a donkey and rides to Elisha on Mount Carmel: “Did I ask my lord for a son?”",m:["shunem"]},
 {id:"raised",p:"shunem",t:"Gehazi lays the staff on the child's face, but there is no sound. Elisha shuts the door, prays, and stretches himself on the boy; the child sneezes seven times and opens his eyes. “Pick up your son”",at:"4:8"},
 {id:"pot",p:"gilgal",t:"Famine at Gilgal. A man gathers wild gourds into the pot of stew for the sons of the prophets: “O man of God, there is death in the pot!” Elisha throws in flour, and there is no harm in the pot"},
 {id:"loaves",p:"gilgal",t:"A man from Baal-shalishah brings twenty loaves of barley and fresh grain. “How can I set this before a hundred men?” — “Give to the men, that they may eat … They shall eat and have some left.” And so it is",m:["baalshalishah"],at:"4:38"},
 {id:"naaman",p:"jordanadam",t:"Naaman, commander of the army of Aram, has leprosy; a captive Israelite girl speaks of the prophet in Samaria. Elisha does not come out: “Go and wash in the Jordan seven times.” — “Are not Abana and Pharpar, the rivers of Damascus, better?” He dips seven times, and his flesh becomes like a little child's. He asks for two mule-loads of earth to worship the LORD at home",m:["damascus","samaria"]},
 {id:"gehazi",p:"samaria",t:"Gehazi runs after Naaman and takes silver and clothing in Elisha's name. “Was it a time to accept money?” The leprosy of Naaman clings to Gehazi",at:"5:3"},
 {id:"axe",p:"jordancross",t:"The sons of the prophets build a larger meeting place by the Jordan. A borrowed axe head flies into the water — “Alas, my master! It was borrowed.” Elisha cuts a stick and throws it in, and the iron floats"},
 /* ---- Aram and Samaria ---- */
 {id:"warns",p:"samaria",t:"Again and again Elisha warns the king of Israel where the Syrian army lies in wait. “Elisha, the prophet who is in Israel, tells the king of Israel the words that you speak in your bedroom”",at:"6:20"},
 {id:"dothan",p:"dothan",t:"By night the king of Aram surrounds Dothan with horses and chariots. “Alas, my master! What shall we do?” — “Those who are with us are more than those who are with them.” The servant's eyes are opened: the mountain is full of horses and chariots of fire. The Syrians are struck with blindness",m:["samaria"]},
 {id:"blinded",p:"samaria",t:"Elisha leads the blinded army into Samaria and their eyes are opened. “Shall I strike them down?” — “Set bread and water before them.” After a great feast they go home, and the raids stop"},
 {id:"siege",p:"samaria",t:"Ben-hadad besieges Samaria; a donkey's head sells for eighty shekels of silver and mothers eat their children. “Tomorrow about this time a seah of fine flour shall be sold for a shekel.” Four lepers find the Syrian camp empty — the LORD made them hear the sound of a great army — and the Syrians' trail of garments runs to the Jordan",m:["jordanadam"]},
 {id:"landreturn",p:"samaria",t:"Warned by Elisha, the Shunammite lives seven years of famine in the land of the Philistines. When she returns to appeal for her house and land, Gehazi is just telling the king how Elisha restored her son — and the king restores everything",m:["philistia","shunem"],at:"3:1"},
 /* ---- Hazael and Jehu ---- */
 {id:"hazael",p:"damascus",t:"Elisha comes to Damascus. Sick Ben-hadad sends Hazael with forty camel-loads of gifts: “Shall I recover?” Elisha fixes his gaze on him until Hazael is ashamed, and weeps: “The LORD has shown me that you are to be king over Syria.” Hazael smothers his master and reigns"},
 {id:"jehu",p:"ramothgilead",t:"Elisha sends one of the sons of the prophets with a flask of oil to Ramoth-gilead: he takes Jehu into an inner room, pours oil on his head — “I anoint you king over the people of the LORD, over Israel” — opens the door and flees"},
 /* ---- Elisha's last years ---- */
 {id:"arrow",p:"samaria",t:"Elisha falls sick with his last illness. King Joash weeps over him: “My father, my father! The chariots of Israel and its horsemen!” — “Shoot!” — “The LORD's arrow of victory over Syria!” Joash strikes the ground only three times: three victories, not a full end",m:["aphek"],at:"13:10"},
 {id:"death",p:"samaria",t:"Elisha dies and is buried. Later, as a man is being buried, raiders from Moab appear; the body is thrown into Elisha's grave, and when it touches his bones the man revives and stands on his feet. (Where he was buried is not said; tradition places his tomb at Samaria.)",at:"13:13"}
];

/* each person's own passages, in order: [reference, event id]. Bare references are in the person's own book. */
const TRACKS = {
 elijah:[
  ["17:1","drought"],["17:2-7","cherith"],["17:8-16","zarephath"],["17:17-24","widowson"],["18:1-16","obadiah"],["18:17-40","carmel"],
  ["18:41-46","rain"],["19:1-3","flight"],["19:4-8","broom"],["19:9-18","horeb"],["19:19-21","call"],["21:1-29","naboth"],
  ["2 Kgs 1:1-18","ahaziah"],["2 Kgs 2:1","gilgal"],["2 Kgs 2:2-3","bethel"],["2 Kgs 2:4-5","jericho"],["2 Kgs 2:6-8","jordan"],["2 Kgs 2:9-12","chariot"]
 ],
 elisha:[
  ["1 Kgs 19:19-21","call"],["2:1","gilgal"],["2:2-3","bethel"],["2:4-5","jericho"],["2:6-8","jordan"],["2:9-12","chariot"],
  ["2:13-14","mantle"],["2:15-18","search"],["2:19-22","water"],["2:23-25","bears"],["3:1-20","moab"],["3:21-27","kir"],
  ["4:1-7","oil"],["4:8-17","shunammite"],["4:18-28","carmel2"],["4:29-37","raised"],["4:38-41","pot"],["4:42-44","loaves"],
  ["5:1-19","naaman"],["5:20-27","gehazi"],["6:1-7","axe"],["6:8-12","warns"],["6:13-19","dothan"],["6:20-23","blinded"],
  ["6:24-7:20","siege"],["8:1-6","landreturn"],["8:7-15","hazael"],["9:1-13","jehu"],["13:14-19","arrow"],["13:20-21","death"]
 ]
};

/* other Scripture about these events: [reference, event id, what it says] */
const OTHER = [
 ["James 5:17-18","drought","Elijah was a man with a nature like ours, and he prayed fervently that it might not rain, and for three years and six months it did not rain on the earth"],
 ["Luke 4:25-26","zarephath","Jesus at Nazareth: in Elijah's days there were many widows in Israel, “and Elijah was sent to none of them but only to Zarephath, in the land of Sidon”"],
 ["Romans 11:2-4","horeb","Paul recalls Elijah's complaint and God's answer: “I have kept for myself seven thousand men who have not bowed the knee to Baal”"],
 ["2 Chronicles 21:12-15","ahaziah","A letter came from Elijah the prophet to Jehoram king of Judah, warning him for walking in the ways of the kings of Israel"],
 ["Malachi 4:5-6","chariot","“Behold, I will send you Elijah the prophet before the great and awesome day of the LORD comes”"],
 ["Luke 1:17","chariot","John will go before the Lord “in the spirit and power of Elijah”"],
 ["Matthew 17:1-13","chariot","On the mountain of transfiguration Moses and Elijah talk with Jesus; “Elijah has already come” — John the Baptist"],
 ["Mark 15:34-36","chariot","At the cross: “Behold, he is calling Elijah … Let us see whether Elijah will come to take him down”"],
 ["Luke 4:27","naaman","“There were many lepers in Israel in the time of the prophet Elisha, and none of them was cleansed, but only Naaman the Syrian”"],
 ["Mark 9:2-13","chariot","Elijah with Moses on the mountain of transfiguration; Elijah has indeed come"],
 ["Luke 9:28-36","chariot","Moses and Elijah appear in glory and speak of his departure at Jerusalem"],
 ["Matthew 27:46-49","chariot","At the cross: This man is calling Elijah; let us see whether Elijah will come to save him"],
 ["Matthew 11:13-14","chariot","If you are willing to accept it, he is Elijah who is to come"],
 ["John 1:19-21","chariot","Priests and Levites ask John: Are you Elijah? He says, I am not"],
 ["Matthew 16:13-14","chariot","Some say John the Baptist, others say Elijah"],
 ["Luke 9:7-8","chariot","Herod hears that some said Elijah had appeared"]
];

/* ============================================================
   DATES — [year, "when" phrase]. BC(n) = the start of the year n BC; the fraction added is the time of year.
   Ahab reigned about 874–853 BC; Jehu's revolt is about 841 BC (Assyrian records date his tribute that year);
   Joash of Israel reigned about 798–782. The order of Elisha's stories in 2 Kings 4–8 is not strictly in time.
   ============================================================ */
const BC = n => 1 - n;   // the start of the year n BC: BC(n)+0.0 … +0.99 runs through that year
const DATES = {
 drought:[BC(860),"in Ahab's reign"], cherith:[BC(860)+0.1,""], zarephath:[BC(859),""], widowson:[BC(858),""],
 obadiah:[BC(857),"the third year (18:1)"], carmel:[BC(857)+0.1,""], rain:[BC(857)+0.12,""], flight:[BC(857)+0.15,""], broom:[BC(857)+0.17,""],
 horeb:[BC(857)+0.3,"forty days later (19:8)"], call:[BC(857)+0.5,""], naboth:[BC(855),"before Ahab's last battle (21:29)"],
 ahaziah:[BC(852),"Ahaziah's second year (2 Kings 1:17)"], gilgal:[BC(851),""], bethel:[BC(851)+0.01,""], jericho:[BC(851)+0.02,""], jordan:[BC(851)+0.03,""], chariot:[BC(851)+0.04,""],
 mantle:[BC(851)+0.06,""], search:[BC(851)+0.1,""], water:[BC(851)+0.15,""], bears:[BC(851)+0.2,""],
 moab:[BC(850),"under Jehoram and Jehoshaphat (3:1, 7)"], kir:[BC(850)+0.1,""], oil:[BC(849),""], shunammite:[BC(849)+0.2,""],
 carmel2:[BC(846),"when the child had grown (4:18)"], raised:[BC(846)+0.02,""], pot:[BC(845),""], loaves:[BC(845)+0.1,""],
 naaman:[BC(844),""], gehazi:[BC(844)+0.1,""], axe:[BC(843),""], warns:[BC(843)+0.3,""], dothan:[BC(843)+0.35,""], blinded:[BC(843)+0.4,""],
 siege:[BC(842),""], landreturn:[BC(842)+0.3,"after seven years of famine (8:3)"], hazael:[BC(842)+0.6,""], jehu:[BC(841),"Jehu's revolt"],
 arrow:[BC(798),"under Joash (13:14)"], death:[BC(797),""]
};

/* periods used as headers in the All together list: [first event id, title] */
const PERIODS = [
 ["drought","The drought"],
 ["obadiah","Fire on Carmel"],
 ["flight","Flight to Horeb"],
 ["naboth","Ahab and Ahaziah"],
 ["gilgal","The chariot of fire"],
 ["mantle","Elisha takes up the cloak"],
 ["moab","The war with Moab"],
 ["oil","Signs among the people"],
 ["warns","Aram and Samaria"],
 ["hazael","Hazael and Jehu"],
 ["arrow","Elisha's last years"]
];

/* timeline bands: the forty quiet years between Jehu and Elisha's death are squeezed */
function TIMELINE(minY, maxY){
  const segs=[
    {a:BC(861),b:BC(851),f:.42,name:'Elijah'},{a:BC(851),b:BC(840),f:.43,name:'Elisha'},
    {a:BC(840),b:BC(796),f:.15,name:'Last years'}];
  const ticks=[[BC(860),'860 BC'],[BC(857),'857 BC'],[BC(851),'851 BC'],[BC(846),'846 BC'],[BC(841),'841 BC'],[BC(797),'c. 797 BC']];
  return {segs, ticks};
}

/* ============================================================
   GEOGRAPHY — coastlines, lakes, rivers [lat, lon]
   ============================================================ */
const GEO = {
 sea:[
  // eastern Mediterranean
  [[31.07,32.60],[31.15,33.10],[31.13,33.80],[31.30,34.24],[31.52,34.43],[31.67,34.55],[32.05,34.75],[32.33,34.85],[32.50,34.89],[32.83,34.96],[32.92,35.07],[33.27,35.20],[33.56,35.37],[33.90,35.48],[34.12,35.64],[34.45,35.82],[34.70,35.90],[34.70,32.60]],
  // Gulf of Suez, Red Sea, Gulf of Aqaba
  [[29.97,32.55],[29.60,32.36],[29.11,32.66],[28.36,33.08],[27.25,33.83],[26.60,33.95],[26.60,36.40],[27.35,35.69],[28.03,35.23],[28.40,34.80],[29.29,34.94],[29.53,35.00],[29.55,34.95],[29.49,34.90],[28.97,34.66],[28.49,34.51],[27.91,34.33],[27.73,34.25],[28.24,33.62],[28.90,33.18],[29.04,33.10],[29.59,32.70],[29.93,32.58]]
 ],
 lakes:[
  [[31.770,35.535],[31.700,35.585],[31.500,35.585],[31.330,35.565],[31.250,35.490],[31.150,35.480],[31.040,35.440],[31.150,35.395],[31.350,35.395],[31.550,35.420],[31.720,35.480]],
  [[32.905,35.622],[32.870,35.650],[32.815,35.648],[32.755,35.635],[32.712,35.590],[32.720,35.560],[32.770,35.546],[32.830,35.520],[32.872,35.548],[32.890,35.598]]
 ],
 rivers:{
  jordanUpper:[[33.25,35.69],[33.20,35.645],[33.15,35.62],[33.115,35.61]],
  jordanMid:[[33.055,35.615],[33.00,35.628],[32.95,35.635],[32.905,35.623]],
  jordanLower:[[32.709,35.573],[32.55,35.558],[32.40,35.553],[32.25,35.545],[32.10,35.535],[31.95,35.535],[31.84,35.540],[31.77,35.555]],
  kishon:[[32.81,35.04],[32.75,35.12],[32.68,35.22],[32.60,35.32],[32.55,35.40]],
  yabis:[[32.37,35.565],[32.385,35.62],[32.40,35.68],[32.41,35.74]],
  jabbok:[[32.10,35.535],[32.15,35.62],[32.20,35.72],[32.18,35.85],[32.08,35.95],[31.97,35.97]],
  yarmuk:[[32.64,35.566],[32.68,35.65],[32.72,35.85],[32.70,36.05]],
  arnon:[[31.46,35.585],[31.45,35.70],[31.44,35.82],[31.40,35.95]],
  zered:[[31.05,35.47],[31.03,35.60],[31.00,35.75],[30.95,35.90]],
  litani:[[33.34,35.25],[33.33,35.48],[33.55,35.65],[33.75,35.82]],
  barada:[[33.62,36.10],[33.55,36.22],[33.51,36.30],[33.50,36.45]]
 },
 regions:[]
};

/* peoples and lands: [text, lat, lon, size] */
const REGION_LABELS = [
 ["ISRAEL",32.30,35.15,1.1],["JUDAH",31.50,35.00,1.0],["PHOENICIA",33.30,35.33,0.75],["ARAM",33.25,36.55,1.0],["GILEAD",32.25,35.85,0.85],
 ["MOAB",31.40,35.88,0.9],["EDOM",30.55,35.60,0.9],["PHILISTINES",31.55,34.55,0.65],["SINAI",29.45,33.80,1.2],["NEGEV",30.75,34.85,0.85]
];
/* feature labels: [text, lat, lon, size, class, minZoom, rotation] */
const FEATURE_LABELS = [
 ["Mediterranean Sea",32.60,33.90,1.3,"sea",0,-70],["Dead Sea (Salt Sea)",31.50,35.49,0.8,"lake",250,-75],["Sea of Galilee",32.82,35.60,0.7,"lake",500,0],
 ["Jordan River",32.25,35.585,0.75,"lake",350,-85],["Gulf of Aqaba",28.75,34.68,0.85,"sea",0,-70],["Gulf of Suez",29.10,32.85,0.85,"sea",0,-55],
 ["Jezreel Valley",32.60,35.22,0.65,"plain",500,-20],["Kishon",32.72,35.12,0.55,"lake",900,-35],["Arabah",30.35,35.20,0.85,"plain",200,-70],
 ["Zered (Wadi al-Hasa)",31.06,35.72,0.55,"lake",500,0],["Wadi el-Yabis",32.405,35.70,0.5,"lake",1200,-10]
];

/* ============================================================
   ROADS — ancient routes (best guesses); points are place ids or [lat, lon]
   ============================================================ */
const ROADS = [
 {name:"Ridge route",kind:"road",note:"Along the watershed of the hill country, from Beersheba through Jerusalem and Bethel to Shechem.",pts:["beersheba",[31.3,34.92],[31.4,35],[31.5248,35.102],[31.62,35.13],[31.72,35.2],"jerusalem",[31.82,35.23],"bethel",[31.98,35.23],[32.0154,35.2275],[32.0168,35.2199],"gilgal",[32.0324,35.2185],[32.0469,35.2126],[32.0736,35.2404],[32.1,35.25],[32.2135,35.2817]]},
 {name:"Shechem to Samaria",kind:"road",note:"West through the valley to Ahab's capital.",pts:[[32.2135,35.2817],[32.24,35.24],"samaria"]},
 {name:"Samaria to Dothan and Jezreel",kind:"road",note:"North over the hills to the Dothan valley, then down past En-gannim into the Jezreel Valley.",pts:["samaria",[32.33,35.22],"dothan",[32.46,35.30],"jezreel","shunem"]},
 {name:"Along the Kishon to Carmel",kind:"road",note:"West along the valley under the Carmel ridge.",pts:["jezreel",[32.585,35.18],[32.62,35.12],[32.6338,35.103],[32.6511,35.0945],[32.6526,35.0886],"carmel"]},
 {name:"Shunem to Carmel",kind:"road",note:"The Shunammite rode about 30 km across the valley to Elisha on Carmel (2 Kings 4:24–25).",pts:["shunem",[32.60,35.25],[32.585,35.18]]},
 {name:"Coastal road north",kind:"road",note:"From Carmel along the coast past Akko and Tyre to Zarephath and Sidon.",pts:["carmel",[32.75,35.05],[32.7602,35.038],[32.7674,35.044],[32.7833,35.044],[32.7992,35.0525],[32.8216,35.0576],[32.8607,35.0781],[32.8918,35.0841],[32.9026,35.0901],[32.92,35.09],[32.9977,35.1316],[33.0122,35.1316],[33.0281,35.141],[33.0476,35.141],[33.083,35.165],[33.091,35.165],[33.1,35.15],[33.1181,35.1595],[33.1427,35.1604],[33.163,35.1724],[33.1832,35.1982],[33.2027,35.2093],[33.254,35.2119],[33.27,35.2],[33.2787,35.2051],[33.2888,35.2163],[33.3242,35.2395],[33.3329,35.2472],[33.3372,35.2489],[33.3632,35.2489],[33.3733,35.2549],[33.3871,35.2549],[33.3928,35.2584],[33.4015,35.2584],[33.4326,35.2738],[33.4463,35.285],"zarephath",[33.4895,35.3252],[33.5068,35.3449],[33.5473,35.369],"sidon"]},
 {name:"Jezreel down to the Jordan Valley",kind:"road",note:"East by Beth-shan, then south along the valley.",pts:["jezreel",[32.50,35.42],[32.50,35.50],[32.45,35.54],"abelmeholah",[32.25,35.54],"jordanadam",[31.95,35.50],"jericho"]},
 {name:"Into Gilead by the Wadi el-Yabis",kind:"track",note:"Across the Jordan and up the wadi toward Tishbe.",pts:["abelmeholah",[32.37,35.575],[32.3893,35.5886],[32.3943,35.5996],[32.3922,35.6055],[32.3965,35.6123],"cherith",[32.3957,35.6219],[32.3936,35.6304],[32.395,35.6313],[32.3979,35.6381],[32.3964,35.6415],[32.4015,35.6551],[32.4029,35.6611],[32.4029,35.6662],[32.4015,35.6721],[32.395,35.6755],[32.3929,35.6789],[32.39,35.68],"tishbe"]},
 {name:"Samaria down the Wadi Far'ah to the Jordan",kind:"road",note:"The way down to the ford at Adam.",pts:[[32.2135,35.2817],[32.2245,35.2989],[32.2505,35.3167],[32.25,35.35],[32.2,35.43],[32.13,35.5],"jordanadam"]},
 {name:"Bethel down to Jericho",kind:"road",note:"The steep descent through the wilderness to the Jordan Valley.",pts:["bethel",[31.92,35.27],[31.88,35.34],[31.86,35.4],[31.8572,35.4068],[31.8594,35.4211],"jericho"]},
 {name:"Jericho to the Jordan crossing",kind:"road",note:"East across the plain to the ford opposite Jericho.",pts:["jericho",[31.85,35.49],"jordancross","ascension"]},
 {name:"Into Gilead and Aram",kind:"road",note:"Across the Jordan, up to Ramoth-gilead, and north on the King's Highway to Damascus.",pts:["jordanadam",[32.2,35.62],[32.2267,35.6268],[32.2433,35.6379],[32.2527,35.6353],[32.2592,35.6413],[32.2672,35.6599],[32.2961,35.6879],[32.2997,35.7058],[32.3322,35.7779],[32.33,35.8],[32.45,35.92],"ramothgilead",[32.62,36.1],[32.9,36.2],[33.2,36.25],"damascus"]},
 {name:"Beersheba into the wilderness to Horeb",kind:"track",note:"South across the Negev and the Sinai to the mountain of God — Elijah's forty days (1 Kings 19:8). The way is a guess.",pts:["beersheba",[31.1,34.8],"broom",[30.65,34.45],[30.2,34.1],[29.9,33.75],[29.3,33.65],[28.8,33.6],[28.7966,33.5979],[28.7807,33.6005],[28.7512,33.6133],[28.7459,33.6244],[28.7452,33.639],[28.7338,33.6458],[28.7247,33.6561],[28.7187,33.6681],[28.7058,33.6758],[28.6907,33.7066],[28.6907,33.7143],[28.6877,33.7211],[28.6801,33.7366],[28.6748,33.7417],[28.6446,33.8076],[28.628,33.8273],[28.6227,33.8384],[28.6212,33.8376],[28.6227,33.8495],[28.6212,33.8487],[28.6212,33.8513],[28.62,33.85],[28.6209,33.8513],[28.6166,33.8513],[28.6108,33.857],[28.6079,33.866],[28.6079,33.8741],[28.6036,33.8839],[28.6036,33.8937],[28.5992,33.9035],[28.5884,33.9109],[28.584,33.9166],[28.571,33.9272],[28.5645,33.937],[28.5544,33.9427],[28.5522,33.9476],[28.5363,33.9655],[28.5327,33.9753],[28.5378,33.9786],[28.5421,33.9762],[28.5399,33.9729],[28.5399,33.9762],[28.5392,33.9737],[28.5378,33.9745],"horeb"]},
 {name:"Around the south of the Dead Sea into Moab",kind:"road",note:"“By the way of the wilderness of Edom” (2 Kings 3:8): down from Judah past Arad, round the south end of the Dead Sea and up into Moab.",pts:["jerusalem",[31.62,35.13],[31.45,35.15],[31.28,35.13],[31.15,35.3],[31.05,35.4],[31.0117,35.5172],[31.0167,35.5356],[31.0109,35.5473],[31.0001,35.549],"edomvalley",[30.9968,35.5712],[30.9954,35.5704],[30.9946,35.5721],[30.9939,35.5779],[30.9968,35.5812],[30.9896,35.5971],[30.991,35.5979],[30.9918,35.6063],[31.0048,35.6146],[31.012,35.6146],[31.0185,35.6121],[31.0185,35.618],[31.0279,35.6163],[31.05,35.62],[31.12,35.68],"kirhareseth"]}
];

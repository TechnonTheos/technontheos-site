/* ============================================================
   DATA — The Patriarchs map (Genesis 6–50)
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx (context city) | mtnctx | off (off map)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   Locations follow the usual identifications; many are uncertain and say so in their note.
   ============================================================ */
const PLACES = {
  // prologue
  ararat:["Mountains of Ararat",39.702,44.299,"mtn",1,"Genesis 8:4 says only “the mountains of Ararat” — Urartu, the highlands around Lake Van. The marker is the volcano now called Mount Ararat (5,137 m), the traditional site; an early tradition points instead to Mount Judi (Cudi Dağı) above the Tigris."],
  babel:["Babel (Babylon)",32.5364,44.4208,"town",1,"Babel in the plain of Shinar (11:2, 9) is Babylon, on the Euphrates south of modern Baghdad."],
  erech:["Erech (Uruk)",31.3222,45.6361,"ctx",2,"Warka in southern Iraq; one of the first cities of Nimrod's kingdom (10:10)."],
  nineveh:["Nineveh",36.3594,43.1528,"ctx",2,"Across the Tigris from Mosul (10:11)."],
  calah:["Calah (Nimrud)",36.0981,43.3292,"ctx",3,"Nimrud, south of Nineveh (10:11–12)."],
  // Mesopotamia and the road to Canaan
  ur:["Ur of the Chaldeans",30.9625,46.1031,"town",1,"Tell el-Muqayyar in southern Iraq, the usual identification. Some prefer a northern Ur near Haran (such as Urfa), but “of the Chaldeans” points to the south."],
  nippur:["Nippur",32.1267,45.2333,"ctx",3,"Great city of Sumer on the old course of the Euphrates."],
  sippar:["Sippar",33.0583,44.2522,"ctx",3,"City of the sun god on the Euphrates, north of Babylon."],
  mari:["Mari",34.5497,40.8889,"ctx",2,"Tell Hariri on the Euphrates; its archives (18th century BC) describe the same tribal world as Genesis."],
  haran:["Haran",36.8650,39.0314,"town",1,"Harran in south-eastern Turkey, on a tributary of the Balikh: a caravan city of the moon god. In Paddan-aram (25:20), also called “the city of Nahor” (24:10)."],
  carchemish:["Carchemish",36.8297,38.0144,"ctx",2,"Crossing of the Euphrates on the road from Haran to Syria."],
  aleppo:["Aleppo",36.1990,37.1626,"ctx",3,"Ancient Halab, on the caravan road to the south."],
  ebla:["Ebla",35.7983,36.7981,"ctx",3,"Tell Mardikh, a great city of the third millennium BC."],
  qatna:["Qatna",34.8350,36.8667,"ctx",3,"Tell el-Mishrifeh, on the road from Syria to Damascus."],
  damascus:["Damascus",33.5115,36.3064,"town",1,"Home of Abram's servant Eliezer (15:2)."],
  hobah:["Hobah, north of Damascus",33.78,36.40,"site",3,"Unknown; “left of Damascus”, that is, north of it (14:15)."],
  hermon:["Mount Hermon",33.4164,35.8572,"mtnctx",2,"Snowy peak above Dan."],
  // Canaan
  dan:["Dan (Laish)",33.2486,35.6522,"town",1,"Tel Dan at the springs of the Jordan. Called Laish until the tribe of Dan took it (Judges 18:29); Genesis uses the later name."],
  hazor:["Hazor",33.0172,35.5683,"ctx",2,"Largest city of Canaan in the Middle Bronze Age."],
  megiddo:["Megiddo",32.5856,35.1844,"ctx",3,"Guarded the pass of the coastal road into the Jezreel Valley."],
  bethshan:["Beth-shan",32.5039,35.5031,"ctx",3,"Where the Jezreel Valley opens into the Jordan Valley."],
  dothan:["Dothan",32.4108,35.2414,"town",1,"Tel Dothan, on the pass where the road from Gilead to the coast and Egypt crossed the hills (37:17, 25)."],
  shechem:["Shechem",32.2133,35.2819,"town",1,"Tell Balata, in the pass between Mount Ebal and Mount Gerizim; the oak of Moreh stood nearby (12:6)."],
  tirzah:["Tirzah",32.2867,35.3089,"ctx",3,"Tell el-Far'ah (North), at the head of the Wadi Far'ah road down to the Jordan."],
  shiloh:["Shiloh",32.0556,35.2897,"ctx",3,"Later the home of the tabernacle."],
  bethel:["Bethel (Luz)",31.9306,35.2219,"town",1,"Beitin, north of Jerusalem. Jacob renamed Luz “Bethel”, house of God (28:19)."],
  ai:["Ai",31.9167,35.2611,"ctx",2,"Usually identified with et-Tell, east of Bethel."],
  bethelai:["Abram's altar, between Bethel and Ai",31.9235,35.2405,"site",2,"The hill east of Bethel, with Bethel to the west and Ai to the east (12:8; 13:3–4)."],
  jericho:["Jericho",31.8711,35.4440,"ctx",2,"Oasis city near the Jordan crossing."],
  salem:["Salem (Jerusalem)",31.7735,35.2355,"town",1,"Salem is Jerusalem (Psalm 76:2). The Valley of Shaveh, “the King's Valley” (14:17; 2 Samuel 18:18), was close by; the marker is the hill of the later City of David."],
  moriah:["Mount Moriah",31.7781,35.2354,"mtn",1,"Genesis says “one of the mountains in the land of Moriah”, three days from Beersheba. 2 Chronicles 3:1 places Mount Moriah where Solomon built the temple in Jerusalem."],
  bethlehem:["Ephrath (Bethlehem)",31.7054,35.2024,"town",1,"“Ephrath, that is, Bethlehem” (35:19)."],
  rachelstomb:["Rachel's tomb (trad.)",31.7193,35.2023,"site",2,"The traditional tomb at the north entrance of Bethlehem. 1 Samuel 10:2 places Rachel's tomb further north, at Zelzah in the territory of Benjamin."],
  migdaleder:["Migdal-eder (tower of Eder)",31.6950,35.2240,"site",3,"Location unknown; tradition places it in the fields east of Bethlehem (compare Micah 4:8)."],
  mamre:["Oaks of Mamre",31.5612,35.1068,"site",1,"Ramat el-Khalil, about 3 km north of ancient Hebron, the traditional site."],
  hebron:["Hebron (Kiriath-arba)",31.5248,35.1020,"town",1,"Tel Rumeida, the ancient town; called Kiriath-arba in Abraham's day (23:2)."],
  machpelah:["Cave of Machpelah",31.5247,35.1108,"site",2,"The traditional site under the Herodian enclosure (the Cave of the Patriarchs) in Hebron: the tomb of Sarah, Abraham, Isaac, Rebekah, Leah and Jacob (49:29–32)."],
  lookout:["Where Abraham looked toward Sodom (trad.)",31.5160,35.1640,"site",3,"Tradition places it at Bani Na'im, east of Hebron, above the wilderness falling to the Dead Sea (18:16; 19:27–28)."],
  sodom:["Sodom and Gomorrah",31.07,35.43,"area",2,"Location debated: traditionally under or beside the south end of the Dead Sea; some now argue for Tall el-Hammam, north-east of the Dead Sea (“the plain of the Jordan”, 13:10)."],
  zoar:["Zoar",31.040,35.475,"ctx",3,"Usually placed at Ghor es-Safi, south-east of the Dead Sea (19:22)."],
  beersheba:["Beersheba",31.2447,34.8406,"town",1,"Tel Sheva, east of the modern city; some prefer Bir es-Seba in the modern city."],
  gerar:["Gerar",31.3811,34.6100,"town",1,"Probably Tel Haror on Nahal Gerar, north-west of Beersheba."],
  gerarwells:["Wells of Esek and Sitnah",31.330,34.665,"site",3,"In the valley of Gerar (26:17–21); exact spots unknown."],
  rehoboth:["Rehoboth (trad.)",31.004,34.633,"site",2,"Traditionally Ruheibeh, about 30 km south-west of Beersheba (26:22)."],
  beerlahairoi:["Beer-lahai-roi",30.80,34.48,"site",2,"Location unknown: “between Kadesh and Bered” (16:14), in the Negev (24:62). 'Ain Muweileh near Kadesh is one suggestion."],
  kadesh:["Kadesh",30.6869,34.4947,"ctx",2,"Kadesh-barnea, usually Tell el-Qudeirat (16:14; 20:1)."],
  negev:["Negev",30.95,34.85,"area",1,"The dry south of Canaan."],
  shur:["Wilderness of Shur",30.75,33.40,"area",2,"Northern Sinai, “opposite Egypt” (25:18), on the way to Egypt's eastern frontier (16:7; 20:1)."],
  paran:["Wilderness of Paran",30.20,34.35,"area",2,"Central Sinai and the southern Negev, where Ishmael lived (21:21)."],
  seir:["Seir (Edom)",30.55,35.58,"area",2,"The hill country of Edom, east of the Arabah, where Esau settled (32:3; 33:14–16)."],
  atad:["Threshing floor of Atad (Abel-mizraim)",31.80,35.51,"site",2,"Location unknown: “beyond the Jordan” (50:10–11), which may mean east of the river. Jerome identified it with Beth-hoglah near Jericho, the marker's position."],
  // Gilead
  galeed:["Galeed / Mizpah of Gilead",32.33,35.82,"site",2,"Unknown spot in the hill country of Gilead where Jacob and Laban made their covenant (31:45–49)."],
  mahanaim:["Mahanaim",32.183,35.663,"town",1,"Probably Tell edh-Dhahab el-Gharbi on the Jabbok (32:2)."],
  penuel:["Peniel (Penuel)",32.181,35.685,"town",2,"Probably Tell edh-Dhahab esh-Sharqi, the twin hill east of Mahanaim, at the ford of the Jabbok (32:22–31)."],
  succoth:["Succoth",32.1966,35.6203,"town",2,"Tell Deir Alla, where the Jabbok leaves the hills for the Jordan Valley (33:17)."],
  rabbah:["Rabbah (Amman)",31.9539,35.9354,"ctx",3,"On the King's Highway."],
  // coast and Egypt
  aphek:["Aphek",32.1053,34.9300,"ctx",3,"At the springs of the Yarkon on the coastal road."],
  ashkelon:["Ashkelon",31.6686,34.5527,"ctx",3,"Port on the coastal road."],
  gaza:["Gaza",31.5040,34.4640,"ctx",2,"Last town of Canaan on the road to Egypt (10:19)."],
  sile:["Sile (Tjaru)",30.85,32.38,"ctx",3,"Egypt's frontier fortress on the road from Canaan."],
  avaris:["Avaris (Tell el-Dab'a)",30.787,31.821,"ctx",2,"Capital of the eastern Delta in the Middle Bronze Age, where many Asiatics (Semites) lived; next to the land of Goshen."],
  goshen:["Goshen (land of Rameses)",30.58,31.85,"area",1,"The eastern Nile Delta, around the Wadi Tumilat: “the best of the land … the land of Rameses” (47:6, 11)."],
  on:["On (Heliopolis)",30.1293,31.3075,"town",2,"City of the sun god, north-east of modern Cairo; home of Joseph's wife Asenath (41:45)."],
  egyptcourt:["Pharaoh's court",29.8446,31.2506,"site",1,"Genesis does not name the city. The marker is at Memphis, Egypt's old capital; the Middle Kingdom capital Itjtawy lay a little to the south, and the later capital Avaris lay in the eastern Delta near Goshen."]
};

/* ============================================================
   NAMES — [Greek (Septuagint / New Testament), Hebrew (as spelled in the Leningrad Codex), transliteration, meaning, source]
   ============================================================ */
const NAMES = {
  ararat:["Ἀραράτ","אֲרָרָט","Ararat","Urartu, the highland kingdom around Lake Van","OT"],
  babel:["Βαβυλών","בָּבֶל","Bavel","explained by balal, “he confused” (11:9)","OT"],
  erech:["","אֶרֶךְ","Erekh","Uruk","OT"],
  nineveh:["Νινευή","נִינְוֵה","Nineveh","","OT"],
  calah:["","כָּלַח","Kalaḥ","Nimrud","OT"],
  ur:["","אוּר כַּשְׂדִּים","Ur Kasdim","“Ur of the Chaldeans”","OT"],
  haran:["Χαρράν","חָרָן","Ḥaran","often explained from Akkadian ḫarrānu, “road, caravan route”","OT"],
  damascus:["Δαμασκός","דַּמֶּשֶׂק","Dammeseq","","OT"],
  hobah:["","חוֹבָה","Ḥovah","","OT"],
  dan:["","דָּן","Dan","“judge”","OT"],
  dothan:["","דֹּתָן","Dotan","","OT"],
  shechem:["Συχέμ","שְׁכֶם","Shekhem","“shoulder” (of the ridge)","OT"],
  bethel:["Βαιθήλ","בֵּית־אֵל · לוּז","Beit-El · Luz","“house of God” (28:19); earlier called Luz","OT"],
  ai:["","הָעַי","ha-Ai","“the ruin”","OT"],
  salem:["Σαλήμ","שָׁלֵם","Shalem","“peace” — “king of peace” (Hebrews 7:2)","OT"],
  moriah:["","הַמֹּרִיָּה","ha-Moriyyah","linked with “the LORD will provide” (22:14)","OT"],
  bethlehem:["Βηθλέεμ","אֶפְרָת · בֵּית לֶחֶם","Efrat · Beit Leḥem","“Ephrath, that is, Bethlehem” — “house of bread”","OT"],
  rachelstomb:["","קְבֻרַת רָחֵל","Qevurat Raḥel","“the grave of Rachel” (35:20)","OT"],
  migdaleder:["","מִגְדַּל־עֵדֶר","Migdal-Eder","“tower of the flock”","OT"],
  mamre:["","מַמְרֵא","Mamre","","OT"],
  hebron:["Χεβρών","חֶבְרוֹן · קִרְיַת אַרְבַּע","Ḥevron · Qiryat Arba","“alliance”; also “city of Arba” (23:2)","OT"],
  machpelah:["","מְעָרַת הַמַּכְפֵּלָה","Me'arat ha-Makhpelah","“the double cave”","OT"],
  sodom:["Σόδομα · Γόμορρα","סְדֹם · עֲמֹרָה","Sedom · Amorah","Sodom and Gomorrah","OT"],
  zoar:["","צוֹעַר","Tso'ar","“little” (19:20–22)","OT"],
  beersheba:["","בְּאֵר שָׁבַע","Be'er Shava","“well of the oath” or “well of seven” (21:28–31)","OT"],
  gerar:["","גְּרָר","Gerar","","OT"],
  gerarwells:["","עֵשֶׂק · שִׂטְנָה","Eseq · Sitnah","“contention” and “enmity” (26:20–21)","OT"],
  rehoboth:["","רְחֹבוֹת","Reḥovot","“broad places”: “the LORD has made room for us”","OT"],
  beerlahairoi:["","בְּאֵר לַחַי רֹאִי","Be'er Laḥai Ro'i","“well of the Living One who sees me” (16:13–14)","OT"],
  kadesh:["","קָדֵשׁ","Qadesh","“holy”","OT"],
  negev:["","נֶגֶב","Negev","“the dry land”, the south","OT"],
  shur:["","שׁוּר","Shur","“wall”","OT"],
  paran:["","פָּארָן","Paran","","OT"],
  seir:["","שֵׂעִיר","Se'ir","“hairy”; the hill country of Edom","OT"],
  atad:["","גֹּרֶן הָאָטָד · אָבֵל מִצְרַיִם","Goren ha-Atad · Avel Mitsrayim","“threshing floor of the bramble”, renamed “mourning of Egypt” (50:10–11)","OT"],
  galeed:["","גַּלְעֵד · הַמִּצְפָּה","Gal'ed · ha-Mitspah","“heap of witness” · “the watchtower” (31:47–49)","OT"],
  mahanaim:["","מַחֲנָיִם","Maḥanayim","“two camps” (32:2)","OT"],
  penuel:["","פְּנִיאֵל","Peni'el","“face of God” (32:30)","OT"],
  succoth:["","סֻכּוֹת","Sukkot","“booths” (33:17)","OT"],
  goshen:["","גֹּשֶׁן","Goshen","","OT"],
  on:["","אֹן","On","city of the sun god (Greek Heliopolis)","OT"],
  egyptcourt:["Φαραώ","פַּרְעֹה","Par'oh","Pharaoh, the king's title (“great house”)","OT"]
};

/* ============================================================
   H — events in time order: {id, p: place, t: what happens, n: note, m: places mentioned}
   ============================================================ */
const H = [
 /* ---- Prologue: Noah to Babel ---- */
 {id:"flood",p:"ararat",t:"The flood; in the seventh month the ark comes to rest on the mountains of Ararat",n:"Where the ark was built is not said. “The mountains of Ararat” (8:4) are the highlands of Urartu."},
 {id:"covenantbow",p:"ararat",t:"Noah leaves the ark and builds an altar; God's covenant with every living creature, sealed by the rainbow",at:"8:4"},
 {id:"vineyard",p:"ararat",t:"Noah, a man of the soil, plants a vineyard; his blessing on Shem and Japheth; he dies at 950",n:"Place not named.",at:"8:4"},
 {id:"nations",p:"babel",t:"The table of nations. Nimrod's kingdom begins with Babel, Erech and Accad in the land of Shinar; from there Nineveh and Calah are built",m:["erech","nineveh","calah"]},
 {id:"babel",p:"babel",t:"Moving from the east, people settle in the plain of Shinar and build a city and a tower; the LORD confuses their language and scatters them"},
 /* ---- Abraham ---- */
 {id:"ur",p:"ur",t:"Terah's family in Ur of the Chaldeans: Haran dies there; Abram marries Sarai, who is barren"},
 {id:"toharan",p:"haran",t:"Terah sets out from Ur for Canaan with Abram, Sarai and Lot, but they settle in Haran, where Terah later dies"},
 {id:"call",p:"haran",t:"“Go from your country … to the land that I will show you.” Abram, 75, leaves Haran with Sarai, Lot and their household"},
 {id:"moreh",p:"shechem",t:"At the oak of Moreh by Shechem the LORD appears: “To your offspring I will give this land.” Abram builds an altar"},
 {id:"bethelai",p:"bethelai",t:"Pitches his tent with Bethel to the west and Ai to the east; builds an altar and calls on the name of the LORD"},
 {id:"negev",p:"negev",t:"Journeys on by stages toward the Negev"},
 {id:"egypt",p:"egyptcourt",t:"Famine: Abram goes down to Egypt. Sarai is taken into Pharaoh's house; plagues follow, and Pharaoh sends them away"},
 {id:"return",p:"bethelai",t:"Back through the Negev to the place between Bethel and Ai, where his tent had been at first",m:["negev"]},
 {id:"lot",p:"bethelai",t:"Too many flocks for one place: Abram and Lot part. Lot chooses the well-watered Jordan plain and moves his tent as far as Sodom",m:["sodom"],at:"13:3"},
 {id:"promise",p:"bethelai",t:"“Lift up your eyes … north and south, east and west: all the land that you see I will give to you and to your offspring forever”",at:"13:3"},
 {id:"mamre",p:"mamre",t:"Moves his tent to the oaks of Mamre at Hebron and builds an altar"},
 {id:"dan",p:"dan",t:"Four kings carry off Lot from Sodom; Abram leads 318 trained men in pursuit as far as Dan",m:["sodom"]},
 {id:"hobah",p:"hobah",t:"A night attack; Abram pursues the kings to Hobah, north of Damascus, and brings back Lot, the people and the goods",m:["damascus"]},
 {id:"salem",p:"salem",t:"In the Valley of Shaveh (the King's Valley), Melchizedek, king of Salem and priest of God Most High, brings bread and wine and blesses Abram, who gives him a tenth"},
 {id:"covenant",p:"mamre",t:"“Look toward heaven and number the stars … so shall your offspring be.” Abram believes; the covenant between the pieces",n:"Place not named; Abram was living at Mamre (13:18; 14:13).",at:"13:18"},
 {id:"hagar",p:"mamre",t:"Sarai gives Hagar to Abram. Hagar flees and the angel of the LORD finds her at a spring on the way to Shur — Beer-lahai-roi; Ishmael is born when Abram is 86",m:["beerlahairoi","shur"],at:"13:18"},
 {id:"circumcision",p:"mamre",t:"Abram becomes Abraham, Sarai becomes Sarah; the covenant of circumcision; a son promised to Sarah",n:"Place not named; Abraham was at Mamre before and after (13:18; 18:1).",at:"13:18"},
 {id:"visitors",p:"mamre",t:"Three visitors at the oaks of Mamre in the heat of the day: “Sarah your wife shall have a son”"},
 {id:"intercede",p:"lookout",t:"Abraham walks with them toward Sodom and pleads for the city: “Shall not the Judge of all the earth do what is just?”",m:["sodom"]},
 {id:"sodom",p:"lookout",t:"Early next morning Abraham looks down toward Sodom and Gomorrah and sees the smoke rising like a furnace; God remembers Abraham and brings Lot out",n:"Lot's escape to Zoar is told in 19:1–26.",m:["sodom","zoar"]},
 {id:"gerar",p:"gerar",t:"Abraham moves toward the Negev, between Kadesh and Shur, and sojourns in Gerar; Abimelech takes Sarah and is warned in a dream",m:["kadesh","shur"]},
 {id:"isaacborn",p:"beersheba",t:"Isaac is born; Abraham is 100. “God has made laughter for me”",n:"Place not named; Abraham was living in the region of Gerar and Beersheba (20:1; 21:14, 31).",at:"21:14"},
 {id:"hagar2",p:"beersheba",t:"Hagar and Ishmael are sent away into the wilderness of Beersheba; God hears the boy and shows Hagar a well; they live in the wilderness of Paran",m:["paran"]},
 {id:"oath",p:"beersheba",t:"Covenant with Abimelech over the well: Beersheba, “well of the oath”. Abraham plants a tamarisk and calls on the LORD, the Everlasting God"},
 {id:"moriah",p:"moriah",t:"On the third day from Beersheba: Abraham offers Isaac on a mountain in the land of Moriah; a ram is caught in a thicket; “the LORD will provide”"},
 {id:"backbs",p:"beersheba",t:"Abraham and the young men return together to Beersheba, and Abraham lives there"},
 {id:"sarah",p:"machpelah",t:"Sarah dies at Kiriath-arba (Hebron), aged 127; Abraham buys the cave of Machpelah from Ephron the Hittite for 400 shekels of silver"},
 {id:"servant",p:"hebron",t:"Abraham, now old, sends his servant to his kindred in Aram-naharaim, to the city of Nahor, to find a wife for Isaac",n:"Place not named; Abraham had last been at Hebron (23:2) and Beersheba (22:19).",m:["haran"],at:"23:2"},
 {id:"rebekah",p:"beerlahairoi",t:"Isaac, living in the Negev near Beer-lahai-roi, goes out to meditate in the field at evening and sees the camels coming: Rebekah becomes his wife",m:["haran"]},
 /* ---- Isaac and Jacob ---- */
 {id:"twins",p:"beerlahairoi",t:"After twenty years Rebekah bears twins: Esau, then Jacob holding his brother's heel; Isaac is 60",n:"Place not named; Isaac lived at Beer-lahai-roi (25:11).",at:"25:11"},
 {id:"abrahamdies",p:"machpelah",t:"Abraham marries Keturah and sends her sons to the east; he dies at 175, and Isaac and Ishmael bury him in the cave of Machpelah. Isaac settles at Beer-lahai-roi"},
 {id:"birthright",p:"beerlahairoi",t:"Esau, famished, sells his birthright to Jacob for bread and lentil stew",at:"25:11"},
 {id:"gerar2",p:"gerar",t:"Famine. The LORD appears to Isaac: “Do not go down to Egypt … I will be with you.” Isaac settles in Gerar and calls Rebekah his sister"},
 {id:"wells",p:"gerarwells",t:"Isaac reaps a hundredfold; the Philistines fill in Abraham's wells. In the valley of Gerar his servants dig Esek (“contention”) and Sitnah (“enmity”)"},
 {id:"rehoboth",p:"rehoboth",t:"Another well, and no quarrel: Rehoboth — “the LORD has made room for us”"},
 {id:"bsoath",p:"beersheba",t:"The LORD appears at Beersheba: “I am the God of Abraham your father.” Isaac builds an altar; covenant with Abimelech; the well Shibah"},
 {id:"blessing",p:"beersheba",t:"Isaac, old and blind, blesses Jacob, who comes disguised as Esau; Esau's bitter cry",n:"Place not named; Jacob set out from Beersheba (28:10).",at:"28:10"},
 {id:"sendjacob",p:"beersheba",t:"Esau plans to kill Jacob. Rebekah sends him to her brother Laban; Isaac blesses him and sends him to Paddan-aram to take a wife",m:["haran"],at:"28:10"},
 {id:"bethel1",p:"bethel",t:"Jacob's dream at Luz: a stairway reaching to heaven, angels going up and down. “Surely the LORD is in this place.” He sets up the stone and names the place Bethel"},
 {id:"well",p:"haran",t:"At the well near Haran Jacob meets Rachel, rolls away the stone and waters Laban's flock; Laban welcomes him"},
 {id:"marriages",p:"haran",t:"Seven years for Rachel “seemed but a few days”; Laban gives Leah instead; seven more years for Rachel",at:"29:4"},
 {id:"children",p:"haran",t:"Eleven sons and a daughter are born in Paddan-aram to Leah, Rachel, Bilhah and Zilpah",at:"29:4"},
 {id:"josephborn",p:"haran",t:"God remembers Rachel: Joseph is born",at:"29:4"},
 {id:"flocks",p:"haran",t:"Six more years for flocks: Jacob's speckled and spotted flocks grow strong",at:"29:4"},
 {id:"flight",p:"haran",t:"“Return to the land of your fathers.” While Laban is away shearing, Jacob sets his family on camels and flees; he crosses the Euphrates toward the hill country of Gilead",m:["galeed"],at:"29:4"},
 {id:"galeed",p:"galeed",t:"Laban overtakes him in Gilead after seven days. They make a covenant at a heap of stones: Galeed, Mizpah — “The LORD watch between you and me”"},
 {id:"mahanaim",p:"mahanaim",t:"The angels of God meet Jacob: “This is God's camp” — Mahanaim. He sends messengers to Esau in Seir and prays: “I am not worthy”",m:["seir"]},
 {id:"peniel",p:"penuel",t:"At the ford of the Jabbok a man wrestles with Jacob until daybreak; he is named Israel. “I have seen God face to face” — Peniel; he limps as the sun rises"},
 {id:"esau",p:"penuel",t:"Esau runs to meet Jacob, embraces him and weeps; then he returns to Seir",m:["seir"],at:"32:31"},
 {id:"succoth",p:"succoth",t:"Jacob builds a house and makes booths for his livestock: Succoth"},
 {id:"shechem",p:"shechem",t:"Jacob comes safely to Shechem, buys land and raises an altar, El-Elohe-Israel. Dinah is seized; Simeon and Levi take revenge on the city"},
 {id:"bethel2",p:"bethel",t:"“Arise, go up to Bethel.” The household's foreign gods are buried under the oak at Shechem; God appears again, renames him Israel and repeats the promise"},
 {id:"rachel",p:"rachelstomb",t:"On the way to Ephrath, Rachel dies giving birth to Benjamin; Jacob sets a pillar over her grave"},
 {id:"migdaleder",p:"migdaleder",t:"Israel journeys on and pitches his tent beyond the tower of Eder"},
 {id:"dreams",p:"hebron",t:"Jacob lives in Canaan. Joseph, 17, his father's favorite, wears the robe of many colors and dreams of sheaves and stars bowing to him",n:"Jacob lived in “the valley of Hebron” (37:14).",at:"37:14"},
 {id:"search",p:"shechem",t:"Sent from the valley of Hebron to see his brothers at Shechem, Joseph wanders in the field; a man tells him they have gone on to Dothan"},
 {id:"sold",p:"dothan",t:"At Dothan the brothers throw Joseph into an empty pit, then sell him for twenty shekels of silver to traders on their way from Gilead to Egypt",at:"37:17"},
 {id:"mourns",p:"hebron",t:"The brothers bring the bloodied robe; Jacob tears his clothes and mourns: “I shall go down to Sheol to my son, mourning”",at:"37:14"},
 {id:"potiphar",p:"egyptcourt",t:"Joseph is sold to Potiphar, captain of Pharaoh's guard; the LORD is with him and he runs Potiphar's house"},
 {id:"prison",p:"egyptcourt",t:"Falsely accused by Potiphar's wife, Joseph is put in the king's prison, where the LORD gives him favor",at:"39:1"},
 {id:"dreams2",p:"egyptcourt",t:"He interprets the dreams of the cupbearer and the baker; the cupbearer forgets him for two years"},
 {id:"isaacdies",p:"mamre",t:"Jacob comes home to his father Isaac at Mamre, at Kiriath-arba (Hebron). Isaac dies at 180, and Esau and Jacob bury him",n:"Told in 35:27–29, before Joseph's story, but by the ages in Genesis Isaac died about twelve years after Joseph was sold."},
 {id:"pharaoh",p:"egyptcourt",t:"At 30 Joseph interprets Pharaoh's dreams — seven years of plenty, seven of famine. Pharaoh sets him over all Egypt and gives him Asenath, daughter of Potiphera priest of On",m:["on"]},
 {id:"plenty",p:"egyptcourt",t:"Joseph stores grain in the cities; Manasseh and Ephraim are born; the famine comes on all lands"},
 {id:"sendsons",p:"hebron",t:"Famine in Canaan: Jacob sends ten sons to buy grain in Egypt but keeps Benjamin at home",n:"Place not named; Jacob was living in the valley of Hebron (37:14).",at:"37:14"},
 {id:"brothers1",p:"egyptcourt",t:"His brothers bow down before Joseph; he knows them, but they do not know him. Simeon is held; the silver is found in their sacks"},
 {id:"brothers2",p:"egyptcourt",t:"Benjamin comes; the silver cup; Judah offers himself. “I am Joseph … God sent me before you to preserve life”"},
 {id:"alive",p:"hebron",t:"“Joseph is still alive, and he is ruler over all the land of Egypt.” Jacob's spirit revives: “I will go and see him before I die”",at:"37:14"},
 {id:"beersheba3",p:"beersheba",t:"Israel sets out with all he has and offers sacrifices at Beersheba. God speaks in a vision: “Do not be afraid to go down to Egypt”"},
 {id:"goshenmeet",p:"goshen",t:"Judah goes ahead to Goshen. Joseph rides out to meet his father, falls on his neck and weeps a long time"},
 {id:"beforepharaoh",p:"egyptcourt",t:"Jacob, 130, stands before Pharaoh and blesses him; the family is settled in the best of the land, the land of Rameses",m:["goshen"]},
 {id:"famine",p:"egyptcourt",t:"Through the famine Joseph buys the land of Egypt for Pharaoh and sets the tax of one fifth"},
 {id:"oath2",p:"goshen",t:"Israel settles in Goshen and multiplies. Jacob, 147, makes Joseph swear: “Bury me with my fathers”"},
 {id:"ephraim",p:"goshen",t:"Jacob, ill, blesses Joseph's sons, crossing his hands to put Ephraim, the younger, before Manasseh",m:["bethel","bethlehem","shechem"],at:"47:27"},
 {id:"blessings",p:"goshen",t:"Jacob blesses his twelve sons — “the scepter shall not depart from Judah” — charges them to bury him at Machpelah, and dies",at:"47:27"},
 {id:"atad",p:"atad",t:"Jacob is embalmed and mourned seventy days. A great company of Egyptians and Jacob's family goes up; seven days of mourning at the threshing floor of Atad, beyond the Jordan — Abel-mizraim",n:"Why the procession went “beyond the Jordan” is not said."},
 {id:"jacobburied",p:"machpelah",t:"His sons bury Jacob in the cave of Machpelah, then Joseph returns to Egypt"},
 {id:"forgive",p:"egyptcourt",t:"His brothers fear revenge. Joseph weeps: “You meant evil against me, but God meant it for good”",at:"39:1"},
 {id:"josephdies",p:"egyptcourt",t:"Joseph dies at 110: “God will surely visit you … you shall carry up my bones from here.” He is embalmed and placed in a coffin in Egypt"},
 /* ---- Afterward (other Scripture) ---- */
 {id:"bones",p:"shechem",t:"At the Exodus Moses takes Joseph's bones; they are buried at Shechem, in the land Jacob bought from the sons of Hamor",n:"Other Scripture: Exodus 13:19; Joshua 24:32."}
];

/* each person's own passages, in Genesis order: [reference, event id, {p: other place}] */
const TRACKS = {
 noah:[
  ["6:9-8:5","flood"],["8:6-9:17","covenantbow"],["9:18-29","vineyard"],["10:1-32","nations"],["11:1-9","babel"]
 ],
 abraham:[
  ["11:27-30","ur"],["11:31-32","toharan"],["12:1-5","call"],["12:6-7","moreh"],["12:8","bethelai"],["12:9","negev"],
  ["12:10-20","egypt"],["13:1-4","return"],["13:5-13","lot"],["13:14-17","promise"],["13:18","mamre"],
  ["14:1-14","dan"],["14:15-16","hobah"],["14:17-24","salem"],["15:1-21","covenant"],["16:1-16","hagar"],
  ["17:1-27","circumcision"],["18:1-15","visitors"],["18:16-33","intercede"],["19:27-29","sodom"],["20:1-18","gerar"],
  ["21:1-7","isaacborn"],["21:8-21","hagar2"],["21:22-34","oath"],["22:1-18","moriah"],["22:19","backbs"],
  ["23:1-20","sarah"],["24:1-9","servant"],["25:1-10","abrahamdies"]
 ],
 isaac:[
  ["21:1-7","isaacborn"],["22:1-18","moriah"],["24:62-67","rebekah"],["25:9-11","abrahamdies"],["25:19-26","twins"],
  ["26:1-11","gerar2"],["26:12-21","wells"],["26:22","rehoboth"],["26:23-33","bsoath"],["27:1-40","blessing"],
  ["28:1-5","sendjacob"],["35:27-29","isaacdies"]
 ],
 jacob:[
  ["25:19-26","twins"],["25:27-34","birthright"],["27:1-40","blessing"],["27:41-28:5","sendjacob"],["28:10-22","bethel1"],
  ["29:1-14","well"],["29:15-30","marriages"],["29:31-30:21","children"],["30:22-24","josephborn"],["30:25-43","flocks"],
  ["31:1-21","flight"],["31:22-55","galeed"],["32:1-21","mahanaim"],["32:22-32","peniel"],["33:1-16","esau"],
  ["33:17","succoth"],["33:18-34:31","shechem"],["35:1-15","bethel2"],["35:16-20","rachel"],["35:21-26","migdaleder"],
  ["35:27-29","isaacdies"],["37:1-11","dreams"],["37:31-35","mourns"],["42:1-5","sendsons"],["45:25-28","alive"],
  ["46:1-7","beersheba3"],["46:28-34","goshenmeet"],["47:1-12","beforepharaoh"],["47:27-31","oath2"],["48:1-22","ephraim"],
  ["49:1-33","blessings"],["50:1-11","atad"],["50:12-14","jacobburied"]
 ],
 joseph:[
  ["30:22-24","josephborn"],["31:17-21","flight"],["33:1-7","esau"],["37:1-11","dreams"],["37:12-17","search"],
  ["37:18-28","sold"],["39:1-6","potiphar"],["39:7-23","prison"],["40:1-23","dreams2"],["41:1-45","pharaoh"],
  ["41:46-57","plenty"],["42:6-38","brothers1"],["43:1-45:15","brothers2"],["46:28-34","goshenmeet"],["47:1-12","beforepharaoh"],
  ["47:13-26","famine"],["48:1-22","ephraim"],["50:7-11","atad"],["50:12-14","jacobburied"],["50:15-21","forgive"],
  ["50:22-26","josephdies"]
 ]
};

/* other Scripture about these events: [reference, event id, what it says] */
const OTHER = [
 ["Matthew 24:37-39","flood","As in the days of Noah: they did not know until the flood came"],
 ["Luke 17:26-27","flood","As it was in the days of Noah"],
 ["Hebrews 11:7","flood","By faith Noah built an ark to save his household"],
 ["1 Peter 3:20","flood","Eight persons brought safely through water"],
 ["2 Peter 2:5","flood","Noah, a herald of righteousness"],
 ["Isaiah 54:9","covenantbow","“As I swore that the waters of Noah should no more go over the earth”"],
 ["Ezekiel 14:14","covenantbow","Noah, Daniel and Job, named for their righteousness"],
 ["1 Chronicles 1:10","nations","Nimrod, the first mighty man on earth"],
 ["Micah 5:6","nations","“The land of Nimrod”"],
 ["Joshua 24:2-3","ur","Terah lived beyond the River and served other gods; God took Abraham from there"],
 ["Nehemiah 9:7","ur","“You chose Abram and brought him out of Ur of the Chaldeans”"],
 ["Acts 7:2-3","ur","God appeared to Abraham in Mesopotamia, before he lived in Haran"],
 ["Acts 7:4","toharan","He lived in Haran; after his father died, God moved him to this land"],
 ["Hebrews 11:8-10","call","By faith Abraham obeyed and went out, not knowing where he was going"],
 ["Isaiah 51:2","call","“Look to Abraham your father … he was but one when I called him”"],
 ["Galatians 3:16","moreh","“And to your offspring”, who is Christ"],
 ["Psalm 110:4","salem","“A priest forever after the order of Melchizedek”"],
 ["Psalm 76:2","salem","“His abode has been established in Salem, his dwelling place in Zion”"],
 ["Hebrews 7:1-10","salem","Melchizedek, king of Salem, “king of peace”"],
 ["Romans 4:3","covenant","“Abraham believed God, and it was counted to him as righteousness”"],
 ["Galatians 3:6-9","covenant","Those of faith are blessed along with Abraham"],
 ["James 2:23","covenant","Abraham was called a friend of God"],
 ["Galatians 4:22-25","hagar","Hagar stands for Mount Sinai in Arabia"],
 ["Romans 4:9-12","circumcision","Counted righteous before he was circumcised"],
 ["Hebrews 13:2","visitors","Some have entertained angels unawares"],
 ["Luke 17:28-32","sodom","“Remember Lot's wife”"],
 ["2 Peter 2:6-8","sodom","Sodom and Gomorrah turned to ashes; righteous Lot rescued"],
 ["Jude 7","sodom","Sodom and Gomorrah, an example"],
 ["Romans 9:7-9","isaacborn","“Through Isaac shall your offspring be named”"],
 ["Hebrews 11:11-12","isaacborn","By faith Sarah received power to conceive"],
 ["Galatians 4:28-30","hagar2","“Cast out the slave woman and her son” — children of promise, like Isaac"],
 ["2 Chronicles 3:1","moriah","Solomon builds the house of the LORD on Mount Moriah"],
 ["Hebrews 11:17-19","moriah","He considered that God was able even to raise him from the dead"],
 ["James 2:21-22","moriah","Abraham's faith completed by his works when he offered up Isaac"],
 ["Hebrews 11:13-16","sarah","They died in faith, strangers and exiles on the earth"],
 ["Malachi 1:2-3","twins","“I have loved Jacob”"],
 ["Romans 9:10-13","twins","“The older will serve the younger”"],
 ["Hebrews 12:16-17","birthright","Esau sold his birthright for a single meal"],
 ["Hebrews 11:20","blessing","By faith Isaac invoked future blessings on Jacob and Esau"],
 ["John 1:51","bethel1","Angels ascending and descending on the Son of Man"],
 ["Hosea 12:12","marriages","Jacob fled to the land of Aram; Israel served for a wife"],
 ["Hosea 12:3-4","peniel","He strove with the angel and prevailed; he found God at Bethel"],
 ["John 4:5-12","shechem","Jacob's well at Sychar, near the field Jacob gave to Joseph; the woman: our father Jacob gave us the well"],
 ["1 Samuel 10:2","rachel","Rachel's tomb in the territory of Benjamin, at Zelzah"],
 ["Jeremiah 31:15","rachel","“Rachel is weeping for her children”"],
 ["Matthew 2:18","rachel","Rachel weeping, fulfilled at Bethlehem"],
 ["Psalm 105:17","sold","Joseph, sold as a slave"],
 ["Acts 7:9","sold","The patriarchs, jealous of Joseph, sold him into Egypt; but God was with him"],
 ["Psalm 105:18-19","prison","His feet were hurt with fetters"],
 ["Psalm 105:20-22","pharaoh","The king made him lord of his house"],
 ["Acts 7:10","pharaoh","God gave him favor and wisdom before Pharaoh"],
 ["Acts 7:11-12","sendsons","Famine; Jacob heard that there was grain in Egypt"],
 ["Acts 7:13","brothers2","On the second visit Joseph made himself known to his brothers"],
 ["Acts 7:14-15","goshenmeet","Joseph called Jacob and all his kindred, seventy-five persons (the Greek Old Testament count)"],
 ["Psalm 105:23","beforepharaoh","Israel came to Egypt; Jacob sojourned in the land of Ham"],
 ["Hebrews 11:21","ephraim","By faith Jacob, when dying, blessed each of the sons of Joseph"],
 ["Hebrews 7:14","blessings","Our Lord was descended from Judah"],
 ["Revelation 5:5","blessings","“The Lion of the tribe of Judah has conquered”"],
 ["Acts 7:15-16","jacobburied","Jacob and the fathers were carried back to Shechem (Stephen's summary)"],
 ["Hebrews 11:22","josephdies","By faith Joseph gave directions concerning his bones"],
 ["Exodus 13:19","bones","Moses takes the bones of Joseph out of Egypt"],
 ["Joshua 24:32","bones","Joseph's bones buried at Shechem, in the land Jacob bought"],
 ["Acts 7:8","circumcision","He gave him the covenant of circumcision; Abraham fathered Isaac, Isaac Jacob, and Jacob the twelve patriarchs"],
 ["1 Peter 3:6","visitors","Sarah obeyed Abraham, calling him lord (Genesis 18:12)"],
 ["Hebrews 6:13-15","moriah","God swore by himself to Abraham: I will surely bless you and multiply you (Genesis 22:16-17)"],
 ["Psalm 105:8-11","covenant","The covenant he made with Abraham, his oath to Isaac, confirmed to Jacob as an everlasting covenant"],
 ["Joshua 24:4","beersheba3","To Isaac I gave Jacob and Esau; Jacob and his sons went down to Egypt"],
 ["Exodus 1:6-8","josephdies","Joseph died, and all his brothers; a new king arose who did not know Joseph"]
];

/* ============================================================
   DATES — [year, "when" phrase]. Years use the same scale as the Jesus map: BC(n) = the start of the year n BC; the fraction added is the time of year.
   Default (“long sojourn”): the ages in the Hebrew text, counted back from the Exodus c. 1446 BC (1 Kings 6:1)
   with 430 years in Egypt (Exodus 12:40): Abraham born 2166 BC, Jacob enters Egypt 1876 BC.
   The flood: 290 years of the Genesis 11 genealogy before Abram's birth, +2 → 2458 BC.
   ============================================================ */
const BC = n => 1 - n;   // the start of the year n BC: BC(n)+0.0 … +0.99 runs through that year
const DATES = {
 flood:[BC(2458),"Noah 600 (7:6)"], covenantbow:[BC(2457),"a year after the flood began"], vineyard:[BC(2400),"after the flood"],
 nations:[BC(2350),"the generations after the flood"], babel:[BC(2300),"in the days of Peleg (10:25)"],
 ur:[BC(2100),"Abram in Ur"], toharan:[BC(2095),""], call:[BC(2091),"Abram 75 (12:4)"], moreh:[BC(2091)+0.3,""],
 bethelai:[BC(2091)+0.5,""], negev:[BC(2091)+0.7,""], egypt:[BC(2090),"a famine"], return:[BC(2089),""],
 lot:[BC(2089)+0.3,""], promise:[BC(2089)+0.5,""], mamre:[BC(2089)+0.7,""], dan:[BC(2084),""], hobah:[BC(2084)+0.1,""],
 salem:[BC(2084)+0.2,""], covenant:[BC(2083),""], hagar:[BC(2081),"ten years in Canaan (16:3); Ishmael born, Abram 86"],
 circumcision:[BC(2067),"Abraham 99 (17:1)"], visitors:[BC(2067)+0.2,""], intercede:[BC(2067)+0.3,""], sodom:[BC(2067)+0.4,""],
 gerar:[BC(2067)+0.6,""], isaacborn:[BC(2066),"Abraham 100 (21:5)"], hagar2:[BC(2063),"Isaac weaned"], oath:[BC(2062),""],
 moriah:[BC(2045),"Isaac a young man"], backbs:[BC(2045)+0.1,""], sarah:[BC(2029),"Sarah 127 (23:1)"],
 servant:[BC(2026),""], rebekah:[BC(2026)+0.3,"Isaac 40 (25:20)"],
 twins:[BC(2006),"Isaac 60 (25:26)"], abrahamdies:[BC(1991),"Abraham 175 (25:7)"], birthright:[BC(1985),""],
 gerar2:[BC(1980),""], wells:[BC(1979),""], rehoboth:[BC(1978),""], bsoath:[BC(1977),""],
 blessing:[BC(1929),"Isaac old and blind"], sendjacob:[BC(1929)+0.2,""], bethel1:[BC(1929)+0.4,"Jacob about 77"],
 well:[BC(1929)+0.6,""], marriages:[BC(1922),"after seven years"], children:[BC(1921),""], josephborn:[BC(1915),""],
 flocks:[BC(1913),""], flight:[BC(1909),"after twenty years (31:38)"], galeed:[BC(1909)+0.1,""], mahanaim:[BC(1909)+0.2,""],
 peniel:[BC(1909)+0.3,""], esau:[BC(1909)+0.35,""], succoth:[BC(1908),""], shechem:[BC(1906),""], bethel2:[BC(1900),""],
 rachel:[BC(1899),""], migdaleder:[BC(1899)+0.2,""],
 dreams:[BC(1898),"Joseph 17 (37:2)"], search:[BC(1898)+0.3,""], sold:[BC(1898)+0.35,""], mourns:[BC(1898)+0.45,""],
 potiphar:[BC(1897),""], prison:[BC(1890),""], dreams2:[BC(1887),"two years before Pharaoh's dreams"],
 isaacdies:[BC(1886),"Isaac 180 (35:28)"], pharaoh:[BC(1885),"Joseph 30 (41:46)"], plenty:[BC(1884),"the seven years of plenty"],
 sendsons:[BC(1877),"the famine"], brothers1:[BC(1877)+0.3,""], brothers2:[BC(1876),"two years of famine (45:6)"],
 alive:[BC(1876)+0.3,""], beersheba3:[BC(1876)+0.4,""], goshenmeet:[BC(1876)+0.5,""], beforepharaoh:[BC(1876)+0.6,"Jacob 130 (47:9)"],
 famine:[BC(1874),""], oath2:[BC(1859),"Jacob 147 (47:28)"], ephraim:[BC(1859)+0.2,""], blessings:[BC(1859)+0.4,""],
 atad:[BC(1859)+0.6,"after seventy days of mourning"], jacobburied:[BC(1859)+0.7,""], forgive:[BC(1859)+0.8,""],
 josephdies:[BC(1805),"Joseph 110 (50:26)"],
 bones:[BC(1400),"after the Exodus and the conquest"]
};
/* The other reckoning (Dates section): the Greek Old Testament and Galatians 3:17 count the 430 years from
   Abraham, leaving about 215 years in Egypt, so everything from the flood to Joseph moves 215 years later. */
function DATE_ADJUST(hid, y, w, chron){ return [chron==='short' && hid!=='bones' ? y+215 : y, w]; }

/* periods used as headers in the All together list: [first event id, title] */
const PERIODS = [
 ["flood","Prologue: Noah to Babel"],
 ["ur","Abraham"],
 ["twins","Isaac and Jacob"],
 ["dreams","Joseph"],
 ["bones","Afterward (other Scripture)"]
];

/* timeline bands: most of the width for the patriarchs, a little for the prologue and afterward */
function TIMELINE(minY, maxY, chron){
  const s = chron==='short' ? 215 : 0, Y = n => BC(n)+s, segs=[], ticks=[];
  if(minY < Y(2170)) segs.push({a:Y(2470),b:Y(2170),f:.12,name:'Noah to Babel'});
  segs.push({a:Y(2170),b:Y(1995),f:.3,name:'Abraham'},{a:Y(1995),b:Y(1899),f:.24,name:'Isaac & Jacob'},{a:Y(1899),b:Y(1800),f:.24,name:'Joseph'});
  if(maxY > Y(1800)) segs.push({a:Y(1800),b:BC(1380),f:.08,name:'Afterward',ot:true});
  const lo = segs[0].a, hi = segs[segs.length-1].b;
  // ticks at round calendar years (every 100 years; the timeline drops any that would crowd)
  for(let yr=2500; yr>=1400; yr-=100){ const v=BC(yr)-0.5; if(v>=lo && v<=hi) ticks.push([v, yr+' BC']); }
  return {segs, ticks};
}

/* ============================================================
   GEOGRAPHY — coastlines, lakes, rivers, regions [lat, lon]
   ============================================================ */
const GEO = {
 sea:[
  // eastern Mediterranean
  [[30.80,28.20],[30.83,28.95],[31.20,29.90],[31.32,30.07],[31.45,30.36],[31.58,30.90],[31.52,31.84],[31.27,32.30],[31.07,32.60],[31.15,33.10],[31.13,33.80],[31.30,34.24],[31.52,34.43],[31.67,34.55],[32.05,34.75],[32.33,34.85],[32.50,34.89],[32.83,34.96],[32.92,35.07],[33.27,35.20],[33.56,35.37],[33.90,35.48],[34.12,35.64],[34.45,35.82],[34.90,35.87],[35.52,35.77],[35.85,35.83],[36.08,35.93],[36.60,36.17],[36.75,36.20],[36.77,35.78],[36.57,35.38],[36.80,34.63],[36.32,33.88],[36.02,32.80],[36.54,32.00],[36.77,31.39],[36.88,30.70],[36.60,30.56],[36.20,30.40],[36.20,29.64],[36.62,29.10],[36.70,28.80],[36.85,28.20]],
  // Persian Gulf (head)
  [[29.37,47.95],[29.62,48.20],[29.95,48.50],[30.10,48.80],[27.50,48.80],[28.42,48.50],[28.90,48.30],[29.20,48.05]],
  // Black Sea (southern shore)
  [[41.40,28.95],[41.25,29.10],[41.17,29.60],[41.12,30.30],[41.12,30.80],[41.28,31.42],[41.40,31.60]],
  [[41.40,36.15],[41.29,36.33],[41.13,37.29],[40.98,37.88],[40.92,38.39],[41.00,39.72],[41.02,40.52],[41.40,41.42]],
  // Gulfs of Suez and Aqaba
  [[29.97,32.55],[29.90,32.52],[29.60,32.38],[29.30,32.55],[29.00,32.68],[27.60,33.40],[27.60,33.80],[29.00,33.05],[29.40,32.80],[29.80,32.62]],
  [[29.55,34.96],[29.52,35.00],[29.20,34.95],[28.90,34.82],[27.60,34.60],[27.60,34.40],[28.90,34.64],[29.20,34.77],[29.48,34.89]]
 ],
 desert:[
  // Cyprus (land drawn over the sea while the terrain loads)
  [[35.10,32.28],[34.75,32.42],[34.67,33.04],[34.92,33.63],[34.96,34.08],[35.12,33.95],[35.70,34.59],[35.34,33.32],[35.20,32.90]]
 ],
 lakes:[
  [[32.905,35.622],[32.870,35.650],[32.815,35.648],[32.755,35.635],[32.712,35.590],[32.720,35.560],[32.770,35.546],[32.830,35.520],[32.872,35.548],[32.890,35.598]],
  [[31.770,35.535],[31.700,35.585],[31.500,35.585],[31.330,35.565],[31.250,35.490],[31.150,35.480],[31.040,35.440],[31.150,35.395],[31.350,35.395],[31.550,35.420],[31.720,35.480]],
  [[38.98,42.75],[38.90,43.20],[38.75,43.45],[38.45,43.30],[38.40,42.95],[38.55,42.50],[38.70,42.30],[38.85,42.40]],
  [[38.25,45.35],[38.10,45.85],[37.55,45.95],[37.15,45.70],[37.30,45.30],[37.80,45.20]]
 ],
 rivers:{
  euphrates:[[38.80,38.75],[38.45,38.75],[38.10,38.60],[37.75,38.45],[37.48,38.32],[37.03,37.98],[36.82,38.01],[36.38,38.18],[36.00,38.30],[35.86,38.57],[35.95,39.01],[35.68,39.60],[35.34,40.14],[35.02,40.45],[34.68,40.78],[34.45,40.92],[34.40,41.50],[34.47,41.98],[34.13,42.38],[33.64,42.83],[33.42,43.30],[33.35,43.78],[33.10,44.10],[32.78,44.29],[32.54,44.42],[32.03,44.40],[31.75,44.85],[31.31,45.28],[31.15,45.80],[31.04,46.26],[30.95,46.60],[31.00,47.43]],
  shatt:[[31.00,47.43],[30.50,47.82],[30.20,48.20],[29.97,48.50]],
  tigris:[[38.48,39.40],[37.91,40.24],[37.85,40.90],[37.71,41.41],[37.33,42.19],[37.05,42.40],[36.60,42.90],[36.34,43.13],[35.95,43.30],[35.46,43.26],[34.93,43.49],[34.60,43.68],[34.20,43.87],[33.70,44.20],[33.33,44.39],[33.10,44.60],[32.90,45.10],[32.50,45.82],[32.10,46.60],[31.84,47.15],[31.40,47.35],[31.00,47.43]],
  balikh:[[36.95,38.95],[36.80,39.05],[36.60,39.05],[36.30,39.08],[36.00,39.05],[35.92,39.00]],
  khabur:[[36.85,40.07],[36.75,40.35],[36.50,40.75],[36.20,40.75],[35.80,40.65],[35.40,40.50],[35.15,40.43]],
  jordanUpper:[[33.25,35.69],[33.20,35.645],[33.15,35.62],[33.115,35.61]],
  jordanMid:[[33.055,35.615],[33.00,35.628],[32.95,35.635],[32.905,35.623]],
  jordanLower:[[32.709,35.573],[32.66,35.568],[32.62,35.563],[32.55,35.558],[32.47,35.566],[32.40,35.553],[32.32,35.562],[32.25,35.545],[32.17,35.540],[32.10,35.535],[32.03,35.525],[31.95,35.535],[31.88,35.545],[31.82,35.555],[31.77,35.555]],
  jabbok:[[32.10,35.535],[32.15,35.62],[32.20,35.72],[32.18,35.85],[32.08,35.95],[31.97,35.97]],
  nile:[[28.0,30.80],[28.6,30.85],[29.0,31.05],[29.5,31.2],[30.05,31.23],[30.2,31.15]],
  rosetta:[[30.2,31.15],[30.5,30.95],[30.8,30.75],[31.1,30.50],[31.45,30.36]],
  damietta:[[30.2,31.15],[30.5,31.2],[30.8,31.35],[31.1,31.55],[31.3,31.7],[31.52,31.84]],
  pelusiac:[[30.2,31.15],[30.45,31.45],[30.70,31.75],[30.85,32.05],[31.04,32.55]]
 },
 regions:[
  ["Canaan","#d9b36c",[[33.56,35.37],[33.30,35.65],[33.00,35.62],[32.60,35.56],[32.00,35.52],[31.75,35.55],[31.20,35.45],[30.95,35.40],[31.10,34.80],[31.35,34.55],[31.52,34.43],[31.67,34.55],[32.05,34.75],[32.50,34.89],[32.83,34.96],[33.27,35.20]]],
  ["Goshen","#8fbf7a",[[30.85,31.55],[30.75,32.05],[30.55,32.25],[30.42,31.95],[30.45,31.55],[30.65,31.45]]],
  ["Paddan-aram","#c9a3d6",[[37.20,38.60],[37.15,39.60],[36.60,39.80],[36.30,39.40],[36.40,38.60],[36.80,38.30]]],
  ["Shinar","#e0b08a",[[33.40,43.60],[33.20,44.60],[32.40,45.60],[31.30,46.60],[30.70,46.50],[30.90,45.60],[31.80,44.60],[32.80,43.90]]]
 ]
};

/* label: [text, lat, lon, size] */
const REGION_LABELS = [
 ["CANAAN",31.95,35.02,1.2],["EGYPT",29.55,30.95,1.5],["SINAI",29.40,33.70,1.2],["PADDAN-ARAM",36.45,39.95,0.95],
 ["ARAM",34.40,37.40,1.1],["MESOPOTAMIA",35.40,41.60,1.3],["SHINAR (BABYLONIA)",32.25,45.35,1.0],["ASSHUR",35.75,43.75,0.9],
 ["URARTU (ARARAT)",39.25,42.60,1.1],["EDOM (SEIR)",30.35,35.70,0.85],["GILEAD",32.40,36.05,0.8],["ARABIAN DESERT",31.30,40.60,1.3],
 ["ANATOLIA",38.80,34.40,1.2],["LAND OF THE PHILISTINES",31.42,34.40,0.6]
];
/* feature labels: [text, lat, lon, size, class, minZoom, rotation] */
const FEATURE_LABELS = [
 ["Mediterranean Sea",33.10,32.60,1.5,"sea",0,0],["(The Great Sea)",32.90,32.60,1.0,"sea",0,0],
 ["Persian Gulf",29.20,48.40,0.9,"sea",0,-40],["Black Sea",41.25,39.90,0.9,"sea",0,0],
 ["Gulf of Suez",29.45,32.66,0.8,"sea",0,-55],["Gulf of Aqaba",28.95,34.72,0.8,"sea",0,-70],
 ["Euphrates",34.30,41.40,0.9,"lake",0,-5],["Tigris",35.10,43.55,0.85,"lake",0,-75],["Nile",29.20,31.25,0.9,"lake",0,-80],
 ["Balikh R.",36.35,39.15,0.6,"lake",250,-85],["Khabur R.",36.10,40.85,0.6,"lake",250,-70],
 ["Lake Van",38.65,42.90,0.8,"lake",0,0],["Lake Urmia",37.70,45.55,0.7,"lake",0,-70],
 ["Sea of Galilee (Kinneret)",32.82,35.60,0.7,"lake",500,0],["Dead Sea (Salt Sea)",31.50,35.49,0.8,"lake",250,-75],
 ["Jordan River",32.25,35.585,0.75,"lake",350,-85],["Jabbok R.",32.21,35.80,0.6,"lake",700,0],
 ["Negev",30.70,34.85,0.9,"plain",250,0],["Wadi Tumilat",30.55,32.05,0.6,"plain",600,0]
];

/* ============================================================
   ROADS — ancient routes (best guesses); points are place ids or [lat, lon]
   ============================================================ */
const ROADS = [
 {name:"Lower Euphrates road (Ur to Babylon)",kind:"road",note:"Along the Euphrates through the old cities of Sumer.",pts:["ur",[31.15,45.95],"erech",[31.60,45.40],"nippur",[32.33,44.85],"babel"]},
 {name:"Euphrates road (Babylon to Mari)",kind:"road",note:"Up the Euphrates past Sippar and Hit.",pts:["babel",[32.78,44.29],"sippar",[33.35,43.78],[33.42,43.30],[33.64,42.83],[34.13,42.38],[34.47,41.98],[34.42,41.40],[34.45,40.92],"mari"]},
 {name:"Euphrates road (Mari to the Balikh)",kind:"road",note:"The great bend of the Euphrates.",pts:["mari",[34.92,40.57],[35.34,40.14],[35.68,39.60],[35.95,39.05]]},
 {name:"Balikh valley road (to Haran)",kind:"road",note:"North up the Balikh to Haran.",pts:[[35.95,39.05],[36.30,39.08],[36.60,39.05],"haran"]},
 {name:"Haran to Carchemish",kind:"road",note:"West to the Euphrates crossing.",pts:["haran",[36.95,38.55],"carchemish"]},
 {name:"Syrian road (Carchemish to Damascus)",kind:"road",note:"The caravan road south through Aleppo, Ebla and Qatna.",pts:["carchemish",[36.50,37.60],"aleppo",[35.98,36.95],"ebla",[35.13,36.75],"qatna",[34.73,36.72],[34.30,36.65],[34.02,36.73],[33.75,36.55],"damascus"]},
 {name:"Upper Mesopotamian road (Haran to Nineveh)",kind:"road",note:"East along the foot of the hills.",pts:["haran",[36.85,40.07],[36.65,41.00],[36.55,42.00],[36.40,42.60],"nineveh"]},
 {name:"Tigris road (Nineveh to Babylon)",kind:"road",note:"Down the Tigris, then across to the Euphrates.",pts:["nineveh","calah",[35.46,43.26],[34.60,43.68],[34.20,43.87],[33.33,44.39],"sippar"]},
 {name:"Highland route (Urartu to the Tigris)",kind:"track",note:"From the Ararat plain round Lake Van and down to Nineveh.",pts:["ararat",[39.7041,44.2962],[39.7048,44.2999],[39.7062,44.2962],[39.7062,44.2934],[39.7077,44.2952],[39.707,44.2915],[39.7098,44.2934],[39.7098,44.2896],[39.712,44.2868],[39.7106,44.285],[39.712,44.285],[39.7113,44.284],[39.7135,44.2859],[39.7149,44.2896],[39.7149,44.2868],[39.7164,44.2906],[39.7164,44.2887],[39.7178,44.2906],[39.7178,44.2887],[39.72,44.2943],[39.7214,44.2924],[39.7229,44.2934],[39.7229,44.2915],[39.7236,44.2924],[39.7236,44.2896],[39.7214,44.284],[39.7229,44.285],[39.7207,44.2794],[39.7221,44.2813],[39.7214,44.2775],[39.7229,44.2794],[39.7214,44.2757],[39.7192,44.2738],[39.7214,44.2738],[39.7236,44.2757],[39.7221,44.2729],[39.725,44.2747],[39.7272,44.2747],[39.7272,44.2729],[39.7315,44.2757],[39.7301,44.2719],[39.7308,44.2663],[39.7294,44.2654],[39.7301,44.2645],[39.7265,44.2636],[39.7258,44.258],[39.7243,44.2552],[39.725,44.2542],[39.7214,44.2514],[39.7207,44.2477],[39.7178,44.2459],[39.7164,44.2468],[39.7149,44.2431],[39.7113,44.2421],[39.712,44.2403],[39.7084,44.2393],[39.7048,44.2328],[39.7012,44.2319],[39.6976,44.2291],[39.6939,44.2244],[39.6911,44.217],[39.6882,44.2142],[39.6831,44.2142],[39.6773,44.2179],[39.678,44.216],[39.6744,44.2188],[39.6744,44.2179],[39.6708,44.2226],[39.6708,44.2216],[39.6679,44.2244],[39.6679,44.2226],[39.6672,44.2235],[39.6672,44.2226],[39.6665,44.2235],[39.6665,44.2216],[39.6658,44.2226],[39.6658,44.2198],[39.6636,44.2216],[39.6614,44.2216],[39.6629,44.2188],[39.6629,44.2179],[39.6607,44.2198],[39.6614,44.216],[39.6585,44.2188],[39.6556,44.2188],[39.6542,44.2179],[39.6549,44.216],[39.6484,44.2133],[39.5942,44.1425],[39.5834,44.1248],[39.55,44.08],[39,43.76],[38.5,43.37],[38.05,43.95],[37.57,43.74],[37.14,42.68],"nineveh"]},
 {name:"Way of the Sea (Damascus to Hazor)",kind:"road",note:"South-west from Damascus across the Golan to Hazor.",pts:["damascus",[33.30,36.02],[33.15,35.86],[33.05,35.72],[33.02,35.62],"hazor"]},
 {name:"Damascus to Dan",kind:"road",note:"By the springs of the Jordan below Mount Hermon.",pts:[[33.30,36.02],[33.33,35.85],[33.25,35.70],"dan",[33.10,35.60],"hazor"]},
 {name:"Jordan Valley road",kind:"road",note:"Down the valley from Hazor to Jericho.",pts:["hazor",[32.87,35.54],[32.8398,35.5162],[32.8308,35.5143],[32.8102,35.5337],[32.7815,35.5472],[32.7535,35.5676],[32.6886,35.5773],[32.6738,35.5715],[32.6376,35.5705],[32.6072,35.5579],[32.5735,35.5579],[32.5316,35.5337],[32.5184,35.5133],"bethshan",[32.33,35.56],[32.1,35.53],[31.95,35.5],"jericho"]},
 {name:"Jezreel and Dothan road",kind:"road",note:"From the Jordan Valley over the Dothan pass to Shechem.",pts:["bethshan",[32.53,35.4],[32.5268,35.3691],[32.5116,35.3581],[32.46,35.3],"dothan",[32.3,35.27],[32.2776,35.2764],[32.2501,35.2958],[32.2386,35.2991],[32.2234,35.2949],"shechem"]},
 {name:"Dothan to the coast (the traders' road to Egypt)",kind:"road",note:"The route of the traders from Gilead to Egypt (37:25).",pts:["dothan",[32.43,35.10],[32.40,34.98],[32.25,34.95],"aphek"]},
 {name:"Coastal road (Aphek to Gaza)",kind:"road",note:"Through the coastal plain.",pts:["aphek",[31.85,34.75],[31.75,34.65],"ashkelon","gaza"]},
 {name:"Way of the Philistines (Gaza to Egypt)",kind:"road",note:"Along the north Sinai coast to Egypt's frontier.",pts:["gaza",[31.29,34.25],[31.1751,33.9716],[31.1751,33.9471],[31.1498,33.8882],[31.1498,33.8513],[31.13,33.8],[31.1272,33.7553],[31.0946,33.6796],[31.0932,33.4287],[31.0783,33.394],[31.0715,33.2615],[31.0362,33.1794],[31.07,33.1],[30.95,32.6],"sile",[30.8301,32.358],[30.8246,32.3208],[30.8224,32.2039],[30.8102,32.1551],[30.8102,32.0241],[30.7947,31.9727],"avaris"]},
 {name:"Delta road (Avaris to On and Memphis)",kind:"road",note:"Up the eastern Delta.",pts:["avaris",[30.57,31.51],"on","egyptcourt"]},
 {name:"Wadi Tumilat (Goshen)",kind:"road",note:"The valley through Goshen from the desert frontier to the Delta.",pts:[[30.58,32.27],"goshen",[30.57,31.51]]},
 {name:"Way of Shur",kind:"road",note:"From Beersheba across northern Sinai to Egypt (16:7; 20:1).",pts:["beersheba",[30.96,34.42],[30.75,33.65],[30.62,32.95],[30.58,32.27]]},
 {name:"Gaza to Gerar and Beersheba",kind:"road",note:"Inland from the coast across the western Negev.",pts:["gaza","gerar",[31.30,34.73],"beersheba"]},
 {name:"Ridge route (Way of the Patriarchs)",kind:"road",note:"Along the watershed of the hill country: Shechem, Bethel, Salem, Bethlehem, Hebron, Beersheba.",pts:["shechem",[32.12,35.27],"shiloh",[31.98,35.24],"bethel",[31.85,35.22],"salem","rachelstomb","bethlehem",[31.62,35.13],"mamre","hebron",[31.40,35.00],[31.30,34.92],"beersheba"]},
 {name:"Bethel to Ai and Jericho",kind:"track",note:"Down from the ridge to the Jordan Valley.",pts:["bethel","bethelai","ai",[31.88,35.35],[31.8687,35.3793],[31.8637,35.4181],[31.8637,35.4299],[31.8701,35.4358],"jericho"]},
 {name:"Jericho to Jerusalem",kind:"road",note:"The steep ascent through the wilderness.",pts:["jericho",[31.84,35.39],[31.80,35.30],"salem"]},
 {name:"Negev tracks (Beersheba to Kadesh)",kind:"track",note:"South-west through the Negev wells.",pts:["beersheba",[31.12,34.73],"rehoboth",[30.90,34.55],"beerlahairoi","kadesh"]},
 {name:"Wadi Far'ah (Jordan ford to Shechem)",kind:"road",note:"From the ford at Adam up the Wadi Far'ah to Tirzah and Shechem.",pts:["succoth",[32.1,35.55],[32.2,35.43],"tirzah",[32.2818,35.3017],[32.2681,35.306],[32.2572,35.2984],[32.2478,35.3034],[32.2334,35.3034],[32.2189,35.2924],"shechem"]},
 {name:"Jabbok road",kind:"road",note:"Along the Jabbok from Succoth up to Mahanaim and Peniel.",pts:["succoth",[32.193,35.6349],[32.188,35.6467],[32.1887,35.651],[32.1866,35.6484],[32.1873,35.651],[32.1859,35.6501],[32.1859,35.6535],[32.1808,35.6594],"mahanaim",[32.1881,35.674],[32.1867,35.6774],[32.1824,35.6765],"penuel"]},
 {name:"King's Highway (Damascus to Gilead)",kind:"road",note:"The Transjordan highway south from Damascus to the hill country of Gilead.",pts:["damascus",[33.3,36.27],[33,36.2],[32.62,36.1],[32.55,35.98],"galeed",[32.25,35.8],[32.2347,35.7857],[32.2231,35.7586],[32.2238,35.7501],[32.1934,35.6909],[32.192,35.6951],[32.1862,35.696],"penuel"]},
 {name:"King's Highway (Gilead to Edom)",kind:"road",note:"South along the Transjordan plateau.",pts:["penuel",[32.1849,35.706],[32.1812,35.7196],[32.1494,35.7577],[32.1458,35.7764],[32.1328,35.7891],[32.1212,35.7874],[32.0887,35.8146],[32.0829,35.8299],[32.06,35.85],"rabbah",[31.72,35.8],[31.6528,35.7984],[31.6275,35.7875],[31.5032,35.7908],[31.4758,35.7807],[31.4736,35.7841],[31.47,35.78],[31.463,35.8064],[31.437,35.819],[31.4045,35.8215],[31.3915,35.8122],[31.3828,35.8139],[31.3684,35.8089],[31.2267,35.7215],[31.2087,35.703],[31.18,35.7],[31.0186,35.7018],[31.0035,35.7106],[30.9938,35.6993],[30.9766,35.7168],[30.9475,35.7118],[30.7814,35.6244],[30.7479,35.6194],[30.73,35.6]]}
];
const BOAT_ARRIVALS = [], LAKESIDE = [], WATER_WALK = {};

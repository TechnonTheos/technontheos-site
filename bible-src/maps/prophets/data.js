/* ============================================================
   DATA — The Prophets: Gad and Nathan, Ahijah and the man of God, Amos, Isaiah, Micah, Haggai and Zechariah
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx | mtnctx | off | unk (location unknown: listed, not drawn)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   ============================================================ */
const PLACES = {
  jerusalem:["Jerusalem",31.7767,35.2345,"town",1,"The city of David and of the house of the LORD, where most of these prophets spoke to kings and people."],
  temple:["The house of the LORD (Araunah's threshing floor)",31.7781,35.2354,"site",1,"On Mount Moriah, where Gad sent David to build an altar on Araunah's threshing floor (2 Samuel 24:18), Solomon built the temple, Isaiah saw the Lord high and lifted up (Isaiah 6:1), and Haggai and Zechariah urged the rebuilding (Haggai 1:8)."],
  gihon:["Gihon spring",31.7733,35.2369,"water",2,"Nathan and Zadok anointed Solomon king here, while Adonijah feasted at En-rogel (1 Kings 1:38–45)."],
  upperpool:["Conduit of the upper pool",31.7805,35.2295,"site",2,"“On the highway to the Washer's Field”: Isaiah met King Ahaz here with his son Shear-jashub (Isaiah 7:3), and thirty years later the Rabshakeh stood at the same spot (36:2). Location debated: north-west of the city, as here, or by the Gihon spring."],
  bethel:["Bethel",31.9294,35.2397,"town",1,"Beitin, the royal sanctuary of the northern kingdom (Amos 7:13), where the man of God from Judah cried against Jeroboam's altar (1 Kings 13) and Amaziah the priest drove Amos away."],
  roadlion:["The road from Bethel (where the lion met the man of God)",31.905,35.215,"site",3,"“A lion met him on the road and killed him. And his body was thrown in the road, and the donkey stood beside it; the lion also stood beside the body” (1 Kings 13:24). The place is not named; the marker is on the road south from Bethel."],
  shiloh:["Shiloh",32.0556,35.2897,"town",1,"Khirbet Seilun, home of Ahijah the Shilonite (1 Kings 11:29; 14:2)."],
  samaria:["Samaria",32.2764,35.1975,"town",1,"Capital of the northern kingdom. Amos spoke to the “cows of Bashan, who are on the mountain of Samaria” (4:1); Micah saw its stones poured into the valley (1:6)."],
  tekoa:["Tekoa",31.6364,35.2153,"town",1,"Khirbet Tequ', on the edge of the wilderness 16 km south of Jerusalem: Amos was “among the shepherds of Tekoa” and a dresser of sycamore figs (Amos 1:1; 7:14)."],
  bethlehem:["Bethlehem Ephrathah",31.7047,35.2069,"town",1,"“But you, O Bethlehem Ephrathah, who are too little to be among the clans of Judah, from you shall come forth for me one who is to be ruler in Israel” (Micah 5:2)."],
  moresheth:["Moresheth-gath (perhaps Tell el-Judeideh)",31.632,34.905,"town",1,"Micah's home in the Shephelah, near Gath (Micah 1:1, 14; Jeremiah 26:18); usually Tell el-Judeideh, north-east of Mareshah."],
  lachish:["Lachish",31.5651,34.8486,"town",1,"“Harness the steeds to the chariots, inhabitants of Lachish; it was the beginning of sin to the daughter of Zion” (Micah 1:13). Sennacherib took it in 701 BC; the Rabshakeh came up from here to Jerusalem (Isaiah 36:2)."],
  ashdod:["Ashdod",31.7542,34.6603,"town",2,"Taken by Sargon's commander in 711 BC. For three years Isaiah walked naked and barefoot as a sign against trusting Egypt and Cush (Isaiah 20)."],
  gath:["Gath",31.7006,34.8456,"ctx",2,"“Tell it not in Gath” (Micah 1:10)."],
  mareshah:["Mareshah",31.5939,34.8986,"ctx",2,"“I will again bring a conqueror to you, inhabitants of Mareshah” (Micah 1:15)."],
  adullam:["Adullam",31.6497,34.9878,"ctx",2,"“The glory of Israel shall come to Adullam” (Micah 1:15), where David once hid."],
  achzib:["Achzib",31.68,34.93,"ctx",3,"“The houses of Achzib shall be a deceitful thing” (Micah 1:14); location uncertain."],
  hereth:["Forest of Hereth","","","unk",3,"“Do not remain in the stronghold; depart, and go into the land of Judah.” So David went into the forest of Hereth (1 Samuel 22:5); location unknown."],
  babylon:["Babylon",32.5422,44.4211,"off",2,"“Days are coming when all that is in your house … shall be carried to Babylon” (Isaiah 39:6). Off the map."],
  hebron:["Hebron",31.5248,35.102,"ctx",3,""],
  azekah:["Azekah",31.7008,34.9353,"ctx",3,""],
  libnah:["Libnah",31.6236,34.8706,"ctx",3,""],
  ramah:["Ramah",31.8521,35.231,"ctx",3,""],
  mizpah:["Mizpah",31.8853,35.2172,"ctx",3,""],
  shechem:["Shechem",32.2133,35.2819,"ctx",3,""],
  cityofdavid:["City of David",31.7735,35.2355,"ctx",3,""],
  kidron:["Brook Kidron",31.77,35.2385,"ctx",3,""],
  hinnom:["Valley of Ben-hinnom",31.7695,35.23,"ctx",3,""],
  secondquarter:["The Second Quarter",31.78,35.231,"ctx",3,"Huldah the prophetess lived here (2 Kings 22:14)."],
  beersheba:["Beersheba",31.2447,34.8406,"ctx",3,""]
};

/* NAMES — [Greek, Hebrew (Leningrad Codex), transliteration, meaning, source] */
const NAMES = {
  jerusalem:["Ἰερουσαλήμ","יְרוּשָׁלִַם","Yerushalayim","","OT"],
  temple:["","בֵּית יְהוָה · גֹּרֶן אֲרַוְנָה","Beit YHWH · Goren Aravnah","“the house of the LORD” · “Araunah's threshing floor”","OT"],
  gihon:["","גִּחוֹן","Giḥon","“gushing”","OT"],
  upperpool:["","תְּעָלַת הַבְּרֵכָה הָעֶלְיוֹנָה","Te'alat ha-Berekhah ha-Elyonah","“the conduit of the upper pool”","OT"],
  bethel:["","בֵּית־אֵל","Beit El","“house of God”","OT"],
  shiloh:["","שִׁילֹה","Shiloh","","OT"],
  samaria:["Σαμάρεια","שֹׁמְרוֹן","Shomron","“watch-mountain”","OT"],
  tekoa:["","תְּקוֹעַ","Teqoa","","OT"],
  bethlehem:["Βηθλέεμ","בֵּית לֶחֶם אֶפְרָתָה","Beit Leḥem Efratah","“house of bread”","OT"],
  moresheth:["","מוֹרֶשֶׁת גַּת","Moreshet Gat","“possession of Gath”","OT"],
  lachish:["","לָכִישׁ","Lakhish","","OT"],
  ashdod:["","אַשְׁדּוֹד","Ashdod","","OT"]
};

/* H — events in time order: {id, p, t, m: places mentioned, at: where the place is named, aside: no journey into it} */
const H = [
 {id:"gadhereth",p:"hereth",t:"David is in the stronghold of Mizpeh of Moab. The prophet Gad says: “Do not remain in the stronghold; depart, and go into the land of Judah.” So David departs and goes into the forest of Hereth"},
 {id:"covenant",p:"jerusalem",t:"David, settled in his house of cedar: “The ark of God dwells in a tent.” That night the word of the LORD comes to Nathan: “Would you build me a house to dwell in? … The LORD will make you a house … I will establish the throne of his kingdom forever”",at:"2 Samuel 5:6"},
 {id:"ewelamb",p:"jerusalem",t:"After Bathsheba and Uriah, the LORD sends Nathan to David with the story of the rich man who took the poor man's one little ewe lamb. “As the LORD lives, the man who has done this deserves to die!” — “You are the man!” David: “I have sinned against the LORD.” — “The LORD also has put away your sin; you shall not die”",at:"11:1"},
 {id:"census",p:"temple",t:"David's heart strikes him after the census. Gad, David's seer, brings the choice of three punishments; the plague stops at the threshing floor of Araunah the Jebusite. “Go up, raise an altar to the LORD.” — “I will not offer burnt offerings to the LORD my God that cost me nothing”"},
 {id:"anointing",p:"gihon",t:"Adonijah makes himself king. Nathan sends Bathsheba in to David and follows her in; David orders Solomon to ride on his mule down to Gihon. Zadok and Nathan anoint him there: “Long live King Solomon!”"},
 {id:"cloak",p:"jerusalem",start:1,t:"As Jeroboam goes out of Jerusalem, Ahijah the Shilonite, wearing a new garment, meets him in the open country, tears it into twelve pieces and gives him ten: “I am about to tear the kingdom from the hand of Solomon”",m:["shiloh"]},
 {id:"shemaiah",p:"jerusalem",t:"Rehoboam musters 180,000 men to fight Israel. The word of God comes to Shemaiah the man of God: “You shall not go up or fight against your relatives … for this thing is from me”"},
 {id:"altar",p:"bethel",t:"A man of God comes out of Judah by the word of the LORD to Bethel while Jeroboam stands by the altar: “O altar, altar … a son shall be born to the house of David, Josiah by name.” Jeroboam's hand dries up and the altar splits. He refuses the king's bread: “You shall neither eat bread nor drink water, nor return by the way that you came”"},
 {id:"oldprophet",p:"bethel",t:"An old prophet who lives in Bethel saddles his donkey, finds the man of God sitting under an oak, and lies to him: “An angel spoke to me … Bring him back.” At the table the word comes: “Your body shall not come to the tomb of your fathers”"},
 {id:"lion",p:"roadlion",t:"On the road a lion meets the man of God and kills him; the lion and the donkey stand beside the body. The old prophet brings it back to Bethel and buries it in his own grave: “Alas, my brother!” — “Lay my bones beside his bones”"},
 {id:"shishak",p:"jerusalem",t:"Shishak king of Egypt comes up against Jerusalem. Shemaiah the prophet comes to Rehoboam and the princes gathered at Jerusalem: “You abandoned me, so I have abandoned you.” They humble themselves: “The LORD is righteous”"},
 {id:"wife",p:"shiloh",t:"Jeroboam's son falls sick. His wife comes in disguise to Ahijah at Shiloh, old and blind: “Come in, wife of Jeroboam. Why do you pretend to be another? … When your feet enter the city, the child shall die”"},
 {id:"tekoa",p:"tekoa",start:1,t:"“The words of Amos, who was among the shepherds of Tekoa, which he saw concerning Israel in the days of Uzziah king of Judah and Jeroboam son of Joash, two years before the earthquake.” “The LORD roars from Zion”"},
 {id:"cows",p:"samaria",t:"“Proclaim to the strongholds in Ashdod and Egypt: Assemble on the mountains of Samaria … Hear this word, you cows of Bashan, who are on the mountain of Samaria, who oppress the poor, who crush the needy”"},
 {id:"amaziah",p:"bethel",t:"Amaziah the priest of Bethel sends to Jeroboam: “Amos has conspired against you.” To Amos: “O seer, go, flee away to the land of Judah, eat bread there … but never again prophesy at Bethel, for it is the king's sanctuary.” — “I was no prophet … I was a herdsman and a dresser of sycamore figs, and the LORD took me from following the flock”"},
 {id:"call",p:"temple",start:1,t:"In the year that King Uzziah died Isaiah sees the Lord sitting upon a throne, high and lifted up, the train of his robe filling the temple; seraphim call, “Holy, holy, holy is the LORD of hosts.” A coal touches his lips. “Whom shall I send?” — “Here I am! Send me”"},
 {id:"moresheth",p:"moresheth",start:1,t:"“The word of the LORD that came to Micah of Moresheth in the days of Jotham, Ahaz and Hezekiah, kings of Judah, which he saw concerning Samaria and Jerusalem”",m:["samaria","jerusalem"]},
 {id:"ahaz",p:"upperpool",t:"Aram and Israel march on Jerusalem, and the heart of Ahaz shakes like the trees of the forest. Isaiah goes out with Shear-jashub to meet Ahaz at the end of the conduit of the upper pool: “Be careful, be quiet, do not fear.” — “Behold, the virgin shall conceive and bear a son, and shall call his name Immanuel”"},
 {id:"naked",p:"ashdod",aside:1,t:"In the year Sargon's commander comes to Ashdod and takes it, the LORD tells Isaiah to loose the sackcloth and take off his sandals. He walks naked and barefoot three years as a sign against Egypt and Cush: “In whom we hoped … how shall we escape?”"},
 {id:"zion",p:"jerusalem",t:"“Hear this, you heads of the house of Jacob … who build Zion with blood and Jerusalem with iniquity … Zion shall be plowed as a field; Jerusalem shall become a heap of ruins, and the mountain of the house a wooded height”"},
 {id:"ephrathah",p:"bethlehem",t:"“But you, O Bethlehem Ephrathah, who are too little to be among the clans of Judah, from you shall come forth for me one who is to be ruler in Israel, whose coming forth is from of old, from ancient days”"},
 {id:"shebna",p:"jerusalem",t:"“Go to this steward, to Shebna, who is over the household: What have you to do here, that you have cut out a tomb here for yourself? … I will clothe Eliakim with your robe; he shall be a father to the inhabitants of Jerusalem”"},
 {id:"illness",p:"temple",t:"Hezekiah is sick to death. Isaiah: “Set your house in order.” Hezekiah weeps; Isaiah is sent back: “I have heard your prayer; I have seen your tears … I will add fifteen years to your life.” The shadow on the dial of Ahaz goes back ten steps. “The LORD will save me … at the house of the LORD”"},
 {id:"envoys",p:"jerusalem",t:"Merodach-baladan king of Babylon sends envoys, and Hezekiah shows them everything in his storehouses. Isaiah: “Days are coming when all that is in your house … shall be carried to Babylon”",m:["babylon"],at:"36:2"},
 {id:"lament",p:"lachish",t:"Micah laments over the towns of his own Shephelah as the invader comes: “Tell it not in Gath … Harness the steeds to the chariots, inhabitants of Lachish … You shall give parting gifts to Moresheth-gath … The glory of Israel shall come to Adullam”",m:["gath","moresheth","achzib","mareshah","adullam"]},
 {id:"rabshakeh",p:"upperpool",t:"Sennacherib sends the Rabshakeh from Lachish to Jerusalem with a great army; he stands by the conduit of the upper pool on the highway to the Washer's Field: “On whom do you now trust?”",m:["lachish"]},
 {id:"sent",p:"temple",t:"Hezekiah goes into the house of the LORD in sackcloth and sends Eliakim, Shebna and the elders to Isaiah the prophet son of Amoz. Isaiah: “Do not be afraid because of the words that you have heard”"},
 {id:"answer",p:"jerusalem",t:"Isaiah sends to Hezekiah the LORD's answer to Sennacherib's letter: “The virgin daughter of Zion despises you … He shall not come into this city or shoot an arrow there … For I will defend this city to save it.” That night the angel of the LORD strikes the Assyrian camp"},
 {id:"haggai1",p:"temple",start:1,t:"In the second year of Darius, the word of the LORD comes by Haggai to Zerubbabel and Joshua: “Is it a time for you yourselves to dwell in your paneled houses, while this house lies in ruins? … Build the house.” The people obey, and twenty-four days later work begins"},
 {id:"haggai2",p:"temple",t:"“Who is left among you who saw this house in its former glory? … Be strong, all you people of the land; work, for I am with you … The latter glory of this house shall be greater than the former”"},
 {id:"zechvisions",p:"jerusalem",start:1,t:"In Darius's second year Zechariah sees a man riding a red horse among the myrtle trees: “How long will you have no mercy on Jerusalem?” — “I have returned to Jerusalem with mercy; my house shall be built in it”"},
 {id:"fasting",p:"bethel",aside:1,t:"In Darius's fourth year the people of Bethel send Sharezer and Regem-melech to entreat the LORD: “Should I weep and abstain in the fifth month?” Zechariah: “When you fasted … was it for me that you fasted? … Render true judgments, show kindness and mercy to one another”"}
];

/* each prophet's own passages, in the order of the book: [reference, event id] */
const TRACKS = {
 nathangad:[
  ["1 Samuel 22:3-5","gadhereth"],["7:1-17","covenant"],["12:1-15","ewelamb"],["24:10-25","census"],["1 Kings 1:11-45","anointing"]
 ],
 ahijah:[
  ["1 Kings 11:29-39","cloak"],["1 Kings 12:21-24","shemaiah"],["1 Kings 13:1-10","altar"],["1 Kings 13:11-22","oldprophet"],["1 Kings 13:23-32","lion"],["2 Chronicles 12:5-8","shishak"],["1 Kings 14:1-18","wife"]
 ],
 amos:[
  ["1:1-2","tekoa"],["3:9-4:3","cows"],["7:10-17","amaziah"]
 ],
 isaiah:[
  ["6:1-13","call"],["7:1-17","ahaz"],["20:1-6","naked"],["22:15-25","shebna"],["36:1-22","rabshakeh"],["37:1-7","sent"],["37:21-38","answer"],["38:1-22","illness"],["39:1-8","envoys"]
 ],
 micah:[
  ["1:1","moresheth"],["1:10-16","lament"],["3:9-12","zion"],["5:2-5","ephrathah"]
 ],
 haggai:[
  ["Haggai 1:1-15","haggai1"],["Haggai 2:1-9","haggai2"],["1:7-17","zechvisions"],["7:1-14","fasting"]
 ]
};

/* other Scripture about these events: [reference, event id, what it says] */
const OTHER = [
 ["1 Chronicles 17:1-15","covenant","Nathan's oracle told again in Chronicles"],
 ["Psalm 51:1-19","ewelamb","Psalm 51 heading: “when Nathan the prophet went to him, after he had gone in to Bathsheba”"],
 ["2 Samuel 12:24-25","ewelamb","The LORD sends word by Nathan the prophet and names the child Solomon Jedidiah"],
 ["1 Chronicles 21:9-30","census","Gad and the threshing floor of Ornan, told in Chronicles"],
 ["2 Chronicles 3:1","census","Solomon built the house of the LORD on Mount Moriah, at the threshing floor of Ornan the Jebusite"],
 ["1 Chronicles 29:29","anointing","The acts of David are written in the chronicles of Samuel the seer, of Nathan the prophet and of Gad the seer"],
 ["1 Kings 1:5-10","anointing","Adonijah exalts himself and feasts at En-rogel, but does not invite Nathan the prophet"],
 ["2 Chronicles 29:25","anointing","Hezekiah stations the Levites by the command of David, of Gad the king's seer and of Nathan the prophet"],
 ["2 Kings 23:15-18","lion","Josiah leaves the bones of the man of God and of the old prophet of Bethel undisturbed"],
 ["2 Chronicles 9:29","wife","The acts of Solomon are written in the prophecy of Ahijah the Shilonite"],
 ["1 Kings 12:15","cloak","Rehoboam would not listen, to fulfill the word the LORD spoke by Ahijah the Shilonite (also 2 Chronicles 10:15)"],
 ["2 Chronicles 11:2-4","shemaiah","Shemaiah's word told in Chronicles"],
 ["2 Chronicles 12:15","shishak","The acts of Rehoboam are written in the chronicles of Shemaiah the prophet"],
 ["1 Kings 15:29-30","wife","Baasha strikes down the whole house of Jeroboam, according to the word the LORD spoke by Ahijah the Shilonite"],
 ["2 Kings 14:23-27","amaziah","Jeroboam son of Joash, in whose days Amos prophesied, restored Israel's border"],
 ["Zechariah 14:5","tekoa","“As you fled from the earthquake in the days of Uzziah king of Judah”"],
 ["Acts 7:42-43","cows","Stephen quotes Amos 5:25-27: “Did you bring to me slain beasts and sacrifices, forty years in the wilderness?”"],
 ["Amos 7:1-9","amaziah","Amos sees the locusts, the fire and the plumb line"],
 ["Amos 8:1-3","amaziah","A basket of summer fruit: “The end has come upon my people Israel”"],
 ["Acts 15:15-18","amaziah","James quotes Amos 9:11-12: “I will rebuild the tent of David that has fallen”"],
 ["2 Kings 16:5-9","ahaz","Rezin and Pekah besiege Ahaz; he sends to Tiglath-pileser instead"],
 ["Isaiah 8:1-4","ahaz","Maher-shalal-hash-baz, with Uriah the priest and Zechariah as witnesses"],
 ["Isaiah 1:1","call","“The vision of Isaiah son of Amoz … in the days of Uzziah, Jotham, Ahaz and Hezekiah”"],
 ["2 Chronicles 26:22","call","The rest of the acts of Uzziah Isaiah the prophet wrote"],
 ["Acts 8:28-35","call","The Ethiopian official reads Isaiah the prophet on the road to Gaza"],
 ["Matthew 1:22-23","ahaz","“Behold, the virgin shall conceive and bear a son, and they shall call his name Immanuel”"],
 ["John 12:38-41","call","“Isaiah said these things because he saw his glory and spoke of him”"],
 ["2 Kings 19:20-34","answer","Isaiah's answer, told in Kings"],
 ["2 Chronicles 32:20","sent","Hezekiah and Isaiah the prophet pray because of this and cry to heaven"],
 ["2 Chronicles 32:32","illness","Hezekiah's acts are written in the vision of Isaiah the prophet"],
 ["2 Kings 18:17-37","rabshakeh","The Rabshakeh at the conduit of the upper pool, told in Kings"],
 ["2 Kings 19:1-7","sent","Hezekiah sends to Isaiah, told in Kings"],
 ["2 Kings 20:1-11","illness","Hezekiah's sickness, told in Kings"],
 ["2 Kings 20:12-19","envoys","The envoys from Babylon, told in Kings"],
 ["Jeremiah 26:17-19","zion","A century later the elders recall: “Micah of Moresheth prophesied in the days of Hezekiah … Zion shall be plowed as a field”"],
 ["Matthew 2:5-6","ephrathah","The chief priests and scribes quote Micah to Herod: “In Bethlehem of Judea, for so it is written by the prophet”"],
 ["Ezra 5:1-2","haggai1","The prophets Haggai and Zechariah prophesied, and Zerubbabel and Jeshua began to rebuild the house of God in Jerusalem"],
 ["Ezra 6:14-15","haggai2","The elders built and prospered through the prophesying of Haggai and Zechariah; the house was finished in Darius's sixth year"],
 ["Haggai 2:10-23","haggai2","The same season: “I will make you like a signet ring,” to Zerubbabel"],
 ["Zechariah 1:1-6","zechvisions","The first word to Zechariah: “Return to me, and I will return to you”"]
];

/* ============================================================
   DATES — [year, "when" phrase]. BC(n) = a value inside the year n BC.
   David about 1010–970 BC; the kings by E. R. Thiele's chronology; Haggai and Zechariah dated by Darius I (520–518 BC).
   ============================================================ */
const BC = n => 1.5 - n;
const DATES = {
 gadhereth:[BC(1018),"David a fugitive from Saul"],
 covenant:[BC(997),"when the LORD had given David rest (2 Samuel 7:1)"],
 ewelamb:[BC(992),"the war with Ammon (11:1)"],
 census:[BC(975),"late in David's reign"],
 anointing:[BC(971),"David's last days (1 Kings 1:1)"],
 cloak:[BC(934),"in Solomon's last years"],
 shemaiah:[BC(931),""],
 altar:[BC(930),"Jeroboam's first years"],
 oldprophet:[BC(930)+0.05,""],
 lion:[BC(930)+0.07,""],
 shishak:[BC(926),"Rehoboam's fifth year"],
 wife:[BC(918),""],
 tekoa:[BC(762),"two years before the earthquake (Amos 1:1)"],
 cows:[BC(761),""],
 amaziah:[BC(760),""],
 call:[BC(740),"the year King Uzziah died (6:1)"],
 moresheth:[BC(735),"in the days of Jotham, Ahaz and Hezekiah (1:1)"],
 ahaz:[BC(734),"the Syro-Ephraimite war"],
 naked:[BC(711),"Sargon takes Ashdod, 711 BC"],
 zion:[BC(706)+0.9,"in the days of Hezekiah (Jeremiah 26:18)"],
 ephrathah:[BC(706)+0.95,""],
 shebna:[BC(705),""],
 illness:[BC(702),"“in those days” (38:1)"],
 envoys:[BC(702)+0.1,""],
 lament:[BC(702)+0.9,"perhaps Sennacherib's march, 701 BC"],
 rabshakeh:[BC(701),"Hezekiah's fourteenth year (36:1)"],
 sent:[BC(701)+0.05,""],
 answer:[BC(701)+0.08,""],
 haggai1:[BC(520),"Darius's second year, sixth month (1:1)"],
 haggai2:[BC(520)+0.2,"seventh month (2:1)"],
 zechvisions:[BC(520)+0.4,"eleventh month (1:7)"],
 fasting:[BC(518),"Darius's fourth year (7:1)"]
};

/* periods used as headers in the All together list: [first event id, title] */
const PERIODS = [
 ["gadhereth","David's prophets: Gad and Nathan"],
 ["cloak","Prophets to Jeroboam and Rehoboam: Ahijah, Shemaiah and the man of God"],
 ["tekoa","Amos"],
 ["call","Isaiah and Micah"],
 ["haggai1","Haggai and Zechariah"]
];


/* timeline bands: the long gaps between the prophets are drawn narrow */
function TIMELINE(minY, maxY){
  const segs=[
    {a:BC(1022),b:BC(966),f:.2,name:'Gad & Nathan'},{a:BC(966),b:BC(940),f:.02,name:''},{a:BC(940),b:BC(912),f:.18,name:'Ahijah & Shemaiah'},{a:BC(912),b:BC(766),f:.03,name:''},
    {a:BC(766),b:BC(755),f:.1,name:'Amos'},{a:BC(755),b:BC(745),f:.02,name:''},{a:BC(745),b:BC(698),f:.3,name:'Isaiah & Micah'},{a:BC(698),b:BC(524),f:.03,name:''},
    {a:BC(524),b:BC(515),f:.12,name:'Haggai & Zechariah'}];
  const ticks=[1015,990,970,930,918,760,740,711,701,520].map(n=>[BC(n),n+' BC']);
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
 ["EDOM",30.55,35.65,0.8],["PHOENICIA",33.30,35.30,0.6],["NEGEV",30.85,34.85,0.8]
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
 {name:"Ridge route",kind:"road",note:"Along the watershed of the hill country, from Beersheba to Shechem.",pts:["beersheba",[31.3,34.92],[31.4,35],"hebron",[31.62,35.13],[31.6551,35.1491],[31.6869,35.1727],"bethlehem",[31.74,35.22],"jerusalem",[31.82,35.23],"ramah","mizpah",[31.9012,35.2121],[31.9228,35.228],"bethel",[31.98,35.24],"shiloh",[32.0777,35.2702],[32.12,35.27],"shechem"]},
 {name:"Shechem to Samaria",kind:"road",note:"North-west through the valley to Omri's hill.",pts:["shechem",[32.24,35.24],"samaria"]},
 {name:"Jerusalem to Lachish",kind:"road",note:"West through the Elah valley past Azekah.",pts:["jerusalem",[31.78,35.15],[31.756,35.1169],[31.7559,35.0956],[31.7508,35.0872],[31.7487,35.0669],[31.75,35.06],"azekah",[31.63,34.89],"lachish"]},
 {name:"Jerusalem to Tekoa",kind:"road",note:"South past Bethlehem.",pts:["bethlehem","tekoa"]},
 {name:"Lachish to Mareshah and Libnah",kind:"road",note:"",pts:["libnah","lachish","mareshah"]},
 {name:"Mareshah to Moresheth-gath",kind:"road",note:"North along the low hills of the Shephelah.",pts:["mareshah","moresheth","azekah"]},
 {name:"Lachish to Ashdod",kind:"road",note:"Down to the coastal plain.",pts:["lachish",[31.66,34.75],"ashdod"]},
 {name:"Bethel road south",kind:"road",note:"",pts:["bethel","roadlion","mizpah"]},
 {name:"Jerusalem: Shebna's tomb and the Gihon",kind:"street",note:"",pts:["temple","gihon"]}
];

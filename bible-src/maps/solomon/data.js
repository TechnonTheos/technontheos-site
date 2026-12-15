/* ============================================================
   DATA — Solomon map (1 Kings 1–11; 2 Chronicles 1–9)
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx | mtnctx | off | unk (location unknown: listed, not drawn)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   The routes connect the places where each account sets its scenes; Solomon himself travels to Gibeon,
   Hamath, Tadmor and Ezion-geber, and most else happens in Jerusalem.
   ============================================================ */
const PLACES = {
  // Jerusalem
  gihon:["Gihon spring",31.7733,35.2369,"site",2,"Where Solomon was anointed king, riding David's mule (1 Kings 1:33–40)."],
  jerusalem:["Jerusalem",31.7767,35.2345,"town",1,"Solomon's capital. He built the temple, his palace with the House of the Forest of Lebanon, the Millo and the city wall (1 Kings 3:1; 7:1–12; 9:15)."],
  cityofdavid:["City of David",31.7735,35.2355,"site",2,"Where Solomon first brought Pharaoh's daughter (1 Kings 3:1) and where he was buried (11:43)."],
  temple:["The temple on Mount Moriah",31.7781,35.2354,"site",1,"Built on the threshing floor David had bought from Araunah (Ornan), on Mount Moriah (2 Chronicles 3:1); today's Temple Mount."],
  olives:["Mount of Olives (the high places)",31.7789,35.2442,"mtn",2,"“The mountain east of Jerusalem” where Solomon built high places for Chemosh and Molech (1 Kings 11:7); later called the Mount of Corruption (2 Kings 23:13)."],
  // the land
  gibeon:["Gibeon",31.8475,35.1839,"town",1,"El-Jib, “the great high place”, where the tabernacle and bronze altar stood and the LORD appeared to Solomon in a dream (1 Kings 3:4–5; 2 Chronicles 1:3)."],
  succoth:["Succoth (the bronze foundry)",32.1966,35.6203,"town",2,"Hiram cast the temple bronzes “in the plain of the Jordan … between Succoth and Zarethan” (1 Kings 7:46); Tell Deir Alla has evidence of metalworking."],
  joppa:["Joppa",32.0544,34.7522,"town",2,"The cedar and cypress logs came by sea in rafts to Joppa and up to Jerusalem (2 Chronicles 2:16)."],
  tyre:["Tyre",33.2700,35.1960,"town",1,"City of Hiram, Solomon's ally, who sent cedar, gold and craftsmen (1 Kings 5)."],
  sidon:["Sidon",33.5630,35.3688,"ctx",2,"“No one knows how to cut timber like the Sidonians” (1 Kings 5:6)."],
  lebanon:["Cedars of Lebanon",34.24,36.05,"area",2,"Where Solomon's 30,000 men took turns cutting cedar, a month in Lebanon and two at home (1 Kings 5:13–14)."],
  cabul:["Cabul",32.865,35.212,"town",2,"Kabul in western Galilee, one of twenty towns Solomon gave Hiram, who called them “Cabul”, “as good as nothing” (1 Kings 9:11–13)."],
  hazor:["Hazor",33.0172,35.5683,"town",2,"Fortified by Solomon (1 Kings 9:15); archaeologists found a six-chambered gate here like those at Megiddo and Gezer."],
  megiddo:["Megiddo",32.5856,35.1844,"town",2,"Fortified by Solomon (1 Kings 9:15), guarding the pass of the coastal road."],
  gezer:["Gezer",31.8590,34.9196,"town",1,"Pharaoh captured and burned Gezer and gave it to his daughter, Solomon's wife; Solomon rebuilt it (1 Kings 9:16–17)."],
  bethhoron:["Lower Beth-horon",31.888,35.098,"ctx",3,"Rebuilt by Solomon (1 Kings 9:17)."],
  tamar:["Tamar (perhaps 'En Hatzeva)",30.78,35.25,"ctx",3,"“Tamar in the wilderness” (1 Kings 9:18), probably on the road to Ezion-geber."],
  eziongeber:["Ezion-geber (Eloth)",29.5467,34.9800,"town",1,"Solomon's port at the head of the Gulf of Aqaba, beside Elath; his fleet with Hiram's sailors went to Ophir (1 Kings 9:26–28; 2 Chronicles 8:17)."],
  hamath:["Hamath (Hamath-zobah)",35.1318,36.7578,"town",1,"Hama on the Orontes. “Solomon went to Hamath-zobah and took it” and built store cities in Hamath (2 Chronicles 8:3–4)."],
  tadmor:["Tadmor (Palmyra)",34.5514,38.2683,"town",1,"The oasis in the Syrian desert, “Tadmor in the wilderness”, which Chronicles says Solomon built (2 Chronicles 8:4)."],
  damascus:["Damascus",33.5115,36.3064,"ctx",2,"Rezon became king here and opposed Solomon (1 Kings 11:23–25)."],
  edom:["Edom",30.55,35.65,"area",2,"Hadad the Edomite returned from Egypt to oppose Solomon (1 Kings 11:14–22)."],
  shiloh:["Shiloh",32.0556,35.2897,"ctx",2,"Home of the prophet Ahijah, who promised Jeroboam ten tribes (1 Kings 11:29)."],
  dan:["Dan",33.2486,35.6522,"ctx",2,"“From Dan even to Beersheba” (1 Kings 4:25)."],
  beersheba:["Beersheba",31.2447,34.8406,"ctx",2,""],
  hebron:["Hebron",31.5248,35.1020,"ctx",3,""],
  sheba:["Sheba",15.43,45.33,"off",2,"The kingdom of Saba in south-west Arabia (modern Yemen), about 2,000 km from Jerusalem by the incense road; off the map."],
  ophir:["Ophir","","","unk",3,"The land of gold reached by Solomon's fleet from Ezion-geber (1 Kings 9:28); in Arabia, East Africa or India — unknown."]
};

/* ============================================================
   NAMES — [Greek (Septuagint / New Testament), Hebrew (Leningrad Codex), transliteration, meaning, source]
   ============================================================ */
const NAMES = {
  gihon:["","גִּחוֹן","Giḥon","“gushing”","OT"],
  jerusalem:["Ἰερουσαλήμ","יְרוּשָׁלִַם","Yerushalayim","","OT"],
  cityofdavid:["","עִיר דָּוִד","Ir David","“the city of David”","OT"],
  temple:["","הַר הַמּוֹרִיָּה","Har ha-Moriyyah","“Mount Moriah” (2 Chronicles 3:1)","OT"],
  olives:["","הַר הַמַּשְׁחִית","Har ha-Mashḥit","“the Mount of Corruption” (2 Kings 23:13)","OT"],
  gibeon:["","גִּבְעוֹן","Giv'on","“the great high place” (1 Kings 3:4)","OT"],
  succoth:["","סֻכּוֹת · צָרְתָן","Sukkot · Tsartan","","OT"],
  joppa:["Ἰόππη","יָפוֹ","Yafo","“beautiful”","OT"],
  tyre:["Τύρος","צֹר","Tsor","“rock”","OT"],
  sidon:["Σιδών","צִידוֹן","Tsidon","","OT"],
  lebanon:["","לְבָנוֹן","Levanon","“white” (its snow)","OT"],
  cabul:["","כָּבוּל","Kavul","“as good as nothing”, a pun (1 Kings 9:13)","OT"],
  hazor:["","חָצוֹר","Ḥatsor","","OT"],
  megiddo:["","מְגִדּוֹ","Megiddo","","OT"],
  gezer:["","גֶּזֶר","Gezer","","OT"],
  tamar:["","תָּמָר","Tamar","“palm tree”","OT"],
  eziongeber:["","עֶצְיוֹן גֶּבֶר · אֵילוֹת","Etsyon Gever · Eilot","","OT"],
  hamath:["","חֲמָת צוֹבָה","Ḥamat Tsovah","","OT"],
  tadmor:["","תַּדְמֹר","Tadmor","Greek Palmyra, “city of palms”","OT"],
  sheba:["","שְׁבָא","Sheva","","OT"]
};

/* ============================================================
   H — events in time order: {id, p, t, n, m: places mentioned, at: where an unnamed place is named}
   ============================================================ */
const H = [
 /* ---- Establishing the kingdom ---- */
 {id:"anointed",p:"gihon",t:"Solomon rides King David's mule down to Gihon; Zadok the priest anoints him from the horn of oil; trumpets blow: “Long live King Solomon!” The noise splits the earth"},
 {id:"adonijah",p:"jerusalem",t:"Adonijah's guests scatter from En-rogel; he clings to the horns of the altar until Solomon spares him: “Go to your house”",at:"2:11"},
 {id:"charge",p:"cityofdavid",t:"David charges Solomon: “Be strong, and show yourself a man, and keep the charge of the LORD your God.” David dies and is buried in the city of David"},
 {id:"established",p:"jerusalem",t:"Adonijah, Joab and Shimei die; Abiathar is banished to Anathoth. “So the kingdom was established in the hand of Solomon”",at:"2:11"},
 {id:"pharaohsdaughter",p:"cityofdavid",t:"Solomon makes a marriage alliance with Pharaoh king of Egypt and brings his daughter into the city of David until he has finished his house, the LORD's house and the wall of Jerusalem"},
 {id:"gibeon",p:"gibeon",t:"At the great high place of Gibeon Solomon offers a thousand burnt offerings. In a dream: “Ask what I shall give you.” — “Give your servant an understanding heart to govern your people.” Wisdom, riches and honor are given"},
 {id:"judgment",p:"jerusalem",t:"Two women and one living child: “Divide the living child in two.” The true mother cries out; all Israel sees that the wisdom of God is in him",at:"3:15"},
 {id:"kingdom",p:"jerusalem",t:"Officials and twelve district governors; Judah and Israel “as many as the sand by the sea”, every man under his vine and fig tree from Dan to Beersheba; 3,000 proverbs and 1,005 songs",m:["dan","beersheba"],at:"3:15"},
 {id:"chariots",p:"jerusalem",t:"Solomon gathers 1,400 chariots and 12,000 horsemen in the chariot cities and in Jerusalem; silver and gold as common as stone, cedar as plentiful as sycamore; horses imported from Egypt and Kue"},
 {id:"hiram",p:"jerusalem",t:"Hiram king of Tyre sends cedar and cypress from Lebanon, floated in rafts by sea to Joppa; Solomon pays in wheat and oil; 30,000 men take turns in Lebanon, 80,000 cut stone in the hill country",m:["tyre","lebanon","joppa"],at:"2 Chr 2:16"},
 /* ---- Building ---- */
 {id:"temple",p:"temple",t:"In the 480th year after the Exodus, the fourth year of his reign, Solomon begins the house of the LORD on Mount Moriah: stone dressed at the quarry, cedar within, gold overlaid; the cherubim in the inner sanctuary. Seven years building",at:"2 Chr 3:1"},
 {id:"castings",p:"succoth",t:"Hiram of Tyre, a craftsman in bronze, casts the pillars Jachin and Boaz, the bronze sea on twelve oxen and the stands in clay ground in the plain of the Jordan between Succoth and Zarethan",m:["tyre"]},
 {id:"dedication",p:"temple",t:"The ark is brought up from Zion into the Most Holy Place; the cloud fills the house. Solomon's prayer: “Heaven and the highest heaven cannot contain you; how much less this house that I have built!” Fourteen days of feasting"},
 {id:"palace",p:"jerusalem",t:"Thirteen years building his own house: the House of the Forest of Lebanon, the Hall of Pillars, the Hall of the Throne where he judged, and a house for Pharaoh's daughter",at:"3:1"},
 {id:"second",p:"temple",t:"After twenty years of building, the LORD appears to Solomon a second time: “If you walk before me as David your father walked … but if you turn aside, this house will become a heap of ruins”",at:"3:1"},
 /* ---- The glory of Solomon ---- */
 {id:"cabul",p:"cabul",t:"Solomon gives Hiram twenty towns in Galilee for his cedar and gold; Hiram comes to see them and is not pleased: “What kind of cities are these?” — the land of Cabul",at:"1 Kgs 9:13"},
 {id:"hamath",p:"hamath",t:"Solomon goes to Hamath-zobah and takes it, and builds store cities in Hamath",m:["damascus"]},
 {id:"tadmor",p:"tadmor",t:"He builds Tadmor in the wilderness, and Upper and Lower Beth-horon, fortified cities with walls, gates and bars",m:["bethhoron"]},
 {id:"cities",p:"gezer",t:"Forced labor to build the Millo, the wall of Jerusalem, Hazor, Megiddo and Gezer — which Pharaoh had captured and given to his daughter — Lower Beth-horon, Baalath and Tamar in the wilderness",m:["hazor","megiddo","bethhoron","tamar"],at:"1 Kgs 9:16"},
 {id:"fleet",p:"eziongeber",t:"Solomon goes to Ezion-geber and Eloth on the shore of the Red Sea in the land of Edom; his ships, with Hiram's seamen, bring 420 talents of gold from Ophir"},
 {id:"sheba",p:"jerusalem",t:"The queen of Sheba comes with camels bearing spices, gold and precious stones to test him with hard questions; she sees his wisdom and the house he built: “The half was not told me”",m:["sheba"]},
 {id:"throne",p:"jerusalem",t:"666 talents of gold a year; the great ivory throne overlaid with gold, with six steps and twelve lions; ships of Tarshish every three years with gold, silver, ivory, apes and peacocks. “King Solomon excelled all the kings of the earth in riches and in wisdom”",at:"10:27"},
 /* ---- Decline ---- */
 {id:"wives",p:"olives",t:"Seven hundred wives and three hundred concubines turn away his heart when he is old; he builds high places for Chemosh and Molech on the mountain east of Jerusalem. “I will surely tear the kingdom from you … but I will give one tribe to your son”"},
 {id:"adversaries",p:"jerusalem",t:"God raises up adversaries: Hadad the Edomite, back from Egypt, and Rezon, who rules in Damascus and loathes Israel",m:["edom","damascus"],at:"11:13"},
 {id:"jeroboam",p:"jerusalem",t:"Jeroboam, overseer of the forced labor on the Millo, meets the prophet Ahijah of Shiloh outside Jerusalem; Ahijah tears his new cloak into twelve pieces: “Take for yourself ten pieces.” Jeroboam flees to Egypt",m:["shiloh"]},
 {id:"death",p:"cityofdavid",t:"Solomon reigned in Jerusalem over all Israel forty years. He sleeps with his fathers and is buried in the city of David; Rehoboam his son reigns in his place"}
];

/* each account's own passages, in its order: [reference, event id] */
const TRACKS = {
 kg:[
  ["1:32-40","anointed"],["1:41-53","adonijah"],["2:1-12","charge"],["2:13-46","established"],["3:1-3","pharaohsdaughter"],["3:4-15","gibeon"],
  ["3:16-28","judgment"],["4:1-34","kingdom"],["5:1-18","hiram"],["6:1-38","temple"],["7:1-12","palace"],["7:13-51","castings"],["8:1-66","dedication"],
  ["9:1-9","second"],["9:10-14","cabul"],["9:15-24","cities"],["9:26-28","fleet"],["10:1-13","sheba"],["10:14-29","throne"],["11:1-13","wives"],
  ["11:14-25","adversaries"],["11:26-40","jeroboam"],["11:41-43","death"]
 ],
 ch:[
  ["1:1-13","gibeon"],["1:14-17","chariots"],["2:1-18","hiram"],["3:1-4:10","temple"],["4:11-5:1","castings"],["5:2-7:10","dedication"],["7:11-22","second"],
  ["8:1-2","cabul"],["8:3","hamath"],["8:4-6","tadmor"],["8:7-10","cities"],["8:17-18","fleet"],["9:1-12","sheba"],["9:13-28","throne"],["9:29-31","death"]
 ]
};

/* other Scripture about these events: [reference, event id, what it says] */
const OTHER = [
 ["1 Chronicles 29:22-25","anointed","They made Solomon king a second time; the LORD made him very great in the sight of all Israel"],
 ["Psalm 72:1","anointed","Psalm 72, “of Solomon”: “Give the king your justice, O God, and your righteousness to the royal son!”"],
 ["Proverbs 1:1","kingdom","The proverbs of Solomon, son of David, king of Israel"],
 ["Song of Solomon 1:1","kingdom","The Song of Songs, which is Solomon's"],
 ["Ecclesiastes 1:1","kingdom","The words of the Preacher, the son of David, king in Jerusalem"],
 ["2 Samuel 7:12-13","temple","“He shall build a house for my name, and I will establish the throne of his kingdom forever”"],
 ["1 Chronicles 22:6-10","temple","David charges Solomon to build the house he was not allowed to build"],
 ["Psalm 127:1","temple","Psalm 127, “of Solomon”: “Unless the LORD builds the house, those who build it labor in vain”"],
 ["Acts 7:47-49","temple","Solomon built a house for him. Yet the Most High does not dwell in houses made by hands"],
 ["John 10:23","temple","Jesus was walking in the temple, in the colonnade of Solomon"],
 ["Matthew 12:42","sheba","The queen of the South came from the ends of the earth to hear the wisdom of Solomon, and behold, something greater than Solomon is here"],
 ["Luke 11:31","sheba","The queen of the South will rise up at the judgment"],
 ["Matthew 6:28-29","throne","Even Solomon in all his glory was not arrayed like one of these"],
 ["Nehemiah 13:26","wives","Did not Solomon king of Israel sin on account of such women?"],
 ["2 Kings 23:13","wives","Josiah defiled the high places east of Jerusalem, on the Mount of Corruption, which Solomon had built"],
 ["1 Kings 12:1-20","death","At Shechem Rehoboam answers harshly, and the ten tribes follow Jeroboam: the kingdom is divided"],
 ["2 Samuel 12:24-25","anointed","Bathsheba bears Solomon; the LORD loved him and sent word by Nathan to name him Jedidiah"],
 ["Luke 12:27","throne","Not even Solomon in all his glory was clothed like one of these"],
 ["Acts 3:11","temple","The people run to the apostles in the portico called Solomon's"],
 ["Acts 5:12","temple","They were all together in Solomon's portico"],
 ["2 Kings 21:7","second","The house of which the LORD said to David and to Solomon: in this house I will put my name forever"],
 ["2 Kings 25:13-17","castings","The Chaldeans break up the bronze pillars, stands and sea that Solomon made for the house of the LORD"],
 ["Proverbs 25:1","kingdom","These also are proverbs of Solomon, which the men of Hezekiah copied"]
];

/* ============================================================
   DATES — [year, "when" phrase]. BC(n) = a value inside the year n BC.
   Solomon reigned forty years (1 Kings 11:42), about 970–931 BC; the temple was begun in his fourth year, the 480th after
   the Exodus (1 Kings 6:1), finished in his eleventh (6:38), and his palace took thirteen more (7:1).
   ============================================================ */
const BC = n => 1.5 - n;
const DATES = {
 anointed:[BC(970)-0.4,"David old"], adonijah:[BC(970)-0.38,""], charge:[BC(970)-0.3,"David's death"], established:[BC(970)-0.1,""],
 pharaohsdaughter:[BC(969),""], gibeon:[BC(969)+0.3,""], judgment:[BC(968),""], kingdom:[BC(967),""], chariots:[BC(967)+0.2,""], hiram:[BC(967)+0.4,""],
 temple:[BC(966)-0.2,"fourth year, second month (1 Kings 6:1)"], castings:[BC(962),""], dedication:[BC(959)+0.25,"seventh month (8:2), after seven years' work"],
 palace:[BC(958),"thirteen years (7:1)"], second:[BC(946),"after twenty years of building (9:10)"], cabul:[BC(946)+0.2,""], hamath:[BC(945),""],
 tadmor:[BC(945)+0.2,""], cities:[BC(944),""], fleet:[BC(943),""], sheba:[BC(942),""], throne:[BC(940),""],
 wives:[BC(936),"when Solomon was old (11:4)"], adversaries:[BC(934),""], jeroboam:[BC(932),""], death:[BC(931),"after forty years (11:42)"]
};

/* periods used as headers in the All together list: [first event id, title] */
const PERIODS = [
 ["anointed","Establishing the kingdom"],
 ["temple","Building the temple and the palace"],
 ["cabul","The glory of Solomon"],
 ["wives","Decline"]
];

/* timeline bands */
function TIMELINE(minY, maxY){
  const segs=[
    {a:BC(971),b:BC(966)-0.3,f:.2,name:'Establishing'},{a:BC(966)-0.3,b:BC(946)-0.1,f:.35,name:'Building'},
    {a:BC(946)-0.1,b:BC(937),f:.25,name:'Glory'},{a:BC(937),b:BC(930),f:.2,name:'Decline'}];
  const ticks=[[BC(970)-0.4,'970 BC'],[BC(966)-0.2,'966 BC'],[BC(959),'959 BC'],[BC(946),'946 BC'],[BC(940),'940 BC'],[BC(931),'931 BC']];
  return {segs, ticks};
}

/* ============================================================
   GEOGRAPHY — coastlines, lakes, rivers [lat, lon]
   ============================================================ */
const GEO = {
 sea:[
  [[31.13,33.80],[31.30,34.24],[31.52,34.43],[31.67,34.55],[32.05,34.75],[32.33,34.85],[32.50,34.89],[32.83,34.96],[32.92,35.07],[33.27,35.20],[33.56,35.37],[33.90,35.48],[34.12,35.64],[34.45,35.82],[34.90,35.87],[35.52,35.77],[35.85,35.83],[35.85,33.60],[31.13,33.60]],
  [[29.55,34.96],[29.52,35.00],[29.29,34.94],[28.90,34.80],[28.90,34.65],[29.49,34.90]]
 ],
 lakes:[
  [[31.770,35.535],[31.700,35.585],[31.500,35.585],[31.330,35.565],[31.250,35.490],[31.150,35.480],[31.040,35.440],[31.150,35.395],[31.350,35.395],[31.550,35.420],[31.720,35.480]],
  [[32.905,35.622],[32.870,35.650],[32.815,35.648],[32.755,35.635],[32.712,35.590],[32.720,35.560],[32.770,35.546],[32.830,35.520],[32.872,35.548],[32.890,35.598]]
 ],
 rivers:{
  jordanUpper:[[33.25,35.69],[33.20,35.645],[33.15,35.62],[33.115,35.61]],
  jordanMid:[[33.055,35.615],[33.00,35.628],[32.95,35.635],[32.905,35.623]],
  jordanLower:[[32.709,35.573],[32.62,35.563],[32.47,35.566],[32.32,35.562],[32.17,35.540],[32.03,35.525],[31.88,35.545],[31.77,35.555]],
  jabbok:[[32.10,35.535],[32.15,35.62],[32.20,35.72],[32.18,35.85],[32.08,35.95],[31.97,35.97]],
  orontes:[[33.95,36.40],[34.30,36.45],[34.60,36.60],[34.85,36.65],[35.13,36.75],[35.45,36.50],[35.80,36.40]],
  litani:[[33.34,35.25],[33.33,35.48],[33.55,35.65],[33.75,35.82],[33.90,35.95],[34.10,36.10]]
 },
 regions:[]
};

/* peoples and lands: [text, lat, lon, size] */
const REGION_LABELS = [
 ["JUDAH",31.45,35.00,1.0],["ISRAEL",32.40,35.20,1.1],["PHOENICIA",33.45,35.40,0.8],["ARAM",33.70,36.80,1.0],["EDOM",30.45,35.65,0.9],
 ["MOAB",31.35,35.95,0.9],["AMMON",31.95,36.15,0.8],["PHILISTINES",31.62,34.55,0.7],["SYRIAN DESERT",33.70,38.00,1.1],["HAMATH",35.30,37.10,0.85]
];
/* feature labels: [text, lat, lon, size, class, minZoom, rotation] */
const FEATURE_LABELS = [
 ["Mediterranean Sea",32.80,34.20,1.2,"sea",0,-70],["Dead Sea (Salt Sea)",31.50,35.49,0.8,"lake",250,-75],["Sea of Galilee",32.82,35.60,0.7,"lake",500,0],
 ["Jordan River",32.25,35.585,0.75,"lake",350,-85],["Gulf of Aqaba (Red Sea)",29.15,34.80,0.8,"sea",0,-70],["Arabah",30.40,35.20,0.8,"plain",200,-70],
 ["Orontes R.",34.60,36.70,0.65,"lake",150,-75],["Lebanon range",34.10,35.95,0.75,"plain",150,-55]
];

/* ============================================================
   ROADS — ancient routes (best guesses); points are place ids or [lat, lon]
   ============================================================ */
const ROADS = [
 {name:"Jerusalem: Gihon and the City of David",kind:"street",note:"",pts:["gihon","cityofdavid","jerusalem","temple"]},
 {name:"Jerusalem to the Mount of Olives",kind:"street",note:"",pts:["jerusalem","olives"]},
 {name:"Ridge route",kind:"road",note:"Along the watershed of the hill country.",pts:["beersheba",[31.30,34.92],[31.40,35.00],"hebron",[31.62,35.13],[31.72,35.20],"jerusalem",[31.82,35.23],[31.93,35.22],"shiloh",[32.21,35.28]]},
 {name:"Jerusalem to Gibeon",kind:"road",note:"North-west to the great high place.",pts:["jerusalem",[31.82,35.21],"gibeon"]},
 {name:"Descent of Beth-horon to Gezer",kind:"road",note:"Down to the coastal plain.",pts:["gibeon","bethhoron",[31.86,35.00],"gezer"]},
 {name:"Gezer to Joppa",kind:"road",note:"The road the timber came up from the port (2 Chronicles 2:16).",pts:["gezer",[31.95,34.85],"joppa"]},
 {name:"Way of the Sea",kind:"road",note:"North through the coastal plain to Megiddo and Hazor.",pts:["joppa",[32.3,34.95],[32.45,35.05],"megiddo",[32.62,35.27],[32.6564,35.3144],[32.6709,35.3417],[32.6926,35.3681],[32.6998,35.3835],[32.7,35.41],[32.7369,35.4246],[32.7651,35.446],[32.776,35.4494],[32.7984,35.4741],[32.8215,35.4861],[32.87,35.54],"hazor","dan"]},
 {name:"Megiddo to Cabul and Tyre",kind:"road",note:"North-west to the Phoenician coast.",pts:["megiddo",[32.75,35.1],"cabul",[33.05,35.15],[33.053,35.152],[33.0624,35.152],[33.0827,35.1631],[33.0913,35.1631],[33.0928,35.1623],[33.0957,35.1623],[33.0971,35.1614],[33.1361,35.1614],[33.1376,35.1623],[33.1419,35.1623],[33.1477,35.1657],[33.152,35.1657],[33.1564,35.1683],[33.1578,35.1683],[33.1708,35.176],[33.1723,35.176],[33.2099,35.1983],[33.2128,35.1983],[33.2214,35.2035],[33.2417,35.2035],[33.2475,35.206],[33.2576,35.206],[33.259,35.2069],[33.2626,35.2069],[33.2655,35.2052],[33.267,35.2035],"tyre",[33.2668,35.2043],[33.2694,35.2063],[33.382,35.2734],[33.4165,35.2734],[33.4728,35.3184],"sidon"]},
 {name:"Sidon to the cedars of Lebanon",kind:"track",note:"Up into the mountains.",pts:["sidon",[33.6869,35.4427],[33.7674,35.5033],[33.8157,35.5697],[33.8342,35.586],[33.8429,35.6067],[33.8615,35.62],[33.8899,35.6879],[33.8899,35.7145],[33.9,35.75],[33.9165,35.7566],[33.931,35.7794],[33.9556,35.7834],[33.9801,35.8035],[33.9924,35.8303],[34.0259,35.8732],[34.0482,35.9255],[34.0639,35.9402],[34.209,35.9871],[34.228,36.0394],"lebanon"]},
 {name:"Dan to Damascus",kind:"road",note:"",pts:["dan",[33.25,35.70],[33.33,35.85],[33.30,36.02],"damascus"]},
 {name:"Damascus to Hamath",kind:"road",note:"North through Qatna to the Orontes.",pts:["damascus",[33.75,36.55],[34.02,36.73],[34.3,36.65],[34.3299,36.697],[34.3578,36.7102],[34.3797,36.7102],[34.4036,36.7198],[34.73,36.72],[34.84,36.87],"hamath"]},
 {name:"Desert road to Tadmor",kind:"road",note:"From the Orontes valley east across the steppe to the oasis.",pts:[[34.73,36.72],[34.65,37.30],[34.58,37.80],"tadmor"]},
 {name:"Jordan Valley road",kind:"road",note:"",pts:[[32.21,35.28],[32.2207,35.2925],[32.2323,35.2992],[32.2569,35.2967],[32.2677,35.3043],[32.2786,35.3043],[32.29,35.31],[32.2,35.43],[32.1,35.53],"succoth"]},
 {name:"Hebron to Tamar and the Arabah",kind:"road",note:"South-east down to the rift and the road to the Red Sea.",pts:["hebron",[31.38,35.12],[31.1,35.2],[31.0888,35.2036],[31.0422,35.2036],[30.997,35.2336],[30.957,35.2344],[30.9326,35.2404],[30.9163,35.249],"tamar",[30.4,35.15],[29.9,35.05],"eziongeber"]}
];

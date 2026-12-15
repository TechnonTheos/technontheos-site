/* ============================================================
   DATA — David map (1 Samuel 16 – 1 Kings 2; 1 Chronicles 11–29)
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx | mtnctx | off | unk (location unknown: listed, not drawn)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   The Samuel & Kings route cites 1 Samuel and 1 Kings with the book ("1 Sam 17:49"); plain numbers are 2 Samuel.
   ============================================================ */
const PLACES = {
  // shepherd and soldier
  bethlehem:["Bethlehem",31.7054,35.2024,"town",1,"David's home town, “the city of David” of Luke 2:4 (1 Samuel 16:1; 17:12)."],
  gibeah:["Gibeah of Saul",31.8233,35.2306,"town",1,"Saul's capital; usually Tell el-Ful north of Jerusalem."],
  ramah:["Ramah (Naioth)",31.8517,35.2306,"town",2,"Samuel's town; David fled to him at Naioth in Ramah (1 Samuel 19:18). The marker is er-Ram."],
  elah:["Valley of Elah",31.69,34.96,"site",1,"Where David killed Goliath, between Socoh and Azekah (1 Samuel 17:1–3)."],
  socoh:["Socoh",31.68,34.976,"ctx",3,""],
  azekah:["Azekah",31.7003,34.9350,"ctx",3,""],
  // fugitive
  nob:["Nob",31.79,35.24,"site",2,"The city of the priests near Jerusalem, perhaps on Mount Scopus; Ahimelech gave David the holy bread and Goliath's sword (1 Samuel 21:1–9)."],
  gath:["Gath",31.7006,34.8456,"town",1,"Tell es-Safi, Goliath's city; David twice took refuge with its king Achish (1 Samuel 21:10; 27:2)."],
  adullam:["Cave of Adullam",31.6489,34.9706,"site",1,"Near Tell esh-Sheikh Madhkur in the Shephelah; David's stronghold, where about 400 men gathered to him (1 Samuel 22:1–2)."],
  mizpehmoab:["Mizpeh of Moab","","","unk",3,"Where David left his parents with the king of Moab (1 Samuel 22:3–4); location unknown."],
  hereth:["Forest of Hereth","","","unk",3,"In Judah (1 Samuel 22:5); location unknown."],
  keilah:["Keilah",31.6122,35.0003,"town",2,"Khirbet Qila, which David saved from the Philistines (1 Samuel 23:1–13)."],
  horesh:["Horesh, wilderness of Ziph",31.465,35.150,"site",2,"Where Jonathan last met David (1 Samuel 23:15–18); exact spot unknown."],
  ziph:["Ziph",31.4806,35.1311,"town",2,"Tel Zif; the Ziphites twice betrayed David (1 Samuel 23:19; 26:1)."],
  maon:["Maon",31.4144,35.1153,"town",2,"Tel Ma'on; the Rock of Escape was nearby (1 Samuel 23:24–28)."],
  engedi:["En-gedi",31.4611,35.3889,"town",1,"The spring above the Dead Sea; David spared Saul in a cave here (1 Samuel 24)."],
  carmel:["Carmel (in Judah)",31.4258,35.1311,"town",2,"Khirbet el-Kirmil; Nabal's flocks were sheared here (1 Samuel 25:2)."],
  ziklag:["Ziklag",31.3792,34.6828,"town",1,"Given to David by Achish (1 Samuel 27:6). Often placed at Tel Sera'; Khirbet al-Ra'i near Lachish is a recent proposal."],
  aphek:["Aphek",32.1053,34.9300,"town",2,"Where the Philistine lords sent David back before the battle of Gilboa (1 Samuel 29:1–11)."],
  besor:["Brook Besor",31.27,34.43,"site",2,"The wadi where 200 exhausted men stayed behind (1 Samuel 30:9–10, 21); Wadi Ghazzeh."],
  jezreel:["Jezreel",32.5567,35.3292,"ctx",3,""],
  gilboa:["Mount Gilboa",32.43,35.41,"mtnctx",2,"Where Saul and Jonathan fell (2 Samuel 1:21)."],
  // king
  hebron:["Hebron",31.5248,35.1020,"town",1,"David reigned here over Judah seven years and six months (2 Samuel 2:11; 5:5)."],
  jerusalem:["Jerusalem",31.7767,35.2345,"town",1,"The Jebusite stronghold of Zion, taken by David and made his capital (2 Samuel 5:6–9)."],
  cityofdavid:["City of David",31.7735,35.2355,"site",2,"The narrow ridge south of the temple mount, where David built his house and was buried (1 Kings 2:10)."],
  gihon:["Gihon spring",31.7733,35.2369,"site",3,"Where Solomon was anointed king (1 Kings 1:33–39)."],
  enrogel:["En-rogel",31.7681,35.2353,"ctx",3,"Where Adonijah held his feast (1 Kings 1:9)."],
  araunah:["Threshing floor of Araunah",31.7781,35.2354,"site",2,"Bought by David for the altar where the plague stopped (2 Samuel 24:18–25); later the site of the temple on Mount Moriah (2 Chronicles 3:1)."],
  rephaim:["Valley of Rephaim",31.755,35.205,"site",2,"South-west of Jerusalem, where David twice defeated the Philistines (2 Samuel 5:18–25)."],
  kiriathjearim:["Kiriath-jearim (Baale-judah)",31.8065,35.1036,"town",2,"Where the ark had rested twenty years (2 Samuel 6:2; 1 Chronicles 13:6)."],
  gezer:["Gezer",31.8590,34.9196,"ctx",3,""],
  gibeon:["Gibeon",31.8475,35.1839,"ctx",3,""],
  zobah:["Zobah (Hadadezer's kingdom)",33.80,36.20,"area",2,"An Aramean kingdom north of Damascus, in and around the Beqaa Valley (2 Samuel 8:3)."],
  damascus:["Damascus",33.5115,36.3064,"town",2,"David put garrisons in Aram of Damascus (2 Samuel 8:6)."],
  valleyofsalt:["Valley of Salt (location debated)",30.98,35.33,"site",2,"Where 18,000 Edomites fell (2 Samuel 8:13; 1 Chronicles 18:12). Perhaps the salt flats south of the Dead Sea; some prefer the Wadi el-Milh east of Beersheba."],
  helam:["Helam","","","unk",3,"Where David crossed the Jordan and defeated the Arameans (2 Samuel 10:17); somewhere in northern Transjordan."],
  rabbah:["Rabbah of the Ammonites",31.9539,35.9354,"town",1,"The citadel of Amman; Uriah died at its walls and David took its crown (2 Samuel 11–12)."],
  medeba:["Medeba",31.716,35.795,"ctx",3,"The Aramean allies camped here (1 Chronicles 19:7)."],
  // Absalom
  olives:["Ascent of the Mount of Olives",31.7789,35.2442,"mtn",2,"David went up weeping, barefoot, his head covered (2 Samuel 15:30)."],
  bahurim:["Bahurim",31.79,35.265,"site",2,"Where Shimei cursed David (2 Samuel 16:5); usually Ras et-Tmim, east of Mount Scopus."],
  jordanford:["Fords of the Jordan",31.835,35.545,"site",2,"“The fords of the wilderness” (2 Samuel 17:16); David crossed by night (17:22)."],
  mahanaim:["Mahanaim",32.183,35.663,"town",1,"David's refuge east of the Jordan during Absalom's revolt (2 Samuel 17:24); probably Tell edh-Dhahab el-Gharbi on the Jabbok."],
  gilgal:["Gilgal",31.855,35.485,"site",2,"Where Judah met David on his return across the Jordan (2 Samuel 19:15, 40)."],
  jericho:["Jericho",31.8711,35.4440,"ctx",3,""],
  // others
  beersheba:["Beersheba",31.2447,34.8406,"ctx",2,"“From Dan to Beersheba” (2 Samuel 24:2)."],
  dan:["Dan",33.2486,35.6522,"ctx",2,""],
  tyre:["Tyre",33.2700,35.1960,"ctx",2,"Hiram king of Tyre sent cedar for David's house (2 Samuel 5:11)."],
  sidon:["Sidon",33.5630,35.3688,"ctx",3,""]
};

/* ============================================================
   NAMES — [Greek (Septuagint / New Testament), Hebrew (Leningrad Codex), transliteration, meaning, source]
   ============================================================ */
const NAMES = {
  bethlehem:["Βηθλέεμ","בֵּית לֶחֶם","Beit Leḥem","“house of bread”","OT"],
  gibeah:["","גִּבְעַת שָׁאוּל","Giv'at Sha'ul","“Saul's hill”","OT"],
  ramah:["","נָיוֹת בָּרָמָה","Nayot ba-Ramah","“dwellings in Ramah”","OT"],
  elah:["","עֵמֶק הָאֵלָה","Emeq ha-Elah","“valley of the terebinth”","OT"],
  nob:["","נֹב","Nov","","OT"],
  gath:["","גַּת","Gat","“winepress”","OT"],
  adullam:["","מְעָרַת עֲדֻלָּם","Me'arat Adullam","“the cave of Adullam”","OT"],
  keilah:["","קְעִילָה","Qe'ilah","","OT"],
  horesh:["","חֹרְשָׁה","Ḥoreshah","“wood, thicket”","OT"],
  ziph:["","זִיף","Zif","","OT"],
  maon:["","מָעוֹן","Ma'on","“dwelling”","OT"],
  engedi:["","עֵין גֶּדִי","Ein Gedi","“spring of the young goat”","OT"],
  carmel:["","כַּרְמֶל","Karmel","“garden land”","OT"],
  ziklag:["","צִקְלַג","Tsiqlag","","OT"],
  aphek:["","אֲפֵק","Afeq","","OT"],
  besor:["","נַחַל הַבְּשׂוֹר","Naḥal ha-Besor","","OT"],
  hebron:["Χεβρών","חֶבְרוֹן","Ḥevron","“alliance”","OT"],
  jerusalem:["Ἰερουσαλήμ","יְרוּשָׁלִַם · מְצֻדַת צִיּוֹן","Yerushalayim · Metsudat Tsiyyon","“the stronghold of Zion” (2 Samuel 5:7)","OT"],
  cityofdavid:["","עִיר דָּוִד","Ir David","“the city of David”","OT"],
  gihon:["","גִּחוֹן","Giḥon","“gushing”","OT"],
  araunah:["","גֹּרֶן אֲרַוְנָה · אָרְנָן","Goren Aravnah · Ornan","“Araunah's threshing floor”; Ornan in Chronicles","OT"],
  rephaim:["","עֵמֶק רְפָאִים","Emeq Refa'im","“valley of the Rephaim”","OT"],
  kiriathjearim:["","בַּעֲלֵי יְהוּדָה · קִרְיַת יְעָרִים","Ba'alei Yehudah · Qiryat Ye'arim","“lords of Judah” · “town of forests”","OT"],
  zobah:["","צוֹבָה","Tsovah","","OT"],
  damascus:["Δαμασκός","דַּמֶּשֶׂק","Dammeseq","","OT"],
  valleyofsalt:["","גֵּיא מֶלַח","Gei Melaḥ","“valley of salt”","OT"],
  rabbah:["","רַבַּת בְּנֵי עַמּוֹן","Rabbat Benei Ammon","“the great (city) of the Ammonites”","OT"],
  olives:["","מַעֲלֵה הַזֵּיתִים","Ma'aleh ha-Zeitim","“the ascent of the olives” (2 Samuel 15:30)","OT"],
  bahurim:["","בַּחוּרִים","Baḥurim","","OT"],
  jordanford:["Ἰορδάνης","הַיַּרְדֵּן","ha-Yarden","","OT"],
  mahanaim:["","מַחֲנָיִם","Maḥanayim","“two camps”","OT"],
  gilgal:["","הַגִּלְגָּל","ha-Gilgal","“the circle”","OT"]
};

/* ============================================================
   H — events in time order: {id, p, t, n, m: places mentioned, at: where an unnamed place is named}
   ============================================================ */
const H = [
 /* ---- Shepherd and soldier ---- */
 {id:"anointed",p:"bethlehem",t:"Samuel comes to Jesse of Bethlehem. Seven sons pass before him — “the LORD looks on the heart” — and the youngest, keeping the sheep, is anointed; the Spirit rushes upon David from that day"},
 {id:"harp",p:"gibeah",t:"A harmful spirit troubles Saul; David, “skillful in playing, a man of valor … and the LORD is with him”, comes to court and plays the lyre",at:"1 Sam 15:34"},
 {id:"goliath",p:"elah",t:"Sent from Bethlehem with bread for his brothers, David hears Goliath defy the armies of the living God. With five smooth stones and a sling: “The battle is the LORD's.” Goliath falls",m:["socoh","azekah","bethlehem"]},
 {id:"court",p:"gibeah",t:"Jonathan's soul is knit to David's; the women sing, “Saul has struck down his thousands, and David his ten thousands”; Saul hurls his spear and sets David over a thousand",at:"1 Sam 15:34"},
 {id:"michal",p:"gibeah",t:"David marries Saul's daughter Michal for a hundred Philistine foreskins — he brings two hundred",at:"1 Sam 15:34"},
 /* ---- Fleeing from Saul ---- */
 {id:"window",p:"gibeah",t:"Saul's spear again; Michal lets David down through a window and he escapes",at:"1 Sam 15:34"},
 {id:"naioth",p:"ramah",t:"David flees to Samuel at Ramah; at Naioth Saul's messengers, and Saul himself, prophesy"},
 {id:"arrows",p:"gibeah",t:"At the new moon Jonathan learns Saul is set on David's death; the arrows in the field; they weep and part with a covenant between their descendants",at:"1 Sam 15:34"},
 {id:"nob",p:"nob",t:"At Nob the priest Ahimelech gives David the holy bread of the Presence and the sword of Goliath; Doeg the Edomite is watching"},
 {id:"gath1",p:"gath",t:"David flees to Achish king of Gath; recognized, he feigns madness, scribbling on the gate and drooling into his beard"},
 {id:"adullam",p:"adullam",t:"He escapes to the cave of Adullam; his family comes, and everyone in distress, in debt or bitter in soul — about 400 men"},
 {id:"mizpehmoab",p:"mizpehmoab",t:"David leaves his father and mother with the king of Moab at Mizpeh"},
 {id:"hereth",p:"hereth",t:"The prophet Gad: “Do not remain in the stronghold; depart into the land of Judah.” David goes to the forest of Hereth; Abiathar escapes to him from the massacre at Nob"},
 {id:"keilah",p:"keilah",t:"David saves Keilah from the Philistines; told by the ephod that its people will hand him over, he leaves with about 600 men"},
 {id:"ziph",p:"horesh",t:"In the strongholds of the wilderness of Ziph; Saul seeks him every day. Jonathan comes to Horesh: “You shall be king over Israel, and I shall be next to you”"},
 {id:"maon",p:"maon",t:"The Ziphites betray him; in the wilderness of Maon Saul is closing in on one side of the mountain when news of a Philistine raid calls him away: the Rock of Escape",m:["ziph"]},
 {id:"engedi",p:"engedi",t:"In the strongholds of En-gedi David's men urge him to strike Saul in the cave; he cuts off a corner of the robe instead: “I will not put out my hand against the LORD's anointed”"},
 {id:"nabal",p:"carmel",t:"Samuel dies. Nabal of Maon, shearing at Carmel, insults David's men; Abigail rides out with gifts and turns him from bloodshed; after Nabal's death David marries her",m:["maon"]},
 {id:"hachilah",p:"ziph",t:"On the hill of Hachilah David and Abishai take Saul's spear and water jar while all sleep; from the far hill David calls out to Abner and Saul"},
 /* ---- Among the Philistines ---- */
 {id:"gath2",p:"gath",t:"“I shall now perish one day by the hand of Saul.” David goes over with his 600 men and two wives to Achish son of Maoch, king of Gath"},
 {id:"ziklag",p:"ziklag",t:"Achish gives him Ziklag; for a year and four months he raids the Geshurites, Girzites and Amalekites while telling Achish he raids Judah"},
 {id:"aphek",p:"aphek",t:"The Philistines gather at Aphek for war with Saul; the lords distrust “this David”, and Achish sends him back",m:["jezreel"]},
 {id:"ziklagburned",p:"ziklag",t:"Returning on the third day, they find Ziklag burned and their families taken; the men speak of stoning David, “but David strengthened himself in the LORD his God”"},
 {id:"besor",p:"besor",t:"Six hundred set out; two hundred are too exhausted to cross the brook Besor. An Egyptian slave leads the rest to the Amalekite camp; David recovers everything"},
 {id:"spoils",p:"ziklag",t:"“As his share is who goes down into the battle, so shall his share be who stays by the baggage.” David sends spoil to the elders of Judah, from Bethel in the Negev to Hebron",at:"1 Sam 30:26"},
 /* ---- King in Hebron ---- */
 {id:"lament",p:"ziklag",t:"An Amalekite brings Saul's crown from Gilboa. David's lament: “How the mighty have fallen! … Saul and Jonathan, beloved and lovely”",m:["gilboa"]},
 {id:"hebronking",p:"hebron",t:"“Shall I go up into any of the cities of Judah?” — “To Hebron.” The men of Judah anoint David king over the house of Judah; he blesses the men of Jabesh-gilead"},
 {id:"abner",p:"hebron",t:"Abner, Saul's general, comes over to David at Hebron with twenty men; Joab murders him in the gate. David weeps at his grave: “A prince and a great man has fallen this day”"},
 {id:"ishbosheth",p:"hebron",t:"Two captains murder Ish-bosheth, Saul's son, and bring his head to Hebron; David has them executed by the pool"},
 /* ---- King over all Israel ---- */
 {id:"kingall",p:"hebron",t:"All the tribes come to Hebron: “You shall be shepherd of my people Israel.” David, 30, is anointed king over Israel; he reigns forty years"},
 {id:"zion",p:"jerusalem",t:"David takes the stronghold of Zion from the Jebusites by the water shaft and lives in it — the city of David; Hiram of Tyre builds him a house of cedar",m:["tyre"]},
 {id:"rephaim",p:"rephaim",t:"The Philistines spread out in the Valley of Rephaim. “Go up, for I will give them into your hand” — Baal-perazim. Again: “When you hear the sound of marching in the tops of the balsam trees” — and he strikes them from Geba to Gezer",m:["gezer"]},
 {id:"well",p:"adullam",t:"At the cave of Adullam, with the Philistine garrison in Bethlehem: “Oh, that someone would give me water to drink from the well of Bethlehem!” Three mighty men break through; David pours the water out to the LORD",m:["bethlehem"]},
 {id:"ark",p:"kiriathjearim",t:"David goes with 30,000 to bring up the ark from Baale-judah on a new cart; Uzzah touches it and dies; the ark stays three months in the house of Obed-edom"},
 {id:"arktojerusalem",p:"cityofdavid",t:"The ark comes up to the city of David with shouting and trumpets; David dances before the LORD with all his might; Michal despises him",at:"2 Sam 5:7"},
 {id:"covenant",p:"jerusalem",t:"“I dwell in a house of cedar, but the ark of God dwells in a tent.” Nathan brings God's answer: “The LORD will make you a house … your throne shall be established forever.” David sits before the LORD: “Who am I, O Lord GOD?”",at:"2 Sam 5:6"},
 {id:"zobah",p:"zobah",t:"David strikes Hadadezer king of Zobah as he goes to restore his power at the Euphrates, and the Arameans of Damascus who come to help; he puts garrisons in Damascus",m:["damascus"]},
 {id:"salt",p:"valleyofsalt",t:"Returning, he strikes 18,000 Edomites in the Valley of Salt and puts garrisons throughout Edom. “The LORD gave victory to David wherever he went”"},
 {id:"mephibosheth",p:"jerusalem",t:"“Is there still anyone left of the house of Saul, that I may show him kindness for Jonathan's sake?” Lame Mephibosheth eats at the king's table"},
 {id:"helam",p:"helam",t:"The Ammonites hire Arameans; after Joab's victory at Rabbah the Arameans gather again. David crosses the Jordan, comes to Helam and defeats them"},
 {id:"bathsheba",p:"jerusalem",t:"In the spring, when kings go out to battle, David stays in Jerusalem. From the roof he sees Bathsheba; Uriah the Hittite is sent to die at the walls of Rabbah",m:["rabbah"]},
 {id:"nathan",p:"jerusalem",t:"Nathan's parable of the poor man's ewe lamb: “You are the man!” — “I have sinned against the LORD.” The child dies; Solomon is born, and the LORD loves him",at:"11:1"},
 {id:"rabbah",p:"rabbah",t:"Joab takes the city of waters; David gathers the army, takes Rabbah and wears the crown of its king"},
 /* ---- Troubles in the house of David ---- */
 {id:"amnon",p:"jerusalem",t:"Amnon violates his sister Tamar; two years later Absalom has him killed at the sheep-shearing at Baal-hazor and flees to Geshur for three years",at:"2 Sam 14:23"},
 {id:"absalomreturn",p:"jerusalem",t:"The wise woman of Tekoa; Absalom returns to Jerusalem but does not see the king's face for two years; then David kisses him"},
 {id:"revolt",p:"jerusalem",t:"Absalom steals the hearts of Israel at the gate; after four years he goes to Hebron and is proclaimed king",m:["hebron"]},
 {id:"flight",p:"olives",t:"“Arise, let us flee.” David leaves the city, crosses the brook Kidron and goes up the ascent of the Mount of Olives, weeping, barefoot, head covered; the ark is sent back; Hushai is sent to Absalom"},
 {id:"shimei",p:"bahurim",t:"At Bahurim Shimei of Saul's house curses David and throws stones: “Get out, you man of blood!” — “Leave him alone … it may be that the LORD will look on my affliction”"},
 {id:"crossing",p:"jordanford",t:"Warned through Jonathan and Ahimaaz, David and all the people cross the Jordan by night; by daybreak not one is left"},
 {id:"mahanaim",p:"mahanaim",t:"David comes to Mahanaim; Shobi of Rabbah, Machir of Lo-debar and Barzillai of Rogelim bring beds, bowls, wheat, honey and cheese for the hungry, weary people"},
 {id:"absalomdies",p:"mahanaim",t:"The battle in the forest of Ephraim; Absalom's head catches in an oak and Joab kills him. At the gate the king weeps: “O my son Absalom, my son, my son Absalom! Would I had died instead of you”",at:"17:24"},
 {id:"return",p:"gilgal",t:"Judah comes to Gilgal to bring the king over the Jordan; Shimei begs pardon, Mephibosheth comes, old Barzillai is blessed"},
 {id:"backjerusalem",p:"jerusalem",t:"David comes to his house at Jerusalem; Sheba's revolt is put down"},
 /* ---- Last years ---- */
 {id:"census",p:"jerusalem",t:"David orders Joab to count the people from Dan to Beersheba; after nine months and twenty days he is struck to the heart: “I have sinned greatly.” Three days of plague",m:["dan","beersheba"]},
 {id:"araunah",p:"araunah",t:"The angel stops at the threshing floor of Araunah the Jebusite. “I will not offer burnt offerings to the LORD my God that cost me nothing.” David builds an altar there, the future site of the temple"},
 {id:"assembly",p:"jerusalem",t:"David gathers the leaders at Jerusalem, gives Solomon the plan of the temple and the gold and silver he has prepared: “Blessed are you, O LORD … yours is the greatness and the power and the glory”"},
 {id:"solomon",p:"gihon",t:"Old and cold, David hears that Adonijah is feasting at En-rogel. At Nathan and Bathsheba's word he has Solomon ride his mule down to Gihon, where Zadok anoints him: “Long live King Solomon!”",m:["enrogel"]},
 {id:"death",p:"cityofdavid",t:"“I am about to go the way of all the earth. Be strong, and show yourself a man.” David sleeps with his fathers and is buried in the city of David, having reigned forty years"}
];

/* each account's own passages, in its order: [reference, event id]. Samuel & Kings: plain numbers are 2 Samuel. */
const TRACKS = {
 sk:[
  ["1 Sam 16:1-13","anointed"],["1 Sam 16:14-23","harp"],["1 Sam 17:1-58","goliath"],["1 Sam 18:1-16","court"],["1 Sam 18:17-30","michal"],
  ["1 Sam 19:1-17","window"],["1 Sam 19:18-24","naioth"],["1 Sam 20:1-42","arrows"],["1 Sam 21:1-9","nob"],["1 Sam 21:10-15","gath1"],
  ["1 Sam 22:1-2","adullam"],["1 Sam 22:3-4","mizpehmoab"],["1 Sam 22:5-23","hereth"],["1 Sam 23:1-13","keilah"],["1 Sam 23:14-18","ziph"],
  ["1 Sam 23:19-28","maon"],["1 Sam 23:29-24:22","engedi"],["1 Sam 25:1-44","nabal"],["1 Sam 26:1-25","hachilah"],["1 Sam 27:1-4","gath2"],
  ["1 Sam 27:5-12","ziklag"],["1 Sam 29:1-11","aphek"],["1 Sam 30:1-6","ziklagburned"],["1 Sam 30:7-20","besor"],["1 Sam 30:21-31","spoils"],
  ["1:1-27","lament"],["2:1-7","hebronking"],["3:6-39","abner"],["4:1-12","ishbosheth"],["5:1-5","kingall"],["5:6-16","zion"],["5:17-25","rephaim"],
  ["6:1-11","ark"],["6:12-23","arktojerusalem"],["7:1-29","covenant"],["8:1-12","zobah"],["8:13-18","salt"],["9:1-13","mephibosheth"],
  ["10:15-19","helam"],["11:1-27","bathsheba"],["12:1-25","nathan"],["12:26-31","rabbah"],["13:1-39","amnon"],["14:1-33","absalomreturn"],
  ["15:1-12","revolt"],["15:13-37","flight"],["16:1-14","shimei"],["17:15-22","crossing"],["17:24-29","mahanaim"],["18:1-19:8","absalomdies"],
  ["19:9-40","return"],["19:41-20:22","backjerusalem"],["23:13-17","well"],["24:1-17","census"],["24:18-25","araunah"],
  ["1 Kgs 1:1-53","solomon"],["1 Kgs 2:1-12","death"]
 ],
 ch:[
  ["11:1-3","kingall"],["11:4-9","zion"],["11:15-19","well"],["12:1-22","ziklag"],["13:1-14","ark"],["14:8-17","rephaim"],
  ["15:1-16:43","arktojerusalem"],["17:1-27","covenant"],["18:1-11","zobah"],["18:12-17","salt"],["19:16-19","helam"],["20:1-3","rabbah"],
  ["21:1-17","census"],["21:18-22:19","araunah"],["28:1-29:25","assembly"],["29:26-30","death"]
 ]
};

/* other Scripture: the Psalm headings that name these moments, and the rest of the Bible: [reference, event id, what it says] */
const OTHER = [
 ["Acts 13:22","anointed","“I have found in David the son of Jesse a man after my heart, who will do all my will”"],
 ["Luke 2:4","anointed","Joseph went up to Judea, to the city of David, which is called Bethlehem"],
 ["John 7:42","anointed","“The Christ comes from the offspring of David, and comes from Bethlehem, the village where David was”"],
 ["Hebrews 11:32-34","goliath","David, who through faith conquered kingdoms"],
 ["Psalm 59:1","window","Psalm 59 heading: when Saul sent men to watch his house in order to kill him"],
 ["Psalm 52:1","nob","Psalm 52 heading: when Doeg the Edomite told Saul that David had come to the house of Ahimelech"],
 ["Matthew 12:3-4","nob","“Have you not read what David did when he was hungry? … he entered the house of God and ate the bread of the Presence”"],
 ["Mark 2:25-26","nob","In the time of Abiathar the high priest"],
 ["Psalm 34:1","gath1","Psalm 34 heading: when he changed his behavior before Abimelech (Achish)"],
 ["Psalm 56:1","gath1","Psalm 56 heading: when the Philistines seized him in Gath"],
 ["Psalm 57:1","adullam","Psalm 57 heading: when he fled from Saul, in the cave"],
 ["Psalm 142:1","engedi","Psalm 142 heading: when he was in the cave — “You are my refuge, my portion in the land of the living”"],
 ["Psalm 54:1","maon","Psalm 54 heading: when the Ziphites went and told Saul, “Is not David hiding among us?”"],
 ["Psalm 63:1","ziph","Psalm 63 heading: when he was in the wilderness of Judah — “my soul thirsts for you … in a dry and weary land”"],
 ["Psalm 18:1","hebronking","Psalm 18 heading: when the LORD rescued him from all his enemies and from Saul (also 2 Samuel 22)"],
 ["Psalm 60:1","salt","Psalm 60 heading: when Joab struck down 12,000 of Edom in the Valley of Salt"],
 ["Psalm 132:1-5","arktojerusalem","“Remember, O LORD, in David's favor … until I find a place for the LORD”"],
 ["Psalm 89:3-4","covenant","“I have made a covenant with my chosen one; I have sworn to David my servant”"],
 ["Isaiah 55:3","covenant","“My steadfast, sure love for David”"],
 ["Luke 1:32-33","covenant","“The Lord God will give to him the throne of his father David, and of his kingdom there will be no end”"],
 ["Acts 7:45-47","covenant","David asked to find a dwelling place for the God of Jacob; but it was Solomon who built a house for him"],
 ["Psalm 51:1","nathan","Psalm 51 heading: when Nathan the prophet went to him, after he had gone in to Bathsheba — “Create in me a clean heart, O God”"],
 ["Matthew 1:6","bathsheba","David the father of Solomon by the wife of Uriah"],
 ["Psalm 3:1","flight","Psalm 3 heading: when he fled from Absalom his son — “But you, O LORD, are a shield about me”"],
 ["2 Chronicles 3:1","araunah","Solomon built the house of the LORD on Mount Moriah, on the threshing floor of Ornan the Jebusite"],
 ["Acts 2:29-31","death","“The patriarch David both died and was buried, and his tomb is with us to this day”"],
 ["Matthew 22:41-45","death","“If then David calls him Lord, how is he his son?”"],
 ["Luke 6:3-4","nob","Have you not read what David did when he was hungry: he entered the house of God and ate the consecrated bread"],
 ["Acts 13:36","death","David, after he had served the purpose of God in his own generation, fell asleep and saw corruption"],
 ["Mark 12:35-37","death","David himself, in the Holy Spirit, calls him Lord (Psalm 110:1)"],
 ["Luke 20:41-44","death","David himself says in the Book of Psalms: The Lord said to my Lord"]
];

/* ============================================================
   DATES — [year, "when" phrase]. BC(n) = a value inside the year n BC.
   David became king at 30 and reigned 40 years (2 Samuel 5:4): 7½ in Hebron, 33 in Jerusalem — about 1010–970 BC.
   ============================================================ */
const BC = n => 1.5 - n;
const DATES = {
 anointed:[BC(1025),"David a youth"], harp:[BC(1025)+0.3,""], goliath:[BC(1024),"forty days of challenge (1 Samuel 17:16)"], court:[BC(1023),""],
 michal:[BC(1022),""], window:[BC(1020),""], naioth:[BC(1020)+0.1,""], arrows:[BC(1020)+0.2,"the new moon"], nob:[BC(1020)+0.25,""],
 gath1:[BC(1020)+0.3,""], adullam:[BC(1020)+0.35,""], mizpehmoab:[BC(1020)+0.4,""], hereth:[BC(1019),""], keilah:[BC(1018),""],
 ziph:[BC(1017),""], maon:[BC(1017)+0.2,""], engedi:[BC(1016),""], nabal:[BC(1015),"sheep-shearing"], hachilah:[BC(1014),""],
 gath2:[BC(1012),""], ziklag:[BC(1012)+0.2,"a year and four months (1 Samuel 27:7)"], aphek:[BC(1010)-0.42,""], ziklagburned:[BC(1010)-0.4,""],
 besor:[BC(1010)-0.38,""], spoils:[BC(1010)-0.36,""], lament:[BC(1010)-0.3,"three days after Gilboa"], hebronking:[BC(1010)-0.2,"David 30 (2 Samuel 5:4)"],
 abner:[BC(1005),""], ishbosheth:[BC(1004),""], kingall:[BC(1003),"after 7½ years in Hebron"], zion:[BC(1003)+0.2,""], rephaim:[BC(1003)+0.35,""],
 well:[BC(1003)+0.4,"harvest time (2 Samuel 23:13)"], ark:[BC(1002),""], arktojerusalem:[BC(1002)+0.3,"three months later"], covenant:[BC(998),""],
 zobah:[BC(995),""], salt:[BC(994),""], mephibosheth:[BC(993),""], helam:[BC(992),""], bathsheba:[BC(991),"in the spring (11:1)"],
 nathan:[BC(990),""], rabbah:[BC(990)+0.3,""], amnon:[BC(986),""], absalomreturn:[BC(981),"after three years in Geshur"],
 revolt:[BC(979),"four years later (15:7, Greek)"], flight:[BC(979)+0.1,""], shimei:[BC(979)+0.12,""], crossing:[BC(979)+0.14,"that night"],
 mahanaim:[BC(979)+0.16,""], absalomdies:[BC(979)+0.25,""], return:[BC(979)+0.35,""], backjerusalem:[BC(979)+0.4,""],
 census:[BC(975),"nine months and twenty days (24:8)"], araunah:[BC(975)+0.3,""], assembly:[BC(971),""], solomon:[BC(970)-0.4,"David old"],
 death:[BC(970)-0.3,"after forty years as king"]
};

/* periods used as headers in the All together list: [first event id, title] */
const PERIODS = [
 ["anointed","Shepherd and soldier"],
 ["window","Fleeing from Saul"],
 ["gath2","Among the Philistines"],
 ["lament","King in Hebron"],
 ["kingall","King over all Israel"],
 ["amnon","Troubles in the house of David"],
 ["census","Last years"]
];

/* timeline bands */
function TIMELINE(minY, maxY){
  const segs=[
    {a:BC(1026),b:BC(1021),f:.12,name:"Saul's court"},{a:BC(1021),b:BC(1011),f:.22,name:'Fugitive'},{a:BC(1011),b:BC(1003),f:.14,name:'Hebron'},
    {a:BC(1003),b:BC(987),f:.2,name:'Jerusalem'},{a:BC(987),b:BC(976),f:.18,name:'Absalom'},{a:BC(976),b:BC(969),f:.14,name:'Last years'}];
  const ticks=[[BC(1025),'1025 BC'],[BC(1020),'1020 BC'],[BC(1010)-0.2,'1010 BC'],[BC(1003),'1003 BC'],[BC(991),'991 BC'],[BC(979),'979 BC'],[BC(970)-0.3,'970 BC']];
  return {segs, ticks};
}

/* ============================================================
   GEOGRAPHY — coastlines, lakes, rivers [lat, lon]
   ============================================================ */
const GEO = {
 sea:[
  [[31.13,33.80],[31.30,34.24],[31.52,34.43],[31.67,34.55],[32.05,34.75],[32.33,34.85],[32.50,34.89],[32.83,34.96],[32.92,35.07],[33.27,35.20],[33.56,35.37],[33.90,35.48],[34.12,35.64],[34.45,35.82],[34.70,35.90],[34.70,33.60]],
  [[29.55,34.96],[29.52,35.00],[29.29,34.94],[29.00,34.82],[29.00,34.66],[29.49,34.90]]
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
  yarmuk:[[32.64,35.566],[32.68,35.65],[32.72,35.85],[32.70,36.05]],
  jabbok:[[32.10,35.535],[32.15,35.62],[32.20,35.72],[32.18,35.85],[32.08,35.95],[31.97,35.97]],
  arnon:[[31.46,35.585],[31.45,35.70],[31.44,35.82],[31.40,35.95]],
  litani:[[33.34,35.25],[33.32,35.35],[33.33,35.48],[33.40,35.55],[33.55,35.65],[33.75,35.82],[33.90,35.95],[34.10,36.10]],
  besorwadi:[[31.05,34.70],[31.18,34.55],[31.27,34.43],[31.40,34.36]],
  elahbrook:[[31.66,35.03],[31.69,34.96],[31.71,34.90],[31.74,34.82]]
 },
 regions:[]
};

/* tribes and peoples: [text, lat, lon, size] */
const REGION_LABELS = [
 ["JUDAH",31.45,35.00,1.0],["BENJAMIN",31.90,35.33,0.7],["EPHRAIM",32.08,35.15,0.8],["MANASSEH",32.38,35.15,0.85],["GILEAD",32.30,35.90,0.8],
 ["PHILISTINES",31.62,34.60,0.85],["AMMON",31.95,36.15,0.85],["MOAB",31.35,35.95,0.9],["EDOM",30.55,35.65,0.9],["NEGEV",31.05,34.90,0.8],
 ["ARAM DAMASCUS",33.35,36.45,0.85],["ZOBAH",33.95,36.35,0.8],["GESHUR",32.85,35.80,0.6],["WILDERNESS OF JUDAH",31.50,35.28,0.6],["PHOENICIA",33.40,35.40,0.7]
];
/* feature labels: [text, lat, lon, size, class, minZoom, rotation] */
const FEATURE_LABELS = [
 ["Mediterranean Sea",32.30,34.25,1.2,"sea",0,-70],["Dead Sea (Salt Sea)",31.50,35.49,0.8,"lake",250,-75],["Sea of Galilee (Kinnereth)",32.82,35.60,0.7,"lake",500,0],
 ["Jordan River",32.25,35.585,0.75,"lake",350,-85],["Brook Kidron",31.768,35.239,0.5,"lake",9000,-80],["Beqaa Valley",33.80,36.00,0.7,"plain",200,-60],
 ["Wildgoats' Rocks",31.47,35.37,0.55,"plain",1500,0],["Shephelah",31.62,34.88,0.7,"plain",450,-70]
];

/* ============================================================
   ROADS — ancient routes (best guesses); points are place ids or [lat, lon]
   ============================================================ */
const ROADS = [
 {name:"Ridge route",kind:"road",note:"Along the watershed of the hill country.",pts:["beersheba",[31.30,34.92],[31.40,35.00],"hebron",[31.62,35.13],"bethlehem",[31.74,35.21],"jerusalem","nob","gibeah","ramah",[31.93,35.22],[32.06,35.28],[32.21,35.28]]},
 {name:"Jerusalem's ridge",kind:"street",note:"",pts:["jerusalem","cityofdavid","gihon","enrogel"]},
 {name:"Temple mount",kind:"street",note:"",pts:["jerusalem","araunah"]},
 {name:"Bethlehem down to the Valley of Elah",kind:"road",note:"West from the hill country into the Shephelah.",pts:["bethlehem",[31.70,35.10],[31.67,35.03],"socoh","elah","azekah"]},
 {name:"Elah to Gath",kind:"road",note:"Down the valley to the Philistine plain.",pts:["azekah","gath"]},
 {name:"Shephelah road (Adullam and Keilah)",kind:"road",note:"South along the low hills.",pts:["socoh","adullam","keilah",[31.57,35.06],"hebron"]},
 {name:"Gath to Ziklag",kind:"road",note:"South through the Philistine plain to the Negev.",pts:["gath",[31.55,34.78],[31.45,34.72],"ziklag"]},
 {name:"Ziklag to Hebron",kind:"road",note:"North-east up into the hill country.",pts:["ziklag",[31.36,34.85],"beersheba"]},
 {name:"Ziklag to the brook Besor",kind:"track",note:"South-west after the Amalekites.",pts:["ziklag","besor"]},
 {name:"Gath to Aphek",kind:"road",note:"North along the coastal plain.",pts:["gath",[31.78,34.85],[31.95,34.88],"aphek",[32.30,34.95],[32.45,35.05],[32.58,35.18],"jezreel"]},
 {name:"Hebron to Ziph, Carmel and Maon",kind:"road",note:"South-east to the edge of the wilderness.",pts:["hebron","ziph","carmel","maon"]},
 {name:"Ziph to Horesh",kind:"track",note:"",pts:["ziph","horesh"]},
 {name:"Down to En-gedi",kind:"track",note:"Through the wilderness to the spring.",pts:["ziph",[31.47,35.25],[31.4684,35.258],[31.4677,35.343],[31.4656,35.3464],[31.4648,35.3515],[31.4663,35.3515],[31.4648,35.3523],[31.4663,35.3531],[31.4627,35.3574],[31.4634,35.3548],[31.4605,35.3574],[31.4562,35.3666],[31.4555,35.3734],[31.4562,35.3801],"engedi"]},
 {name:"Jerusalem to Kiriath-jearim",kind:"road",note:"West through the hills.",pts:["jerusalem","rephaim",[31.78,35.16],"kiriathjearim",[31.80,35.03],"gezer"]},
 {name:"Gibeon to the ridge",kind:"road",note:"",pts:["gibeon",[31.82,35.21],"gibeah"]},
 {name:"Ascent of the Mount of Olives to Bahurim and Jericho",kind:"road",note:"David's flight (2 Samuel 15–16): across the Kidron, over the Mount of Olives and down through the wilderness.",pts:["jerusalem","olives","bahurim",[31.80,35.33],[31.84,35.39],"jericho","gilgal","jordanford"]},
 {name:"Across the Jordan to Mahanaim",kind:"road",note:"North up the east side of the valley to the Jabbok.",pts:["jordanford",[31.95,35.58],[32.1,35.58],[32.17,35.62],[32.1758,35.6487],[32.1837,35.6537],[32.1808,35.6588],"mahanaim"]},
 {name:"King's Highway (Rabbah to Damascus)",kind:"road",note:"North along the plateau.",pts:["medeba",[31.8,35.81],"rabbah",[32.3,35.9],[32.55,35.98],[32.62,36.1],[33,36.2],[33.3,36.27],"damascus",[33.5259,36.2558],[33.5404,36.2514],[33.5591,36.2368],[33.5953,36.1938],[33.6076,36.186],[33.6365,36.155],[33.6495,36.1344],[33.6596,36.1283],[33.6683,36.1292],[33.7,36.15],"zobah"]},
 {name:"Mahanaim to Rabbah",kind:"road",note:"Up the Jabbok to the Ammonite capital.",pts:["mahanaim",[32.1841,35.671],[32.1783,35.6735],[32.1725,35.6896],[32.179,35.7057],[32.1783,35.7141],[32.1696,35.7311],[32.1769,35.7438],[32.1718,35.7615],[32.17,35.8],[32.08,35.86],"rabbah"]},
 {name:"Jordan fords to Medeba",kind:"road",note:"Across the plains of Moab and up to the plateau.",pts:["jordanford",[31.84,35.64],[31.80,35.75],"medeba"]},
 {name:"Hebron to Arad and the Valley of Salt",kind:"track",note:"South-east down to the Arabah.",pts:["hebron",[31.38,35.12],[31.28,35.13],[31.10,35.25],"valleyofsalt"]},
 {name:"Coastal road north to Tyre and Sidon",kind:"road",note:"",pts:["aphek",[32.5,34.95],[32.83,35.05],[32.8426,35.0624],[32.8826,35.0848],[32.9616,35.0861],[32.9727,35.0914],[33.0328,35.0993],[33.0483,35.1072],[33.0861,35.1072],[33.0973,35.1045],[33.1128,35.1151],[33.1384,35.1494],[33.174,35.1731],[33.1829,35.1836],[33.2085,35.2021],[33.2385,35.2021],[33.2452,35.2061],[33.263,35.2061],"tyre",[33.2677,35.2023],[33.2702,35.2063],[33.3879,35.2764],[33.4173,35.2764],[33.4569,35.3004],[33.4863,35.3264],"sidon"]},
 {name:"Jezreel to Dan",kind:"road",note:"",pts:["jezreel",[32.5698,35.361],[32.5735,35.3652],[32.5814,35.3865],[32.5886,35.3951],[32.624,35.4786],[32.624,35.4939],[32.6255,35.4973],[32.6247,35.5323],[32.6479,35.5468],[32.6536,35.5476],[32.6905,35.5723],[32.6977,35.5723],[32.7,35.57],[32.746,35.5661],[32.7576,35.5618],[32.7792,35.5431],[32.7937,35.5414],[32.8189,35.5252],[32.8276,35.5116],[32.8428,35.5158],[32.8637,35.5312],[32.87,35.54],[33.02,35.57],"dan",[33.3,35.85],[33.3,36.27]]}
];

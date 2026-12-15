/* ============================================================
   DATA — Jeremiah map (the book of Jeremiah; 2 Kings 22–25)
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx | mtnctx | off | unk (location unknown: listed, not drawn)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   The book of Jeremiah is not in time order; the Jeremiah route follows his life in time order (the chapter box still
   finds any chapter). The Kings route follows the history of Judah's last kings in 2 Kings 22–25.
   ============================================================ */
const PLACES = {
  // Jerusalem
  jerusalem:["Jerusalem",31.7767,35.2345,"town",1,"Where Jeremiah spent most of his forty years of preaching, from Josiah to the fall of the city (Jeremiah 1:2–3)."],
  temple:["The house of the LORD",31.7781,35.2354,"site",1,"Jeremiah preached in its gate and court (7:2; 26:2), was put in the stocks at its Upper Benjamin Gate (20:2), and met Zedekiah secretly at its third entrance (38:14)."],
  courtguard:["The court of the guard (king's house)",31.7758,35.2357,"site",2,"In the king's house south of the temple. Jeremiah was held here through the last siege (32:2; 37:21), bought his cousin's field here, and was let down into the muddy cistern of Malchiah (38:6)."],
  benjamingate:["The Benjamin Gate",31.7797,35.2328,"site",3,"The city's north gate, toward the land of Benjamin. Jeremiah was arrested here as a deserter when he tried to go to Anathoth (37:12–13). The exact place is not known."],
  hinnom:["Valley of Ben-hinnom (Topheth)",31.7695,35.2300,"site",2,"The valley south of the city where children were burned at Topheth. Jeremiah broke a potter's flask here at the entry of the Potsherd Gate: “So will I break this people and this city” (19:1–11)."],
  // Benjamin
  anathoth:["Anathoth",31.8135,35.2605,"town",1,"Jeremiah's home, a town of priests in Benjamin (1:1), at Ras el-Kharrubeh by the village of Anata, 5 km north-east of Jerusalem. Its men plotted to kill him (11:21); during the siege he bought a field here as a sign that fields would again be bought in the land (32:6–15)."],
  perath:["Perath (perhaps Ein Prat, or the Euphrates)",31.8330,35.3040,"water",2,"“Go to the Perath and hide the loincloth there in a cleft of the rock” (13:4). The Hebrew is the usual name of the Euphrates, 600 km away; many think instead of Parah (Joshua 18:23), the spring of Ein Prat in the Wadi Qelt, 5 km from Anathoth."],
  ramah:["Ramah",31.8521,35.2310,"town",1,"Er-Ram, north of Jerusalem. The captives were gathered here in chains for the march to Babylon; Nebuzaradan released Jeremiah here (40:1–5). “A voice is heard in Ramah, lamentation and bitter weeping, Rachel weeping for her children” (31:15)."],
  mizpah:["Mizpah",31.8853,35.2172,"town",1,"Tell en-Nasbeh. After the fall, the seat of Gedaliah the governor; Jeremiah stayed with him here among the people left in the land (40:6), until Ishmael murdered Gedaliah (41:1–3)."],
  gibeon:["Gibeon (the great pool)",31.8475,35.1839,"ctx",2,"Johanan overtook Ishmael “at the great waters that are in Gibeon” and freed the captives (41:12)."],
  geruth:["Geruth Chimham (near Bethlehem)",31.700,35.215,"site",2,"“The lodging place of Chimham near Bethlehem”, where the survivors stopped on the way to Egypt (41:17); here they asked Jeremiah to pray, and refused his answer (42–43). The site is not known."],
  bethlehem:["Bethlehem",31.7047,35.2069,"ctx",3,""],
  shiloh:["Shiloh",32.0556,35.2897,"ctx",2,"“Go now to my place that was in Shiloh … and see what I did to it” (7:12): the warning of the temple sermon."],
  lachish:["Lachish",31.5651,34.8486,"ctx",2,"With Azekah, the last fortified cities of Judah still holding out (34:7). Letters written on potsherds here in those very days were found in 1935."],
  azekah:["Azekah",31.7008,34.9353,"ctx",3,"“Lachish and Azekah, for these were the only fortified cities of Judah that remained” (34:7)."],
  jericho:["Jericho",31.8711,35.4439,"ctx",2,"Zedekiah fled by night and was overtaken in the plains of Jericho (39:4–5)."],
  // to the north
  megiddo:["Megiddo",32.5856,35.1844,"town",1,"King Josiah went out against Pharaoh Neco and was killed here in 609 BC (2 Kings 23:29); Jeremiah lamented him (2 Chronicles 35:25)."],
  riblah:["Riblah",34.47,36.55,"town",1,"Ribla on the Orontes, the field headquarters of Neco and then of Nebuchadnezzar. Jehoahaz was put in bonds here (2 Kings 23:33); here Zedekiah saw his sons killed before he was blinded (Jeremiah 39:5–7)."],
  carchemish:["Carchemish",36.8297,38.0119,"ctx",2,"Where Nebuchadnezzar defeated Pharaoh Neco in 605 BC, the fourth year of Jehoiakim (46:2): Babylon now ruled the west."],
  babylon:["Babylon",32.5422,44.4211,"off",2,"Capital of Nebuchadnezzar, about 900 km east of Jerusalem by the desert's edge, where the exiles were taken in 597 and 586. Off the map."],
  // Egypt
  tahpanhes:["Tahpanhes (Tell Defenneh)",30.8628,32.1739,"town",1,"The Egyptian frontier fortress on the road from Judah (Greek Daphnae). Jeremiah was taken here against his will and hid great stones in the pavement at the entrance of Pharaoh's house, where Nebuchadnezzar would set his throne (43:7–10)."],
  migdol:["Migdol",30.996,32.479,"ctx",3,"A frontier fort where Judeans settled (44:1)."],
  memphis:["Memphis (Noph)",29.8447,31.2509,"ctx",2,"The old capital of Egypt, where Judeans also settled (44:1)."],
  pathros:["Pathros (Upper Egypt)",26.0,32.7,"off",2,"The land of the south, where Judean women burned offerings to the queen of heaven (44:1, 15). Off the map."]
};

/* ============================================================
   NAMES — [Greek (Septuagint / New Testament), Hebrew (Leningrad Codex), transliteration, meaning, source]
   ============================================================ */
const NAMES = {
  jerusalem:["Ἰερουσαλήμ","יְרוּשָׁלִַם","Yerushalayim","","OT"],
  temple:["","בֵּית יְהוָה","Beit YHWH","“the house of the LORD”","OT"],
  courtguard:["","חֲצַר הַמַּטָּרָה","Ḥatsar ha-Mattarah","“the court of the guard”","OT"],
  benjamingate:["","שַׁעַר בִּנְיָמִן","Sha'ar Binyamin","“the gate of Benjamin”","OT"],
  hinnom:["","גֵּי בֶן־הִנֹּם · הַתֹּפֶת","Gei Ven-Hinnom · ha-Tofet","Gehenna in later Greek","OT"],
  anathoth:["","עֲנָתוֹת","Anatot","","OT"],
  perath:["","פְּרָת","Perat","the name of the Euphrates","OT"],
  ramah:["Ῥαμά","הָרָמָה","ha-Ramah","“the height”","OT"],
  mizpah:["","הַמִּצְפָּה","ha-Mitspah","“the watchtower”","OT"],
  gibeon:["","גִּבְעוֹן","Giv'on","","OT"],
  geruth:["","גֵּרוּת כִּמְהָם","Gerut Kimham","“the lodging of Chimham”","OT"],
  shiloh:["","שִׁילוֹ","Shilo","","OT"],
  lachish:["","לָכִישׁ","Lakhish","","OT"],
  azekah:["","עֲזֵקָה","Azeqah","","OT"],
  megiddo:["","מְגִדּוֹ","Megiddo","","OT"],
  riblah:["","רִבְלָה","Rivlah","","OT"],
  carchemish:["","כַּרְכְּמִשׁ","Karkemish","","OT"],
  babylon:["Βαβυλών","בָּבֶל","Bavel","","OT"],
  tahpanhes:["Τάφνας","תַּחְפַּנְחֵס","Taḥpanḥes","Greek Daphnae","OT"],
  migdol:["","מִגְדֹּל","Migdol","“tower”","OT"],
  memphis:["Μέμφις","נֹף","Nof","","OT"],
  pathros:["","פַּתְרוֹס","Patros","“land of the south”","OT"]
};

/* ============================================================
   H — events in time order: {id, p, t, n, m: places mentioned, at: where an unnamed place is named}
   ============================================================ */
const H = [
 /* ---- Under Josiah ---- */
 {id:"call",p:"anathoth",t:"In the thirteenth year of Josiah the word of the LORD comes to Jeremiah son of Hilkiah, of the priests in Anathoth: “Before I formed you in the womb I knew you … I appointed you a prophet to the nations.” — “I do not know how to speak, for I am only a youth.” The LORD touches his mouth: an almond branch, a boiling pot facing away from the north"},
 {id:"reform",p:"temple",t:"Hilkiah the high priest finds the Book of the Law in the house of the LORD. Josiah reads it to the people, renews the covenant, and purges Judah of its idols, from Topheth in the Valley of Hinnom to Bethel; a Passover like none since the judges",m:["hinnom"]},
 {id:"anathothplot",p:"anathoth",t:"“I was like a gentle lamb led to the slaughter.” The men of Anathoth seek his life: “Do not prophesy in the name of the LORD, or you will die by our hand”"},
 {id:"megiddo",p:"megiddo",t:"Pharaoh Neco marches north to the Euphrates; King Josiah goes out to meet him and is killed at Megiddo. His servants carry him dead in a chariot to Jerusalem",m:["jerusalem"]},
 /* ---- Under Jehoahaz and Jehoiakim ---- */
 {id:"jehoahaz",p:"riblah",t:"After three months Pharaoh Neco puts Jehoahaz in bonds at Riblah in the land of Hamath and takes him to Egypt, where he dies; Neco makes Eliakim king and renames him Jehoiakim, and lays a heavy tribute on the land",m:["memphis"]},
 {id:"gate",p:"temple",t:"“Stand in the gate of the LORD's house and proclaim: Amend your ways … Do not trust in these deceptive words: ‘This is the temple of the LORD, the temple of the LORD.’ … Has this house become a den of robbers? Go now to my place that was in Shiloh”",m:["shiloh"]},
 {id:"trial",p:"temple",t:"At the beginning of Jehoiakim's reign, for the same sermon, the priests, prophets and people seize him: “You shall die!” The officials hold court at the New Gate; elders recall that Micah of Moresheth said the same under Hezekiah. Ahikam son of Shaphan protects him; the prophet Uriah, who fled to Egypt, is brought back and killed"},
 {id:"perath",p:"perath",t:"“Buy a linen loincloth and put it around your waist.” Then: “Go to the Perath and hide it in a cleft of the rock.” Many days later he digs it up, spoiled, good for nothing — “Even so will I spoil the pride of Judah and the great pride of Jerusalem”"},
 {id:"potter",p:"jerusalem",t:"He goes down to the potter's house: the vessel is spoiled in his hand, and he reworks it into another. “Like the clay in the potter's hand, so are you in my hand, O house of Israel”"},
 {id:"hinnom",p:"hinnom",t:"With elders and senior priests he takes a potter's earthenware flask to the Valley of the Son of Hinnom at the entry of the Potsherd Gate, and breaks it before them: “So will I break this people and this city … Topheth shall become a burial place”"},
 {id:"stocks",p:"temple",t:"Pashhur the priest, chief officer in the house of the LORD, beats him and puts him in the stocks in the Upper Benjamin Gate. Released next day: “The LORD does not call your name Pashhur, but Terror on Every Side.” Then his own complaint: “O LORD, you have deceived me … there is in my heart as it were a burning fire shut up in my bones”",m:["babylon"]},
 {id:"scroll",p:"temple",t:"In Jehoiakim's fourth year Jeremiah dictates all his words to Baruch, and Baruch reads the scroll in the house of the LORD. In the winter house, by the fire, the king cuts it column by column with a penknife and burns it. Jeremiah and Baruch hide; the LORD hides them, and the scroll is written again with many words added",m:["carchemish"]},
 {id:"rechabites",p:"temple",t:"He brings the Rechabites into a chamber of the temple and sets wine before them. “We will drink no wine, for Jonadab the son of Rechab, our father, commanded us.” They keep their father's command; Judah will not keep God's"},
 {id:"exile597",p:"jerusalem",t:"Jehoiakim dies; his son Jehoiachin reigns three months. Nebuchadnezzar besieges Jerusalem and carries off Jehoiachin, the queen mother, the officials, the craftsmen and smiths — ten thousand captives — and the treasures of the temple. He makes Zedekiah king",m:["babylon"]},
 /* ---- Under Zedekiah ---- */
 {id:"yoke",p:"temple",t:"Jeremiah wears a wooden yoke on his neck: serve the king of Babylon and live. In the temple Hananiah breaks it — “within two years” the exiles will return. “You have broken wooden bars, but you have made in their place bars of iron.” Hananiah dies that same year",m:["babylon"]},
 {id:"letter",p:"jerusalem",t:"He writes to the exiles in Babylon: “Build houses and live in them; plant gardens … seek the welfare of the city where I have sent you into exile … When seventy years are completed for Babylon, I will visit you … For I know the plans I have for you, plans for welfare and not for evil, to give you a future and a hope”",m:["babylon"]},
 {id:"seraiah",p:"jerusalem",t:"He writes all the disaster that will come on Babylon in a book and gives it to Seraiah, Baruch's brother, who goes to Babylon with King Zedekiah: read it, then tie a stone to it and throw it into the Euphrates — “Thus shall Babylon sink, to rise no more”",m:["babylon"],at:"51:50"},
 {id:"lachish",p:"jerusalem",t:"While the army of Babylon fights against Jerusalem and the last fortified cities, Lachish and Azekah: “Behold, I am giving this city into the hand of the king of Babylon … You shall not die by the sword; you shall die in peace”",m:["lachish","azekah"]},
 {id:"arrested",p:"benjamingate",t:"When the Babylonians withdraw for a while before Pharaoh's army, Jeremiah sets out for the land of Benjamin to receive his share of property there. At the Benjamin Gate the sentry seizes him: “You are deserting to the Chaldeans!” — “It is a lie.” He is beaten and put in a vaulted cistern in the house of Jonathan the secretary for many days",m:["anathoth"]},
 {id:"courtguard",p:"courtguard",t:"Zedekiah sends for him secretly: “Is there any word from the LORD?” — “There is: you shall be delivered into the hand of the king of Babylon.” At his plea he is kept in the court of the guard, with a loaf of bread a day from the bakers' street, until all the bread in the city is gone"},
 {id:"field",p:"courtguard",t:"In Zedekiah's tenth year, shut up in the court of the guard, he buys his cousin Hanamel's field at Anathoth for seventeen shekels of silver, signs and seals the deed before witnesses, and has Baruch put it in an earthenware jar: “Houses and fields and vineyards shall again be bought in this land.” “Behold, I am the LORD … is anything too hard for me?”",m:["anathoth"]},
 {id:"cistern",p:"courtguard",t:"The officials: “Let this man be put to death, for he is weakening the hands of the soldiers.” They let him down by ropes into the cistern of Malchiah in the court of the guard; there is no water, only mud, and he sinks in the mud. Ebed-melech the Ethiopian pleads with the king and draws him up with old rags under his armpits"},
 {id:"secret",p:"temple",t:"Zedekiah meets him at the third entrance of the temple: “I will ask you a question; hide nothing from me.” — “If you surrender to the officials of the king of Babylon, your life shall be spared, and this city shall not be burned.” — “I am afraid.” “Let no one know of these words, and you shall not die”"},
 /* ---- The fall of Jerusalem ---- */
 {id:"fall",p:"jerusalem",t:"In the eleventh year of Zedekiah, the fourth month, the ninth day, the city wall is breached. Zedekiah flees by night toward the Arabah and is overtaken in the plains of Jericho; at Riblah he sees his sons slaughtered, is blinded and taken in chains to Babylon. The temple, the king's house and the city are burned and the walls broken down",m:["jericho","riblah","babylon"]},
 {id:"freed",p:"courtguard",t:"Nebuchadnezzar orders: “Take him, look after him well and do him no harm.” Nebuzaradan's officers take Jeremiah from the court of the guard and entrust him to Gedaliah son of Ahikam. Ebed-melech is promised his life"},
 {id:"ramah",p:"ramah",t:"Found bound in chains among the captives of Jerusalem and Judah being taken to Babylon, Jeremiah is let go at Ramah: “If it seems good to you to come with me to Babylon, come … but if not, do not come. See, the whole land is before you; go wherever you think it good”",m:["babylon"]},
 {id:"mizpah",p:"mizpah",t:"He goes to Gedaliah at Mizpah and lives with him among the people left in the land. The scattered Judeans come back from Moab, Ammon and Edom and gather wine and summer fruits in great abundance"},
 {id:"gedaliah",p:"mizpah",t:"In the seventh month Ishmael son of Nethaniah, of royal blood, murders Gedaliah at the table at Mizpah, with the Judeans and the Chaldean soldiers there, and throws the bodies of seventy pilgrims into Asa's cistern. Johanan overtakes him at the great pool in Gibeon; Ishmael escapes to Ammon",m:["gibeon"]},
 {id:"geruth",p:"geruth",t:"Fearing Babylon's revenge, the survivors stop at Geruth Chimham near Bethlehem, on the way to Egypt. “Pray for us … we will obey the voice of the LORD.” After ten days the word comes: “Remain in this land and I will build you up … do not go to Egypt.” — “You are telling a lie”",at:"41:17"},
 /* ---- In Egypt ---- */
 {id:"egypt",p:"tahpanhes",t:"Johanan and the commanders take all the remnant of Judah — men, women, children, the king's daughters, and Jeremiah the prophet and Baruch — into the land of Egypt, for they did not obey the voice of the LORD, and they arrive at Tahpanhes",m:["migdol"],at:"Jer 43:7"},
 {id:"stones",p:"tahpanhes",t:"In Tahpanhes he hides large stones in the mortar of the pavement at the entrance to Pharaoh's palace, in sight of the men of Judah: Nebuchadnezzar will set his throne above these stones, strike Egypt, and burn the temples of its gods"},
 {id:"queen",p:"tahpanhes",t:"His last recorded words, to all the Judeans living in Migdol, Tahpanhes, Memphis and Pathros: Why do you provoke me by burning offerings to other gods in Egypt? “We will not listen to you … we will burn offerings to the queen of heaven.” — “Then they shall know whose word will stand, mine or theirs.” The book records no more of him",m:["migdol","memphis","pathros"]},
 {id:"jehoiachin",p:"babylon",t:"In the thirty-seventh year of the exile, Evil-merodach king of Babylon releases Jehoiachin from prison, speaks kindly to him and gives him a seat above the other kings in Babylon; he dines at the king's table every day of his life"}
];

/* each account's own passages: [reference, event id]. The Jeremiah route is in time order, not chapter order. */
const TRACKS = {
 jer:[
  ["1:1-19","call"],["11:18-23","anathothplot"],["7:1-15","gate"],["26:1-24","trial"],["13:1-11","perath"],["18:1-12","potter"],
  ["19:1-15","hinnom"],["20:1-18","stocks"],["36:1-32","scroll"],["35:1-19","rechabites"],["27:1-28:17","yoke"],["29:1-32","letter"],
  ["51:59-64","seraiah"],["34:1-7","lachish"],["37:11-16","arrested"],["37:17-21","courtguard"],["32:1-44","field"],["38:1-13","cistern"],
  ["38:14-28","secret"],["39:1-10","fall"],["39:11-18","freed"],["40:1-5","ramah"],["40:6-12","mizpah"],["41:1-18","gedaliah"],
  ["42:1-22","geruth"],["43:1-7","egypt"],["43:8-13","stones"],["44:1-30","queen"],["52:31-34","jehoiachin"]
 ],
 kgs:[
  ["22:3-23:25","reform"],["23:29-30","megiddo"],["23:31-35","jehoahaz"],["24:8-17","exile597"],["25:1-21","fall"],["25:22-25","gedaliah"],
  ["25:26","egypt"],["25:27-30","jehoiachin"]
 ]
};

/* other Scripture about these events: [reference, event id, what it says] */
const OTHER = [
 ["Matthew 16:13-14","call","“Who do people say that the Son of Man is?” — “Some say John the Baptist, others say Elijah, and others Jeremiah or one of the prophets”"],
 ["2 Chronicles 35:25","megiddo","Jeremiah also uttered a lament for Josiah; all the singing men and singing women have spoken of Josiah in their laments to this day"],
 ["2 Chronicles 36:11-12","secret","Zedekiah did what was evil and did not humble himself before Jeremiah the prophet, who spoke from the mouth of the LORD"],
 ["Daniel 9:2","letter","In Babylon Daniel perceived in the books the number of years that, according to the word of the LORD to Jeremiah, must pass: seventy years"],
 ["Ezra 1:1","letter","That the word of the LORD by the mouth of Jeremiah might be fulfilled, the LORD stirred up the spirit of Cyrus king of Persia"],
 ["Jeremiah 31:31-34","field","In the same days of the siege: “Behold, the days are coming … when I will make a new covenant with the house of Israel … I will put my law within them, and I will write it on their hearts”"],
 ["Hebrews 8:8-12","field","The new covenant of Jeremiah quoted in full: “I will be merciful toward their iniquities, and I will remember their sins no more”"],
 ["Lamentations 1:1-7","fall","“How lonely sits the city that was full of people!” Jerusalem remembers, in the days of her affliction, all the precious things that were hers"],
 ["Jeremiah 31:15","ramah","“A voice is heard in Ramah, lamentation and bitter weeping. Rachel is weeping for her children”"],
 ["Matthew 2:17-18","ramah","Then was fulfilled what was spoken by the prophet Jeremiah: “A voice was heard in Ramah …” — at Herod's slaughter in Bethlehem"],
 ["2 Chronicles 36:21-22","letter","To fulfill the word of the LORD by the mouth of Jeremiah: seventy years"],
 ["Matthew 27:9-10","hinnom","The thirty pieces of silver buy the potter's field, as spoken by the prophet Jeremiah"]
];

/* ============================================================
   DATES — [year, "when" phrase]. BC(n) = the start of the year n BC; the fraction added is the time of year.
   Josiah's thirteenth year is 627/626 BC; Jehoiakim reigned 609–598, Zedekiah 597–586. Jerusalem fell in the summer of 586
   (some reckon 587). Jehoiachin was released in 561. Several of Jeremiah's undated passages are placed by their content.
   ============================================================ */
const BC = n => 1 - n;   // the start of the year n BC: BC(n)+0.0 … +0.99 runs through that year
const DATES = {
 call:[BC(627),"thirteenth year of Josiah (1:2)"], reform:[BC(622),"Josiah's eighteenth year (2 Kings 22:3)"], anathothplot:[BC(620),"date uncertain"],
 megiddo:[BC(609)+0.4,""], jehoahaz:[BC(609)+0.7,"after three months (2 Kings 23:31)"], gate:[BC(609)+0.8,""], trial:[BC(609)+0.85,"beginning of the reign of Jehoiakim (26:1)"],
 perath:[BC(606),"date uncertain"], potter:[BC(605)+0.1,""], hinnom:[BC(605)+0.2,""], stocks:[BC(605)+0.3,""],
 scroll:[BC(604)+0.2,"fourth and fifth years of Jehoiakim (36:1, 9)"], rechabites:[BC(599),"when Nebuchadnezzar came against the land (35:11)"],
 exile597:[BC(597)+0.2,"Jehoiachin's three months (2 Kings 24:8)"], yoke:[BC(594)+0.4,"fourth year of Zedekiah (28:1)"], letter:[BC(594)+0.5,""], seraiah:[BC(594)+0.6,"fourth year of Zedekiah (51:59)"],
 lachish:[BC(588),"during the siege (34:7)"], arrested:[BC(588)+0.4,"when the Chaldeans withdrew (37:11)"], courtguard:[BC(588)+0.5,""],
 field:[BC(587)+0.2,"tenth year of Zedekiah (32:1)"], cistern:[BC(587)+0.5,""], secret:[BC(587)+0.7,""],
 fall:[BC(586)+0.5,"eleventh year of Zedekiah, fourth month, ninth day (39:2)"], freed:[BC(586)+0.55,""], ramah:[BC(586)+0.6,""], mizpah:[BC(586)+0.62,""],
 gedaliah:[BC(586)+0.75,"the seventh month (41:1)"], geruth:[BC(586)+0.8,""], egypt:[BC(586)+0.9,""], stones:[BC(585),""], queen:[BC(580),"years later"],
 jehoiachin:[BC(561),"thirty-seventh year of the exile (52:31)"]
};

/* periods used as headers in the Both together list: [first event id, title] */
const PERIODS = [
 ["call","Under Josiah"],
 ["jehoahaz","Under Jehoahaz and Jehoiakim"],
 ["yoke","Under Zedekiah"],
 ["fall","The fall of Jerusalem"],
 ["egypt","In Egypt and Babylon"]
];

/* timeline bands: the forty years of preaching, the siege widened, the years after squeezed */
function TIMELINE(minY, maxY){
  const segs=[
    {a:BC(628),b:BC(609),f:.2,name:'Josiah'},{a:BC(609),b:BC(597),f:.27,name:'Jehoiakim'},
    {a:BC(597),b:BC(586),f:.33,name:'Zedekiah'},{a:BC(586),b:BC(560),f:.2,name:'After the fall'}];
  const ticks=[[BC(627),'627 BC'],[BC(609),'609 BC'],[BC(597),'597 BC'],[BC(586),'586 BC'],[BC(561),'561 BC']];
  return {segs, ticks};
}

/* ============================================================
   GEOGRAPHY — coastlines, lakes, rivers [lat, lon]
   ============================================================ */
const GEO = {
 sea:[
  // eastern Mediterranean, leaving Cyprus as land
  [[30.80,30.60],[30.83,30.95],[31.20,29.90],[31.32,30.07],[31.45,30.36],[31.58,30.90],[31.52,31.84],[31.27,32.30],[31.07,32.60],[31.15,33.10],[31.13,33.80],[31.30,34.24],[31.52,34.43],[31.67,34.55],[32.05,34.75],[32.33,34.85],[32.50,34.89],[32.83,34.96],[32.92,35.07],[33.27,35.20],[33.56,35.37],[33.90,35.48],[34.12,35.64],[34.45,35.82],[34.70,35.90],[35.10,35.92],[35.52,35.77],[35.85,35.83],[36.20,35.95],[36.58,36.17],[36.85,36.15],[36.80,35.60],[36.70,35.20],[36.55,34.60],[36.20,33.90],[36.15,33.40],[36.10,30.60],
   [35.35,30.60],[35.35,32.90],[35.38,33.60],[35.45,34.10],[35.66,34.58],[35.40,34.10],[35.10,33.95],[34.98,34.07],[34.65,33.00],[34.70,30.60]],
  // Gulf of Suez and Gulf of Aqaba
  [[29.97,32.55],[29.60,32.36],[29.11,32.66],[28.36,33.08],[27.25,33.83],[26.60,33.95],[26.60,36.40],[27.35,35.69],[28.03,35.23],[28.40,34.80],[29.29,34.94],[29.53,35.00],[29.55,34.95],[29.49,34.90],[28.97,34.66],[28.49,34.51],[27.91,34.33],[27.73,34.25],[28.24,33.62],[28.90,33.18],[29.04,33.10],[29.59,32.70],[29.93,32.58]]
 ],
 lakes:[
  [[30.47,32.33],[30.40,32.40],[30.30,32.45],[30.22,32.47],[30.24,32.40],[30.33,32.34],[30.42,32.30]],
  [[30.59,32.27],[30.57,32.31],[30.55,32.29],[30.56,32.25]],
  [[31.770,35.535],[31.700,35.585],[31.500,35.585],[31.330,35.565],[31.250,35.490],[31.150,35.480],[31.040,35.440],[31.150,35.395],[31.350,35.395],[31.550,35.420],[31.720,35.480]],
  [[32.905,35.622],[32.870,35.650],[32.815,35.648],[32.755,35.635],[32.712,35.590],[32.720,35.560],[32.770,35.546],[32.830,35.520],[32.872,35.548],[32.890,35.598]]
 ],
 rivers:{
  nile:[[29.0,31.05],[29.5,31.2],[30.05,31.23],[30.2,31.15]],
  rosetta:[[30.2,31.15],[30.5,30.95],[30.8,30.75],[31.1,30.50],[31.45,30.36]],
  damietta:[[30.2,31.15],[30.5,31.2],[30.8,31.35],[31.1,31.55],[31.3,31.7],[31.52,31.84]],
  pelusiac:[[30.2,31.15],[30.45,31.45],[30.70,31.75],[30.85,32.05],[31.04,32.55]],
  jordanUpper:[[33.25,35.69],[33.20,35.645],[33.15,35.62],[33.115,35.61]],
  jordanMid:[[33.055,35.615],[33.00,35.628],[32.95,35.635],[32.905,35.623]],
  jordanLower:[[32.709,35.573],[32.55,35.558],[32.40,35.553],[32.25,35.545],[32.10,35.535],[31.95,35.535],[31.84,35.540],[31.77,35.555]],
  orontes:[[33.95,36.40],[34.30,36.45],[34.60,36.60],[34.85,36.65],[35.13,36.75],[35.45,36.50],[35.80,36.40],[36.10,36.30],[36.20,36.10],[36.05,35.97]],
  euphrates:[[37.70,38.25],[37.25,38.00],[36.83,38.02],[36.40,38.07],[36.00,38.15],[35.95,38.60]],
  litani:[[33.34,35.25],[33.33,35.48],[33.55,35.65],[33.75,35.82],[33.90,35.95],[34.10,36.10]]
 },
 regions:[]
};

/* peoples and lands: [text, lat, lon, size] */
const REGION_LABELS = [
 ["JUDAH",31.45,35.00,1.0],["SAMARIA",32.25,35.15,0.75],["PHILISTIA",31.55,34.55,0.65],["EGYPT",30.20,31.40,1.4],["SINAI",29.85,33.60,1.1],
 ["AMMON",31.95,36.15,0.8],["MOAB",31.35,35.90,0.8],["EDOM",30.55,35.65,0.8],["ARAM",33.70,36.80,0.9],["HAMATH",35.30,37.10,0.8],["PHOENICIA",33.45,35.40,0.65]
];
/* feature labels: [text, lat, lon, size, class, minZoom, rotation] */
const FEATURE_LABELS = [
 ["Mediterranean Sea",32.50,33.40,1.3,"sea",0,-70],["Dead Sea",31.50,35.49,0.7,"lake",250,-75],["Sea of Galilee",32.82,35.60,0.6,"lake",500,0],
 ["Jordan River",32.25,35.585,0.7,"lake",350,-85],["Nile",29.60,31.20,0.8,"lake",0,-80],["Gulf of Suez",29.30,32.70,0.75,"sea",0,-55],["Gulf of Aqaba",29.10,34.85,0.7,"sea",0,-70],
 ["Orontes",34.70,36.72,0.6,"lake",150,-75],["Euphrates",36.30,38.15,0.7,"lake",0,-80],["Bitter Lakes",30.33,32.52,0.5,"lake",500,-60],["Wadi Qelt",31.84,35.36,0.5,"lake",1500,0]
];

/* ============================================================
   ROADS — ancient routes (best guesses); points are place ids or [lat, lon]
   ============================================================ */
const ROADS = [
 {name:"Jerusalem: the city and the temple",kind:"street",note:"",pts:["hinnom","jerusalem","courtguard","temple","benjamingate"]},
 {name:"Jerusalem to Anathoth",kind:"road",note:"North-east over Mount Scopus, about 5 km.",pts:["benjamingate",[31.795,35.243],"anathoth"]},
 {name:"Anathoth to the springs of Perath",kind:"track",note:"Down the Wadi Qelt to Ein Prat.",pts:["anathoth",[31.822,35.285],[31.8243,35.2996],[31.8279,35.303],[31.83,35.3013],[31.8307,35.3055],"perath"]},
 {name:"Ridge route north",kind:"road",note:"Along the watershed past Ramah and Mizpah toward Bethel and Shechem.",pts:["benjamingate",[31.82,35.23],"ramah","mizpah",[31.93,35.23],[32.05,35.25],[32.2135,35.2817]]},
 {name:"Mizpah to Gibeon",kind:"road",note:"",pts:["mizpah",[31.87,35.20],"gibeon"]},
 {name:"Shechem to Megiddo",kind:"road",note:"North by Dothan to the Jezreel Valley.",pts:[[32.2135,35.2817],[32.28,35.20],[32.4167,35.2389],[32.50,35.22],"megiddo"]},
 {name:"Megiddo to Riblah",kind:"road",note:"North by Hazor and Dan into the Beqa' valley and down the Orontes — the road of Neco and of Nebuchadnezzar.",pts:["megiddo",[32.6327,35.2887],[32.6573,35.3288],[32.6934,35.3714],[32.6992,35.3842],[32.7,35.41],[32.7514,35.4383],[32.7644,35.4502],[32.776,35.4519],[32.7991,35.4767],[32.8244,35.4921],[32.87,35.54],[33.0172,35.5683],[33.2486,35.6522],[33.5,35.8],[33.85,36.05],[34.15,36.3],"riblah"]},
 {name:"Riblah to Carchemish",kind:"road",note:"North by Hamath and Aleppo to the Euphrates.",pts:["riblah",[34.73,36.72],[35.13,36.76],[35.80,36.95],[36.20,37.13],[36.45,37.55],"carchemish"]},
 {name:"Jerusalem down to Jericho",kind:"road",note:"Zedekiah's flight by night toward the Arabah (39:4).",pts:["jerusalem",[31.79,35.27],[31.82,35.33],[31.84,35.40],"jericho"]},
 {name:"Jerusalem to Bethlehem",kind:"road",note:"",pts:["jerusalem",[31.74,35.22],"bethlehem","geruth"]},
 {name:"Down to Egypt",kind:"road",note:"West through the Shephelah past Lachish to Gaza, then along the coast by Raphia to Pelusium and Tahpanhes — the way the remnant took to Egypt.",pts:["geruth",[31.68,35.05],[31.6,34.92],"lachish",[31.5,34.47],[31.28,34.24],[31.13,33.8],[31.1268,33.7914],[31.124,33.7238],[31.1115,33.6868],[31.1087,33.566],[31.1046,33.5563],[31.1046,33.3389],[31.0463,33.1923],[31.0407,33.1553],[31.0407,33.123],[31.05,33.1],[31.0384,33.0641],[31.0312,32.9567],[31.0312,32.6343],[31.04,32.55],[31.0065,32.5095],"migdol",[30.9962,32.4755],[30.9984,32.4702],[30.9969,32.4694],[30.9931,32.4606],[30.9916,32.4474],[30.9886,32.443],[30.9666,32.3928],[30.9514,32.3832],[30.9286,32.3313],[30.9233,32.3251],[30.9195,32.3163],[30.9051,32.297],[30.8991,32.2829],[30.8945,32.2776],[30.8793,32.2425],[30.8733,32.2328],[30.8657,32.2152],[30.8657,32.2029],[30.8672,32.202],[30.8687,32.1959],[30.868,32.1888],[30.8626,32.1774],"tahpanhes"]},
 {name:"Tahpanhes to Memphis",kind:"road",note:"Up the eastern Delta to the old capital.",pts:["tahpanhes",[30.60,31.80],[30.30,31.40],"memphis"]},
 {name:"Lachish to Azekah",kind:"road",note:"",pts:["lachish",[31.63,34.89],"azekah",[31.75,35.05],[31.7538,35.0595],[31.7495,35.0713],[31.7502,35.0873],[31.7553,35.0949],[31.756,35.1169],[31.7711,35.1422],[31.78,35.15],"jerusalem"]}
];

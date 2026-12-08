/* ============================================================
   DATA — Exile and Return map (Daniel, Ezekiel, Esther, Ezra, Nehemiah)
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx | mtnctx | off | unk (location unknown: listed, not drawn)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   Five routes, one for each person, each in time order (Daniel's and Ezekiel's books are not wholly in time order).
   The Ezra route also covers Ezra 1–6, the first return under Zerubbabel that his book tells before his own journey.
   Where a prophet is carried somewhere “in visions of God”, the leg is marked as a vision, not a journey.
   ============================================================ */
const PLACES = {
  jerusalem:["Jerusalem",31.7767,35.2345,"town",1,"Besieged and plundered in 605 and 597, destroyed in 586; the exiles returned from 538, rebuilt the temple (finished 515) and, under Nehemiah, the walls (445)."],
  temple:["The house of the LORD",31.7781,35.2354,"site",2,"Ezekiel was brought here “in visions of God” and saw the glory of the LORD leave the temple (Ezekiel 8–11); the second temple was finished here in 515 BC (Ezra 6:15)."],
  babylon:["Babylon",32.5422,44.4211,"town",1,"Nebuchadnezzar's capital on the Euphrates, where Daniel served the kings and the exiles of Judah were settled; taken by Cyrus in 539 BC (Daniel 5:30–31)."],
  dura:["The plain of Dura (perhaps near Babylon)",32.47,44.46,"site",2,"Where Nebuchadnezzar set up the golden image, 60 cubits high, “in the plain of Dura, in the province of Babylon” (Daniel 3:1). The site is not known; mounds called Tulul Dura south of Babylon have been suggested."],
  tigris:["The Tigris (Hiddekel)",33.10,44.55,"water",2,"“I was standing on the bank of the great river (that is, the Tigris)” — Daniel's last vision (10:4). Where on the river is not said; its nearest reach to Babylon is shown."],
  chebar:["The Chebar canal (by Nippur)",32.1267,45.2330,"water",1,"The “river Chebar” where Ezekiel saw the heavens opened (Ezekiel 1:1–3) was the naru kabari, “the great canal”, named in Babylonian tablets of the time near Nippur, where Judean exiles are recorded living."],
  telabib:["Tel-abib (by the Chebar; site unknown)",32.16,45.13,"site",1,"The exiles' settlement where Ezekiel lived and sat overwhelmed seven days (3:15); elders of Judah met in his house (8:1). Its site is not known."],
  valley:["The valley (the plain near Tel-abib)",32.09,45.08,"site",2,"“Arise, go out into the valley” (3:22): the same plain where Ezekiel later saw the valley full of dry bones (37:1)."],
  susa:["Susa (Shushan)",32.1894,48.2581,"town",1,"Shush in Iran, the Persian kings' winter capital: the setting of Esther, where Nehemiah served as cupbearer (Nehemiah 1:1), and where Daniel saw himself in his vision (Daniel 8:2)."],
  ulai:["The Ulai canal",32.21,48.22,"water",2,"“I was in Susa the citadel, in the province of Elam … I was at the Ulai canal” (Daniel 8:2): in the vision of the ram and the goat."],
  ecbatana:["Ecbatana (Achmetha)",34.7983,48.5146,"town",1,"Hamadan, the Persian kings' summer capital. In its archive Darius found Cyrus's decree to rebuild the temple (Ezra 6:2)."],
  ahava:["The Ahava canal (near Babylon; site unknown)",32.78,44.22,"water",2,"Ezra gathered the returning exiles “by the river that runs to Ahava”, camped three days, found no Levites, and proclaimed a fast for a safe journey (Ezra 8:15–23). Its site is not known."],
  ono:["Ono",32.0631,34.8600,"ctx",2,"“Come and let us meet together at Hakkephirim in the plain of Ono.” — “I am doing a great work and I cannot come down” (Nehemiah 6:2–3)."],
  tadmor:["Tadmor (Palmyra)",34.5514,38.2683,"ctx",3,"The oasis on the desert road from the Euphrates to Damascus."],
  damascus:["Damascus",33.5115,36.3064,"ctx",3,""]
};

/* ============================================================
   NAMES — [Greek (Septuagint / New Testament), Hebrew or Aramaic (Leningrad Codex), transliteration, meaning, source]
   ============================================================ */
const NAMES = {
  jerusalem:["Ἰερουσαλήμ","יְרוּשָׁלִַם","Yerushalayim","Aramaic Yerushlem","OT"],
  temple:["","בֵּית יְהוָה","Beit YHWH","“the house of the LORD”","OT"],
  babylon:["Βαβυλών","בָּבֶל","Bavel","","OT"],
  dura:["","בִּקְעַת דּוּרָא","Biq'at Dura","“the plain of Dura” (Aramaic)","OT"],
  tigris:["","חִדָּקֶל","Ḥiddeqel","the Tigris","OT"],
  chebar:["","נְהַר כְּבָר","Nehar Kevar","“the river Chebar”","OT"],
  telabib:["","תֵּל אָבִיב","Tel Aviv","“mound of the barley ears”","OT"],
  valley:["","הַבִּקְעָה","ha-Biq'ah","“the valley, the plain”","OT"],
  susa:["Σοῦσα","שׁוּשַׁן הַבִּירָה","Shushan ha-Birah","“Susa the citadel”","OT"],
  ulai:["","אוּלָי","Ulai","","OT"],
  ecbatana:["Ἐκβάτανα","אַחְמְתָא","Aḥmeta","Aramaic","OT"],
  ahava:["","אַהֲוָא","Ahava","","OT"],
  ono:["","אוֹנוֹ","Ono","","OT"]
};

/* ============================================================
   H — events in time order: {id, p, t, n, m: places mentioned, at: where an unnamed place is named}
   ============================================================ */
const H = [
 /* ---- Taken to Babylon ---- */
 {id:"siege",p:"jerusalem",t:"In the third year of Jehoiakim, Nebuchadnezzar king of Babylon comes to Jerusalem and besieges it; the Lord gives Jehoiakim into his hand with some of the vessels of the house of God, which he carries to the land of Shinar",m:["babylon"]},
 {id:"court",p:"babylon",t:"Daniel, Hananiah, Mishael and Azariah, youths of the royal family, are taken to be taught the literature and language of the Chaldeans, and renamed Belteshazzar, Shadrach, Meshach and Abednego. Daniel resolves not to defile himself with the king's food: ten days of vegetables and water, and they look better than all the others",at:"1:1"},
 {id:"statue",p:"babylon",t:"Nebuchadnezzar dreams and demands that the wise men tell him the dream as well as its meaning. God reveals it to Daniel in a night vision: a great image of gold, silver, bronze, iron and clay, struck by a stone cut out by no human hand, which becomes a great mountain. “The God of heaven will set up a kingdom that shall never be destroyed.” Daniel is made ruler over the province of Babylon"},
 {id:"furnace",p:"dura",t:"The king sets up an image of gold on the plain of Dura. Shadrach, Meshach and Abednego will not bow: “Our God whom we serve is able to deliver us … But if not … we will not serve your gods.” Thrown into the burning fiery furnace, they walk in the fire unhurt, and a fourth is with them, like a son of the gods"},
 /* ---- Ezekiel among the exiles ---- */
 {id:"chebar",p:"chebar",t:"In the fifth year of King Jehoiachin's exile, by the Chebar canal in the land of the Chaldeans, the heavens are opened and Ezekiel the priest sees visions of God: a storm wind from the north, four living creatures, wheels full of eyes, and above them a throne and the likeness of the glory of the LORD"},
 {id:"telabib",p:"telabib",t:"“Son of man, eat this scroll.” The Spirit lifts him up and he comes to the exiles at Tel-abib by the Chebar, and sits among them seven days, overwhelmed. “I have made you a watchman for the house of Israel”"},
 {id:"signs",p:"telabib",t:"He draws Jerusalem on a brick and lays siege to it, lies on his left side 390 days and on his right side 40, eats rationed bread, shaves his head and beard and divides the hair — a third burned, a third struck with the sword, a third scattered to the wind",at:"3:15"},
 {id:"vision",p:"temple",t:"In the sixth year, as the elders of Judah sit before him in his house, a hand takes him by a lock of his head and the Spirit brings him “in visions of God to Jerusalem”: the image of jealousy at the north gate, seventy elders burning incense in the dark, women weeping for Tammuz, men bowing to the sun. The glory of the LORD rises from the threshold, leaves the city and stands on the mountain east of it"},
 {id:"wife",p:"telabib",t:"Taken back in the vision to Chaldea, he tells the exiles all he has seen. On the day the king of Babylon lays siege to Jerusalem, the LORD takes away the delight of his eyes: his wife dies at evening, and he is told not to mourn — a sign of the grief to come",at:"3:15"},
 {id:"fugitive",p:"telabib",t:"In the twelfth year of the exile a man who has escaped from Jerusalem comes: “The city has been struck down.” Ezekiel's mouth is opened, and he is no longer silent. “As I live, I have no pleasure in the death of the wicked”",at:"3:15"},
 {id:"bones",p:"valley",t:"The hand of the LORD sets him down in the middle of the valley; it is full of very dry bones. “Son of man, can these bones live?” — “O Lord GOD, you know.” He prophesies: a rattling, bone to its bone, sinews and flesh, and breath comes into them — an exceedingly great army. “I will open your graves … and bring you into the land of Israel”"},
 {id:"newtemple",p:"temple",t:"In the twenty-fifth year of the exile, in visions of God, he is brought to a very high mountain in the land of Israel and shown a new temple, measured gate by gate by a man like bronze. The glory of the LORD returns by the east gate; water flows from under the threshold to the Dead Sea and makes it fresh. The name of the city from that time: “The LORD is there”",m:["jerusalem"]},
 {id:"tree",p:"babylon",t:"Nebuchadnezzar dreams of a great tree cut down. Walking on his palace roof — “Is not this great Babylon, which I have built?” — he is driven from among men to eat grass like an ox until he knows that the Most High rules the kingdom of men. His reason returns: “Now I, Nebuchadnezzar, praise and extol and honor the King of heaven”"},
 /* ---- The last years of Babylon ---- */
 {id:"beasts",p:"babylon",t:"In the first year of Belshazzar, Daniel's dream: four great beasts rise from the sea; the Ancient of Days takes his seat, and with the clouds of heaven comes one like a son of man, given an everlasting dominion"},
 {id:"ram",p:"ulai",t:"In the third year of Belshazzar, in a vision, Daniel sees himself in Susa the citadel by the Ulai canal: a two-horned ram (Media and Persia) and a goat with one great horn from the west (Greece). Gabriel explains it; Daniel is sick for days, then rises and goes about the king's business"},
 {id:"feast",p:"babylon",t:"Belshazzar drinks from the gold vessels of the temple at a feast for a thousand lords. A man's hand writes on the plaster of the wall: MENE, MENE, TEKEL, and PARSIN. “You have been weighed in the balances and found wanting.” That very night Belshazzar is killed, and Darius the Mede receives the kingdom"},
 {id:"seventy",p:"babylon",t:"In the first year of Darius, Daniel reads in the books, in the word of the LORD to Jeremiah, that seventy years must pass for the desolations of Jerusalem. He prays with fasting and confession: “O Lord, hear; O Lord, forgive.” Gabriel brings the seventy weeks",m:["jerusalem"],at:"7:1"},
 {id:"lions",p:"babylon",t:"The officials trap Daniel with a decree: no prayer to any god or man but the king for thirty days. Daniel goes to his house, where his windows open toward Jerusalem, and prays three times a day as before. He is thrown into the den of lions; at dawn the king runs to the den: “My God sent his angel and shut the lions' mouths”",m:["jerusalem"],at:"5:7"},
 /* ---- Cyrus and the return ---- */
 {id:"decree",p:"babylon",t:"In the first year of Cyrus king of Persia the LORD stirs up his spirit: “The LORD, the God of heaven, has given me all the kingdoms of the earth, and he has charged me to build him a house at Jerusalem.” Cyrus brings out the temple vessels Nebuchadnezzar had taken and counts them out to Sheshbazzar"},
 {id:"return",p:"jerusalem",t:"The first exiles return with Zerubbabel and Jeshua, each to his own town: 42,360, with servants and singers, horses, mules, camels and donkeys, and gifts for the house of God"},
 {id:"altar",p:"jerusalem",t:"In the seventh month the people gather as one man to Jerusalem; they build the altar and keep the Feast of Booths. In the second year the foundation of the temple is laid: the people shout for joy, and old men who had seen the first house weep aloud, and the sound is heard far away"},
 {id:"tigris",p:"tigris",t:"In the third year of Cyrus, after three weeks of mourning, Daniel stands on the bank of the great river, the Tigris, and sees a man clothed in linen, his face like lightning. A long vision of the kings to come, and of the time of the end: “Many of those who sleep in the dust of the earth shall awake … Go your way, Daniel … you shall rest and shall stand in your allotted place at the end of the days”"},
 {id:"opposition",p:"jerusalem",t:"The people of the land discourage the builders and hire counselors against them. The work on the house of God stops until the second year of Darius king of Persia (the chapter also records later letters against the rebuilding of the city)"},
 {id:"prophets",p:"jerusalem",t:"Haggai and Zechariah prophesy, and Zerubbabel and Jeshua begin again to build. Tattenai the governor asks, “Who gave you a decree to build this house?” and writes to Darius"},
 {id:"ecbatana",p:"ecbatana",aside:1,t:"Darius has the archives searched, and in Ecbatana, the citadel in the province of Media, a scroll is found: Cyrus's decree that the house be rebuilt, its cost paid from the royal treasury. “Let the work on this house of God alone”"},
 {id:"finished",p:"jerusalem",t:"The house is finished on the third day of Adar, in the sixth year of Darius. The returned exiles dedicate it with joy, offer a sin offering for all Israel, and keep the Passover"},
 /* ---- Esther in Susa ---- */
 {id:"vashti",p:"susa",t:"Ahasuerus, who reigns from India to Ethiopia, holds a feast of 180 days in Susa the citadel, then seven days for all the people. Queen Vashti refuses to come at his command and is deposed"},
 {id:"queen",p:"susa",t:"Young women are gathered to Susa. Hadassah, that is Esther, the orphan cousin of Mordecai the Jew, wins favor and is made queen, not telling her people. Mordecai, sitting in the king's gate, uncovers a plot to kill the king; it is written in the chronicles"},
 {id:"haman",p:"susa",t:"Mordecai will not bow to Haman the Agagite. Haman casts lots (pur) and obtains a decree to destroy all the Jews in one day, the thirteenth of Adar. The couriers go out; the king and Haman sit down to drink, “but the city of Susa was thrown into confusion”"},
 {id:"suchatime",p:"susa",t:"Mordecai tears his clothes and cries out in the city. “Who knows whether you have not come to the kingdom for such a time as this?” Esther: “Gather all the Jews to be found in Susa, and hold a fast on my behalf … Then I will go to the king, though it is against the law, and if I perish, I perish”"},
 {id:"scepter",p:"susa",t:"On the third day Esther stands in the inner court; the king holds out the golden scepter. She invites the king and Haman to a feast, and to another the next day. Haman, raging at Mordecai, builds a gallows fifty cubits high",at:"4:16"},
 {id:"sleepless",p:"susa",t:"That night the king cannot sleep; the chronicles are read, and he learns that Mordecai saved his life and was never honored. Haman, come to ask for Mordecai's death, is made to lead him through the city square on the king's horse: “Thus shall it be done to the man whom the king delights to honor”",at:"4:16"},
 {id:"gallows",p:"susa",t:"At the second feast Esther pleads for her life and her people: “A foe and enemy! This wicked Haman!” Haman is hanged on the gallows he had prepared for Mordecai",at:"4:16"},
 {id:"purim",p:"susa",t:"A second decree lets the Jews defend themselves; Mordecai goes out in royal robes of blue and white with a great golden crown, and the city of Susa shouts and rejoices. On the thirteenth of Adar the Jews prevail; the fourteenth and fifteenth become the days of Purim, of feasting and gladness and gifts to the poor. Mordecai is second only to the king"},
 /* ---- Ezra ---- */
 {id:"ezrago",p:"babylon",start:1,t:"In the seventh year of Artaxerxes, Ezra the scribe, skilled in the Law of Moses, goes up from Babylon with the king's letter, silver and gold, “for the good hand of his God was on him.” He had set his heart to study the Law, to do it and to teach it in Israel"},
 {id:"ahava",p:"ahava",t:"He gathers the people by the river that runs to Ahava and camps three days; finding no Levites, he sends for them. He proclaims a fast to ask God for a safe journey, “for I was ashamed to ask the king for soldiers and horsemen.” The silver, gold and vessels are weighed out to twelve priests"},
 {id:"arrive",p:"jerusalem",t:"They set out on the twelfth day of the first month; the hand of God delivers them from enemies and ambushes on the way, and they come to Jerusalem in the fifth month. The treasure is weighed in the house of God, and the returned exiles offer burnt offerings"},
 {id:"marriages",p:"jerusalem",t:"Told that the people have married women of the peoples of the land, Ezra tears his garment and his cloak and sits appalled. All the men of Judah gather in Jerusalem within three days and sit in the open square before the house of God, trembling because of the matter and the heavy rain, and agree to put away the foreign wives"},
 /* ---- Nehemiah and the walls ---- */
 {id:"nehsusa",p:"susa",t:"In the month Kislev, in the twentieth year, in Susa the citadel, Nehemiah hears that the survivors in Judah are in great trouble and the wall of Jerusalem is broken down, its gates burned. He weeps, mourns for days, fasts and prays"},
 {id:"cupbearer",p:"susa",t:"In Nisan, as cupbearer, he serves the king wine with a sad face. “What are you requesting?” He prays to the God of heaven, and asks to be sent to rebuild the city of his fathers' graves; the king grants letters to the governors beyond the River and timber from the king's forest",at:"1:1"},
 {id:"nightride",p:"jerusalem",t:"He comes to Jerusalem with army officers and horsemen. After three days he goes out by night, with a few men, by the Valley Gate past the Dragon's Spring to the Dung Gate, inspecting the broken walls. “Come, let us build the wall of Jerusalem.” — “Let us rise up and build”"},
 {id:"building",p:"jerusalem",t:"The wall is rebuilt section by section: the priests at the Sheep Gate, the men of Jericho, the goldsmiths and perfumers, Shallum and his daughters, each family opposite its own house"},
 {id:"swords",p:"jerusalem",t:"Sanballat, Tobiah and the Arabs plot to fight against Jerusalem. Half of Nehemiah's servants work and half hold spears; each builder has his sword strapped at his side; the trumpeter stands beside him. “Our God will fight for us”"},
 {id:"debts",p:"jerusalem",t:"A great outcry: families mortgaging fields and selling children into slavery to pay taxes and debts. Nehemiah rebukes the nobles; they restore the fields and vineyards and charge no interest. He himself takes no governor's food allowance for twelve years",at:"2:11"},
 {id:"wall",p:"jerusalem",t:"Sanballat invites him four times to meet in the plain of Ono: “I am doing a great work and I cannot come down.” The wall is finished on the twenty-fifth of Elul, in fifty-two days, and the enemies perceive that the work was done with the help of God",m:["ono"],at:"2:11"},
 {id:"reading",p:"jerusalem",t:"In the seventh month all the people gather as one man into the square before the Water Gate. Ezra the scribe stands on a wooden platform and reads the Book of the Law from early morning until midday; the Levites give the sense. The people weep; “Do not be grieved, for the joy of the LORD is your strength.” They keep the Feast of Booths with great rejoicing"},
 {id:"confession",p:"jerusalem",t:"On the twenty-fourth day the people of Israel fast in sackcloth, confess their sins and the iniquities of their fathers, and make a firm covenant in writing, sealed by their princes, Levites and priests",at:"8:15"},
 {id:"dedication",p:"jerusalem",t:"At the dedication of the wall the Levites come with cymbals, harps and lyres; two great thanksgiving choirs walk on the wall in opposite directions and meet at the house of God. “The joy of Jerusalem was heard far away”"},
 {id:"reforms",p:"jerusalem",t:"After going back to Artaxerxes king of Babylon in his thirty-second year, Nehemiah returns: he throws Tobiah's furniture out of the temple chamber, restores the Levites' portions, shuts the gates against Sabbath trading, and rebukes marriages with foreign women. “Remember me, O my God, for good”",m:["babylon"]}
];

/* each person's own passages, in time order: [reference, event id]. Bare references are in the person's own book. */
const TRACKS = {
 daniel:[
  ["1:1-2","siege"],["1:3-21","court"],["2:1-49","statue"],["3:1-30","furnace"],["4:1-37","tree"],["7:1-28","beasts"],["8:1-27","ram"],
  ["5:1-31","feast"],["9:1-27","seventy"],["6:1-28","lions"],["10:1-12:13","tigris"]
 ],
 ezekiel:[
  ["1:1-28","chebar"],["2:1-3:21","telabib"],["4:1-5:17","signs"],["8:1-11:25","vision"],["24:1-27","wife"],["33:21-33","fugitive"],
  ["37:1-14","bones"],["40:1-48:35","newtemple"]
 ],
 esther:[
  ["1:1-22","vashti"],["2:1-23","queen"],["3:1-15","haman"],["4:1-17","suchatime"],["5:1-14","scepter"],["6:1-14","sleepless"],
  ["7:1-10","gallows"],["8:1-10:3","purim"]
 ],
 ezra:[
  ["1:1-11","decree"],["2:1-70","return"],["3:1-13","altar"],["4:1-24","opposition"],["5:1-17","prophets"],["6:1-12","ecbatana"],
  ["6:13-22","finished"],["7:1-28","ezrago"],["8:15-30","ahava"],["8:31-36","arrive"],["9:1-10:44","marriages"],["Neh 8:1-18","reading"]
 ],
 nehemiah:[
  ["1:1-11","nehsusa"],["2:1-8","cupbearer"],["2:9-20","nightride"],["3:1-32","building"],["4:1-23","swords"],["5:1-19","debts"],
  ["6:1-19","wall"],["8:1-18","reading"],["9:1-38","confession"],["12:27-43","dedication"],["13:4-31","reforms"]
 ]
};

/* other Scripture about these events: [reference, event id, what it says] */
const OTHER = [
 ["Psalm 137:1-4","chebar","“By the waters of Babylon, there we sat down and wept, when we remembered Zion … How shall we sing the LORD's song in a foreign land?”"],
 ["Ezekiel 14:14","court","“Even if these three men, Noah, Daniel, and Job, were in it, they would deliver but their own lives by their righteousness” — Daniel named by Ezekiel"],
 ["Hebrews 11:33-34","lions","Who through faith … stopped the mouths of lions, quenched the power of fire"],
 ["Matthew 24:15","seventy","“When you see the abomination of desolation spoken of by the prophet Daniel, standing in the holy place …”"],
 ["Revelation 21:10-22","newtemple","Carried away in the Spirit to a great, high mountain, John is shown the holy city Jerusalem coming down out of heaven, measured with a golden rod; “its temple is the Lord God the Almighty and the Lamb”"],
 ["Isaiah 44:28-45:1","decree","“Who says of Cyrus, ‘He is my shepherd, and he shall fulfill all my purpose’; saying of Jerusalem, ‘She shall be built,’ and of the temple, ‘Your foundation shall be laid’”"],
 ["2 Chronicles 36:22-23","decree","The last words of the Hebrew Bible: Cyrus's decree — “Whoever is among you of all his people, may the LORD his God be with him. Let him go up”"],
 ["Haggai 1:1-15","prophets","In the second year of Darius, Haggai to Zerubbabel and Joshua: “Is it a time for you yourselves to dwell in your paneled houses, while this house lies in ruins?”"],
 ["Zechariah 4:6-10","prophets","“Not by might, nor by power, but by my Spirit, says the LORD of hosts … The hands of Zerubbabel have laid the foundation of this house; his hands shall also complete it”"]
];

/* ============================================================
   DATES — [year, "when" phrase]. BC(n) = the start of the year n BC; the fraction added is the time of year.
   Nebuchadnezzar 605–562; Babylon fell to Cyrus in October 539; Darius I 522–486; Ahasuerus = Xerxes I 486–465;
   Artaxerxes I 465–424 (Ezra came in his 7th year, 458; Nehemiah in his 20th, 445). Undated chapters are placed by content.
   ============================================================ */
const BC = n => 1 - n;   // the start of the year n BC: BC(n)+0.0 … +0.99 runs through that year
const DATES = {
 siege:[BC(605),"third year of Jehoiakim (Daniel 1:1)"], court:[BC(605)+0.3,"three years' training (1:5)"], statue:[BC(603),"second year of Nebuchadnezzar (2:1)"], furnace:[BC(600),"date not given"],
 chebar:[BC(593)+0.3,"fifth year of the exile, fourth month (Ezekiel 1:1–2)"], telabib:[BC(593)+0.35,""], signs:[BC(593)+0.5,""],
 vision:[BC(592)+0.5,"sixth year, sixth month (8:1)"], wife:[BC(588),"ninth year, tenth month (24:1)"], fugitive:[BC(585),"twelfth year, tenth month (33:21)"],
 bones:[BC(584),"date not given"], newtemple:[BC(573),"twenty-fifth year of the exile (40:1)"], tree:[BC(570),"date not given"],
 beasts:[BC(553),"first year of Belshazzar (7:1)"], ram:[BC(551),"third year of Belshazzar (8:1)"], feast:[BC(539)+0.8,"the night Babylon fell, October 539"],
 seventy:[BC(538),"first year of Darius the Mede (9:1)"], lions:[BC(538)+0.3,""],
 decree:[BC(538)+0.5,"first year of Cyrus (Ezra 1:1)"], return:[BC(537),""], altar:[BC(537)+0.5,"seventh month; the foundation in the second year (3:1, 8)"],
 tigris:[BC(536),"third year of Cyrus (Daniel 10:1)"], opposition:[BC(530),"until Darius's second year (4:24)"],
 prophets:[BC(520)+0.5,"second year of Darius (Haggai 1:1)"], ecbatana:[BC(519),""], finished:[BC(515)+0.2,"third of Adar, sixth year of Darius (6:15)"],
 vashti:[BC(483),"third year of Ahasuerus (Esther 1:3)"], queen:[BC(479),"seventh year (2:16)"], haman:[BC(474),"twelfth year (3:7)"],
 suchatime:[BC(474)+0.05,""], scepter:[BC(474)+0.1,""], sleepless:[BC(474)+0.11,""], gallows:[BC(474)+0.12,""], purim:[BC(473)+0.2,"13th–15th of Adar (9:1, 17–18)"],
 ezrago:[BC(458),"seventh year of Artaxerxes (Ezra 7:7)"], ahava:[BC(458)+0.02,"first month (8:31)"], arrive:[BC(458)+0.4,"fifth month (7:9)"], marriages:[BC(458)+0.75,"ninth month (10:9)"],
 nehsusa:[BC(445)-0.2,"Kislev, twentieth year of Artaxerxes (Nehemiah 1:1)"], cupbearer:[BC(445),"Nisan (2:1)"], nightride:[BC(445)+0.3,""], building:[BC(445)+0.35,""],
 swords:[BC(445)+0.4,""], debts:[BC(445)+0.45,""], wall:[BC(445)+0.55,"25th of Elul, in fifty-two days (6:15)"], reading:[BC(445)+0.65,"the seventh month (8:2)"],
 confession:[BC(445)+0.7,"24th day of the month (9:1)"], dedication:[BC(445)+0.8,""], reforms:[BC(432),"after the 32nd year of Artaxerxes (13:6)"]
};

/* periods used as headers in the All together list: [first event id, title] */
const PERIODS = [
 ["siege","Taken to Babylon"],
 ["chebar","Ezekiel among the exiles"],
 ["beasts","The last years of Babylon"],
 ["decree","Cyrus and the return"],
 ["vashti","Esther in Susa"],
 ["ezrago","Ezra comes to Jerusalem"],
 ["nehsusa","Nehemiah and the walls"]
];

/* timeline bands: the exile, the return, the long Persian years */
function TIMELINE(minY, maxY){
  const segs=[
    {a:BC(606),b:BC(586),f:.2,name:'Babylon rises'},{a:BC(586),b:BC(539),f:.2,name:'Exile'},{a:BC(539),b:BC(515),f:.2,name:'Return; the temple'},
    {a:BC(515),b:BC(465),f:.15,name:'Esther'},{a:BC(465),b:BC(430),f:.25,name:'Ezra & Nehemiah'}];
  const ticks=[[BC(605),'605 BC'],[BC(586),'586 BC'],[BC(539),'539 BC'],[BC(515),'515 BC'],[BC(474),'474 BC'],[BC(458),'458 BC'],[BC(445),'445 BC']];
  return {segs, ticks};
}

/* visions: Ezekiel and Daniel are carried “in visions of God” — the leg is drawn but not walked */
const LAKESIDE = ["telabib","temple","valley","babylon","ulai"];
const SEA_LEGS = {
 vision:{how:"In visions of God (Ezekiel 8:3)", icon:"✨", time:"in a vision", note:"“The Spirit lifted me up between earth and heaven and brought me in visions of God to Jerusalem” (8:3). Ezekiel's body stayed among the exiles."},
 wife:{how:"Taken back in the vision to Chaldea (Ezekiel 11:24)", icon:"✨", time:"in a vision", note:"“The Spirit lifted me up and brought me in the vision by the Spirit of God into Chaldea, to the exiles” (11:24)."},
 newtemple:{how:"In visions of God (Ezekiel 40:2)", icon:"✨", time:"in a vision", note:"“In visions of God he brought me to the land of Israel, and set me down on a very high mountain” (40:2)."},
 ram:{how:"In a vision (Daniel 8:2)", icon:"✨", time:"in a vision", note:"“I saw in the vision; and when I saw, I was in Susa the citadel” (8:2). Whether Daniel was there in body is not clear; afterward he rose and went about the king's business (8:27)."},
 feast:{how:"Back in Babylon", icon:"✨", time:"after the vision", note:"The vision of Daniel 8 came in the third year of Belshazzar; the feast of chapter 5 is his last night."}
};

/* ============================================================
   GEOGRAPHY — coastlines, lakes, rivers [lat, lon]
   ============================================================ */
const GEO = {
 sea:[
  [[31.07,33.00],[31.15,33.10],[31.13,33.80],[31.30,34.24],[31.52,34.43],[31.67,34.55],[32.05,34.75],[32.33,34.85],[32.50,34.89],[32.83,34.96],[32.92,35.07],[33.27,35.20],[33.56,35.37],[33.90,35.48],[34.12,35.64],[34.45,35.82],[34.70,35.90],[35.10,35.92],[35.52,35.77],[35.85,35.83],[36.20,35.95],[36.58,36.17],[36.85,36.15],[36.85,33.00]],
  // the head of the Persian Gulf
  [[30.05,47.95],[29.95,48.60],[30.00,49.10],[30.25,49.50],[30.10,50.20],[28.50,50.80],[28.50,47.95]]
 ],
 lakes:[
  [[31.770,35.535],[31.700,35.585],[31.500,35.585],[31.330,35.565],[31.250,35.490],[31.150,35.480],[31.040,35.440],[31.150,35.395],[31.350,35.395],[31.550,35.420],[31.720,35.480]],
  [[32.905,35.622],[32.870,35.650],[32.815,35.648],[32.755,35.635],[32.712,35.590],[32.720,35.560],[32.770,35.546],[32.830,35.520],[32.872,35.548],[32.890,35.598]]
 ],
 rivers:{
  jordanLower:[[32.709,35.573],[32.55,35.558],[32.40,35.553],[32.25,35.545],[32.10,35.535],[31.95,35.535],[31.84,35.540],[31.77,35.555]],
  jordanUpper:[[33.25,35.69],[33.20,35.645],[33.15,35.62],[33.115,35.61],[33.055,35.615],[32.95,35.635],[32.905,35.623]],
  euphrates:[[36.83,38.02],[36.40,38.07],[36.00,38.15],[35.95,38.60],[35.95,39.00],[35.75,39.55],[35.33,40.14],[34.95,40.55],[34.45,40.92],[34.40,41.40],[34.10,42.20],[33.64,42.83],[33.35,43.30],[33.10,43.90],[32.85,44.20],[32.54,44.42],[32.20,44.65],[31.95,45.10],[31.40,45.80],[31.00,46.30],[30.95,46.90],[31.00,47.40]],
  tigris:[[36.85,42.75],[36.36,43.13],[35.90,43.35],[35.46,43.26],[34.90,43.60],[34.20,43.87],[33.60,44.20],[33.35,44.40],[33.10,44.55],[32.80,44.90],[32.50,45.70],[32.00,46.30],[31.60,46.90],[31.00,47.40],[30.55,47.80],[30.05,47.95]],
  karkheh:[[33.60,47.60],[33.10,47.90],[32.60,48.10],[32.21,48.22],[31.90,48.00],[31.50,47.80]],
  karun:[[32.40,48.75],[32.05,48.85],[31.30,48.70],[30.40,48.30],[30.05,47.95]]
 },
 regions:[]
};

/* peoples and lands: [text, lat, lon, size] */
const REGION_LABELS = [
 ["JUDAH",31.45,35.00,0.9],["ARAM",33.70,36.80,0.8],["THE SYRIAN DESERT",33.40,39.80,1.1],["BABYLONIA (CHALDEA)",31.80,45.60,1.1],["ASSYRIA",36.00,43.60,0.9],
 ["ELAM",32.40,48.70,1.0],["MEDIA",35.20,48.20,1.0],["PERSIA",30.40,51.20,1.0],["ARABIA",30.30,40.50,1.2],["BEYOND THE RIVER",34.20,37.10,0.75]
];
/* feature labels: [text, lat, lon, size, class, minZoom, rotation] */
const FEATURE_LABELS = [
 ["Mediterranean Sea",33.20,34.40,1.1,"sea",0,-70],["Dead Sea",31.50,35.49,0.6,"lake",250,-75],["Persian Gulf",29.40,49.50,0.9,"sea",0,-30],
 ["Euphrates",34.30,41.70,0.9,"lake",0,-25],["Tigris",34.60,43.75,0.9,"lake",0,-70],["Zagros Mountains",33.60,47.20,0.8,"plain",0,-50],["Jordan",32.25,35.585,0.6,"lake",350,-85]
];

/* ============================================================
   ROADS — ancient routes (best guesses); points are place ids or [lat, lon]
   ============================================================ */
const ROADS = [
 {name:"Jerusalem: the city and the temple",kind:"street",note:"",pts:["jerusalem","temple"]},
 {name:"The road of the return",kind:"road",note:"From Babylon up the Euphrates by Hit and Mari, across the desert by Tadmor to Damascus, and south through Galilee and the hill country to Jerusalem — about 1,500 km. Ezra's company took four months (Ezra 7:9). Which way they went is not said.",pts:["babylon","ahava",[33.06,44.25],[33.64,42.83],[34.47,41.95],[34.55,40.89],[34.7,39.5],"tadmor",[34.2,37.5],[33.7,36.7],"damascus",[33.3,36.02],[33.33,35.85],[33.25,35.7],[33.0172,35.5683],[32.87,35.54],[32.8273,35.4887],[32.7998,35.475],[32.7774,35.4468],[32.7629,35.4425],[32.7528,35.4306],[32.7347,35.4203],[32.7,35.41],[32.55,35.33],[32.5331,35.3199],[32.5061,35.3118],[32.347,35.3136],[32.3401,35.3199],[32.3107,35.3208],[32.2984,35.3127],[32.2752,35.3136],[32.2628,35.3036],[32.2327,35.3009],[32.2196,35.2918],[32.2135,35.2817],[31.93,35.23],"jerusalem"]},
 {name:"Babylon to the Chebar canal",kind:"road",note:"South-east across the plain to Nippur and the settlements of the exiles.",pts:["babylon",[32.35,44.80],"telabib","chebar"]},
 {name:"Tel-abib to the valley",kind:"track",note:"",pts:["telabib","valley"]},
 {name:"Babylon to the Tigris",kind:"road",note:"East to the river.",pts:["babylon",[32.85,44.50],"tigris"]},
 {name:"Babylon to the plain of Dura",kind:"track",note:"",pts:["babylon","dura"]},
 {name:"Babylon to Susa",kind:"road",note:"East across the Tigris by Der, along the foot of the Zagros into Elam — part of the Persian royal road.",pts:["babylon",[32.60,44.85],[32.75,45.40],[33.12,45.93],[32.70,46.80],[32.40,47.50],"susa","ulai"]},
 {name:"Susa to Ecbatana",kind:"road",note:"North through the Zagros to the summer capital in Media.",pts:["susa",[32.2177,48.2687],[32.3431,48.2719],[32.3633,48.2783],[32.6585,48.2798],[32.703,48.2989],[32.7596,48.2941],[32.7919,48.3131],[32.8,48.3],[32.8186,48.277],[32.8277,48.2879],[32.8567,48.306],[32.8903,48.3078],[32.9269,48.3313],[32.9376,48.3458],[32.9467,48.3422],[32.9559,48.3295],[32.965,48.3368],[33.0001,48.335],[33.0535,48.3006],[33.0626,48.3042],[33.1236,48.2426],[33.1542,48.2227],[33.1755,48.2227],[33.1892,48.2336],[33.1984,48.2354],[33.2335,48.2354],[33.2502,48.2281],[33.3326,48.2299],[33.3479,48.2318],[33.3601,48.239],[33.3829,48.2408],[33.4607,48.3331],[33.4821,48.3494],[33.49,48.35],[33.5404,48.3338],[33.5737,48.2995],[33.6115,48.3031],[33.7477,48.2092],[33.7901,48.2074],[33.8657,48.1622],[33.9051,48.1622],[33.9565,48.1369],[34.0276,48.2019],[34.0458,48.2128],[34.0639,48.2074],[34.1033,48.267],[34.19,48.37],[34.2207,48.4405],[34.2441,48.4705],[34.3801,48.5604],[34.4459,48.5815],[34.5834,48.5992],[34.6009,48.6098],[34.6857,48.5992],[34.7398,48.5692],"ecbatana"]},
 {name:"Babylon to Ecbatana",kind:"road",note:"The great road through the Zagros by Behistun, where Darius carved his inscription.",pts:["babylon",[33.3,44.6],[34.1,45.3],[34.099,45.8499],[34.1018,45.8567],[34.1018,45.8972],[34.1102,45.9175],[34.1159,45.9377],[34.1159,45.9647],[34.1243,45.985],[34.1243,46.0255],[34.1355,46.0526],[34.1355,46.0661],[34.1327,46.0728],[34.1327,46.2147],[34.1355,46.2214],[34.1355,46.2755],[34.1917,46.4106],[34.1917,46.5221],[34.2085,46.566],[34.2085,46.593],[34.2197,46.62],[34.2197,46.6301],[34.2169,46.6369],[34.2169,46.6707],[34.2366,46.718],[34.2366,46.7484],[34.2394,46.7551],[34.2394,46.8159],[34.2843,46.924],[34.2843,46.951],[34.2899,46.9645],[34.2899,47.0557],[34.2927,47.0625],[34.2927,47.0895],[34.2955,47.0963],[34.2955,47.1368],[34.3657,47.3057],[34.3657,47.3226],[34.377,47.353],[34.377,47.3631],[34.3798,47.3699],[34.3798,47.4138],[34.3826,47.4205],[34.39,47.43],[34.3931,47.4338],[34.3836,47.428],[34.3908,47.4396],[34.3979,47.4454],[34.4027,47.4598],[34.4027,47.4685],[34.4171,47.5031],[34.4171,47.5089],[34.4266,47.532],[34.4266,47.5349],[34.496,47.6994],[34.5271,47.737],[34.5295,47.7428],[34.5295,47.7485],[34.5271,47.7543],[34.5271,47.8149],[34.5319,47.8265],[34.5319,47.838],[34.5343,47.8438],[34.5343,47.8525],[34.5415,47.8669],[34.5487,47.8871],[34.5487,47.9016],[34.5511,47.9073],[34.5511,47.9362],[34.575,47.9997],[34.575,48.0055],[34.6037,48.0748],[34.6037,48.0835],[34.6085,48.095],[34.6085,48.1008],[34.63,48.1528],[34.63,48.1585],[34.654,48.2192],[34.6635,48.2307],[34.6707,48.2452],[34.6875,48.2856],[34.6875,48.2942],[34.7258,48.3837],[34.7282,48.4126],[34.7377,48.4357],[34.7473,48.4473],[34.7497,48.453],[34.7617,48.4646],[34.7688,48.4761],[34.7736,48.4906],[34.7904,48.505],"ecbatana"]},
 {name:"Jerusalem to the plain of Ono",kind:"road",note:"Down by Beth-horon to the coastal plain.",pts:["jerusalem",[31.85,35.17],[31.888,35.098],[31.95,34.98],"ono"]}
];

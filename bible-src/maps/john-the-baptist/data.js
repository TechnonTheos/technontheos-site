/* ============================================================
   DATA — John the Baptist map (the four Gospels)
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx | mtnctx | off | unk (location unknown: listed, not drawn)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   One route per Gospel, in time order. Positions and dates match the Footsteps of Jesus map.
   The Gospels say only that John was put in prison; Josephus names the fortress of Machaerus (Antiquities 18.116–119).
   ============================================================ */
const PLACES = {
  temple:["The temple",31.7782,35.2355,"site",1,"Zechariah was serving as priest in the sanctuary when Gabriel appeared beside the altar of incense (Luke 1:8–11)."],
  jerusalem:["Jerusalem",31.7778,35.2315,"ctx",2,""],
  einkarem:["Hill country of Judea (trad. Ein Karem)",31.7680,35.1610,"site",1,"The home of Zechariah and Elizabeth, “a town of Judah” in the hill country (Luke 1:39, 65); the town is not named. Ein Karem is the traditional site of John's birth."],
  wilderness:["The wilderness of Judea",31.7300,35.3650,"area",1,"“The child grew and became strong in spirit, and he was in the wilderness until the day of his public appearance to Israel” (Luke 1:80); there the word of God came to him (3:2)."],
  bethabara:["Bethany beyond the Jordan",31.8370,35.5500,"site",1,"“These things took place in Bethany across the Jordan, where John was baptizing” (John 1:28; some manuscripts read Bethabara). Traditional site: al-Maghtas, the Wadi al-Kharrar, opposite Jericho."],
  aenon:["Aenon near Salim",32.3800,35.5200,"site",1,"“John also was baptizing at Aenon near Salim, because water was plentiful there” (John 3:23). Usually placed in the Jordan Valley south of Beth-shean; others look near Shechem."],
  machaerus:["Machaerus (prison)",31.5610,35.6270,"site",1,"Herod Antipas's fortress on a peak east of the Dead Sea, in Perea. The Gospels say only that John was put in prison; the Jewish historian Josephus says he was sent to Machaerus and put to death there."],
  jericho:["Jericho",31.8711,35.4439,"ctx",2,""],
  tiberias:["Tiberias",32.7940,35.5320,"ctx",2,"Herod Antipas's new capital on the Sea of Galilee."],
  sebaste:["Sebaste (Samaria)",32.2760,35.1970,"ctx",2,"By the 4th century John's tomb was venerated here."],
  qumran:["Qumran",31.7409,35.4592,"ctx",3,"The community of the Dead Sea Scrolls, in the same wilderness; some suggest John knew them — the Gospels say nothing of it."]
};

/* ============================================================
   NAMES — [Greek (New Testament), Hebrew or Aramaic, transliteration, meaning, source]
   ============================================================ */
const NAMES = {
  temple:["ναός","הֵיכָל","Heikhal","'the sanctuary' (Luke 1:9)","OT"],
  einkarem:["ἡ ὀρεινή","עֵין כֶּרֶם","ʿEin Kerem","'spring of the vineyard'; Luke says 'the hill country'","later"],
  wilderness:["ἡ ἔρημος","מִדְבַּר יְהוּדָה","Midbar Yehudah","'the wilderness of Judea' (Matthew 3:1)","OT"],
  bethabara:["Βηθανία πέραν τοῦ Ἰορδάνου","בֵּית עֲבָרָה","Beit ʿAvarah","some manuscripts: Bethabara, 'house of the crossing'","later"],
  aenon:["Αἰνών","עֵינַיִם","ʿEinayim","'springs'","later"],
  machaerus:["Μαχαιροῦς","מִכְוָר","Mikhvar","named by Josephus","later"]
};

/* ============================================================
   H — events in time order: {id, p, t, n, m: places mentioned, at: where an unnamed place is named}
   ============================================================ */
const H = [
 /* ---- Birth ---- */
 {id:"announce",p:"temple",t:"In the days of Herod, Zechariah the priest, of the division of Abijah, and his wife Elizabeth are old and childless. Chosen by lot to burn incense in the temple, he sees the angel Gabriel standing at the right of the altar: “Your wife Elizabeth will bear you a son, and you shall call his name John … he will be filled with the Holy Spirit even from his mother's womb … to make ready for the Lord a people prepared.” He doubts, and is struck mute",m:["jerusalem"]},
 {id:"visitation",p:"einkarem",t:"In Elizabeth's sixth month Mary comes into the hill country to greet her; the baby leaps in Elizabeth's womb, and she is filled with the Holy Spirit: “Blessed are you among women … the baby in my womb leaped for joy”"},
 {id:"birth",p:"einkarem",t:"Elizabeth bears a son; neighbors and relatives rejoice. On the eighth day they would call him Zechariah after his father, but Elizabeth says, “He shall be called John,” and Zechariah writes on a tablet, “His name is John.” His tongue is loosed; fear comes on all who live around them, and all these things are talked about through all the hill country of Judea"},
 {id:"growth",p:"wilderness",t:"Zechariah prophesies: “Blessed be the Lord God of Israel … And you, child, will be called the prophet of the Most High; for you will go before the Lord to prepare his ways.” The child grows and becomes strong in spirit, and he is in the wilderness until the day of his public appearance to Israel"},
 /* ---- The voice in the wilderness ---- */
 {id:"call",p:"wilderness",t:"In the fifteenth year of Tiberius Caesar the word of God comes to John son of Zechariah in the wilderness. “The voice of one crying in the wilderness: ‘Prepare the way of the Lord, make his paths straight.’” Clothed in camel's hair with a leather belt, he eats locusts and wild honey"},
 {id:"preaching",p:"bethabara",t:"Jerusalem and all Judea and all the region about the Jordan go out to him, and are baptized by him in the river Jordan, confessing their sins. “You brood of vipers! … Bear fruit in keeping with repentance.” To the crowds: share your tunics and food; to tax collectors: collect no more than you are told; to soldiers: rob no one. “He who is coming after me is mightier than I, whose sandals I am not worthy to carry. He will baptize you with the Holy Spirit and fire”",at:"Luke 3:3"},
 {id:"baptism",p:"bethabara",t:"Jesus comes from Galilee to the Jordan to be baptized by John. “I need to be baptized by you, and do you come to me?” — “Let it be so now, for thus it is fitting for us to fulfill all righteousness.” As he comes up from the water the heavens are opened, the Spirit descends like a dove, and a voice from heaven: “This is my beloved Son, with whom I am well pleased”",at:"Luke 3:3"},
 /* ---- Witness to the Lamb ---- */
 {id:"questioned",p:"bethabara",t:"Priests and Levites sent from Jerusalem ask, “Who are you?” — “I am not the Christ.” — “Are you Elijah?” — “I am not.” — “Are you the Prophet?” — “No.” — “I am the voice of one crying out in the wilderness.” This takes place in Bethany across the Jordan, where John is baptizing"},
 {id:"lamb",p:"bethabara",t:"The next day he sees Jesus coming toward him: “Behold, the Lamb of God, who takes away the sin of the world! … I saw the Spirit descend from heaven like a dove, and it remained on him … I have borne witness that this is the Son of God”",at:"John 1:28"},
 {id:"disciples",p:"bethabara",t:"The next day again John is standing with two of his disciples; as Jesus walks by he says, “Behold, the Lamb of God!” The two follow Jesus — one of them is Andrew, who finds his brother Simon: “We have found the Messiah”",at:"John 1:28"},
 {id:"aenon",p:"aenon",t:"John is baptizing at Aenon near Salim, because water is plentiful there, for he has not yet been put in prison. His disciples complain that all are going to Jesus. “A person cannot receive even one thing unless it is given him from heaven … The friend of the bridegroom rejoices greatly at the bridegroom's voice. Therefore this joy of mine is now complete. He must increase, but I must decrease”"},
 /* ---- Prison and death ---- */
 {id:"arrest",p:"machaerus",t:"Herod the tetrarch, reproved by John for Herodias, his brother Philip's wife, and for all the evil things he had done, adds this to them all: he locks John up in prison. Herod fears him, knowing that he is a righteous and holy man, and keeps him safe; when he hears him he is greatly perplexed, and yet he hears him gladly",m:["tiberias"],at:"Mark 6:17"},
 {id:"question",p:"machaerus",t:"In prison John hears about the deeds of the Christ and sends his disciples: “Are you the one who is to come, or shall we look for another?” — “Go and tell John what you hear and see: the blind receive their sight, the lame walk, lepers are cleansed, the deaf hear, the dead are raised up, and the poor have good news preached to them. And blessed is the one who is not offended by me.” Jesus: “Among those born of women none is greater than John”",at:"Matt 11:2"},
 {id:"death",p:"machaerus",t:"At Herod's birthday banquet the daughter of Herodias dances and pleases him; he swears to give her whatever she asks. Prompted by her mother: “The head of John the Baptist here on a platter.” The king is sorry, but because of his oaths and his guests he sends an executioner, who beheads John in the prison. His disciples come, take his body and lay it in a tomb, and go and tell Jesus",m:["sebaste"]}
];

/* each Gospel's own passages, in time order: [reference, event id] */
const TRACKS = {
 mt:[
  ["3:1-3","call"],["3:4-12","preaching"],["3:13-17","baptism"],["4:12","arrest"],["11:2-6","question"],["14:1-12","death"]
 ],
 mk:[
  ["1:2-4","call"],["1:5-8","preaching"],["1:9-11","baptism"],["1:14","arrest"],["6:14-29","death"]
 ],
 lk:[
  ["1:5-25","announce"],["1:39-45","visitation"],["1:57-66","birth"],["1:67-80","growth"],["3:1-6","call"],["3:7-18","preaching"],
  ["3:21-22","baptism"],["3:19-20","arrest"],["7:18-23","question"]
 ],
 jn:[
  ["1:19-28","questioned"],["1:29-34","lamb"],["1:35-42","disciples"],["3:22-36","aenon"]
 ]
};

/* other Scripture about these events: [reference, event id, what it says] */
const OTHER = [
 ["Malachi 4:5-6","announce","“Behold, I will send you Elijah the prophet … and he will turn the hearts of fathers to their children” — echoed by Gabriel (Luke 1:17)"],
 ["Isaiah 40:3","call","“A voice cries: ‘In the wilderness prepare the way of the LORD; make straight in the desert a highway for our God’”"],
 ["Malachi 3:1","call","“Behold, I send my messenger, and he will prepare the way before me” — quoted in Mark 1:2"],
 ["Acts 13:24-25","preaching","Paul at Pisidian Antioch: before Jesus' coming John had proclaimed a baptism of repentance to all the people of Israel"],
 ["Acts 19:1-7","preaching","At Ephesus Paul finds disciples who knew only John's baptism: “John baptized with the baptism of repentance, telling the people to believe in the one who was to come after him, that is, Jesus”"],
 ["John 10:40-42","questioned","Jesus went away again across the Jordan to the place where John had been baptizing at first … “John did no sign, but everything that John said about this man was true”"],
 ["Matthew 11:7-15","question","“What did you go out into the wilderness to see? A reed shaken by the wind? … A prophet? Yes, and more than a prophet … he is Elijah who is to come”"],
 ["Luke 9:7-9","death","Herod the tetrarch heard of all that was happening: “John I beheaded, but who is this about whom I hear such things?”"],
 ["Matthew 17:10-13","death","“Elijah has already come, and they did not recognize him, but did to him whatever they pleased.” The disciples understood that he was speaking of John the Baptist"],
 ["John 1:6-8","call","There was a man sent from God whose name was John; he came as a witness"],
 ["Luke 7:24-35","question","Among those born of women none is greater than John"],
 ["Matthew 21:25-32","preaching","John came to you in the way of righteousness; tax collectors and prostitutes believed him"],
 ["John 4:1-3","aenon","Jesus was making and baptizing more disciples than John"],
 ["John 5:33-35","aenon","He was the lamp that was burning and shining"],
 ["Acts 10:37-38","baptism","Beginning from Galilee after the baptism that John proclaimed"]
];

/* ============================================================
   DATES — [year, "when" phrase]. Negative values are years BC (yearStr: -5.25 → 7 BC); AD years are plain numbers.
   The same dates as the Footsteps of Jesus map: Jesus' birth about 5 BC, his baptism about AD 26.
   ============================================================ */
const BC = n => 1 - n;   // (not used: the dates are plain numbers, as in the Jesus map)
const DATES = {
 announce:[-5.25,"in the days of Herod, king of Judea (Luke 1:5)"], visitation:[-4.7,"Elizabeth's sixth month (1:36)"], birth:[-4.45,"about three months later (1:56–57)"],
 growth:[-4.4,"until the day of his public appearance (1:80)"],
 call:[26.5,"the fifteenth year of Tiberius (Luke 3:1)"], preaching:[26.6,""], baptism:[26.78,""],
 questioned:[26.95,""], lamb:[26.96,"the next day (John 1:29)"], disciples:[26.97,"the next day (1:35)"], aenon:[27.3,"before John was put in prison (3:24)"],
 arrest:[27.6,""], question:[28.5,""], death:[28.95,"at Herod's birthday (Mark 6:21)"]
};

/* periods used as headers in the All Gospels list: [first event id, title] */
const PERIODS = [
 ["announce","Birth"],
 ["call","The voice in the wilderness"],
 ["questioned","Witness to the Lamb"],
 ["arrest","Prison and death"]
];

/* timeline bands: the birth, the hidden years squeezed, the ministry wide */
function TIMELINE(minY, maxY){
  const segs=[{a:-5.6,b:-3.5,f:.3,name:'Birth'},{a:-3.5,b:26.4,f:.14,name:'In the wilderness'},{a:26.4,b:29.2,f:.56,name:'Ministry, prison, death'}];
  const ticks=[[-5.25,'7 BC'],[-4.45,'6 BC'],[26.78,'AD 26'],[27.6,'AD 27'],[28.95,'AD 28']];
  return {segs, ticks};
}

/* ============================================================
   GEOGRAPHY — coastlines, lakes, rivers [lat, lon]
   ============================================================ */
const GEO = {
 sea:[
  [[31.13,33.80],[31.30,34.24],[31.52,34.43],[31.67,34.55],[32.05,34.75],[32.33,34.85],[32.50,34.89],[32.83,34.96],[32.92,35.07],[33.27,35.20],[33.40,35.25],[33.40,33.80]]
 ],
 lakes:[
  [[31.770,35.535],[31.700,35.585],[31.500,35.585],[31.330,35.565],[31.250,35.490],[31.150,35.480],[31.040,35.440],[31.150,35.395],[31.350,35.395],[31.550,35.420],[31.720,35.480]],
  [[32.905,35.622],[32.870,35.650],[32.815,35.648],[32.755,35.635],[32.712,35.590],[32.720,35.560],[32.770,35.546],[32.830,35.520],[32.872,35.548],[32.890,35.598]]
 ],
 rivers:{
  jordanUpper:[[33.25,35.69],[33.20,35.645],[33.15,35.62],[33.115,35.61],[33.055,35.615],[32.95,35.635],[32.905,35.623]],
  jordanLower:[[32.709,35.573],[32.66,35.568],[32.62,35.563],[32.55,35.558],[32.47,35.566],[32.40,35.553],[32.32,35.562],[32.25,35.545],[32.17,35.540],[32.10,35.535],[32.03,35.525],[31.95,35.535],[31.88,35.545],[31.82,35.555],[31.77,35.555]],
  jabbok:[[32.10,35.535],[32.15,35.62],[32.20,35.72],[32.18,35.85],[32.08,35.95]],
  arnon:[[31.46,35.585],[31.45,35.70],[31.44,35.82]]
 },
 regions:[]
};

/* peoples and lands: [text, lat, lon, size] */
const REGION_LABELS = [
 ["GALILEE",32.85,35.30,1.0],["SAMARIA",32.25,35.15,0.9],["JUDEA",31.55,35.05,1.0],["PEREA",31.85,35.75,0.9],["DECAPOLIS",32.55,35.85,0.75],["IDUMEA",31.25,34.85,0.7],["NABATEA",31.10,35.80,0.75]
];
/* feature labels: [text, lat, lon, size, class, minZoom, rotation] */
const FEATURE_LABELS = [
 ["Mediterranean Sea",32.30,34.40,1.0,"sea",0,-70],["Sea of Galilee",32.82,35.60,0.7,"lake",300,0],["Dead Sea",31.45,35.49,0.8,"lake",250,-75],
 ["Jordan River",32.25,35.585,0.7,"lake",350,-85],["Judean Wilderness",31.62,35.30,0.6,"plain",400,-60]
];

/* ============================================================
   ROADS — Roman-era routes (best guesses); points are place ids or [lat, lon]
   ============================================================ */
const ROADS = [
 {name:"Jerusalem: the city and the temple",kind:"street",note:"",pts:["jerusalem","temple"]},
 {name:"Jerusalem to the hill country (Ein Karem)",kind:"road",note:"",pts:["jerusalem",[31.77,35.19],"einkarem"]},
 {name:"Jerusalem down to Jericho",kind:"road",note:"The steep road through the Judean wilderness.",pts:["jerusalem",[31.79,35.27],[31.78,35.32],"wilderness",[31.84,35.40],"jericho"]},
 {name:"Jericho to the Jordan",kind:"road",note:"East across the plain to the crossing.",pts:["jericho",[31.85,35.49],"bethabara"]},
 {name:"Jordan Valley road",kind:"road",note:"North along the valley to Aenon and Beth-shean.",pts:["jericho",[31.95,35.48],[32.1,35.52],[32.25,35.53],"aenon",[32.5,35.5],[32.7,35.56],[32.7112,35.5656],[32.743,35.5656],"tiberias"]},
 {name:"Into Perea and up to Machaerus",kind:"road",note:"Across the Jordan, south through Perea along the hills above the Dead Sea, and up to the fortress.",pts:["bethabara",[31.8,35.62],[31.7,35.66],[31.6,35.65],[31.5963,35.6448],[31.5935,35.6431],[31.5927,35.6372],[31.5913,35.6339],[31.587,35.6356],[31.5863,35.6339],[31.5848,35.6347],[31.5855,35.6322],[31.5827,35.6305],[31.5834,35.6313],[31.5819,35.6305],[31.5776,35.6322],[31.5769,35.6305],[31.5683,35.6347],[31.5632,35.6322],"machaerus"]},
 {name:"Ridge road to Samaria",kind:"road",note:"",pts:["jerusalem",[31.93,35.24],[32.05,35.25],[32.2135,35.2817],"sebaste"]}
];

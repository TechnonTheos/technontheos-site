/* ============================================================
   DATA — Peter map (the Gospels, Acts, Galatians, 1 Peter)
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx | mtnctx | off | unk (location unknown: listed, not drawn)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   Two routes: Peter in the Gospels (from meeting Jesus to being restored by the lake) and in Acts and the letters
   (from the upper room to Antioch and “Babylon”). Positions in Galilee and Jerusalem match the Footsteps of Jesus map.
   ============================================================ */
const PLACES = {
  // Galilee
  bethsaida:["Bethsaida",32.9100,35.6310,"town",2,"“Philip was from Bethsaida, the city of Andrew and Peter” (John 1:44); et-Tell or el-Araj."],
  capernaum:["Capernaum",32.8810,35.5750,"town",1,"Peter's home when Jesus called him: Jesus healed his mother-in-law in “the house of Simon and Andrew” (Mark 1:29). A 1st-century house under the octagonal church here has long been venerated as Peter's."],
  shore:["Lakeshore near Capernaum (Tabgha)",32.8730,35.5490,"site",2,"The north-west shore of the lake, the Tabgha area: the traditional site of the great catch and the call (Luke 5), and of the breakfast by the lake (John 21)."],
  sea:["Sea of Galilee (on the water)",32.8200,35.5900,"water",2,"Peter got out of the boat and walked on the water toward Jesus (Matthew 14:29). Where on the lake is not said."],
  caesarea:["Caesarea Philippi",33.2480,35.6940,"town",1,"At the springs of the Jordan below Mount Hermon (Banias): “You are the Christ, the Son of the living God” (Matthew 16:16)."],
  tabor:["Mount Tabor (traditional)",32.6866,35.3906,"mtn",1,"“A high mountain” (Matthew 17:1); Tabor has been the traditional mountain of the transfiguration since the 4th century. Many prefer Mount Hermon, near Caesarea Philippi, where the story begins."],
  hermon:["Mount Hermon",33.4160,35.8570,"mtnctx",2,"Another candidate for the mountain of the transfiguration."],
  bethabara:["Bethany beyond the Jordan",31.8370,35.5500,"site",2,"Where John baptized (John 1:28). Here Andrew brought his brother Simon to Jesus: “You shall be called Cephas” (1:42)."],
  feed5000:["Desolate place near Bethsaida",32.8920,35.6500,"site",3,"Where Jesus fed the 5,000 and Andrew, Simon Peter's brother, found the boy with five loaves and two fish (John 6:8–9). Luke 9:10 places it near Bethsaida; tradition commemorates it at Tabgha on the north-west shore."],
  // Jerusalem
  jerusalem:["Jerusalem",31.7778,35.2315,"town",1,"The center of the first church; Peter preached here at Pentecost and led the apostles until about AD 44."],
  temple:["The temple",31.7782,35.2355,"site",2,"Peter and John healed the lame man at the Beautiful Gate; the apostles met in Solomon's Portico (Acts 3:1–11; 5:12)."],
  upperroom:["The upper room (trad.)",31.7718,35.2292,"site",3,"The house is not identified; the Cenacle on Mount Zion is the traditional site."],
  bethphage:["Bethphage",31.7853,35.2525,"town",3,"Village on the Mount of Olives on the road from Bethany; the name means “house of unripe figs”. Peter: “Rabbi, look! The fig tree that you cursed has withered” (Mark 11:21)."],
  olives:["Mount of Olives",31.7785,35.2445,"mtn",2,"Peter, James, John and Andrew asked Jesus privately about the temple's end (Mark 13:3)."],
  gethsemane:["Gethsemane",31.7795,35.2397,"site",3,"Olive garden across the Kidron Valley; Peter drew his sword and cut off the ear of Malchus (John 18:10)."],
  caiaphas:["House of Caiaphas (trad.)",31.7716,35.2327,"site",3,"The courtyard where Peter denied Jesus three times. Traditional site: St. Peter in Gallicantu (“of the cock-crow”)."],
  golgotha:["The tomb (trad.)",31.7785,35.2296,"site",2,"Peter and the other disciple ran to the tomb on the first day of the week (John 20:3–8). Traditional site: the Church of the Holy Sepulchre."],
  // Judea, Samaria and the coast
  samaria:["Samaria (Sebaste)",32.2760,35.1970,"town",2,"Peter and John were sent from Jerusalem to the believers in Samaria, and confronted Simon the magician (Acts 8:14–24). Which city of Samaria is not said; the old capital, Sebaste, is shown."],
  lydda:["Lydda",31.9510,34.8880,"town",1,"Lod. Peter healed Aeneas, bedridden eight years (Acts 9:32–35)."],
  joppa:["Joppa",32.0540,34.7520,"town",1,"Peter raised Tabitha (Dorcas) here and stayed many days with Simon the tanner, whose house was by the sea; on its roof he saw the sheet let down from heaven (Acts 9:36–10:23)."],
  caesareamar:["Caesarea (Maritima)",32.5000,34.8920,"town",1,"The Roman capital of Judea. Peter preached in the house of Cornelius the centurion, and the Holy Spirit fell on Gentiles (Acts 10)."],
  antioch:["Antioch (Syrian)",36.2021,36.1600,"town",1,"Antakya. “When Cephas came to Antioch, I opposed him to his face” (Galatians 2:11). Later tradition counts Peter its first bishop."],
  rome:["Rome (“Babylon”)",41.8902,12.4922,"off",1,"“She who is at Babylon … sends you greetings, and so does Mark, my son” (1 Peter 5:13). “Babylon” is widely taken as a name for Rome. Early tradition (1 Clement 5; Irenaeus; Eusebius) says Peter was martyred in Rome under Nero, about AD 64–67. Off the map."]
};

/* ============================================================
   NAMES — [Greek (New Testament), Hebrew or Aramaic, transliteration, meaning, source]
   ============================================================ */
const NAMES = {
  bethsaida:["Βηθσαϊδά","בֵּית צַיְדָא","Beit Tsayda","'house of fishing'","later"],
  capernaum:["Καφαρναούμ","כְּפַר נַחוּם","Kefar Naḥum","'village of Nahum' (Nahum = 'comfort')","later"],
  shore:["λίμνη Γεννησαρέτ / θάλασσα τῆς Τιβεριάδος","יָם כִּנֶּרֶת","Yam Kinneret","Luke 5:1; John 21:1","OT"],
  sea:["θάλασσα τῆς Γαλιλαίας","יָם כִּנֶּרֶת","Yam Kinneret","'Sea of Kinneret'","OT"],
  caesarea:["Καισάρεια ἡ Φιλίππου","פַּנְיָאס","Panyas","'Philip's Caesarea'; older name Paneas, from the god Pan","later"],
  tabor:["","הַר תָּבוֹר","Har Tavor","","OT"],
  bethabara:["Βηθανία πέραν τοῦ Ἰορδάνου","בֵּית עֲבָרָה","Beit ʿAvarah","some manuscripts: Bethabara, 'house of the crossing'","later"],
  jerusalem:["Ἱεροσόλυμα / Ἰερουσαλήμ","יְרוּשָׁלִַם","Yerushalayim","","OT"],
  temple:["ἱερόν","בֵּית הַמִּקְדָּשׁ","Beit HaMiqdash","'house of the sanctuary'","later"],
  upperroom:["ὑπερῷον","עֲלִיָּה","ʿAliyyah","'upper room' (Acts 1:13)","later"],
  gethsemane:["Γεθσημανί","גַּת שְׁמָנִים","Gat Shemanim","'oil press'","later"],
  caiaphas:["αὐλὴ τοῦ ἀρχιερέως","","","'the courtyard of the high priest'","later"],
  golgotha:["μνημεῖον","","","'the tomb'","later"],
  samaria:["Σαμάρεια","שֹׁמְרוֹן","Shomron","'watch-mountain'","OT"],
  lydda:["Λύδδα","לֹד","Lod","","OT"],
  joppa:["Ἰόππη","יָפוֹ","Yafo","'beautiful'","OT"],
  caesareamar:["Καισάρεια","קֵיסָרְיָה","Qeisariyya","'Caesar's city', built by Herod","later"],
  antioch:["Ἀντιόχεια","","","named for Antiochus","later"],
  rome:["Ῥώμη / Βαβυλών","","","'Babylon' in 1 Peter 5:13","later"],
  feed5000:["ἔρημος τόπος","","","'a desolate place' (Mark 6:31)",""],
  bethphage:["Βηθφαγή","בֵּית פַּגֵּי","Beit Pagei","'house of unripe figs'","later"],
  olives:["τὸ ὄρος τῶν ἐλαιῶν","הַר הַזֵּיתִים","Har ha-Zeitim","'the mountain of olives'","OT"]
};

/* ============================================================
   H — events in time order: {id, p, t, n, m: places mentioned, at: where an unnamed place is named}
   ============================================================ */
const H = [
 /* ---- Called ---- */
 {id:"meet",p:"bethabara",t:"Andrew, one of John's disciples, hears John say “Behold, the Lamb of God,” and follows Jesus. He first finds his own brother Simon: “We have found the Messiah.” Jesus looks at him: “You are Simon the son of John. You shall be called Cephas” (which means Peter, “rock”)",m:["bethsaida"],at:"John 1:28"},
 {id:"call",p:"shore",t:"Jesus teaches the crowd from Simon's boat by the lake of Gennesaret. “Put out into the deep and let down your nets.” — “Master, we toiled all night and took nothing! But at your word I will let down the nets.” The nets begin to break. Simon falls at Jesus' knees: “Depart from me, for I am a sinful man, O Lord.” — “Do not be afraid; from now on you will be catching men.” They leave everything and follow him"},
 {id:"motherinlaw",p:"capernaum",t:"Leaving the synagogue they enter the house of Simon and Andrew. Simon's mother-in-law lies ill with a fever; Jesus takes her by the hand and lifts her up, and the fever leaves her, and she serves them. That evening the whole city gathers at the door",at:"Mark 1:21"},
 /* ---- With Jesus in Galilee ---- */
 {id:"jairus",p:"capernaum",t:"Jairus, a ruler of the synagogue, falls at Jesus' feet: “My little daughter is at the point of death.” On the way a woman is healed by touching his garment. Word comes that the girl has died. “Do not fear, only believe.” He allows no one to follow him except Peter and James and John the brother of James; taking the child by the hand: “Talitha cumi” (“Little girl, I say to you, arise”). She gets up and walks",n:"The town is not named; Capernaum, “his own city”, is likely (Matthew 9:1).",at:"Matthew 4:13"},
 {id:"feed5000",p:"feed5000",t:"A great crowd follows Jesus across the sea. Andrew, Simon Peter's brother: “There is a boy here who has five barley loaves and two fish, but what are they for so many?” Jesus gives thanks and feeds about five thousand men; twelve baskets of fragments are left over",m:["bethsaida"]},
 {id:"walk",p:"sea",t:"After the feeding of the five thousand the disciples row against the wind; in the fourth watch of the night Jesus comes walking on the sea. “Lord, if it is you, command me to come to you on the water.” — “Come.” Peter walks on the water toward Jesus, but seeing the wind he is afraid and begins to sink: “Lord, save me.” — “O you of little faith, why did you doubt?”"},
 {id:"words",p:"capernaum",t:"In the synagogue at Capernaum many disciples turn back at his hard words about the bread of life. “Do you want to go away as well?” Simon Peter: “Lord, to whom shall we go? You have the words of eternal life, and we have believed, and have come to know, that you are the Holy One of God”",at:"John 6:59"},
 {id:"confession",p:"caesarea",t:"In the district of Caesarea Philippi: “Who do you say that I am?” — “You are the Christ, the Son of the living God.” — “Blessed are you, Simon Bar-Jonah! … You are Peter, and on this rock I will build my church … I will give you the keys of the kingdom of heaven.” Then he foretells his death, and Peter rebukes him: “Get behind me, Satan!”"},
 {id:"transfig",p:"tabor",t:"Six days later Jesus takes Peter, James and John up a high mountain by themselves and is transfigured before them; his face shines like the sun. Moses and Elijah talk with him. “Lord, it is good that we are here. If you wish, I will make three tents here.” A bright cloud overshadows them: “This is my beloved Son … listen to him”"},
 {id:"coin",p:"capernaum",t:"At Capernaum the collectors of the temple tax ask Peter, “Does your teacher not pay the tax?” — “Yes.” “Go to the sea and cast a hook and take the first fish that comes up, and when you open its mouth you will find a shekel. Take that and give it to them for me and for yourself”"},
 /* ---- The last days in Jerusalem ---- */
 {id:"figtree",p:"bethphage",t:"In the morning, as they pass by on the road from Bethany, they see the fig tree withered away to its roots. Peter remembers: “Rabbi, look! The fig tree that you cursed has withered.” — “Have faith in God … whatever you ask in prayer, believe that you have received it, and it will be yours”",n:"Place not named: on the road from Bethany into Jerusalem (Mark 11:11–12, 20)."},
 {id:"olivet",p:"olives",t:"As he sits on the Mount of Olives opposite the temple, Peter and James and John and Andrew ask him privately: “Tell us, when will these things be, and what will be the sign when all these things are about to be accomplished?”"},
 {id:"supper",p:"upperroom",t:"At the supper Jesus washes the disciples' feet. “Lord, do you wash my feet? … You shall never wash my feet.” — “If I do not wash you, you have no share with me.” — “Lord, not my feet only but also my hands and my head!” Then: “Lord, why can I not follow you now? I will lay down my life for you.” — “The rooster will not crow till you have denied me three times”",at:"Luke 22:12"},
 {id:"garden",p:"gethsemane",t:"Across the brook Kidron, in the garden, Judas comes with a band of soldiers. Simon Peter, having a sword, draws it and strikes the high priest's servant, cutting off his right ear; the servant's name is Malchus. “Put your sword into its sheath; shall I not drink the cup that the Father has given me?”"},
 {id:"denial",p:"caiaphas",t:"They bring Jesus into the high priest's house; Peter follows at a distance and sits by the fire in the courtyard. A servant girl: “This man also was with him.” — “Woman, I do not know him.” Twice more he denies it; immediately the rooster crows. The Lord turns and looks at Peter, and Peter remembers, and goes out and weeps bitterly"},
 {id:"tomb",p:"golgotha",t:"On the first day of the week Mary Magdalene runs to Simon Peter: “They have taken the Lord out of the tomb.” Peter and the other disciple run; Peter goes into the tomb and sees the linen cloths lying there, and the face cloth folded up in a place by itself. The same day the Lord appears to Simon (Luke 24:34)"},
 {id:"breakfast",p:"shore",t:"By the Sea of Tiberias, after a night of catching nothing, a man on the shore tells them to cast the net on the right side: 153 large fish. “It is the Lord!” Peter throws himself into the sea. Over a charcoal fire, breakfast; three times: “Simon, son of John, do you love me?” — “Lord, you know everything; you know that I love you.” — “Feed my sheep.” He foretells by what death Peter will glorify God: “Follow me”"},
 /* ---- Leader in Jerusalem ---- */
 {id:"upperroom",p:"upperroom",t:"After the ascension the eleven return to Jerusalem and the upper room, praying with the women, Mary the mother of Jesus and his brothers. Peter stands up among about 120 believers; Matthias is chosen by lot to take Judas's place"},
 {id:"pentecost",p:"jerusalem",t:"On the day of Pentecost the Spirit comes like a mighty rushing wind and tongues of fire. Peter, standing with the eleven: “This is what was uttered through the prophet Joel … God has made him both Lord and Christ, this Jesus whom you crucified.” — “Repent and be baptized every one of you in the name of Jesus Christ.” About three thousand are added"},
 {id:"lame",p:"temple",t:"At the hour of prayer, at the Beautiful Gate of the temple: “I have no silver and gold, but what I do have I give to you. In the name of Jesus Christ of Nazareth, rise up and walk!” The man leaps up and goes into the temple walking and leaping and praising God; Peter preaches in Solomon's Portico"},
 {id:"council",p:"jerusalem",t:"Arrested and brought before the rulers, elders and scribes in Jerusalem, Annas and Caiaphas among them, Peter, filled with the Holy Spirit: “There is salvation in no one else, for there is no other name under heaven given among men by which we must be saved.” They see the boldness of Peter and John, uneducated, common men, and recognize that they had been with Jesus. “We cannot but speak of what we have seen and heard”"},
 {id:"ananias",p:"jerusalem",t:"Ananias and Sapphira keep back part of the price of their land and lie about it: “You have not lied to man but to God.” Great fear comes on the whole church. People carry the sick into the streets so that as Peter comes by at least his shadow might fall on some of them; crowds come from the towns around Jerusalem"},
 {id:"apostles",p:"temple",t:"The apostles are put in the public prison; an angel opens the doors by night: “Go and stand in the temple and speak to the people.” Before the council: “We must obey God rather than men.” Gamaliel counsels restraint; they are beaten and released, rejoicing that they were counted worthy to suffer dishonor for the name"},
 /* ---- Samaria and the coast ---- */
 {id:"samaria",p:"samaria",t:"When the apostles hear that Samaria has received the word of God, they send Peter and John, who pray and lay hands on the believers, and they receive the Holy Spirit. Simon the magician offers money for the power: “May your silver perish with you, because you thought you could obtain the gift of God with money!” They preach in many Samaritan villages on the way back to Jerusalem",m:["jerusalem"]},
 {id:"lydda",p:"lydda",t:"Going here and there among them all, Peter comes down to the saints at Lydda and finds Aeneas, bedridden eight years and paralyzed. “Aeneas, Jesus Christ heals you; rise and make your bed.” All the residents of Lydda and Sharon see him and turn to the Lord"},
 {id:"tabitha",p:"joppa",t:"At Joppa the disciple Tabitha (Dorcas), full of good works, dies. They send two men to Lydda; Peter comes, sends the weeping widows out of the upper room, kneels and prays: “Tabitha, arise.” She opens her eyes and sits up. He stays many days in Joppa with one Simon, a tanner",m:["lydda"]},
 {id:"vision",p:"joppa",t:"About noon on the housetop, hungry, Peter falls into a trance: a great sheet let down by its four corners, full of animals and reptiles and birds. “Rise, Peter; kill and eat.” — “By no means, Lord; for I have never eaten anything common or unclean.” — “What God has made clean, do not call common.” Three times. Men from Cornelius are at the gate"},
 {id:"cornelius",p:"caesareamar",t:"At Caesarea, in the house of Cornelius, a centurion of the Italian Cohort, Peter: “Truly I understand that God shows no partiality, but in every nation anyone who fears him and does what is right is acceptable to him.” While he is still speaking the Holy Spirit falls on all who hear; they speak in tongues, and Peter commands them to be baptized"},
 {id:"report",p:"jerusalem",t:"In Jerusalem the circumcision party criticizes him: “You went to uncircumcised men and ate with them.” Peter tells it all in order. “If then God gave the same gift to them as he gave to us … who was I that I could stand in God's way?” They fall silent and glorify God: “To the Gentiles also God has granted repentance that leads to life”"},
 /* ---- Prison and the council ---- */
 {id:"prison",p:"jerusalem",t:"Herod Agrippa kills James the brother of John with the sword and arrests Peter during the days of Unleavened Bread, guarded by four squads of soldiers; the church prays earnestly. The night before his trial an angel strikes him on the side: “Get up quickly.” The chains fall off, the iron gate opens of its own accord. He knocks at the gate of Mary the mother of John Mark; Rhoda is so glad she forgets to open it. He tells them, and departs to another place",at:"Acts 12:25"},
 {id:"council15",p:"jerusalem",t:"At the council in Jerusalem over whether Gentile believers must be circumcised: “God, who knows the heart, bore witness to them, by giving them the Holy Spirit just as he did to us … Why are you putting God to the test by placing a yoke on the neck of the disciples that neither our fathers nor we have been able to bear? But we believe that we will be saved through the grace of the Lord Jesus, just as they will”",at:"Acts 15:4"},
 /* ---- Antioch and Rome ---- */
 {id:"antioch",p:"antioch",t:"At Antioch Cephas eats with Gentile believers, until men come from James; then he draws back and separates himself, fearing the circumcision party, and even Barnabas is led astray. Paul opposes him to his face before them all: “If you, though a Jew, live like a Gentile and not like a Jew, how can you force the Gentiles to live like Jews?”"},
 {id:"babylon",p:"rome",t:"Peter writes to the scattered believers of Asia Minor “through Silvanus”: “She who is at Babylon, who is likewise chosen, sends you greetings, and so does Mark, my son. Greet one another with the kiss of love.” Early tradition says he was martyred in Rome under Nero"}
];

/* each route's passages, in time order: [reference, event id]. Bare references are in the route's own book. */
const TRACKS = {
 gospels:[
  ["John 1:35-42","meet"],["Luke 5:1-11","call"],["Mark 1:29-34","motherinlaw"],["Mark 5:21-43","jairus"],["John 6:1-15","feed5000"],["Matt 14:22-33","walk"],["John 6:60-71","words"],
  ["Matt 16:13-23","confession"],["Matt 17:1-8","transfig"],["Matt 17:24-27","coin"],["Mark 11:20-25","figtree"],["Mark 13:1-4","olivet"],["John 13:1-38","supper"],["John 18:1-11","garden"],
  ["Luke 22:54-62","denial"],["John 20:1-10","tomb"],["John 21:1-19","breakfast"]
 ],
 acts:[
  ["1:12-26","upperroom"],["2:1-41","pentecost"],["3:1-26","lame"],["4:1-31","council"],["5:1-16","ananias"],["5:17-42","apostles"],
  ["8:14-25","samaria"],["9:32-35","lydda"],["9:36-43","tabitha"],["10:9-23","vision"],["10:24-48","cornelius"],["11:1-18","report"],
  ["12:1-19","prison"],["15:6-11","council15"],["Gal 2:11-14","antioch"],["1 Pet 5:12-14","babylon"]
 ]
};

/* other Scripture about these events: [reference, event id, what it says] */
const OTHER = [
 ["Mark 3:16","meet","When he appointed the twelve: “Simon (to whom he gave the name Peter)”"],
 ["Matthew 26:69-75","denial","“Before the rooster crows, you will deny me three times.” And he went out and wept bitterly"],
 ["Mark 14:66-72","denial","Mark's account: the rooster crowed a second time"],
 ["1 Corinthians 15:3-5","tomb","“He was raised on the third day in accordance with the Scriptures, and … he appeared to Cephas, then to the twelve”"],
 ["2 Peter 1:16-18","transfig","“We ourselves heard this very voice borne from heaven, for we were with him on the holy mountain”"],
 ["Joel 2:28-32","pentecost","“I will pour out my Spirit on all flesh” — quoted by Peter at Pentecost"],
 ["Psalm 16:8-11","pentecost","“You will not abandon my soul to Sheol, or let your holy one see corruption” — quoted by Peter of the resurrection"],
 ["1 Corinthians 9:5","antioch","“Do we not have the right to take along a believing wife, as do the other apostles and the brothers of the Lord and Cephas?”"],
 ["1 Peter 1:1","babylon","“Peter, an apostle of Jesus Christ, to those who are elect exiles of the dispersion in Pontus, Galatia, Cappadocia, Asia, and Bithynia”"],
 ["John 21:17-19","babylon","“When you are old, you will stretch out your hands, and another will dress you and carry you where you do not want to go.” This he said to show by what kind of death he was to glorify God"],
 ["Mark 9:2-8","transfig","Jesus takes Peter, James and John up a high mountain; Peter: Rabbi, it is good that we are here"],
 ["Luke 9:28-36","transfig","Peter and those with him, heavy with sleep, wake and see his glory"],
 ["Mark 8:27-33","confession","On the way to the villages of Caesarea Philippi: You are the Christ. Get behind me, Satan"],
 ["Luke 9:18-22","confession","Peter answers: The Christ of God"],
 ["Mark 14:32-42","garden","At Gethsemane he takes Peter, James and John; Simon, are you asleep?"],
 ["Luke 22:8-13","supper","Jesus sends Peter and John to prepare the Passover"],
 ["John 18:15-27","denial","John's account: at the door of the high priest's courtyard, and by the charcoal fire"],
 ["Luke 24:12","tomb","Peter runs to the tomb and sees the linen cloths by themselves"],
 ["Mark 16:7","tomb","Go, tell his disciples and Peter that he is going before you to Galilee"],
 ["Galatians 1:18","lydda","Just before this, Paul goes up to Jerusalem to visit Cephas and stays with him fifteen days (Acts 9:26-31)"],
 ["Galatians 2:7-9","council15","James, Cephas and John, the pillars, give Paul and Barnabas the right hand of fellowship"],
 ["Luke 8:49-56","jairus","He allows no one to enter with him except Peter and John and James, and the child's father and mother"]
];

/* ============================================================
   DATES — [year, "when" phrase]. AD years are plain numbers; the Gospel dates follow the Footsteps of Jesus map.
   Herod Agrippa I died in AD 44 (Acts 12:23); the Jerusalem council is about AD 49; 1 Peter is usually dated AD 62–64.
   ============================================================ */
const BC = n => 1 - n;
const DATES = {
 meet:[27.0,"winter"], call:[27.3,""], motherinlaw:[27.35,"a Sabbath (Mark 1:21)"], jairus:[27.7,""], feed5000:[28.24,"near the Passover (John 6:4)"], walk:[28.25,"that night (Matthew 14:25)"], words:[28.27,"the next day (John 6:22)"],
 confession:[28.6,""], transfig:[28.62,"six days later (Matthew 17:1)"], coin:[28.65,""], figtree:[30.2615,"Tuesday morning"], olivet:[30.2625,"Tuesday evening"],
 supper:[30.264,"Thursday evening"], garden:[30.2645,"that night"], denial:[30.265,"before the rooster crowed"], tomb:[30.27,"the first day of the week"],
 breakfast:[30.3,"after the resurrection (John 21:14)"], upperroom:[30.36,"after the ascension"], pentecost:[30.39,"the day of Pentecost"],
 lame:[30.5,""], council:[30.55,""], ananias:[31.0,""], apostles:[31.2,""], samaria:[34.0,"after Stephen's death"],
 lydda:[37.5,"when the church had peace (Acts 9:31)"], tabitha:[37.6,""], vision:[37.8,""], cornelius:[37.85,"the next day (10:24)"], report:[38.0,""],
 prison:[44.25,"the days of Unleavened Bread, the year Herod Agrippa died"], council15:[49.5,"the council in Jerusalem"], antioch:[49.7,""], babylon:[63.5,"about AD 62–64"]
};

/* periods used as headers in the Both together list: [first event id, title] */
const PERIODS = [
 ["meet","Called"],
 ["jairus","With Jesus in Galilee"],
 ["figtree","The last days in Jerusalem"],
 ["breakfast","Restored by the lake"],
 ["upperroom","Leader in Jerusalem"],
 ["samaria","Samaria and the coast"],
 ["prison","Prison and the council"],
 ["antioch","Antioch and Rome"]
];

/* timeline bands: the years with Jesus and in Jerusalem wide, the later years squeezed */
function TIMELINE(minY, maxY){
  const segs=[{a:26.8,b:30.25,f:.34,name:'With Jesus'},{a:30.25,b:31.5,f:.22,name:'Jerusalem'},{a:31.5,b:50,f:.29,name:'Samaria, the coast, Antioch'},{a:50,b:65,f:.15,name:'Rome'}];
  const ticks=[[27,'AD 27'],[30.26,'AD 30'],[37.5,'AD 37'],[44.25,'AD 44'],[49.5,'AD 49'],[63.5,'AD 63']];
  return {segs, ticks};
}

/* the lake: the boat on the night Peter walked on the water, and back to Capernaum */
const LAKESIDE = ["capernaum","shore","sea","bethsaida","feed5000"];
const BOAT_ARRIVALS = ["walk","words"];
const BOAT_NOTE = "On the Sea of Galilee — the lake surface is about 210 m below sea level.";

/* ============================================================
   GEOGRAPHY — coastlines, lakes, rivers [lat, lon]
   ============================================================ */
const GEO = {
 sea:[
  [[31.13,33.80],[31.30,34.24],[31.52,34.43],[31.67,34.55],[32.05,34.75],[32.33,34.85],[32.50,34.89],[32.83,34.96],[32.92,35.07],[33.27,35.20],[33.56,35.37],[33.90,35.48],[34.12,35.64],[34.45,35.82],[34.70,35.90],[35.10,35.92],[35.52,35.77],[35.85,35.83],[36.20,35.95],[36.58,36.17],[36.85,36.15],[36.85,33.80]]
 ],
 lakes:[
  [[31.770,35.535],[31.700,35.585],[31.500,35.585],[31.330,35.565],[31.250,35.490],[31.150,35.480],[31.040,35.440],[31.150,35.395],[31.350,35.395],[31.550,35.420],[31.720,35.480]],
  [[32.905,35.622],[32.870,35.650],[32.815,35.648],[32.755,35.635],[32.712,35.590],[32.720,35.560],[32.770,35.546],[32.830,35.520],[32.872,35.548],[32.890,35.598]]
 ],
 rivers:{
  jordanUpper:[[33.25,35.69],[33.20,35.645],[33.15,35.62],[33.115,35.61],[33.055,35.615],[32.95,35.635],[32.905,35.623]],
  jordanLower:[[32.709,35.573],[32.62,35.563],[32.55,35.558],[32.40,35.553],[32.25,35.545],[32.10,35.535],[31.95,35.535],[31.84,35.540],[31.77,35.555]],
  orontes:[[33.95,36.40],[34.30,36.45],[34.60,36.60],[34.85,36.65],[35.13,36.75],[35.45,36.50],[35.80,36.40],[36.10,36.30],[36.20,36.10],[36.05,35.97]]
 },
 regions:[]
};

/* peoples and lands: [text, lat, lon, size] */
const REGION_LABELS = [
 ["GALILEE",32.85,35.30,1.0],["SAMARIA",32.25,35.15,0.9],["JUDEA",31.55,35.05,1.0],["PEREA",31.90,35.75,0.75],["DECAPOLIS",32.55,35.85,0.7],
 ["PHOENICIA",33.45,35.40,0.75],["ITUREA",33.50,35.90,0.7],["SYRIA",34.80,36.70,1.1]
];
/* feature labels: [text, lat, lon, size, class, minZoom, rotation] */
const FEATURE_LABELS = [
 ["Mediterranean Sea",33.30,34.40,1.2,"sea",0,-70],["Sea of Galilee",32.82,35.60,0.7,"lake",300,0],["Dead Sea",31.45,35.49,0.7,"lake",250,-75],
 ["Jordan River",32.25,35.585,0.7,"lake",350,-85],["Orontes",35.60,36.45,0.6,"lake",150,-75],["Plain of Sharon",32.25,34.92,0.6,"plain",300,-75]
];

/* ============================================================
   ROADS — Roman-era routes (best guesses); points are place ids or [lat, lon]
   ============================================================ */
const ROADS = [
 {name:"Along the north shore",kind:"road",note:"",pts:["shore",[32.8817,35.5688],"capernaum",[32.8855,35.5802],[32.8891,35.5888],[32.892,35.5905],[32.895,35.6],[32.91,35.6164],"bethsaida"]},
 {name:"Capernaum to Caesarea Philippi",kind:"road",note:"North up the Jordan Valley past Hazor and Dan to the springs below Hermon.",pts:["capernaum",[32.95,35.57],[33.02,35.57],[33.15,35.61],[33.24,35.65],"caesarea"]},
 {name:"Capernaum to Mount Tabor",kind:"road",note:"South-west across Lower Galilee.",pts:["shore",[32.8664,35.5318],[32.8273,35.501],[32.8237,35.4933],[32.8216,35.4924],[32.82,35.5],[32.76,35.45],[32.7478,35.4263],[32.7226,35.3973],[32.7024,35.3846],[32.6938,35.3837],[32.6916,35.3786],[32.6894,35.3795],[32.6909,35.382],[32.6902,35.3803],[32.6873,35.3829],[32.6887,35.382],[32.6858,35.388],"tabor"]},
 {name:"Jordan Valley road",kind:"road",note:"The way Galilean pilgrims often went up to Jerusalem, avoiding Samaria.",pts:["shore",[32.8665,35.5323],[32.8354,35.5144],[32.8282,35.5144],[32.8166,35.5229],[32.8079,35.5229],[32.8,35.53],[32.72,35.56],[32.5,35.52],[32.3,35.54],[32.1,35.53],[31.95,35.48],[31.8711,35.4439],[31.84,35.4],[31.82,35.33],[31.79,35.27],"jerusalem"]},
 {name:"Jericho to the Jordan crossing",kind:"road",note:"",pts:[[31.8711,35.4439],[31.85,35.49],"bethabara"]},
 {name:"Ridge road through Samaria",kind:"road",note:"",pts:["tabor",[32.6859,35.3881],[32.6888,35.3821],[32.6902,35.3838],[32.6888,35.3804],[32.6902,35.3796],[32.6873,35.3804],[32.6888,35.3787],[32.683,35.3821],[32.6845,35.3787],[32.6823,35.3787],[32.6758,35.3651],[32.6563,35.3413],[32.6274,35.32],[32.6,35.32],[32.46,35.3],[32.4257,35.2929],[32.3917,35.269],[32.3766,35.2622],[32.3549,35.2597],[32.3375,35.2444],[32.33,35.25],"samaria",[32.21,35.28],[32.05,35.25],[31.93,35.24],[31.82,35.23],"jerusalem"]},
 {name:"Jerusalem: the city",kind:"street",note:"",pts:["upperroom","caiaphas","jerusalem","golgotha","temple","gethsemane"]},
 {name:"Jerusalem down to Lydda",kind:"road",note:"By the Beth-horon road to the coastal plain.",pts:["jerusalem",[31.85,35.17],[31.888,35.098],[31.93,34.98],"lydda"]},
 {name:"Lydda to Joppa",kind:"road",note:"About 18 km to the port.",pts:["lydda",[32.00,34.82],"joppa"]},
 {name:"Coast road north",kind:"road",note:"Along the coast by Apollonia and Dor to Caesarea, then by Ptolemais, Tyre, Sidon, Berytus and Laodicea to Antioch.",pts:["joppa",[32.0708,34.7649],[32.1177,34.7844],[32.1632,34.809],[32.18,34.81],[32.33,34.85],[32.3327,34.8498],[32.3507,34.8591],[32.3565,34.8591],[32.3645,34.8634],[32.3717,34.8634],[32.3941,34.8761],[32.4273,34.8769],[32.4359,34.8803],[32.4576,34.8803],[32.4756,34.8871],[32.4821,34.8871],"caesareamar",[32.5451,34.9096],[32.5733,34.9135],[32.6194,34.9388],[32.6723,34.9415],[32.6982,34.9561],[32.7117,34.9561],[32.7376,34.9667],[32.7837,34.9893],[32.7916,35],[32.7983,35.0039],[32.8141,35.0385],[32.8231,35.0492],[32.8546,35.0718],[32.8659,35.0784],[32.8985,35.089],[32.9188,35.089],[32.92,35.08],[32.9278,35.083],[32.9376,35.083],[32.9509,35.0883],[32.9625,35.0883],[32.9776,35.0946],[33.0061,35.0946],[33.0283,35.1041],[33.0434,35.1052],[33.0523,35.1105],[33.0817,35.1115],[33.0977,35.1084],[33.1155,35.121],[33.1306,35.1495],[33.1626,35.1716],[33.1679,35.1811],[33.183,35.1991],[33.1884,35.2022],[33.2124,35.2022],[33.2177,35.2054],[33.2595,35.2054],[33.27,35.2],[33.2734,35.204],[33.3432,35.2455],[33.3756,35.2643],[33.3814,35.2652],[33.4038,35.2771],[33.56,35.37],[33.5892,35.3873],[33.6124,35.3935],[33.6373,35.3935],[33.6683,35.4119],[33.6829,35.4129],[33.7293,35.4406],[33.7551,35.4468],[33.8264,35.4889],[33.89,35.5],[33.89,35.5044],[33.8987,35.5252],[33.8987,35.5538],[33.9016,35.565],[33.9132,35.5772],[33.9349,35.5902],[33.9406,35.5902],[33.9667,35.6058],[33.9804,35.6188],[33.9913,35.6387],[33.997,35.6422],[34.0043,35.6422],[34.0195,35.63],[34.0361,35.63],[34.0607,35.6447],[34.0679,35.6447],[34.0751,35.6491],[34.12,35.65],[34.43,35.83],[34.4457,35.8525],[34.4679,35.9034],[34.47,35.9162],[34.4753,35.9225],[34.4975,35.9429],[34.5303,35.985],[34.5408,35.9913],[34.563,35.9913],[34.5715,35.9964],[34.6264,35.9964],[34.6359,35.9952],[34.6444,35.9901],[34.6676,35.9901],[34.7332,35.9518],[34.7564,35.9518],[34.8536,35.897],[34.8748,35.8919],[34.9,35.88],[34.9844,35.8839],[35.0116,35.8996],[35.0302,35.8996],[35.0417,35.8926],[35.1004,35.8944],[35.1334,35.9135],[35.1405,35.9135],[35.1663,35.9292],[35.172,35.9292],[35.1964,35.9483],[35.2293,35.9518],[35.2752,35.9257],[35.3468,35.924],[35.3554,35.9187],[35.3898,35.9187],[35.3998,35.9135],[35.4184,35.9118],[35.45,35.8926],[35.4585,35.8822],[35.4628,35.8718],[35.4987,35.8248],[35.52,35.78],[35.5721,35.8019],[35.7095,35.8823],[35.7529,35.8885],[35.7934,35.9157],[35.8115,35.938],[35.8449,35.9566],[35.8611,35.9751],[35.8873,35.9739],[35.8984,35.9665],[35.9,35.95],"antioch"]},
 {name:"Samaria to Caesarea",kind:"road",note:"",pts:["samaria",[32.38,35.05],"caesareamar"]}
];

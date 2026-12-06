/* ============================================================
   DATA — Paul map (Acts 7–28 and Paul's letters), with Silas and Timothy
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx | mtnctx | off | unk (location unknown: listed, not drawn)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   Three routes in time order: Paul (from Stephen's death to Rome, and the later travels his letters mention),
   Silas (from the Jerusalem council through the second journey, and with Peter), and Timothy (from Lystra to Rome).
   Sea passages are drawn as boat legs between ports.
   ============================================================ */
const PLACES = {
  // Judea, Syria, Arabia
  jerusalem:["Jerusalem",31.7778,35.2315,"town",1,"Paul studied here under Gamaliel (Acts 22:3), persecuted the church, returned five times as an apostle, and was arrested in the temple (21:27–36)."],
  damascus:["Damascus",33.5115,36.3064,"town",1,"On the road near Damascus the risen Jesus met Saul (Acts 9:3); he was baptized here and later escaped over the wall in a basket (9:25; 2 Corinthians 11:32–33)."],
  arabia:["Arabia (Nabatea)",31.2,36.35,"area",2,"“I went away into Arabia, and returned again to Damascus” (Galatians 1:17): the Nabatean kingdom east and south of Damascus. Where, and for how long, is not said."],
  caesarea:["Caesarea",32.5000,34.8920,"town",1,"The Roman capital of Judea and its harbor. Paul passed through it several times and was held here two years under Felix and Festus (Acts 23:33–26:32)."],
  antipatris:["Antipatris",32.1050,34.9300,"town",3,"Halfway on the night march from Jerusalem to Caesarea (Acts 23:31)."],
  tyre:["Tyre",33.2700,35.1960,"town",2,"Paul stayed seven days with the disciples; they knelt on the beach to pray (Acts 21:3–6)."],
  ptolemais:["Ptolemais",32.9228,35.0683,"town",3,"Akko. One day with the brothers (Acts 21:7)."],
  sidon:["Sidon",33.5630,35.3688,"town",3,"Julius the centurion let Paul visit his friends here (Acts 27:3)."],
  antioch:["Antioch (Syrian)",36.2021,36.1600,"town",1,"Antakya, the third city of the empire. “In Antioch the disciples were first called Christians” (Acts 11:26); the home church that sent Paul out on his journeys."],
  seleucia:["Seleucia",36.1225,35.9223,"town",3,"Antioch's port, from which Barnabas and Saul sailed to Cyprus (Acts 13:4)."],
  tarsus:["Tarsus",36.9184,34.8920,"town",1,"Paul's home city, “no obscure city” in Cilicia (Acts 21:39); he spent some years here after his conversion (9:30; 11:25; Galatians 1:21)."],
  // Cyprus and Asia Minor
  salamis:["Salamis",35.1850,33.9019,"town",2,"They proclaimed the word in the synagogues of the Jews (Acts 13:5)."],
  paphos:["Paphos",34.7586,32.4080,"town",2,"The Roman governor Sergius Paulus believed, and the magician Elymas was struck blind; here Saul is first called Paul (Acts 13:6–12)."],
  perga:["Perga",36.9614,30.8539,"town",2,"In Pamphylia; John Mark left them here and returned to Jerusalem (Acts 13:13)."],
  attalia:["Attalia",36.8841,30.7056,"town",3,"Antalya, the port they sailed home from (Acts 14:25–26)."],
  pisidia:["Antioch in Pisidia",38.3061,31.1892,"town",1,"Near Yalvaç. Paul's first recorded sermon, in the synagogue: “We bring you the good news … we are turning to the Gentiles” (Acts 13:14–48)."],
  iconium:["Iconium",37.8746,32.4932,"town",1,"Konya (Acts 14:1–6)."],
  lystra:["Lystra",37.5786,32.4528,"town",1,"Paul healed a man lame from birth; the crowd called Barnabas Zeus and Paul Hermes, then stoned Paul (Acts 14:8–19). Timothy's home (16:1)."],
  derbe:["Derbe",37.357,33.395,"town",2,"Kerti Höyük in Lycaonia (Acts 14:20–21; 16:1)."],
  galatia:["Galatia and Phrygia",38.9,32.0,"area",2,"Paul went from place to place through the region of Galatia and Phrygia strengthening the disciples (Acts 16:6; 18:23)."],
  troas:["Troas",39.7533,26.1597,"town",1,"Alexandria Troas, the port for Macedonia. The vision of the man of Macedonia (Acts 16:8–10); Eutychus fell from the window (20:7–12)."],
  assos:["Assos",39.4895,26.3369,"town",3,"Paul walked here from Troas and joined the ship (Acts 20:13–14)."],
  mitylene:["Mitylene",39.1067,26.5550,"town",3,"On Lesbos (Acts 20:14)."],
  chios:["Chios",38.37,26.14,"town",3,"(Acts 20:15)"],
  samos:["Samos",37.69,26.94,"town",3,"(Acts 20:15)"],
  miletus:["Miletus",37.5306,27.2783,"town",2,"Paul's farewell to the elders of Ephesus: “It is more blessed to give than to receive” (Acts 20:17–38)."],
  ephesus:["Ephesus",37.9411,27.3419,"town",1,"Capital of the province of Asia. Paul taught two years in the hall of Tyrannus, “so that all the residents of Asia heard the word”; the riot of the silversmiths in the theater (Acts 19). Timothy was left in charge here (1 Timothy 1:3)."],
  cos:["Cos",36.8933,27.2878,"town",3,"(Acts 21:1)"],
  rhodes:["Rhodes",36.4433,28.2275,"town",3,"(Acts 21:1)"],
  patara:["Patara",36.2617,29.3150,"town",3,"Where they changed to a ship crossing to Phoenicia (Acts 21:1–2)."],
  myra:["Myra",36.2594,29.9850,"town",3,"In Lycia, where the centurion found an Alexandrian grain ship sailing for Italy (Acts 27:5–6)."],
  cnidus:["Cnidus",36.6858,27.3747,"town",3,"The wind would not let them go on (Acts 27:7)."],
  // Macedonia and Achaia
  samothrace:["Samothrace",40.50,25.53,"town",3,"(Acts 16:11)"],
  neapolis:["Neapolis",40.9369,24.4019,"town",2,"Kavala, the port of Philippi (Acts 16:11)."],
  philippi:["Philippi",41.0128,24.2847,"town",1,"A Roman colony, the leading city of the district of Macedonia: Lydia, the slave girl, the earthquake in the jail (Acts 16:12–40)."],
  amphipolis:["Amphipolis",40.8217,23.8475,"ctx",3,"On the Via Egnatia (Acts 17:1)."],
  apollonia:["Apollonia",40.62,23.48,"ctx",3,"On the Via Egnatia (Acts 17:1)."],
  thessalonica:["Thessalonica",40.6401,22.9444,"town",1,"Capital of Macedonia: “These men who have turned the world upside down have come here also” (Acts 17:1–9)."],
  berea:["Berea",40.5245,22.2026,"town",1,"Veria. The Bereans received the word eagerly, “examining the Scriptures daily” (Acts 17:10–14)."],
  athens:["Athens",37.9715,23.7257,"town",1,"Paul reasoned in the marketplace and spoke on the Areopagus: “To the unknown god … in him we live and move and have our being” (Acts 17:16–34)."],
  corinth:["Corinth",37.9057,22.8783,"town",1,"Capital of Achaia. Paul stayed 18 months with Aquila and Priscilla, tentmakers; Gallio dismissed the case against him (Acts 18:1–17). He came back for three months in “Greece” (20:2–3)."],
  cenchreae:["Cenchreae",37.8836,22.9928,"town",3,"Corinth's eastern port, where Paul cut his hair for a vow (Acts 18:18); home of Phoebe (Romans 16:1)."],
  nicopolis:["Nicopolis",39.0103,20.7347,"town",2,"“Come to me at Nicopolis, for I have decided to spend the winter there” (Titus 3:12)."],
  // Crete, Malta, Italy
  fairhavens:["Fair Havens (Crete)",34.935,24.805,"town",2,"Kaloi Limenes on the south coast of Crete. Paul advised wintering here; the majority sailed on (Acts 27:8–12)."],
  crete:["Crete",35.25,24.9,"area",2,"“I left you in Crete, so that you might put what remained into order” (Titus 1:5)."],
  storm:["The storm at sea",35.4,19.5,"water",2,"Fourteen days driven by the northeaster across the Adriatic; 276 people on board (Acts 27:14–37). Shown on the way from Crete to Malta."],
  malta:["Malta",35.950,14.400,"town",1,"Melita. The ship ran aground and broke up; all came safely to land; a viper fastened on Paul's hand (Acts 27:39–28:10). St Paul's Bay is the traditional place."],
  syracuse:["Syracuse",37.0755,15.2866,"town",2,"Three days in port (Acts 28:12)."],
  rhegium:["Rhegium",38.1113,15.6470,"town",3,"(Acts 28:13)"],
  puteoli:["Puteoli",40.8222,14.1214,"town",2,"The grain port of Rome; brothers kept them seven days (Acts 28:13–14)."],
  forumappius:["Forum of Appius",41.43,13.06,"town",3,"Believers from Rome came this far on the Appian Way to meet him (Acts 28:15)."],
  threetaverns:["Three Taverns",41.62,12.83,"town",3,"(Acts 28:15)"],
  rome:["Rome",41.8902,12.4922,"town",1,"Paul lived two whole years in his own rented house under guard, “proclaiming the kingdom of God … with all boldness and without hindrance” (Acts 28:30–31). Tradition says he was beheaded here under Nero, about AD 64–67."]
};

/* ============================================================
   NAMES — [Greek (New Testament), Hebrew or Aramaic, transliteration, meaning, source]
   ============================================================ */
const NAMES = {
  jerusalem:["Ἰερουσαλήμ / Ἱεροσόλυμα","יְרוּשָׁלִַם","Yerushalayim","","OT"],
  damascus:["Δαμασκός","דַּמֶּשֶׂק","Dammeseq","","OT"],
  arabia:["Ἀραβία","","","","later"],
  caesarea:["Καισάρεια","","","'Caesar's city', built by Herod","later"],
  antioch:["Ἀντιόχεια","","","named for Antiochus","later"],
  tarsus:["Ταρσός","","","","later"],
  pisidia:["Ἀντιόχεια ἡ Πισιδία","","","","later"],
  lystra:["Λύστρα","","","","later"],
  philippi:["Φίλιπποι","","","named for Philip II of Macedon","later"],
  thessalonica:["Θεσσαλονίκη","","","named for a sister of Alexander the Great","later"],
  athens:["Ἀθῆναι","","","","later"],
  corinth:["Κόρινθος","","","","later"],
  ephesus:["Ἔφεσος","","","","later"],
  malta:["Μελίτη","","","","later"],
  rome:["Ῥώμη","","","","later"]
};

/* ============================================================
   H — events in time order: {id, p, t, n, m: places mentioned, at: where an unnamed place is named}
   ============================================================ */
const H = [
 /* ---- Persecutor and convert ---- */
 {id:"stephen",p:"jerusalem",t:"The witnesses lay their garments at the feet of a young man named Saul as they stone Stephen. Saul approves of his execution, and ravages the church, entering house after house and dragging off men and women to prison"},
 {id:"road",p:"damascus",t:"Still breathing threats, Saul asks letters to the synagogues of Damascus. Near the city a light from heaven flashes around him: “Saul, Saul, why are you persecuting me?” — “Who are you, Lord?” — “I am Jesus, whom you are persecuting.” He rises blind and is led by the hand into Damascus; three days without sight, he neither eats nor drinks"},
 {id:"ananias",p:"damascus",t:"Ananias lays his hands on him: “Brother Saul, the Lord Jesus … has sent me so that you may regain your sight and be filled with the Holy Spirit.” Something like scales falls from his eyes; he is baptized, and immediately proclaims Jesus in the synagogues: “He is the Son of God”"},
 {id:"arabia",p:"arabia",t:"“I did not immediately consult with anyone; nor did I go up to Jerusalem … but I went away into Arabia, and returned again to Damascus”",m:["damascus"]},
 {id:"basket",p:"damascus",t:"After many days the Jews plot to kill him, and the governor under King Aretas guards the city gates; his disciples let him down through an opening in the wall, lowering him in a basket",at:"2 Cor 11:32"},
 {id:"firstvisit",p:"jerusalem",t:"After three years he goes up to Jerusalem to visit Cephas, and stays with him fifteen days. The disciples are afraid of him until Barnabas brings him to the apostles. He disputes with the Hellenists, who seek to kill him; the brothers bring him down to Caesarea and send him off to Tarsus",m:["caesarea"]},
 {id:"tarsus",p:"tarsus",t:"He goes into the regions of Syria and Cilicia, still unknown in person to the churches of Judea: “He who used to persecute us is now preaching the faith he once tried to destroy”"},
 {id:"antioch",p:"antioch",t:"Barnabas goes to Tarsus to look for Saul and brings him to Antioch. For a whole year they meet with the church and teach a great many people; in Antioch the disciples are first called Christians"},
 {id:"famine",p:"jerusalem",t:"Agabus foretells a great famine; the disciples send relief to the brothers in Judea by the hand of Barnabas and Saul, who return to Antioch bringing John Mark with them"},
 /* ---- The first journey ---- */
 {id:"sent",p:"antioch",t:"While they are worshiping and fasting, the Holy Spirit says, “Set apart for me Barnabas and Saul for the work to which I have called them.” They lay their hands on them and send them off"},
 {id:"seleucia",p:"seleucia",t:"Sent out by the Holy Spirit, they go down to Seleucia and from there sail to Cyprus"},
 {id:"salamis",p:"salamis",t:"At Salamis they proclaim the word of God in the synagogues of the Jews, with John Mark to assist them"},
 {id:"paphos",p:"paphos",t:"Through the whole island as far as Paphos they find Bar-Jesus, a magician with the proconsul Sergius Paulus. Saul, “who was also called Paul,” filled with the Holy Spirit: “You son of the devil … you will be blind.” The proconsul believes, astonished at the teaching of the Lord"},
 {id:"perga",p:"perga",t:"Paul and his companions set sail from Paphos and come to Perga in Pamphylia; John leaves them and returns to Jerusalem"},
 {id:"pisidia",p:"pisidia",t:"In the synagogue at Antioch in Pisidia: “Through this man forgiveness of sins is proclaimed to you.” The next Sabbath almost the whole city gathers; opposed, Paul and Barnabas speak out boldly: “We are turning to the Gentiles.” Driven out, they shake off the dust from their feet"},
 {id:"iconium",p:"iconium",t:"At Iconium a great number of Jews and Greeks believe; signs and wonders are done by their hands. When an attempt is made to stone them, they flee to the cities of Lycaonia"},
 {id:"lystra",p:"lystra",t:"At Lystra Paul heals a man crippled from birth. “The gods have come down to us in the likeness of men!” — Barnabas they call Zeus, Paul Hermes, and the priest of Zeus brings oxen to sacrifice. “We also are men, of like nature with you.” Jews from Antioch and Iconium stir the crowds; they stone Paul and drag him out of the city, supposing him dead"},
 {id:"derbe",p:"derbe",t:"The disciples gather about him; he rises up and enters the city, and the next day goes on with Barnabas to Derbe, where they make many disciples"},
 {id:"return1",p:"attalia",t:"They return to Lystra, Iconium and Antioch, strengthening the disciples — “through many tribulations we must enter the kingdom of God” — and appoint elders in every church. Through Pisidia and Pamphylia, after speaking the word in Perga, they go down to Attalia",m:["lystra","iconium","pisidia","perga"]},
 {id:"report1",p:"antioch",t:"They sail to Antioch, gather the church, and declare all that God has done with them, and how he has opened a door of faith to the Gentiles; they remain no little time with the disciples"},
 /* ---- The council ---- */
 {id:"council",p:"jerusalem",t:"Men from Judea teach that Gentile believers must be circumcised. Paul and Barnabas go up to Jerusalem; after Peter's and James's words the apostles and elders write to the Gentile believers in Antioch, Syria and Cilicia, laying on them no greater burden than a few necessary things, and send the letter with Judas and Silas, leading men among the brothers",at:"Acts 15:4"},
 {id:"antiochreturn",p:"antioch",t:"At Antioch the church rejoices at the letter's encouragement; Judas and Silas, themselves prophets, strengthen the brothers with many words. Paul and Barnabas remain in Antioch, teaching and preaching"},
 /* ---- The second journey ---- */
 {id:"cilicia",p:"tarsus",t:"“Let us return and visit the brothers in every city.” Barnabas wants to take John Mark; Paul does not, and the disagreement is so sharp that they part. Barnabas sails to Cyprus; Paul chooses Silas, and they go through Syria and Cilicia, strengthening the churches",m:["antioch"]},
 {id:"timothy",p:"lystra",t:"At Derbe and Lystra a disciple named Timothy, son of a Jewish woman who was a believer and a Greek father, well spoken of by the brothers, joins Paul. They deliver the decisions of the council; the churches are strengthened in the faith and increase in numbers daily",m:["derbe"]},
 {id:"troas",p:"troas",t:"Forbidden by the Holy Spirit to speak the word in Asia, and not allowed by the Spirit of Jesus to go into Bithynia, they pass by Mysia and go down to Troas. A vision in the night: a man of Macedonia urging him, “Come over to Macedonia and help us.” Here “we” begin in the account — Luke joins them",m:["galatia"]},
 {id:"neapolis",p:"neapolis",t:"Setting sail from Troas they make a direct voyage to Samothrace, the following day to Neapolis",m:["samothrace"]},
 {id:"philippi",p:"philippi",t:"At the place of prayer by the river they speak to the women; Lydia, a seller of purple goods from Thyatira, believes and is baptized with her household. Paul casts a spirit of divination out of a slave girl; her owners drag Paul and Silas before the magistrates, and they are beaten with rods and put in the stocks. At midnight they pray and sing hymns; an earthquake opens the doors. “What must I do to be saved?” — “Believe in the Lord Jesus, and you will be saved, you and your household”"},
 {id:"thessalonica",p:"thessalonica",t:"Passing through Amphipolis and Apollonia they come to Thessalonica. Three Sabbaths Paul reasons from the Scriptures that the Christ had to suffer and rise; some Jews and a great many devout Greeks and leading women believe. A mob attacks the house of Jason: “These men who have turned the world upside down have come here also”",m:["amphipolis","apollonia"]},
 {id:"berea",p:"berea",t:"By night the brothers send Paul and Silas to Berea. The Bereans receive the word with all eagerness, examining the Scriptures daily to see if these things are so. When Jews from Thessalonica come stirring up the crowds, the brothers send Paul off toward the sea; Silas and Timothy remain"},
 {id:"athens",p:"athens",t:"Waiting at Athens, his spirit is provoked to see the city full of idols. He reasons in the synagogue and in the marketplace daily; on the Areopagus: “What you worship as unknown, this I proclaim to you … The God who made the world and everything in it … in him we live and move and have our being.” Some mock the resurrection; Dionysius the Areopagite and a woman named Damaris believe"},
 {id:"corinth",p:"corinth",t:"At Corinth Paul stays with Aquila and Priscilla, Jews lately come from Italy, tentmakers like himself. When Silas and Timothy arrive from Macedonia he is occupied with the word. “Do not be afraid … for I have many in this city who are my people.” He stays a year and six months; the proconsul Gallio refuses to judge the case brought against him",at:"Acts 18:1"},
 {id:"ephesus1",p:"ephesus",t:"At Cenchreae he cuts his hair, for he is under a vow. With Priscilla and Aquila he sails to Ephesus, leaves them there, reasons in the synagogue, and sets sail promising, “I will return to you if God wills”",m:["cenchreae"]},
 {id:"caesarea1",p:"caesarea",t:"He lands at Caesarea, goes up and greets the church, and goes down to Antioch",m:["jerusalem","antioch"]},
 /* ---- The third journey ---- */
 {id:"galatia",p:"galatia",t:"After spending some time in Antioch he departs and goes from one place to the next through the region of Galatia and Phrygia, strengthening all the disciples",m:["antioch"]},
 {id:"ephesus",p:"ephesus",t:"At Ephesus twelve disciples who knew only John's baptism receive the Holy Spirit. Paul reasons daily in the hall of Tyrannus for two years, so that all the residents of Asia hear the word; handkerchiefs from his skin heal the sick; magic books worth 50,000 pieces of silver are burned. Demetrius the silversmith starts a riot: “Great is Artemis of the Ephesians!” — two hours in the theater"},
 {id:"macedonia",p:"philippi",t:"After the uproar ceases, Paul sends for the disciples, encourages them, says farewell and departs for Macedonia (by way of Troas, 2 Corinthians 2:12â€“13)"},
 {id:"greece",p:"corinth",t:"He goes through those regions encouraging the believers, and comes to Greece, where he spends three months (the letter to the Romans was written about this time, probably from Corinth). A plot against him as he is about to sail for Syria turns him back through Macedonia",m:["philippi"]},
 {id:"philippi2",p:"philippi",t:"His companions — Sopater, Aristarchus and Secundus, Gaius, Timothy, Tychicus and Trophimus — go ahead to Troas; “we sailed away from Philippi after the days of Unleavened Bread”"},
 {id:"eutychus",p:"troas",t:"On the first day of the week, gathered to break bread in an upper room with many lamps, Paul talks until midnight. A young man named Eutychus, sinking into a deep sleep, falls from the third story and is taken up dead. Paul bends over him and embraces him: “Do not be alarmed, for his life is in him.” They break bread and talk until daybreak",at:"Acts 20:6"},
 {id:"assos",p:"assos",t:"The others go ahead by ship; Paul goes on foot to Assos, where they take him aboard",m:["troas"]},
 {id:"miletus",p:"miletus",t:"By Mitylene, Chios and Samos they come to Miletus, for Paul is hurrying to be in Jerusalem by Pentecost. He sends for the elders of Ephesus: “I do not account my life of any value nor as precious to myself, if only I may finish my course … It is more blessed to give than to receive.” They weep, embrace him and kiss him, sorrowing most of all that they will not see his face again",m:["mitylene","chios","samos","ephesus"]},
 {id:"patara",p:"patara",t:"By Cos and the next day Rhodes, and from there to Patara, where they find a ship crossing to Phoenicia",m:["cos","rhodes"]},
 {id:"tyre",p:"tyre",t:"Sighting Cyprus and leaving it on the left, they sail to Syria and land at Tyre. Through the Spirit the disciples tell Paul not to go up to Jerusalem; after seven days, wives and children with them, they kneel on the beach and pray"},
 {id:"ptolemais",p:"ptolemais",t:"From Tyre they arrive at Ptolemais, greet the brothers and stay with them one day"},
 {id:"caesarea2",p:"caesarea",t:"At Caesarea they stay in the house of Philip the evangelist, who has four unmarried daughters who prophesy. Agabus binds his own hands and feet with Paul's belt: “So shall the Jews at Jerusalem bind the man who owns this belt.” — “I am ready not only to be imprisoned but even to die in Jerusalem for the name of the Lord Jesus”"},
 /* ---- Arrest and trials ---- */
 {id:"arrest",p:"jerusalem",t:"James and the elders welcome them. In the temple Jews from Asia stir up the crowd, supposing he has brought Greeks into the temple; they drag him out and try to kill him. The tribune rescues him in chains; from the steps of the barracks Paul speaks to the crowd in Hebrew of his conversion — until he says “I will send you far away to the Gentiles”"},
 {id:"sanhedrin",p:"jerusalem",t:"Before the council: “Brothers, I am a Pharisee … it is with respect to the hope and the resurrection of the dead that I am on trial.” Pharisees and Sadducees divide. That night the Lord stands by him: “Take courage, for as you have testified to the facts about me in Jerusalem, so you must testify also in Rome”"},
 {id:"plot",p:"caesarea",t:"More than forty men bind themselves by an oath not to eat or drink till they have killed Paul; his sister's son hears of the ambush. The tribune sends him by night with 470 soldiers and horsemen to Antipatris, and on to Felix the governor at Caesarea",m:["antipatris","jerusalem"]},
 {id:"felix",p:"caesarea",t:"Tertullus accuses him before Felix: “a plague … a ringleader of the sect of the Nazarenes.” Paul: “I worship the God of our fathers.” As he reasons about righteousness, self-control and the coming judgment, Felix is alarmed: “Go away for the present.” Two years pass; Felix, hoping for a bribe, leaves Paul in prison",at:"Acts 23:33"},
 {id:"festus",p:"caesarea",t:"Festus, the new governor, asks whether he will be tried in Jerusalem. “I am standing before Caesar's tribunal, where I ought to be tried … I appeal to Caesar.” — “To Caesar you have appealed; to Caesar you shall go”"},
 {id:"agrippa",p:"caesarea",t:"Before King Agrippa and Bernice, with great pomp: “I was not disobedient to the heavenly vision.” Festus: “Paul, you are out of your mind.” Agrippa: “In a short time would you persuade me to be a Christian?” — “I would to God that … all who hear me this day might become such as I am — except for these chains”"},
 /* ---- The voyage to Rome ---- */
 {id:"myra",p:"myra",t:"Delivered with other prisoners to Julius, a centurion of the Augustan Cohort, Paul sails from Caesarea; at Sidon Julius lets him go to his friends. Under the lee of Cyprus, across the sea off Cilicia and Pamphylia, they come to Myra in Lycia and board an Alexandrian ship sailing for Italy",m:["sidon"]},
 {id:"fairhavens",p:"fairhavens",t:"Slowly, with difficulty, off Cnidus and under the lee of Crete, they come to Fair Havens. The Fast is already over; Paul warns, “I perceive that the voyage will be with injury and much loss.” The centurion follows the pilot and the owner",m:["cnidus"]},
 {id:"storm",p:"storm",t:"A tempestuous wind, the northeaster, strikes down from the land. They undergird the ship, throw out the cargo and the tackle; neither sun nor stars appear for many days. An angel stands by Paul: “Do not be afraid, Paul; you must stand before Caesar.” On the fourteenth night, 276 on board, he urges them to eat"},
 {id:"malta",p:"malta",t:"The ship strikes a reef and breaks up; some swim, the rest on planks, and all are brought safely to land. The island is Malta. A viper fastens on Paul's hand as he lays sticks on the fire; he shakes it off and suffers no harm. He heals the father of Publius, the chief man of the island, and the rest of the sick come and are cured"},
 {id:"puteoli",p:"puteoli",t:"After three months they sail in an Alexandrian ship with the Twin Brothers as its figurehead, putting in at Syracuse three days, then Rhegium, and on the second day Puteoli, where brothers invite them to stay seven days",m:["syracuse","rhegium"]},
 {id:"appius",p:"forumappius",t:"“And so we came to Rome.” The brothers there come as far as the Forum of Appius and Three Taverns to meet them. On seeing them Paul thanks God and takes courage",m:["threetaverns"]},
 {id:"rome",p:"rome",t:"Paul is allowed to stay by himself, with the soldier who guards him. He calls together the local leaders of the Jews; some are convinced, others disbelieve. Two whole years in his own rented quarters, welcoming all who come to him, proclaiming the kingdom of God and teaching about the Lord Jesus Christ with all boldness and without hindrance"},
 /* ---- After Acts (from the letters; order uncertain) ---- */
 {id:"crete",p:"crete",t:"From the letter to Titus: “This is why I left you in Crete, so that you might put what remained into order, and appoint elders in every town as I directed you”"},
 {id:"nicopolis",p:"nicopolis",t:"“When I send Artemas or Tychicus to you, do your best to come to me at Nicopolis, for I have decided to spend the winter there”"},
 {id:"lastletter",p:"rome",t:"In chains again in Rome, Onesiphorus searched for him earnestly and found him. “I am already being poured out as a drink offering, and the time of my departure has come. I have fought the good fight, I have finished the race, I have kept the faith.” Only Luke is with him: “Do your best to come before winter”"},
 /* ---- Silas and Timothy apart from Paul ---- */
 {id:"silasstays",p:"berea",t:"Silas and Timothy remain at Berea when Paul is sent away to Athens; they receive his command to come to him as soon as possible",at:"Acts 17:10"},
 {id:"timsent",p:"thessalonica",t:"“When we could bear it no longer, we were willing to be left behind at Athens alone, and we sent Timothy, our brother and God's coworker in the gospel of Christ, to establish and exhort you in your faith.” He brings back good news of their faith and love",m:["athens"],at:"Acts 17:1"},
 {id:"timmacedonia",p:"philippi",t:"Paul sends two of his helpers, Timothy and Erastus, ahead into Macedonia, while he himself stays in Asia for a while"},
 {id:"timtroas",p:"troas",t:"Timothy and the others with Paul go on ahead and wait for him at Troas"},
 {id:"timrome",p:"rome",t:"“Paul and Timothy, servants of Christ Jesus”: Timothy is with Paul in his imprisonment as he writes to Philippi, Colossae and Philemon. “I have no one like him … as a son with a father he has served with me in the gospel”",at:"Acts 28:16"},
 {id:"timephesus",p:"ephesus",t:"“As I urged you when I was going to Macedonia, remain at Ephesus so that you may charge certain persons not to teach any different doctrine.” — “Let no one despise you for your youth”"},
 {id:"timcome",p:"rome",t:"“Do your best to come to me soon … When you come, bring the cloak that I left with Carpus at Troas, also the books, and above all the parchments”",at:"2 Tim 1:17"},
 {id:"silvanus",p:"rome",t:"Later Silas — Silvanus — is with Peter: “By Silvanus, a faithful brother as I regard him, I have written briefly to you … She who is at Babylon … sends you greetings”"}
];

/* each person's passages, in time order: [reference, event id]. Bare references are in Acts. */
const TRACKS = {
 paul:[
  ["7:58-8:3","stephen"],["9:1-9","road"],["9:10-22","ananias"],["Gal 1:15-17","arabia"],["9:23-25","basket"],["9:26-30","firstvisit"],
  ["Gal 1:21-24","tarsus"],["11:25-26","antioch"],["11:27-30","famine"],["13:1-3","sent"],["13:4","seleucia"],["13:5","salamis"],
  ["13:6-12","paphos"],["13:13","perga"],["13:14-52","pisidia"],["14:1-7","iconium"],["14:8-19","lystra"],["14:20-21","derbe"],
  ["14:21-25","return1"],["14:26-28","report1"],["15:1-29","council"],["15:30-35","antiochreturn"],["15:36-41","cilicia"],["16:1-5","timothy"],
  ["16:6-10","troas"],["16:11","neapolis"],["16:12-40","philippi"],["17:1-9","thessalonica"],["17:10-14","berea"],["17:15-34","athens"],
  ["18:1-17","corinth"],["18:18-21","ephesus1"],["18:22","caesarea1"],["18:23","galatia"],["19:1-41","ephesus"],["20:1","macedonia"],["20:2-3","greece"],
  ["20:4-6","philippi2"],["20:7-12","eutychus"],["20:13-14","assos"],["20:15-38","miletus"],["21:1-2","patara"],["21:3-6","tyre"],
  ["21:7","ptolemais"],["21:8-14","caesarea2"],["21:15-22:29","arrest"],["22:30-23:11","sanhedrin"],["23:12-35","plot"],["24:1-27","felix"],
  ["25:1-12","festus"],["25:13-26:32","agrippa"],["27:1-6","myra"],["27:7-12","fairhavens"],["27:13-38","storm"],["27:39-28:10","malta"],
  ["28:11-14","puteoli"],["28:15","appius"],["28:16-31","rome"],["Titus 1:5","crete"],["Titus 3:12","nicopolis"],["2 Tim 1:16-4:22","lastletter"]
 ],
 silas:[
  ["15:22-29","council"],["15:30-35","antiochreturn"],["15:40-41","cilicia"],["16:1-5","timothy"],["16:6-10","troas"],["16:11","neapolis"],
  ["16:12-40","philippi"],["17:1-9","thessalonica"],["17:10-14","berea"],["17:15","silasstays"],["18:5","corinth"],["1 Pet 5:12-13","silvanus"]
 ],
 timothy:[
  ["16:1-5","timothy"],["16:6-10","troas"],["16:11","neapolis"],["16:12-40","philippi"],["17:1-9","thessalonica"],["17:10-14","berea"],
  ["1 Thess 3:1-6","timsent"],["18:5","corinth"],["19:22","timmacedonia"],["20:4-5","timtroas"],["Phil 2:19-24","timrome"],["1 Tim 1:3","timephesus"],
  ["2 Tim 4:9-13","timcome"]
 ]
};

/* other Scripture about these events: [reference, event id, what it says] */
const OTHER = [
 ["Philippians 3:4-8","stephen","“Circumcised on the eighth day, of the people of Israel, of the tribe of Benjamin, a Hebrew of Hebrews; as to the law, a Pharisee; as to zeal, a persecutor of the church … Whatever gain I had, I counted as loss for the sake of Christ”"],
 ["1 Corinthians 15:8-10","road","“Last of all, as to one untimely born, he appeared also to me. For I am the least of the apostles … But by the grace of God I am what I am”"],
 ["2 Corinthians 11:32-33","basket","“At Damascus, the governor under King Aretas was guarding the city of Damascus in order to seize me, but I was let down in a basket through a window in the wall”"],
 ["Galatians 1:18-19","firstvisit","“After three years I went up to Jerusalem to visit Cephas and remained with him fifteen days. But I saw none of the other apostles except James the Lord's brother”"],
 ["Galatians 2:1-10","council","“After fourteen years I went up again to Jerusalem with Barnabas, taking Titus along with me … James and Cephas and John … gave the right hand of fellowship to Barnabas and me”"],
 ["Philippians 1:3-5","philippi","“I thank my God in all my remembrance of you … because of your partnership in the gospel from the first day until now”"],
 ["1 Thessalonians 2:1-2","thessalonica","“Though we had already suffered and been shamefully treated at Philippi … we had boldness in our God to declare to you the gospel of God in the midst of much conflict”"],
 ["1 Corinthians 2:1-3","corinth","“I decided to know nothing among you except Jesus Christ and him crucified. And I was with you in weakness and in fear and much trembling”"],
 ["2 Corinthians 1:19","corinth","“The Son of God, Jesus Christ, whom we proclaimed among you, Silvanus and Timothy and I, was not Yes and No”"],
 ["1 Corinthians 16:8-9","ephesus","“I will stay in Ephesus until Pentecost, for a wide door for effective work has opened to me, and there are many adversaries”"],
 ["Romans 15:23-28","greece","“I hope to see you in passing as I go to Spain … At present, however, I am going to Jerusalem bringing aid to the saints”"],
 ["2 Corinthians 11:24-27","storm","“Five times I received at the hands of the Jews the forty lashes less one. Three times I was beaten with rods. Once I was stoned. Three times I was shipwrecked; a night and a day I was adrift at sea”"],
 ["Philippians 1:12-13","rome","“What has happened to me has really served to advance the gospel, so that it has become known throughout the whole imperial guard … that my imprisonment is for Christ”"],
 ["2 Timothy 1:5","timothy","“I am reminded of your sincere faith, a faith that dwelt first in your grandmother Lois and your mother Eunice and now, I am sure, dwells in you as well”"],
 ["Hebrews 13:23","timcome","“You should know that our brother Timothy has been released”"],
 ["Isaiah 49:6","pisidia","“I will make you as a light for the nations, that my salvation may reach to the end of the earth” — quoted by Paul and Barnabas at Antioch in Pisidia (Acts 13:47)"]
];

/* ============================================================
   DATES — [year, "when" phrase]. AD years are plain numbers (a common chronology; several dates are debated by a few years).
   Fixed points: Aretas IV of Nabatea died AD 40 (2 Corinthians 11:32); Herod Agrippa I died 44; Gallio was proconsul of Achaia
   in 51–52 (the Delphi inscription); Festus succeeded Felix about 59.
   ============================================================ */
const BC = n => 1 - n;
const DATES = {
 stephen:[33.5,""], road:[34.0,""], ananias:[34.02,"three days later (9:9)"], arabia:[34.3,""], basket:[36.6,"after three years (Galatians 1:18)"],
 firstvisit:[36.7,"fifteen days with Cephas (Galatians 1:18)"], tarsus:[37.0,""], antioch:[43.0,"a whole year (11:26)"], famine:[45.5,"under Claudius (11:28)"],
 sent:[46.3,""], seleucia:[46.32,""], salamis:[46.35,""], paphos:[46.45,""], perga:[46.55,""], pisidia:[46.6,""], iconium:[46.9,""], lystra:[47.3,""],
 derbe:[47.32,""], return1:[47.8,""], report1:[48.0,""], council:[49.0,""], antiochreturn:[49.2,""],
 cilicia:[49.4,""], timothy:[49.5,""], troas:[49.7,""], neapolis:[49.72,""], philippi:[49.75,""], thessalonica:[49.9,"three Sabbaths (17:2)"],
 berea:[50.0,""], silasstays:[50.05,""], athens:[50.1,""], timsent:[50.15,""], corinth:[50.3,"a year and six months (18:11); Gallio, 51–52"],
 ephesus1:[51.9,""], caesarea1:[52.0,""], galatia:[52.5,""], ephesus:[53.0,"two years and three months (19:8–10)"], timmacedonia:[55.8,""],
 macedonia:[56.2,""], greece:[56.5,"three months in Greece (20:3)"], timtroas:[57.2,""], philippi2:[57.25,"after the days of Unleavened Bread (20:6)"], eutychus:[57.3,"the first day of the week (20:7)"],
 assos:[57.31,""], miletus:[57.33,"hurrying to be in Jerusalem by Pentecost (20:16)"], patara:[57.36,""], tyre:[57.38,"seven days (21:4)"], ptolemais:[57.4,""],
 caesarea2:[57.41,"many days (21:10)"], arrest:[57.45,""], sanhedrin:[57.46,""], plot:[57.47,""], felix:[57.5,"two years (24:27)"], festus:[59.5,""],
 agrippa:[59.55,""], myra:[59.7,""], fairhavens:[59.75,"after the Fast (27:9)"], storm:[59.8,"fourteen nights (27:27)"], malta:[59.85,"three months (28:11)"],
 puteoli:[60.1,""], appius:[60.12,""], rome:[60.2,"two whole years (28:30)"], timrome:[61.0,""], silvanus:[63.0,""],
 crete:[63.0,"after Acts; order uncertain"], timephesus:[63.2,""], nicopolis:[63.5,"for the winter (Titus 3:12)"], lastletter:[65.5,"the time of my departure (2 Timothy 4:6)"], timcome:[65.6,"before winter (4:21)"]
};

/* periods used as headers in the All together list: [first event id, title] */
const PERIODS = [
 ["stephen","Persecutor and convert"],
 ["sent","The first journey"],
 ["council","The council in Jerusalem"],
 ["cilicia","The second journey"],
 ["galatia","The third journey"],
 ["arrest","Arrest and trials"],
 ["myra","The voyage to Rome"],
 ["rome","Rome, and after"]
];

/* timeline bands */
function TIMELINE(minY, maxY){
  const segs=[{a:33,b:46,f:.16,name:'Early years'},{a:46,b:49,f:.14,name:'1st journey'},{a:49,b:52.3,f:.18,name:'2nd journey'},{a:52.3,b:57.4,f:.18,name:'3rd journey'},
              {a:57.4,b:60.15,f:.16,name:'Arrest; to Rome'},{a:60.15,b:66,f:.18,name:'Rome, and after'}];
  const ticks=[[34,'AD 34'],[46.3,'AD 46'],[49,'AD 49'],[52.5,'AD 52'],[57.45,'AD 57'],[60.2,'AD 60'],[65.5,'AD 65']];
  return {segs, ticks};
}

/* the sea: legs between ports are sailed */
const LAKESIDE = ["seleucia","salamis","paphos","perga","attalia","antioch","troas","samothrace","neapolis","cenchreae","ephesus","caesarea","assos","mitylene",
  "miletus","patara","tyre","ptolemais","sidon","myra","fairhavens","storm","malta","syracuse","rhegium","puteoli","philippi","corinth","rome","crete","nicopolis"];
const BOAT_ARRIVALS = ["salamis","paphos","perga","report1","neapolis","ephesus1","caesarea1","assos","miletus","patara","tyre","ptolemais","myra","fairhavens","storm","malta","puteoli","macedonia","eutychus","crete","nicopolis","lastletter","timtroas","timrome","timephesus","timcome","silvanus"];
const BOAT_NOTE = "Under sail on the Mediterranean.";

/* ============================================================
   GEOGRAPHY — a rough sea outline (used only when the relief cannot be drawn; the relief shows the true coasts)
   ============================================================ */
const GEO = {
 sea:[
  [[30.9,11.5],[30.9,32.4],[31.13,33.80],[31.52,34.43],[32.05,34.75],[32.83,34.96],[33.27,35.20],[33.90,35.48],[34.45,35.82],[35.52,35.77],[36.20,35.95],[36.58,36.17],[36.70,35.20],
   [36.20,33.90],[36.15,32.50],[36.60,30.60],[36.30,29.30],[36.70,27.80],[37.50,27.20],[38.40,26.30],[39.30,26.20],[40.00,26.10],[40.60,26.60],[40.90,25.00],[40.60,22.90],
   [39.60,23.00],[38.50,24.00],[37.70,24.00],[37.90,22.90],[36.50,22.40],[36.80,21.60],[38.30,21.10],[39.60,19.90],[40.40,19.30],[41.80,19.40],[42.60,18.10],[42.60,11.5]]
 ],
 lakes:[
  [[32.905,35.622],[32.870,35.650],[32.815,35.648],[32.755,35.635],[32.712,35.590],[32.720,35.560],[32.770,35.546],[32.830,35.520],[32.872,35.548],[32.890,35.598]],
  [[31.770,35.535],[31.700,35.585],[31.500,35.585],[31.330,35.565],[31.250,35.490],[31.150,35.480],[31.040,35.440],[31.150,35.395],[31.350,35.395],[31.550,35.420],[31.720,35.480]]
 ],
 rivers:{
  jordanLower:[[32.709,35.573],[32.55,35.558],[32.40,35.553],[32.25,35.545],[32.10,35.535],[31.95,35.535],[31.84,35.540],[31.77,35.555]],
  orontes:[[33.95,36.40],[34.30,36.45],[34.60,36.60],[34.85,36.65],[35.13,36.75],[35.45,36.50],[35.80,36.40],[36.10,36.30],[36.20,36.10],[36.05,35.97]],
  tiber:[[42.40,12.50],[42.10,12.55],[41.90,12.47],[41.74,12.24]]
 },
 regions:[]
};

/* peoples and lands: [text, lat, lon, size] */
const REGION_LABELS = [
 ["JUDEA",31.55,35.05,0.8],["SYRIA",34.80,36.80,1.0],["CILICIA",37.05,35.00,0.8],["CYPRUS",35.10,33.20,0.8],["PAMPHYLIA",37.05,31.20,0.7],
 ["PISIDIA",37.80,31.10,0.7],["LYCAONIA",37.70,33.00,0.7],["GALATIA",39.40,33.00,0.9],["PHRYGIA",38.80,30.30,0.8],["ASIA",38.60,28.00,1.0],
 ["MYSIA",39.80,27.60,0.7],["BITHYNIA",40.60,30.50,0.8],["LYCIA",36.55,29.80,0.65],["MACEDONIA",40.90,22.60,1.0],["ACHAIA",37.80,22.20,0.9],
 ["CRETE",35.30,24.60,0.8],["SICILY",37.50,14.20,0.9],["ITALY",41.20,15.40,1.1],["ARABIA",31.40,37.30,0.9],["ILLYRICUM",42.20,19.50,0.8]
];
/* feature labels: [text, lat, lon, size, class, minZoom, rotation] */
const FEATURE_LABELS = [
 ["Mediterranean Sea",33.80,26.00,1.3,"sea",0,0],["Aegean Sea",38.80,25.00,1.0,"sea",0,-60],["Ionian Sea",37.80,18.50,1.0,"sea",0,-60],
 ["Adriatic Sea",42.20,16.50,0.9,"sea",0,-35],["Tyrrhenian Sea",40.00,12.50,0.9,"sea",0,-60],["Sea of Galilee",32.82,35.60,0.5,"lake",400,0]
];

/* ============================================================
   ROADS — Roman roads (best guesses); points are place ids or [lat, lon]
   ============================================================ */
const ROADS = [
 {name:"Jerusalem to Damascus",kind:"road",note:"North through Samaria and Galilee, across the Jordan below the Sea of Galilee or at the Bridge of Jacob's Daughters, and over the Golan.",pts:["jerusalem",[31.93,35.24],[32.21,35.28],[32.46,35.30],[32.70,35.41],[32.87,35.54],[33.00,35.63],[33.12,35.85],[33.30,36.05],"damascus"]},
 {name:"Damascus into Arabia",kind:"track",note:"Into the Nabatean lands; where Paul went is not said.",pts:["damascus",[32.70,36.30],[32.00,36.30],"arabia"]},
 {name:"Jerusalem to Caesarea",kind:"road",note:"By Antipatris on the coastal plain — the night march of Acts 23.",pts:["jerusalem",[31.85,35.17],[31.888,35.098],[31.97,34.97],"antipatris",[32.30,34.90],"caesarea"]},
 {name:"Coast road north",kind:"road",note:"Caesarea, Ptolemais, Tyre, Sidon, Berytus, Laodicea, to Antioch.",pts:["caesarea",[32.62,34.92],"ptolemais","tyre","sidon",[33.89,35.50],[34.43,35.83],[35.52,35.78],[35.90,35.95],"antioch"]},
 {name:"Antioch to Seleucia",kind:"road",note:"Down the Orontes to the port.",pts:["antioch","seleucia"]},
 {name:"Antioch to Tarsus",kind:"road",note:"Over the Amanus by the Syrian Gates and along the coast of Cilicia.",pts:["antioch",[36.45,36.20],[36.80,36.10],[36.98,35.75],[37.00,35.32],"tarsus"]},
 {name:"Tarsus through the Cilician Gates",kind:"road",note:"North through the pass in the Taurus, then west across Lycaonia to Derbe.",pts:["tarsus",[37.20,34.85],[37.40,34.75],[37.55,34.30],[37.45,33.80],"derbe"]},
 {name:"The Via Sebaste and the Lycaonian road",kind:"road",note:"Derbe, Lystra, Iconium and Antioch in Pisidia, and down to Perga and Attalia.",pts:["derbe",[37.47,32.90],"lystra","iconium",[38.05,31.95],"pisidia",[37.80,31.00],[37.35,30.80],"perga","attalia"]},
 {name:"Antioch in Pisidia through Phrygia",kind:"road",note:"West through Phrygia toward Asia and Mysia.",pts:["pisidia","galatia"]},
 {name:"Across Asia to Ephesus",kind:"road",note:"The road from the interior down the Maeander and Cayster valleys to Ephesus.",pts:["pisidia",[38.10,30.15],[37.85,29.10],[37.90,28.20],"ephesus"]},
 {name:"Through Mysia to Troas",kind:"road",note:"North-west to the coast at Troas.",pts:["galatia",[39.40,30.50],[39.65,29.00],[39.70,27.50],"troas"]},
 {name:"Troas to Assos",kind:"road",note:"About 30 km; Paul walked it (Acts 20:13).",pts:["troas",[39.60,26.25],"assos"]},
 {name:"Miletus to Ephesus",kind:"road",note:"About 50 km; the elders came down to Miletus.",pts:["miletus",[37.75,27.30],"ephesus"]},
 {name:"Via Egnatia",kind:"road",note:"The Roman highway across Macedonia: Neapolis, Philippi, Amphipolis, Apollonia, Thessalonica.",pts:["neapolis","philippi",[40.92,24.05],"amphipolis","apollonia",[40.65,23.20],"thessalonica"]},
 {name:"Thessalonica to Berea",kind:"road",note:"About 70 km west.",pts:["thessalonica",[40.58,22.60],"berea"]},
 {name:"Berea toward the sea",kind:"road",note:"“The brothers sent Paul off on his way to the sea” (Acts 17:14).",pts:["berea",[40.45,22.55],[40.35,22.65]]},
 {name:"Berea to Athens",kind:"road",note:"Paul was brought from Berea to Athens; whether by sea or by the road through Thessaly is not said (Acts 17:14â€“15).",pts:["berea",[39.64,22.42],[38.80,22.53],[38.32,23.32],"athens"]},
 {name:"Ephesus to Troas",kind:"road",note:"North by Smyrna and Pergamum.",pts:["ephesus",[38.42,27.14],[39.12,27.18],"troas"]},
 {name:"Corinth and its ports",kind:"road",note:"Cenchreae on the Saronic Gulf, about 10 km east.",pts:["corinth","cenchreae"]},
 {name:"Athens to Corinth",kind:"road",note:"Along the coast by Megara and over the Isthmus, about 80 km.",pts:["athens",[38.00,23.35],[37.95,23.00],"corinth"]},
 {name:"Corinth to Nicopolis",kind:"road",note:"West along the Gulf of Corinth and north through Aetolia.",pts:["corinth",[38.15,22.40],[38.35,21.75],[38.70,21.10],"nicopolis"]},
 {name:"The Appian Way",kind:"road",note:"From Puteoli to Capua and along the Via Appia by the Forum of Appius and Three Taverns to Rome.",pts:["puteoli",[41.08,14.25],[41.29,13.25],"forumappius","threetaverns","rome"]}
];

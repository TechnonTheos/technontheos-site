/* ============================================================
   DATA — Moses map (Exodus, Numbers, Deuteronomy)
   PLACES:  id: [name, lat, lon, kind, rank, note]
     kind: town | site | area | water | mtn | ctx | mtnctx | off | unk (location unknown: listed, not drawn)
     rank: 1 = always labeled, 2 = medium zoom, 3 = close zoom
   Most wilderness sites are uncertain; each note says how the location was chosen.
   Two route views (Dates section): the traditional southern Sinai route, and the Arabian view
   (crossing the Gulf of Aqaba, Mount Sinai at Jebel al-Lawz). Events give the Arabian place in alt:{arab: id}.
   ============================================================ */
const PLACES = {
  // Egypt
  rameses:["Rameses (Pi-Ramesses)",30.795,31.835,"town",1,"Qantir and Tell el-Dab'a (ancient Avaris) in the eastern Delta: the store city Israel built (1:11) and where the Exodus began (12:37). Exodus does not name Pharaoh's city; the marker assumes his court was near Goshen, as the plague accounts suggest."],
  pithom:["Pithom",30.553,31.960,"ctx",2,"Store city built by Israel (1:11); Tell el-Retaba or Tell el-Maskhuta in the Wadi Tumilat."],
  goshen:["Goshen",30.60,31.75,"area",1,"The eastern Nile Delta, where Israel lived (Genesis 47:27; Exodus 8:22; 9:26)."],
  on:["On (Heliopolis)",30.1293,31.3075,"ctx",3,"City of the sun god."],
  memphis:["Memphis",29.8446,31.2506,"ctx",3,"Egypt's old capital."],
  sile:["Sile (Tjaru)",30.85,32.38,"ctx",3,"Egypt's frontier fortress on the Way of the Philistines."],
  succoth:["Succoth (Tjeku)",30.553,32.098,"town",2,"Tell el-Maskhuta in the Wadi Tumilat, the usual identification (12:37)."],
  etham:["Etham",30.58,32.27,"site",2,"“On the edge of the wilderness” (13:20); location unknown, perhaps near Lake Timsah."],
  pihahiroth:["Pi-hahiroth (trad.)",29.90,32.465,"site",2,"Location unknown: “between Migdol and the sea, in front of Baal-zephon” (14:2). Placed on the west shore of the head of the Gulf of Suez, at the foot of Jebel Ataqa: the ground chariots could drive to from the Delta (14:9), shut in by the mountain and the sea with the only open way back north toward Egypt (14:3, 10), and facing the shortest crossing with water on both sides. Others place it by the Bitter Lakes or Lake Timsah."],
  crossing:["The sea crossing (trad.)",29.889,32.612,"water",1,"Yam Suph, “the Red Sea” or “Sea of Reeds”. The traditional crossing is the head of the Gulf of Suez, from below Jebel Ataqa to the Sinai shore near 'Ayun Musa (the Springs of Moses); the marker is the far shore. Others place the crossing at the Bitter Lakes, Lake Timsah or Lake Sirbonis."],
  shur:["Wilderness of Shur (Etham)",30.15,33.10,"area",2,"Northern Sinai east of Egypt (15:22); Numbers 33:8 calls it the wilderness of Etham."],
  marah:["Marah (trad.)",29.34,32.93,"site",2,"Bitter water, three days into the wilderness (15:23). Traditionally 'Ain Hawarah on the west coast of Sinai."],
  elim:["Elim (trad.)",29.25,33.00,"site",2,"Twelve springs and seventy palm trees (15:27). Traditionally the Wadi Gharandel."],
  redseacamp:["Camp by the Red Sea (trad.)",29.046,33.112,"site",3,"Numbers 33:10; traditionally on the coast near Abu Zenima."],
  sin:["Wilderness of Sin",28.92,33.22,"area",2,"Between Elim and Sinai (16:1); traditionally the coastal plain of el-Markha."],
  dophkah:["Dophkah (trad.)",29.037,33.459,"site",3,"Numbers 33:12. Often linked with the Egyptian turquoise mines of Serabit el-Khadim (Egyptian mfkꜣt, “turquoise”)."],
  alush:["Alush","","","unk",3,"Numbers 33:13; location unknown."],
  rephidim:["Rephidim (trad.)",28.70,33.63,"site",2,"Traditionally the Wadi Feiran oasis, the largest in southern Sinai (17:1–16)."],
  sinai:["Mount Sinai (trad. Jebel Musa)",28.5394,33.9750,"mtn",1,"Also called Horeb, “the mountain of God” (3:1). The traditional site since the 4th century, above St Catherine's Monastery (2,285 m). Other proposals include Jebel Serbal, Jebel Sin Bishar, Har Karkom and Jebel al-Lawz."],
  midian:["Midian (trad. al-Bad')",28.48,34.99,"site",1,"Midian lay east of the Gulf of Aqaba, in north-west Arabia. The oasis of al-Bad' with the tombs of Maghair Shu'ayb is traditionally Jethro's home."],
  taberah:["Taberah","","","unk",3,"Numbers 11:3; location unknown, a few days from Sinai."],
  kibroth:["Kibroth-hattaavah","","","unk",3,"“Graves of craving” (Numbers 11:34; 33:16); location unknown."],
  hazeroth:["Hazeroth (trad.)",28.896,34.413,"site",2,"Numbers 11:35; traditionally the spring of 'Ain Hudra in eastern Sinai."],
  paran:["Wilderness of Paran",30.05,34.30,"area",2,"Central Sinai and the southern Negev (Numbers 10:12; 13:3)."],
  zin:["Wilderness of Zin",30.80,34.80,"area",2,"Around Kadesh (Numbers 20:1)."],
  kadesh:["Kadesh-barnea",30.6869,34.4947,"town",1,"Usually Tell el-Qudeirat, the richest spring of northern Sinai, with 'Ain Qadeis nearby; in the wilderness of Zin and of Paran."],
  wilderness:["In the wilderness","","","unk",3,"Numbers 15–19 does not say where these events took place."],
  wanderings:["Rithmah to Moseroth","","","unk",3,"Thirteen camps of the 38 years (Numbers 33:18–30): Rithmah, Rimmon-perez, Libnah, Rissah, Kehelathah, Mount Shepher, Haradah, Makheloth, Tahath, Terah, Mithkah, Hashmonah and Moseroth. None has been located."],
  benejaakan:["Bene-jaakan and Hor-haggidgad","","","unk",3,"Numbers 33:31–32 (Deuteronomy 10:6–7: Beeroth Bene-jaakan, Gudgodah); locations unknown."],
  jotbathah:["Jotbathah (trad.)",29.89,35.06,"site",3,"“A land of brooks of water” (Deuteronomy 10:7); traditionally the springs at Yotvata in the Arabah."],
  abronah:["Abronah","","","unk",3,"Numbers 33:34–35; location unknown, near Ezion-geber."],
  eziongeber:["Ezion-geber (Elath)",29.5467,34.9800,"town",1,"At the head of the Gulf of Aqaba; Tell el-Kheleifeh is the usual identification. Elath was beside it (Deuteronomy 2:8)."],
  edom:["Edom (Seir)",30.55,35.62,"area",1,"The highlands east of the Arabah; Edom refused Israel passage (Numbers 20:14–21)."],
  mounthor:["Mount Hor (trad.)",30.3173,35.4070,"mtn",1,"“On the border of the land of Edom” (Numbers 20:23). Traditionally Jebel Harun above Petra, with a shrine of Aaron; some prefer a hill nearer Kadesh. Deuteronomy 10:6 names the place of Aaron's death Moserah."],
  arad:["Arad",31.2803,35.1264,"ctx",2,"The Canaanite king of Arad in the Negev attacked Israel (Numbers 21:1)."],
  zalmonah:["Zalmonah","","","unk",3,"Numbers 33:41; location unknown."],
  punon:["Punon (Feinan)",30.627,35.495,"town",2,"Khirbet Feinan, the great copper-mining site of the Arabah (Numbers 33:42)."],
  oboth:["Oboth","","","unk",3,"Numbers 21:10; 33:43; location unknown."],
  iyeabarim:["Iye-abarim (approx.)",31.00,35.80,"site",3,"“In the wilderness east of Moab” (Numbers 21:11); exact place unknown."],
  zered:["Brook Zered",31.02,35.67,"site",2,"Wadi al-Hasa, the border between Edom and Moab (Numbers 21:12; Deuteronomy 2:13)."],
  arnon:["Arnon gorge",31.455,35.80,"site",2,"Wadi Mujib, the border between Moab and the Amorites (Numbers 21:13)."],
  dibon:["Dibon",31.4997,35.7767,"town",2,"Dhiban, later the city of the Mesha Stele (Numbers 33:45)."],
  almon:["Almon-diblathaim","","","unk",3,"Numbers 33:46; location unknown, between Dibon and Nebo."],
  heshbon:["Heshbon",31.8033,35.8100,"town",1,"Tell Hesban, Sihon's city (Numbers 21:25–26)."],
  rabbah:["Rabbah (Amman)",31.9539,35.9354,"ctx",3,"Chief city of the Ammonites."],
  edrei:["Edrei",32.6189,36.1021,"town",2,"Dera'a, where Og king of Bashan was defeated (Numbers 21:33)."],
  plainsmoab:["Plains of Moab",31.840,35.640,"site",1,"“By the Jordan at Jericho”, from Beth-jeshimoth to Abel-shittim (Numbers 33:49). Abel-shittim is often placed at Tall el-Hammam."],
  bethpeor:["Beth-peor (approx.)",31.785,35.700,"ctx",3,"Near Mount Nebo; Moses was buried in the valley opposite it (Deuteronomy 34:6)."],
  nebo:["Mount Nebo (Pisgah)",31.7681,35.7256,"mtn",1,"Ras Siyagha, the traditional summit (about 710 m), looking across the Jordan to Jericho (Deuteronomy 34:1)."],
  jericho:["Jericho",31.8711,35.4440,"ctx",1,"The city facing Israel's last camp."],
  beersheba:["Beersheba",31.2447,34.8406,"ctx",3,""],
  hebron:["Hebron",31.5248,35.1020,"ctx",3,"The spies reached Hebron (Numbers 13:22)."],
  eshcol:["Valley of Eshcol",31.55,35.08,"ctx",3,"Where the spies cut the great cluster of grapes (Numbers 13:23–24); near Hebron."],
  gaza:["Gaza",31.5040,34.4640,"ctx",3,""],
  // the Arabian view
  pihahiroth_a:["Pi-hahiroth (Arabian view: Nuweiba)",28.975,34.655,"site",2,"The Arabian view places the camp on the wide beach of Nuweiba, at the mouth of the Wadi Watir, after a long march across Sinai."],
  crossing_a:["The sea crossing (Arabian view)",28.88,34.845,"water",1,"Across the Gulf of Aqaba from Nuweiba to the Arabian shore, about 15–20 km; the marker is the far shore. Proposed because Galatians 4:25 places Mount Sinai “in Arabia” and Midian lay east of the gulf."],
  sinai_a:["Mount Sinai (Arabian view: Jebel al-Lawz)",28.6545,35.3053,"mtn",1,"Jebel al-Lawz (about 2,580 m) in north-west Saudi Arabia, proposed since the 1980s; most archaeologists do not accept it."],
  unk_a:["Not located in the Arabian view","","","unk",3,"Proponents of the Arabian route place these camps in Midian, but no sites are agreed."]
};

/* ============================================================
   NAMES — [Greek (Septuagint / New Testament), Hebrew (Leningrad Codex), transliteration, meaning, source]
   ============================================================ */
const NAMES = {
  rameses:["Ῥαμεσσή","רַעְמְסֵס","Ra'meses","“born of Ra” — the city of Ramesses","OT"],
  pithom:["","פִּתֹם","Pitom","Egyptian “house of Atum”","OT"],
  goshen:["","גֹּשֶׁן","Goshen","","OT"],
  succoth:["","סֻכֹּת","Sukkot","“booths”; Egyptian Tjeku","OT"],
  etham:["","אֵתָם","Etam","","OT"],
  pihahiroth:["","פִּי הַחִירֹת","Pi ha-Ḥirot","“mouth of the channels”?","OT"],
  crossing:["ἐρυθρὰ θάλασσα","יַם־סוּף","Yam Suf","“sea of reeds”; Greek “Red Sea” (Acts 7:36; Hebrews 11:29)","OT"],
  crossing_a:["ἐρυθρὰ θάλασσα","יַם־סוּף","Yam Suf","“sea of reeds”; the same name is used for the Gulf of Aqaba (1 Kings 9:26)","OT"],
  shur:["","שׁוּר","Shur","“wall”","OT"],
  marah:["","מָרָה","Marah","“bitter” (15:23)","OT"],
  elim:["","אֵילִם","Elim","“terebinths” or “rams”","OT"],
  sin:["","סִין","Sin","","OT"],
  dophkah:["","דָּפְקָה","Dofqah","","OT"],
  rephidim:["","רְפִידִם","Refidim","“resting places”","OT"],
  sinai:["Σινᾶ","סִינַי · חֹרֵב","Sinai · Ḥorev","Horeb means “dry, desolate”","OT"],
  sinai_a:["Σινᾶ","סִינַי · חֹרֵב","Sinai · Ḥorev","Horeb means “dry, desolate”","OT"],
  midian:["Μαδιάμ","מִדְיָן","Midyan","","OT"],
  hazeroth:["","חֲצֵרוֹת","Ḥatserot","“enclosures”","OT"],
  paran:["","פָּארָן","Paran","","OT"],
  zin:["","צִן","Tsin","","OT"],
  kadesh:["","קָדֵשׁ בַּרְנֵעַ","Qadesh Barne'a","“holy”","OT"],
  jotbathah:["","יָטְבָתָה","Yotvatah","“goodness”","OT"],
  eziongeber:["","עֶצְיֹן גֶּבֶר · אֵילַת","Etsyon Gever · Eilat","","OT"],
  edom:["","אֱדוֹם · שֵׂעִיר","Edom · Se'ir","“red”","OT"],
  mounthor:["","הֹר הָהָר","Hor ha-Har","“Hor the mountain”","OT"],
  punon:["","פּוּנֹן","Punon","","OT"],
  iyeabarim:["","עִיֵּי הָעֲבָרִים","Iyyei ha-Avarim","“ruins of the regions beyond”","OT"],
  zered:["","זֶרֶד","Zered","","OT"],
  arnon:["","אַרְנוֹן","Arnon","","OT"],
  dibon:["","דִּיבֹן","Divon","","OT"],
  heshbon:["","חֶשְׁבּוֹן","Ḥeshbon","“reckoning”","OT"],
  edrei:["","אֶדְרֶעִי","Edre'i","","OT"],
  plainsmoab:["","עַרְבֹת מוֹאָב","Arvot Mo'av","“the plains of Moab”","OT"],
  nebo:["","נְבוֹ · פִּסְגָּה","Nevo · Pisgah","Pisgah: “the summit”","OT"],
  jericho:["Ἰεριχώ","יְרֵחוֹ","Yereḥo","","OT"]
};

/* ============================================================
   H — events in time order: {id, p: place, alt: {arab: place in the Arabian view}, t, n: note, m: places mentioned,
   at: verse where the place is named when the passage itself does not name it (for the original-language check)}
   ============================================================ */
const H = [
 /* ---- In Egypt and Midian ---- */
 {id:"oppression",p:"rameses",t:"A new king who did not know Joseph enslaves Israel; they build the store cities Pithom and Raamses; Hebrew baby boys are to be thrown into the Nile",m:["pithom","goshen"]},
 {id:"birth",p:"rameses",t:"Moses is born to a Levite family, hidden three months, then laid in a basket among the reeds of the Nile; Pharaoh's daughter adopts him",n:"Place not named.",at:"1:11"},
 {id:"flees",p:"midian",t:"Grown up, Moses kills an Egyptian who was beating a Hebrew; Pharaoh seeks to kill him and he flees to the land of Midian"},
 {id:"midianwell",p:"midian",t:"At a well in Midian Moses defends the seven daughters of the priest Reuel (Jethro); he marries Zipporah and names his son Gershom, “a sojourner there”"},
 {id:"bush",p:"sinai",alt:{arab:"sinai_a"},t:"Keeping Jethro's flock beyond the wilderness, Moses comes to Horeb, the mountain of God: the bush burns but is not consumed. “I AM WHO I AM … Bring my people out of Egypt”"},
 {id:"return",p:"midian",t:"Moses asks Jethro's leave and sets out for Egypt with his wife and sons, the staff of God in his hand"},
 {id:"aaronmeets",p:"sinai",alt:{arab:"sinai_a"},t:"Aaron goes into the wilderness and meets Moses at the mountain of God",at:"3:1"},
 {id:"elders",p:"goshen",t:"Moses and Aaron gather the elders of Israel; the people believe and bow down in worship",n:"Place not named; Israel lived in Goshen.",at:"8:22"},
 {id:"bricks",p:"rameses",t:"“Let my people go.” Pharaoh refuses and orders bricks without straw; the LORD renews his promise: “I am the LORD”",at:"1:11"},
 {id:"staff",p:"rameses",t:"Moses is 80 and Aaron 83 when they speak to Pharaoh; Aaron's staff becomes a serpent and swallows the magicians' staffs",n:"Pharaoh's city is not named.",at:"1:11"},
 {id:"plagues",p:"rameses",t:"The plagues: blood, frogs, gnats, flies, livestock, boils, hail, locusts, darkness — with Goshen spared",m:["goshen"],at:"1:11"},
 {id:"passover",p:"rameses",t:"The Passover lamb; at midnight the LORD strikes the firstborn of Egypt; Pharaoh sends Israel out",at:"12:37"},
 {id:"exodus",p:"succoth",t:"About 600,000 men on foot, besides women and children, travel from Rameses to Succoth; Moses takes the bones of Joseph; 430 years to the day",m:["rameses"]},
 {id:"etham",p:"etham",t:"God leads them not by the way of the Philistines but by the wilderness road; they camp at Etham, on the edge of the wilderness, in the pillar of cloud and of fire"},
 {id:"pihahiroth",p:"pihahiroth",alt:{arab:"pihahiroth_a"},t:"“Turn back and encamp in front of Pi-hahiroth, between Migdol and the sea, in front of Baal-zephon.” Pharaoh's chariots overtake them by the sea"},
 {id:"crossing",p:"crossing",alt:{arab:"crossing_a"},t:"Moses stretches out his hand; a strong east wind all night; Israel walks through the sea on dry ground, the waters a wall on either side; the Egyptians are drowned"},
 {id:"song",p:"crossing",alt:{arab:"crossing_a"},t:"The Song of the Sea: “The LORD is my strength and my song.” Miriam the prophetess leads the women with tambourines"},
 {id:"marah",p:"marah",alt:{arab:"unk_a"},t:"Three days in the wilderness of Shur without water; at Marah the water is bitter; Moses throws in a log and it becomes sweet. “I am the LORD, your healer”",m:["shur"]},
 {id:"elim",p:"elim",alt:{arab:"unk_a"},t:"Elim: twelve springs of water and seventy palm trees; they camp by the water"},
 {id:"redseacamp",p:"redseacamp",alt:{arab:"unk_a"},t:"They camp by the Red Sea"},
 {id:"manna",p:"sin",alt:{arab:"unk_a"},t:"In the wilderness of Sin the people grumble; quail in the evening, and in the morning manna, “bread from heaven”, gathered for forty years; the Sabbath rest"},
 {id:"dophkah",p:"dophkah",alt:{arab:"unk_a"},t:"They camp at Dophkah"},
 {id:"alush",p:"alush",t:"They camp at Alush"},
 {id:"massah",p:"rephidim",alt:{arab:"unk_a"},t:"No water at Rephidim. Moses strikes the rock at Horeb and water flows: Massah and Meribah, “testing” and “quarreling”"},
 {id:"amalek",p:"rephidim",alt:{arab:"unk_a"},t:"Amalek attacks. Joshua fights while Moses' hands are held up by Aaron and Hur; “The LORD is my banner”"},
 {id:"sinaiarrive",p:"sinai",alt:{arab:"sinai_a"},t:"In the third month they reach the wilderness of Sinai and camp before the mountain; the LORD descends in fire, thunder and a trumpet blast"},
 {id:"jethro",p:"sinai",alt:{arab:"sinai_a"},t:"Jethro brings Zipporah and her sons to Moses at the mountain of God; at his advice Moses appoints judges over the people",at:"3:1"},
 {id:"commandments",p:"sinai",alt:{arab:"sinai_a"},t:"The Ten Commandments: “I am the LORD your God, who brought you out of the land of Egypt”",at:"19:20"},
 {id:"covenant",p:"sinai",alt:{arab:"sinai_a"},t:"The Book of the Covenant read and sealed with blood; Moses, Aaron and seventy elders see the God of Israel; Moses goes up into the cloud for forty days"},
 {id:"plans",p:"sinai",alt:{arab:"sinai_a"},t:"On the mountain: the pattern of the tabernacle, the ark and the priesthood; the two tablets written by the finger of God"},
 {id:"calf",p:"sinai",alt:{arab:"sinai_a"},t:"The golden calf; Moses breaks the tablets, then pleads for the people: “Blot me out of your book”",at:"31:18"},
 {id:"glory",p:"sinai",alt:{arab:"sinai_a"},t:"“Show me your glory.” The LORD passes by Moses in the cleft of the rock; new tablets; Moses' face shines"},
 {id:"tabernacle",p:"sinai",alt:{arab:"sinai_a"},t:"On the first day of the second year the tabernacle is set up, and the glory of the LORD fills it",at:"Num 1:1"},
 /* ---- From Sinai to Kadesh ---- */
 {id:"census",p:"sinai",alt:{arab:"sinai_a"},t:"In the wilderness of Sinai: the census of the tribes, the camp arranged around the tabernacle, the Levites set apart, the second Passover"},
 {id:"depart",p:"sinai",alt:{arab:"sinai_a"},t:"On the twentieth day of the second month the cloud lifts; Israel sets out from Sinai behind the ark: “Arise, O LORD!”",m:["paran"]},
 {id:"taberah",p:"taberah",t:"Fire from the LORD burns the edge of the camp: Taberah, “burning”"},
 {id:"kibroth",p:"kibroth",t:"Craving meat, the people weep; seventy elders receive the Spirit; quail for a month, and a plague: Kibroth-hattaavah, “graves of craving”"},
 {id:"hazeroth",p:"hazeroth",alt:{arab:"unk_a"},t:"At Hazeroth Miriam and Aaron speak against Moses; Miriam is struck with leprosy and shut outside the camp seven days"},
 {id:"spies",p:"kadesh",t:"From the wilderness of Paran twelve spies explore Canaan as far as Hebron and the valley of Eshcol; the people refuse to go up and are sentenced to forty years in the wilderness",m:["paran","hebron","eshcol"]},
 /* ---- Thirty-eight years ---- */
 {id:"wilderness",p:"wilderness",t:"Laws for the land to come; Korah's rebellion; Aaron's staff buds; the red heifer"},
 {id:"wanderings",p:"wanderings",t:"Thirteen camps: Rithmah, Rimmon-perez, Libnah, Rissah, Kehelathah, Mount Shepher, Haradah, Makheloth, Tahath, Terah, Mithkah, Hashmonah, Moseroth"},
 {id:"benejaakan",p:"benejaakan",t:"They camp at Bene-jaakan and Hor-haggidgad"},
 {id:"jotbathah",p:"jotbathah",t:"They camp at Jotbathah, “a land of brooks of water”"},
 {id:"abronah",p:"abronah",t:"They camp at Abronah"},
 {id:"eziongeber",p:"eziongeber",t:"They camp at Ezion-geber, at the head of the gulf"},
 /* ---- The fortieth year ---- */
 {id:"meribah",p:"kadesh",t:"In the first month the people come to the wilderness of Zin and stay at Kadesh; Miriam dies and is buried there. Moses strikes the rock twice — the waters of Meribah — and is told he will not enter the land",m:["zin"]},
 {id:"edomrefuses",p:"kadesh",t:"Moses asks the king of Edom for passage along the King's Highway; Edom refuses and comes out with a strong force",m:["edom"]},
 {id:"aarondies",p:"mounthor",t:"On Mount Hor, on the border of Edom, Moses strips Aaron of his garments and puts them on Eleazar; Aaron dies at 123 on the mountaintop; Israel mourns thirty days",m:["edom"]},
 {id:"arad",p:"mounthor",t:"The Canaanite king of Arad attacks by the way of Atharim; Israel vows and destroys the cities: Hormah",m:["arad"],at:"21:4"},
 {id:"aroundseir",p:"eziongeber",t:"Turning toward the Red Sea to go around Edom, past Elath and Ezion-geber, then along the way of the wilderness of Moab",m:["edom"],at:"2:8"},
 {id:"zalmonah",p:"zalmonah",t:"They camp at Zalmonah"},
 {id:"serpent",p:"punon",t:"The people grow impatient; fiery serpents bite them; Moses makes a bronze serpent on a pole, and whoever looks at it lives",n:"Place not named in Numbers 21; the itinerary lists Zalmonah and Punon, whose copper mines are often linked with the bronze serpent.",at:"33:42"},
 {id:"oboth",p:"oboth",t:"They camp at Oboth"},
 {id:"iyeabarim",p:"iyeabarim",t:"They camp at Iye-abarim, in the wilderness east of Moab"},
 {id:"zered",p:"zered",t:"They cross the brook Zered, the border of Edom and Moab — thirty-eight years after leaving Kadesh-barnea"},
 {id:"arnon",p:"arnon",t:"Beyond the Arnon, the border of Moab; the song of the well at Beer: “Spring up, O well!”; on to Pisgah overlooking the desert",m:["nebo"]},
 {id:"dibon",p:"dibon",t:"They camp at Dibon-gad"},
 {id:"almon",p:"almon",t:"They camp at Almon-diblathaim"},
 {id:"sihon",p:"heshbon",t:"Sihon king of the Amorites refuses passage and attacks at Jahaz; Israel takes his land from the Arnon to the Jabbok, and Heshbon his city"},
 {id:"og",p:"edrei",t:"Og king of Bashan comes out to battle at Edrei; “Do not fear him”; Israel takes Bashan"},
 {id:"abarimcamp",p:"nebo",t:"They camp in the mountains of Abarim, before Nebo"},
 {id:"plains",p:"plainsmoab",t:"Israel camps in the plains of Moab beyond the Jordan at Jericho, from Beth-jeshimoth to Abel-shittim",m:["jericho"]},
 {id:"plea",p:"plainsmoab",t:"Moses pleads to cross over and see the good land; “Go up to the top of Pisgah and look … for you shall not go over this Jordan”",m:["nebo"],at:"3:29"},
 {id:"balaam",p:"plainsmoab",t:"Balak king of Moab hires Balaam to curse Israel; his donkey sees the angel; from the heights he blesses Israel instead: “A star shall come out of Jacob”",m:["nebo"]},
 {id:"peor",p:"plainsmoab",t:"At Shittim the people join in the worship of Baal of Peor; Phinehas' zeal stops the plague",m:["bethpeor"]},
 {id:"census2",p:"plainsmoab",t:"The second census of the new generation; the daughters of Zelophehad receive their inheritance"},
 {id:"joshua",p:"plainsmoab",t:"“Go up into this mountain of Abarim and see the land.” Moses lays his hands on Joshua before Eleazar and all the people",m:["nebo"],at:"26:63"},
 {id:"midianwar",p:"plainsmoab",t:"War against Midian; Balaam is killed; the spoil is divided",at:"31:12"},
 {id:"reubengad",p:"plainsmoab",t:"Reuben, Gad and half of Manasseh receive the lands east of the Jordan, promising to cross over armed with their brothers",at:"Num 31:12"},
 {id:"cities",p:"plainsmoab",t:"The borders of the land, the Levites' towns and the cities of refuge; “these are the commandments … in the plains of Moab”"},
 /* ---- Moses' last words ---- */
 {id:"speech1",p:"plainsmoab",t:"In the fortieth year, eleventh month, Moses speaks to all Israel beyond the Jordan in the land of Moab, recounting the journey from Horeb",m:["sinai"]},
 {id:"laws",p:"plainsmoab",t:"“Hear, O Israel”: the commandments and statutes for life in the land; blessings and curses; “I have set before you life and death … choose life”",at:"29:1"},
 {id:"songmoses",p:"plainsmoab",t:"Moses writes the law and gives it to the priests; Joshua commissioned at the tent of meeting; the Song of Moses: “Ascribe greatness to our God, the Rock”",at:"1:5"},
 {id:"blessing",p:"plainsmoab",t:"Moses, the man of God, blesses the tribes of Israel: “The eternal God is your dwelling place, and underneath are the everlasting arms”",at:"1:5"},
 {id:"death",p:"nebo",t:"Moses climbs Mount Nebo to the top of Pisgah opposite Jericho and sees the whole land. He dies there at 120, his eye undimmed; the LORD buries him in the valley opposite Beth-peor, and no one knows his grave",m:["jericho","bethpeor"]}
];

/* each book's own passages, in its own order: [reference, event id] */
const TRACKS = {
 ex:[
  ["1:1-22","oppression"],["2:1-10","birth"],["2:11-15","flees"],["2:16-25","midianwell"],["3:1-4:17","bush"],["4:18-26","return"],
  ["4:27-28","aaronmeets"],["4:29-31","elders"],["5:1-6:13","bricks"],["6:28-7:13","staff"],["7:14-10:29","plagues"],["11:1-12:36","passover"],
  ["12:37-13:19","exodus"],["13:20-22","etham"],["14:1-14","pihahiroth"],["14:15-31","crossing"],["15:1-21","song"],["15:22-26","marah"],
  ["15:27","elim"],["16:1-36","manna"],["17:1-7","massah"],["17:8-16","amalek"],["18:1-27","jethro"],["19:1-25","sinaiarrive"],
  ["20:1-21","commandments"],["24:1-18","covenant"],["25:1-31:18","plans"],["32:1-35","calf"],["33:1-34:35","glory"],["40:1-38","tabernacle"]
 ],
 nu:[
  ["1:1-10:10","census"],["10:11-36","depart"],["11:1-3","taberah"],["11:4-35","kibroth"],["12:1-16","hazeroth"],["13:1-14:45","spies"],
  ["15:1-19:22","wilderness"],["20:1-13","meribah"],["20:14-21","edomrefuses"],["20:22-29","aarondies"],["21:1-3","arad"],["21:4-9","serpent"],
  ["21:10-11","iyeabarim"],["21:12","zered"],["21:13-20","arnon"],["21:21-32","sihon"],["21:33-35","og"],["22:1","plains"],["22:2-24:25","balaam"],
  ["25:1-18","peor"],["26:1-27:11","census2"],["27:12-23","joshua"],["31:1-54","midianwar"],["32:1-42","reubengad"],["34:1-36:13","cities"]
 ],
 it:[
  ["33:3-5","exodus"],["33:6","etham"],["33:7","pihahiroth"],["33:8","crossing"],["33:8","marah"],["33:9","elim"],["33:10","redseacamp"],
  ["33:11","manna"],["33:12","dophkah"],["33:13","alush"],["33:14","massah"],["33:15","sinaiarrive"],["33:16","kibroth"],["33:17","hazeroth"],
  ["33:18-30","wanderings"],["33:31-32","benejaakan"],["33:33","jotbathah"],["33:34","abronah"],["33:35","eziongeber"],["33:36","meribah"],
  ["33:37-39","aarondies"],["33:40","arad"],["33:41","zalmonah"],["33:42","serpent"],["33:43","oboth"],["33:44","iyeabarim"],["33:45","dibon"],
  ["33:46","almon"],["33:47","abarimcamp"],["33:48-49","plains"]
 ],
 dt:[
  ["1:1-5","speech1"],["1:6-18","depart"],["1:19-46","spies"],["2:1-8","aroundseir"],["2:9-15","zered"],["2:16-37","sihon"],["3:1-11","og"],
  ["3:12-22","reubengad"],["3:23-29","plea"],["4:44-5:33","commandments"],["9:7-10:11","calf"],["10:12-30:20","laws"],["31:1-32:47","songmoses"],
  ["32:48-33:29","blessing"],["34:1-12","death"]
 ]
};

/* other Scripture about these events: [reference, event id, what it says] */
const OTHER = [
 ["1 Kings 6:1","exodus","Solomon began the temple in the 480th year after Israel came out of Egypt"],
 ["Acts 7:17-22","birth","Moses, beautiful before God, instructed in all the wisdom of the Egyptians"],
 ["Hebrews 11:23","birth","By faith Moses' parents hid him three months"],
 ["Acts 7:23-29","flees","At forty he visited his brothers; he fled and became an exile in the land of Midian"],
 ["Hebrews 11:24-27","flees","He refused to be called the son of Pharaoh's daughter, choosing to be mistreated with the people of God"],
 ["Acts 7:30-35","bush","After forty years an angel appeared to him in the wilderness of Mount Sinai, in a flame of fire in a bush"],
 ["Mark 12:26","bush","“In the passage about the bush … I am the God of Abraham, the God of Isaac, and the God of Jacob”"],
 ["Psalm 105:26-36","plagues","He sent Moses his servant, and Aaron; they performed his signs in the land of Ham"],
 ["Psalm 78:43-51","plagues","His signs in Egypt, his wonders in the fields of Zoan"],
 ["Hebrews 11:28","passover","By faith he kept the Passover and sprinkled the blood"],
 ["1 Corinthians 5:7","passover","Christ, our Passover lamb, has been sacrificed"],
 ["John 19:36","passover","“Not one of his bones will be broken”"],
 ["Micah 6:4","exodus","“I brought you up from the land of Egypt … and I sent before you Moses, Aaron and Miriam”"],
 ["Hosea 12:13","exodus","By a prophet the LORD brought Israel up from Egypt"],
 ["Hebrews 11:29","crossing","By faith the people crossed the Red Sea as on dry land"],
 ["1 Corinthians 10:1-2","crossing","Our fathers all passed through the sea, baptized into Moses in the cloud and in the sea"],
 ["Psalm 106:7-12","crossing","He rebuked the Red Sea, and it became dry"],
 ["Psalm 114:1-3","crossing","The sea looked and fled; the Jordan turned back"],
 ["Psalm 136:13-15","crossing","To him who divided the Red Sea in two, for his steadfast love endures forever"],
 ["Isaiah 63:11-13","crossing","He led them through the depths like a horse in the desert"],
 ["Revelation 15:3","song","They sing the song of Moses, the servant of God, and the song of the Lamb"],
 ["John 6:31-35","manna","“Our fathers ate the manna in the wilderness … I am the bread of life”"],
 ["Psalm 78:23-29","manna","He rained down manna for them to eat, and gave them the grain of heaven"],
 ["1 Corinthians 10:3-4","massah","They drank from the spiritual Rock that followed them, and the Rock was Christ"],
 ["Psalm 95:8-11","massah","“Do not harden your hearts, as at Meribah, as on the day at Massah”"],
 ["Galatians 4:25","sinaiarrive","Hagar is Mount Sinai in Arabia"],
 ["Hebrews 12:18-21","sinaiarrive","A blazing fire and darkness and gloom and a tempest and the sound of a trumpet"],
 ["Acts 7:38","commandments","He was in the congregation in the wilderness with the angel who spoke to him at Mount Sinai, and received living oracles"],
 ["John 1:17","commandments","The law was given through Moses; grace and truth came through Jesus Christ"],
 ["Matthew 5:21-27","commandments","“You have heard that it was said … but I say to you”"],
 ["Hebrews 9:18-20","covenant","Moses sprinkled the blood: “This is the blood of the covenant”"],
 ["Hebrews 8:5","plans","“See that you make everything according to the pattern shown you on the mountain”"],
 ["Acts 7:39-41","calf","They made a calf in those days and offered a sacrifice to the idol"],
 ["1 Corinthians 10:7","calf","“The people sat down to eat and drink and rose up to play”"],
 ["Psalm 106:19-23","calf","They made a calf in Horeb; Moses stood in the breach before him"],
 ["2 Corinthians 3:7-18","glory","The glory of Moses' face; we all, with unveiled face, behold the glory of the Lord"],
 ["Leviticus 27:34","tabernacle","These are the commandments the LORD gave Moses for Israel on Mount Sinai"],
 ["Psalm 78:26-31","kibroth","He rained meat on them like dust; while the food was still in their mouths the anger of God rose against them"],
 ["1 Corinthians 10:5-6","kibroth","Most of them were overthrown in the wilderness; these things are examples for us, that we might not desire evil"],
 ["Hebrews 3:7-19","spies","They were unable to enter because of unbelief"],
 ["Jude 11","wilderness","They perished in Korah's rebellion"],
 ["Psalm 106:32-33","meribah","They angered him at the waters of Meribah, and it went ill with Moses on their account"],
 ["John 3:14-15","serpent","As Moses lifted up the serpent in the wilderness, so must the Son of Man be lifted up"],
 ["2 Kings 18:4","serpent","Hezekiah broke in pieces the bronze serpent that Moses had made (Nehushtan)"],
 ["Psalm 136:17-22","og","To him who struck down great kings: Sihon king of the Amorites, and Og king of Bashan"],
 ["2 Peter 2:15-16","balaam","Balaam, rebuked by a speechless donkey"],
 ["Revelation 2:14","peor","Balaam taught Balak to put a stumbling block before Israel"],
 ["1 Corinthians 10:8","peor","Twenty-three thousand fell in a single day"],
 ["Matthew 4:4","laws","“Man shall not live by bread alone” (Deuteronomy 8:3)"],
 ["Mark 12:29-30","laws","“Hear, O Israel: the Lord our God, the Lord is one”"],
 ["Joshua 1:1-2","death","After the death of Moses the LORD said to Joshua: “Moses my servant is dead; now arise, go over this Jordan”"],
 ["Jude 9","death","The archangel Michael, contending with the devil, disputed about the body of Moses"],
 ["Matthew 17:1-3","death","Moses and Elijah appear with Jesus on the mountain, talking with him"],
 ["Hebrews 3:2-5","death","Moses was faithful in all God's house as a servant"],
 ["Mark 9:2-8","death","Moses and Elijah appear with Jesus on the high mountain, talking with him"],
 ["Luke 9:28-36","death","Moses and Elijah appear in glory and speak of his departure, which he was about to fulfill at Jerusalem"],
 ["Matthew 22:31-32","bush","Jesus on the resurrection: I am the God of Abraham, the God of Isaac, and the God of Jacob"],
 ["Luke 20:37-38","bush","Even Moses showed, in the passage about the bush, that the dead are raised"],
 ["2 Timothy 3:8","plagues","Jannes and Jambres opposed Moses"],
 ["Joshua 24:5-7","plagues","I sent Moses and Aaron and struck Egypt; your fathers came to the sea and I covered the Egyptians with it"],
 ["Acts 7:36","crossing","He led them out, doing wonders and signs in Egypt, at the Red Sea and in the wilderness for forty years"],
 ["Psalm 77:19-20","crossing","Your way was through the sea; you led your people like a flock by the hand of Moses and Aaron"],
 ["1 Samuel 12:6-8","exodus","The LORD appointed Moses and Aaron and brought your fathers up from the land of Egypt"],
 ["Nehemiah 9:9-21","exodus","Ezra's prayer retells the Exodus: the sea, the pillar of cloud and fire, Sinai, manna, water from the rock, forty years"],
 ["Psalm 99:6-7","sinaiarrive","Moses and Aaron among his priests; he spoke to them in the pillar of cloud"],
 ["Nehemiah 9:13-14","commandments","You came down on Mount Sinai and gave them commandments through Moses your servant"],
 ["1 Kings 8:9","commandments","Nothing was in the ark but the two tablets of stone that Moses put there at Horeb"],
 ["Malachi 4:4","commandments","Remember the law of Moses my servant, which I commanded him at Horeb"],
 ["Acts 7:44","plans","The tent of witness, made as God directed Moses, according to the pattern he had seen"],
 ["Jeremiah 15:1","calf","Though Moses and Samuel stood before me (Moses interceding for the people)"],
 ["Romans 9:15","glory","God says to Moses: I will have mercy on whom I have mercy (Exodus 33:19)"],
 ["Psalm 103:7","glory","He made known his ways to Moses, his acts to the sons of Israel"],
 ["Joshua 14:6-12","spies","Caleb: I was forty years old when Moses sent me from Kadesh-barnea to spy out the land"],
 ["Psalm 106:16-18","wilderness","They envied Moses and Aaron; the earth opened and swallowed Dathan and Abiram"],
 ["Hebrews 9:4","wilderness","In the ark: the golden urn of manna, Aaron's staff that budded, and the tablets of the covenant"],
 ["Joshua 13:8","reubengad","Reuben, Gad and half of Manasseh received their inheritance beyond the Jordan, as Moses gave them"],
 ["Acts 3:22-23","laws","Moses said: The Lord your God will raise up for you a prophet like me (Deuteronomy 18:15)"],
 ["Acts 7:37","laws","This is the Moses who said: God will raise up for you a prophet like me"],
 ["Romans 10:19","songmoses","First Moses says: I will make you jealous by those who are not a nation (Deuteronomy 32:21)"],
 ["Psalm 90:1","blessing","A prayer of Moses, the man of God: the Lord has been our dwelling place in all generations (compare Deuteronomy 33:27)"]
];

/* ============================================================
   DATES — [year, "when" phrase]. BC(n) = a value inside the year n BC; fractions = months.
   Default (early date): the Exodus in 1446 BC, the 480th year before the house of the LORD was begun (1 Kings 6:1).
   Moses was 80 at the Exodus (Exodus 7:7) and 120 at his death (Deuteronomy 34:7).
   ============================================================ */
const BC = n => 1.5 - n;
const EX = BC(1446)-0.24;   // 15th of the first month (Numbers 33:3)
const DATES = {
 oppression:[BC(1530),"before Moses' birth"], birth:[BC(1526),"80 years before the Exodus (7:7)"],
 flees:[BC(1486),"Moses about 40 (Acts 7:23)"], midianwell:[BC(1486)+0.2,""],
 bush:[BC(1447),"40 years later (Acts 7:30)"], return:[BC(1447)+0.1,""], aaronmeets:[BC(1447)+0.15,""], elders:[BC(1447)+0.2,""],
 bricks:[BC(1447)+0.3,""], staff:[BC(1447)+0.35,"Moses 80, Aaron 83 (7:7)"], plagues:[BC(1446)-0.45,"the months before the Exodus"],
 passover:[EX-0.01,"14th day of the first month (12:6)"], exodus:[EX,"15th day of the first month (Numbers 33:3)"],
 etham:[EX+0.005,""], pihahiroth:[EX+0.01,""], crossing:[EX+0.015,""], song:[EX+0.017,""], marah:[EX+0.03,"three days later (15:22)"],
 elim:[EX+0.04,""], redseacamp:[EX+0.05,""], manna:[EX+0.08,"15th day of the second month (16:1)"], dophkah:[EX+0.09,""], alush:[EX+0.1,""],
 massah:[EX+0.12,""], amalek:[EX+0.13,""], sinaiarrive:[EX+0.16,"the third month (19:1)"], jethro:[EX+0.17,""], commandments:[EX+0.18,""],
 covenant:[EX+0.2,""], plans:[EX+0.25,"forty days on the mountain (24:18)"], calf:[EX+0.3,""], glory:[EX+0.4,""],
 tabernacle:[BC(1445)-0.25,"first day of the second year (40:17)"], census:[BC(1445)-0.2,"second month, second year (Numbers 1:1)"],
 depart:[BC(1445)-0.16,"20th day of the second month (Numbers 10:11)"], taberah:[BC(1445)-0.14,""], kibroth:[BC(1445)-0.12,""],
 hazeroth:[BC(1445)-0.08,""], spies:[BC(1445)+0.05,"the season of the first ripe grapes (13:20)"],
 wilderness:[BC(1430),"the 38 years"], wanderings:[BC(1425),"the 38 years"], benejaakan:[BC(1420),""], jotbathah:[BC(1418),""],
 abronah:[BC(1414),""], eziongeber:[BC(1410),""],
 meribah:[BC(1407)-0.4,"first month of the 40th year (20:1)"], edomrefuses:[BC(1407)-0.35,""],
 aarondies:[BC(1407)-0.1,"1st day of the 5th month, 40th year (Numbers 33:38); Aaron 123"], arad:[BC(1407)-0.05,""],
 aroundseir:[BC(1407),""], zalmonah:[BC(1407)+0.05,""], serpent:[BC(1407)+0.08,""], oboth:[BC(1407)+0.1,""], iyeabarim:[BC(1407)+0.12,""],
 zered:[BC(1407)+0.14,"38 years after Kadesh-barnea (Deuteronomy 2:14)"], arnon:[BC(1407)+0.16,""], dibon:[BC(1407)+0.18,""], almon:[BC(1407)+0.19,""],
 sihon:[BC(1407)+0.21,""], og:[BC(1407)+0.24,""], abarimcamp:[BC(1407)+0.27,""], plains:[BC(1407)+0.29,""], plea:[BC(1407)+0.3,""],
 balaam:[BC(1407)+0.32,""], peor:[BC(1407)+0.35,""], census2:[BC(1407)+0.38,""], joshua:[BC(1407)+0.4,""], midianwar:[BC(1407)+0.42,""],
 reubengad:[BC(1407)+0.44,""], cities:[BC(1407)+0.46,""],
 speech1:[BC(1406)-0.4,"11th month of the 40th year (Deuteronomy 1:3)"], laws:[BC(1406)-0.38,""], songmoses:[BC(1406)-0.34,""],
 blessing:[BC(1406)-0.32,""], death:[BC(1406)-0.3,"Moses 120 (Deuteronomy 34:7)"]
};
/* The other reckoning (Dates section): many historians place the Exodus in the 13th century, under Ramesses II
   (Exodus 1:11 names the city Raamses) — about 1260 BC, so everything moves 186 years later. */
function DATE_ADJUST(hid, y, w, chron){ return [chron==='late' ? y+186 : y, w]; }

/* periods used as headers in the All together list: [first event id, title] */
const PERIODS = [
 ["oppression","In Egypt and Midian"],
 ["passover","Out of Egypt"],
 ["sinaiarrive","At Mount Sinai"],
 ["depart","From Sinai to Kadesh"],
 ["wilderness","The thirty-eight years"],
 ["meribah","The fortieth year: to the plains of Moab"],
 ["speech1","Moses' last words"]
];

/* timeline: most of the width for the Exodus year and the fortieth year */
function TIMELINE(minY, maxY, chron){
  const s = chron==='late' ? 186 : 0, Y = v => v+s, lab = n => (n-s)+' BC';
  const segs=[
    {a:Y(BC(1531)),b:Y(BC(1447)-0.45),f:.14,name:'Egypt & Midian'},
    {a:Y(BC(1447)-0.45),b:Y(BC(1445)+0.1),f:.38,name:'Exodus, Sinai, Kadesh'},
    {a:Y(BC(1445)+0.1),b:Y(BC(1407)-0.45),f:.12,name:'38 years'},
    {a:Y(BC(1407)-0.45),b:Y(BC(1406)-0.25),f:.36,name:'The 40th year'}];
  const ticks=[[Y(BC(1526)),lab(1526)],[Y(BC(1486)),lab(1486)],[Y(EX),lab(1446)],[Y(BC(1445)-0.16),lab(1445)],[Y(BC(1425)),lab(1425)],[Y(BC(1407)-0.1),lab(1407)],[Y(BC(1406)-0.3),lab(1406)]];
  return {segs, ticks};
}

/* ============================================================
   GEOGRAPHY — coastlines, lakes, rivers, regions [lat, lon]
   ============================================================ */
const GEO = {
 sea:[
  // eastern Mediterranean
  [[30.80,28.20],[30.83,28.95],[31.20,29.90],[31.32,30.07],[31.45,30.36],[31.58,30.90],[31.52,31.84],[31.27,32.30],[31.07,32.60],[31.15,33.10],[31.13,33.80],[31.30,34.24],[31.52,34.43],[31.67,34.55],[32.05,34.75],[32.33,34.85],[32.50,34.89],[32.83,34.96],[32.92,35.07],[33.27,35.20],[33.56,35.37],[33.90,35.48],[34.00,35.50],[34.00,28.20]],
  // Gulf of Suez, Red Sea, Gulf of Aqaba
  [[29.97,32.55],[29.60,32.36],[29.11,32.66],[28.36,33.08],[27.25,33.83],[26.60,33.95],[26.60,36.40],[27.35,35.69],[28.03,35.23],[28.40,34.80],[29.29,34.94],[29.53,35.00],[29.55,34.95],[29.49,34.90],[28.97,34.66],[28.49,34.51],[27.91,34.33],[27.73,34.25],[28.24,33.62],[28.90,33.18],[29.04,33.10],[29.59,32.70],[29.93,32.58]]
 ],
 lakes:[
  [[30.47,32.33],[30.40,32.40],[30.30,32.45],[30.22,32.47],[30.24,32.40],[30.33,32.34],[30.42,32.30]],
  [[30.59,32.27],[30.57,32.31],[30.55,32.29],[30.56,32.25]],
  [[31.770,35.535],[31.700,35.585],[31.500,35.585],[31.330,35.565],[31.250,35.490],[31.150,35.480],[31.040,35.440],[31.150,35.395],[31.350,35.395],[31.550,35.420],[31.720,35.480]],
  [[32.905,35.622],[32.870,35.650],[32.815,35.648],[32.755,35.635],[32.712,35.590],[32.720,35.560],[32.770,35.546],[32.830,35.520],[32.872,35.548],[32.890,35.598]]
 ],
 rivers:{
  nile:[[26.6,31.70],[27.2,31.15],[28.0,30.80],[28.6,30.85],[29.0,31.05],[29.5,31.2],[30.05,31.23],[30.2,31.15]],
  rosetta:[[30.2,31.15],[30.5,30.95],[30.8,30.75],[31.1,30.50],[31.45,30.36]],
  damietta:[[30.2,31.15],[30.5,31.2],[30.8,31.35],[31.1,31.55],[31.3,31.7],[31.52,31.84]],
  pelusiac:[[30.2,31.15],[30.45,31.45],[30.70,31.75],[30.85,32.05],[31.04,32.55]],
  jordanLower:[[32.709,35.573],[32.55,35.558],[32.40,35.553],[32.25,35.545],[32.10,35.535],[31.95,35.535],[31.82,35.555],[31.77,35.555]],
  jordanMid:[[33.055,35.615],[32.95,35.635],[32.905,35.623]],
  jabbok:[[32.10,35.535],[32.15,35.62],[32.20,35.72],[32.18,35.85],[32.08,35.95],[31.97,35.97]],
  arnon:[[31.46,35.585],[31.45,35.70],[31.44,35.82],[31.40,35.95]],
  zered:[[31.05,35.47],[31.03,35.60],[31.00,35.75],[30.95,35.90]],
  yarmuk:[[32.64,35.566],[32.68,35.65],[32.72,35.85],[32.70,36.05]]
 },
 regions:[
  ["Goshen","#8fbf7a",[[30.85,31.55],[30.75,32.05],[30.55,32.25],[30.42,31.95],[30.45,31.55],[30.65,31.45]]],
  ["Midian","#c9a3d6",[[29.30,34.95],[29.00,35.60],[28.30,36.10],[27.70,35.80],[27.70,35.20],[28.30,34.80]]],
  ["Edom","#e0b08a",[[31.00,35.45],[31.00,35.80],[30.40,35.80],[29.80,35.50],[29.80,35.10],[30.40,35.25]]],
  ["Moab","#d9b36c",[[31.75,35.55],[31.75,35.95],[31.05,35.95],[31.05,35.50],[31.45,35.55]]]
 ]
};

/* label: [text, lat, lon, size] */
const REGION_LABELS = [
 ["EGYPT",29.30,30.90,1.5],["SINAI",29.55,33.60,1.3],["MIDIAN",28.20,35.55,1.1],["EDOM",30.45,35.95,0.95],["MOAB",31.30,36.10,0.95],
 ["AMMON",31.95,36.20,0.8],["BASHAN",32.75,36.30,0.8],["CANAAN",31.95,35.05,1.2],["NEGEV",30.95,34.85,0.9],["ARABIA",29.20,36.60,1.2],
 ["AMORITES (SIHON)",31.65,36.05,0.65]
];
/* feature labels: [text, lat, lon, size, class, minZoom, rotation] */
const FEATURE_LABELS = [
 ["Mediterranean Sea",32.60,32.60,1.4,"sea",0,0],["Gulf of Suez",29.10,32.85,0.85,"sea",0,-55],["Gulf of Aqaba",28.75,34.68,0.85,"sea",0,-70],
 ["Red Sea (Yam Suph)",27.25,34.70,1.0,"sea",0,-55],["Nile",28.50,30.95,0.9,"lake",0,-80],["Bitter Lakes",30.33,32.52,0.6,"lake",500,-60],
 ["Lake Timsah",30.585,32.33,0.55,"lake",900,0],["Dead Sea (Salt Sea)",31.50,35.49,0.8,"lake",250,-75],["Jordan River",32.25,35.585,0.75,"lake",350,-85],
 ["Arnon R.",31.47,35.68,0.6,"lake",500,0],["Zered (Wadi al-Hasa)",31.06,35.72,0.55,"lake",500,0],["Arabah",30.35,35.20,0.9,"plain",200,-70],
 ["Wadi Tumilat",30.55,32.05,0.6,"plain",600,0],["Wadi Feiran",28.74,33.52,0.55,"plain",900,-20]
];

/* ============================================================
   ROADS — ancient routes (best guesses); points are place ids or [lat, lon]
   ============================================================ */
const ROADS = [
 {name:"Wadi Tumilat (Rameses to Succoth and Etham)",kind:"road",note:"East from the Delta through Goshen to the edge of the wilderness.",pts:["rameses",[30.70,31.90],"pithom","succoth","etham"]},
 {name:"Way of the Philistines",kind:"road",note:"The coastal highway to Canaan, which God did not let Israel take (13:17).",pts:["rameses",[30.85,32.1],[30.8489,32.109],[30.8431,32.1233],[30.8417,32.1434],[30.8388,32.15],[30.8388,32.2053],[30.8316,32.2237],[30.8316,32.2597],[30.828,32.2697],[30.828,32.3525],[30.8309,32.3592],"sile",[31.07,33.1],[31.047,33.1715],[31.0769,33.241],[31.0769,33.3419],[31.1068,33.4145],[31.1068,33.7253],[31.1299,33.779],[31.13,33.8],[31.29,34.25],"gaza"]},
 {name:"West of the Bitter Lakes to the Gulf of Suez",kind:"track",note:"South along the line of the lakes.",pts:["etham",[30.5481,32.2833],[30.4418,32.2833],[30.4273,32.2917],[30.3521,32.2942],[30.3,32.33],[30.1,32.45],"pihahiroth"]},
 {name:"West Sinai coast road",kind:"road",note:"Down the Gulf of Suez coast past the springs.",pts:["crossing",[29.88,32.65],[29.8551,32.6609],[29.8233,32.6609],[29.735,32.6981],[29.59,32.7],"marah","elim",[29.2089,33.0221],[29.2053,33.0221],[29.1092,33.0763],[29.102,33.0763],[29.0551,33.1001],[29.0442,33.1018],"redseacamp",[29.046,33.1186],[29.0439,33.1243],[29.0309,33.1325],[29.0143,33.1571],[28.9984,33.176],"sin"]},
 {name:"Wadi Feiran to Mount Sinai",kind:"road",note:"Up the Wadi Feiran oasis and over the Watiya pass to the plain below Jebel Musa.",pts:["sin",[28.82,33.42],[28.8178,33.4415],[28.8069,33.466],[28.7831,33.4972],[28.7622,33.5422],[28.7506,33.5496],[28.7275,33.5831],[28.7196,33.6077],[28.7102,33.6143],[28.7102,33.62],[28.7022,33.6233],"rephidim",[28.7005,33.6352],[28.6918,33.645],[28.673,33.6589],[28.6629,33.6909],[28.6629,33.7064],[28.6455,33.7432],[28.6325,33.7621],[28.62,33.8],[28.618,33.8073],[28.6237,33.8204],[28.6237,33.8352],[28.6281,33.845],[28.6281,33.8711],[28.6252,33.8777],[28.6151,33.8908],[28.6093,33.8949],[28.6064,33.903],[28.5949,33.9178],[28.5927,33.9259],[28.5739,33.9456],[28.5667,33.9497],[28.5566,33.9505],[28.5573,33.9529],[28.5559,33.9521],[28.5566,33.9538],[28.5544,33.9562],[28.5458,33.9619],[28.5472,33.9628],[28.5414,33.9701],[28.5414,33.975],[28.54,33.9734],[28.5407,33.975],[28.5378,33.9742],"sinai"]},
 {name:"Mine road (Serabit el-Khadim)",kind:"track",note:"The Egyptian road to the turquoise mines.",pts:["redseacamp",[29.0433,33.1014],[29.0527,33.1285],[29.0606,33.168],[29.1003,33.2731],[29.1,33.3],[29.096,33.3348],[29.0772,33.3791],[29.0642,33.4004],[29.062,33.4242],[29.0454,33.4463],[29.036,33.4513],"dophkah",[28.85,33.55],[28.8433,33.5642],[28.8267,33.5732],[28.8057,33.5634],[28.7819,33.5634],[28.7645,33.5806],[28.7335,33.5871],"rephidim"]},
 {name:"Mount Sinai to Hazeroth and the Gulf of Aqaba",kind:"track",note:"North-east through the granite mountains to 'Ain Hudra and down to the coast at Nuweiba.",pts:["sinai",[28.5394,33.9734],[28.5409,33.9742],[28.538,33.9718],[28.5351,33.9751],[28.5373,33.98],[28.5431,33.98],[28.5409,33.9824],[28.5496,33.9865],[28.5496,33.9898],[28.5524,33.9881],[28.5763,34.0004],[28.5792,33.9988],[28.5842,34.0004],[28.5857,34.0012],[28.5849,34.0037],[28.5943,34.0086],[28.5943,34.0118],[28.5994,34.0159],[28.6088,34.0331],[28.6102,34.047],[28.6124,34.0519],[28.6203,34.0633],[28.6355,34.1001],[28.6413,34.1066],[28.6442,34.1132],[28.6449,34.1205],[28.65,34.132],[28.65,34.15],"hazeroth",[28.901,34.4113],[28.9025,34.4187],[28.9292,34.4433],[28.9697,34.4696],[28.9871,34.4967],[29.0124,34.5221],[29.0218,34.5386],[29.0377,34.5492],[29.05,34.55],[29.0446,34.552],[29.041,34.5668],[29.0186,34.6004],[29.015,34.63],[29.01,34.6398],"pihahiroth_a"]},
 {name:"West shore of the Gulf of Aqaba",kind:"track",note:"Along the coast to the head of the gulf.",pts:["pihahiroth_a",[29.1484,34.6834],[29.212,34.7365],[29.2459,34.7252],[29.3081,34.7397],[29.3378,34.7542],[29.3999,34.804],[29.4056,34.8153],[29.472,34.8587],[29.4861,34.8764],[29.49,34.9],[29.5097,34.921],[29.5169,34.9252],[29.5486,34.954],[29.5493,34.9606],[29.5457,34.9689],"eziongeber"]},
 {name:"Hazeroth to Kadesh",kind:"track",note:"North across the plateau of central Sinai.",pts:["hazeroth",[28.9096,34.4017],[28.953,34.4079],[28.9701,34.3997],[28.9964,34.3997],[29.0072,34.4048],[29.0298,34.4048],[29.0469,34.4151],[29.1093,34.4161],[29.1265,34.4243],[29.1852,34.4315],[29.2069,34.4407],[29.2295,34.4582],[29.2855,34.4582],[29.3,34.45],[29.8,34.5],[30.3,34.48],[30.3598,34.4898],[30.4153,34.4898],[30.438,34.4965],[30.5119,34.4965],[30.5464,34.482],[30.5825,34.4888],[30.6733,34.4878],"kadesh"]},
 {name:"Darb el-Hajj (across Sinai to the Gulf of Aqaba)",kind:"road",note:"The later pilgrim road from Suez to Aqaba; the Arabian view's route to the sea.",pts:[[30.10,32.45],[29.95,32.80],[29.91,33.75],[29.75,34.30],[29.58,34.78],"eziongeber"]},
 {name:"Wadi Watir (down to Nuweiba)",kind:"track",note:"From the Darb el-Hajj down the Wadi Watir to the beach.",pts:[[29.75,34.30],[29.30,34.45],[29.05,34.55]]},
 {name:"East shore of the Gulf of Aqaba (Midian)",kind:"track",note:"South along the Arabian coast into Midian.",pts:["eziongeber",[29.5319,34.9971],[29.5269,34.9979],[29.4618,34.974],[29.3663,34.9666],[29.3185,34.9435],[29.2961,34.9435],[29.29,34.94],[29.2367,34.9371],[29.157,34.9055],[29.0787,34.8979],[29.0468,34.8799],[28.9206,34.8753],[28.8157,34.8588],[28.7891,34.8723],[28.7,34.88],[28.6662,34.8635],[28.6438,34.8765],[28.6214,34.8765],[28.5976,34.8847],[28.5485,34.9338],"midian",[28.55,35.15],[28.5593,35.163],[28.5723,35.1786],[28.5911,35.19],[28.6077,35.208],[28.6113,35.2113],[28.6149,35.2129],[28.6163,35.2162],[28.6228,35.2227],[28.6272,35.2309],[28.6286,35.2317],[28.6315,35.2301],[28.6329,35.2309],[28.6337,35.235],[28.6329,35.2358],[28.6337,35.2366],[28.6322,35.2375],[28.6344,35.2399],[28.6329,35.2432],[28.6366,35.2473],[28.6358,35.2497],[28.6387,35.2481],[28.6387,35.2489],[28.6395,35.2481],[28.6402,35.2489],[28.6402,35.2481],[28.6409,35.2497],[28.6423,35.2489],[28.6416,35.2473],[28.646,35.2481],[28.6452,35.2465],[28.6474,35.2473],[28.6474,35.2465],[28.6481,35.2481],[28.6488,35.2456],[28.6488,35.2473],[28.6503,35.2489],[28.6496,35.2506],[28.646,35.2522],[28.6467,35.2538],[28.6474,35.2522],[28.6488,35.2522],[28.6474,35.253],[28.651,35.2555],[28.6517,35.2571],[28.6503,35.2587],[28.6553,35.262],[28.6546,35.2645],[28.6561,35.2636],[28.659,35.2669],[28.6561,35.2653],[28.6604,35.2726],[28.6626,35.2784],[28.6655,35.2816],[28.6618,35.2906],[28.6582,35.2923],[28.6575,35.2939],[28.6611,35.2988],[28.6604,35.3005],[28.664,35.3045],[28.6626,35.3054],[28.6633,35.3045],[28.6611,35.3021],[28.6618,35.3037],[28.6597,35.3021],[28.6561,35.3045],[28.6568,35.3037],[28.6553,35.3045],[28.6539,35.3037],"sinai_a"]},
 {name:"Way of Shur (Egypt to Kadesh and Beersheba)",kind:"road",note:"Across northern Sinai.",pts:["etham",[30.5857,32.2704],[30.5961,32.3125],[30.5961,32.4312],[30.6104,32.5228],[30.613,32.601],[30.6195,32.616],[30.62,32.95],[30.75,33.65],[30.96,34.42],"beersheba"]},
 {name:"Kadesh to the Way of Shur",kind:"track",note:"North from the springs of Kadesh.",pts:["kadesh",[30.96,34.42]]},
 {name:"Way of Atharim (Kadesh to Arad)",kind:"track",note:"North-east into the Negev (Numbers 21:1).",pts:["kadesh",[30.90,34.80],[31.10,35.00],"arad",[31.40,35.10],"hebron"]},
 {name:"Kadesh to the Arabah and Mount Hor",kind:"track",note:"Across the Negev highlands and the Arabah to the edge of Edom.",pts:["kadesh",[30.55,34.85],[30.42,35.12],[30.32,35.3],[30.3201,35.3033],[30.3114,35.3207],[30.3129,35.3456],[30.3114,35.3489],[30.3114,35.3655],[30.3093,35.3713],[30.31,35.378],[30.3158,35.3879],[30.3143,35.3913],[30.3187,35.3971],[30.3179,35.3987],[30.3143,35.3946],[30.315,35.3996],[30.3187,35.4045],[30.3165,35.4037],[30.3158,35.4054],"mounthor"]},
 {name:"Arabah road",kind:"road",note:"Up the rift valley from the Gulf of Aqaba past Jotbathah and Punon to the Dead Sea.",pts:["eziongeber","jotbathah",[30.25,35.2],[30.32,35.3],[30.45,35.38],"punon",[30.6518,35.4705],[30.7154,35.4337],[30.7277,35.4195],[30.8382,35.4136],[30.85,35.42],[31.05,35.45]]},
 {name:"King's Highway",kind:"road",note:"The ancient highway along the Transjordan plateau, which Edom and Sihon refused to Israel (Numbers 20:17; 21:22).",pts:["eziongeber",[29.85,35.3],[30,35.5],[30.33,35.47],[30.3222,35.4575],[30.3229,35.4509],[30.3222,35.4493],[30.3237,35.4459],[30.3186,35.4443],[30.3172,35.4402],[30.3179,35.436],[30.3158,35.4244],[30.3172,35.4203],[30.3165,35.4186],[30.3179,35.4162],[30.3165,35.417],[30.3172,35.4153],[30.3165,35.4153],[30.3158,35.4112],[30.3144,35.4087],[30.3172,35.4112],[30.3165,35.4095],[30.3179,35.4104],[30.3165,35.4087],[30.3158,35.4054],"mounthor",[30.3163,35.4047],[30.3154,35.4068],[30.3163,35.4088],[30.319,35.4109],[30.3172,35.4119],[30.3163,35.4109],[30.3181,35.413],[30.3163,35.414],[30.3154,35.413],[30.3163,35.4171],[30.3154,35.4171],[30.3172,35.4202],[30.3163,35.4274],[30.3244,35.4388],[30.3424,35.4492],[30.3595,35.4544],[30.3756,35.4626],[30.4062,35.4637],[30.4233,35.473],[30.4278,35.4802],[30.4403,35.4875],[30.4448,35.4968],[30.452,35.5009],[30.4574,35.5009],[30.4646,35.5061],[30.4826,35.5154],[30.4871,35.5206],[30.505,35.5309],[30.5077,35.534],[30.5131,35.5371],[30.5185,35.5423],[30.5248,35.5516],[30.5383,35.5671],[30.5392,35.5723],[30.541,35.5754],[30.5536,35.5816],[30.5572,35.5858],[30.5787,35.5982],[30.5832,35.6002],[30.5895,35.5992],[30.62,35.6],[30.6216,35.6075],[30.6245,35.6058],[30.6331,35.6116],[30.6721,35.6133],[30.6822,35.6174],[30.7075,35.6141],[30.7291,35.6042],[30.73,35.6],[30.7355,35.6157],[30.7478,35.6266],[30.7717,35.6266],[30.797,35.6459],[30.8569,35.661],[30.9227,35.7003],[30.9422,35.7045],[30.961,35.7154],[30.9769,35.7162],[30.9827,35.7129],[30.9921,35.6936],[31.0029,35.6969],"zered",[31.0209,35.6938],[31.0332,35.6972],[31.1415,35.6921],[31.1473,35.6879],[31.18,35.7],[31.1881,35.7026],[31.1917,35.7093],[31.1975,35.7051],[31.2098,35.7051],[31.2192,35.7177],[31.3645,35.8016],[31.3724,35.81],[31.3919,35.8134],[31.4006,35.8193],[31.423,35.8184],[31.4411,35.8117],"arnon",[31.4622,35.7975],[31.4608,35.7909],[31.463,35.7925],[31.4651,35.7858],[31.473,35.7858],[31.4716,35.7817],"dibon",[31.72,35.8],"heshbon","rabbah",[32.3,35.9],[32.55,35.98],"edrei"]},
 {name:"Punon to the Zered",kind:"track",note:"From the Arabah up onto the plateau.",pts:["punon",[30.6539,35.5283],[30.6618,35.545],[30.6763,35.55],[30.6813,35.5575],[30.6792,35.5625],[30.6864,35.5733],[30.703,35.5783],[30.7139,35.5892],[30.7233,35.6092],[30.7421,35.6259],[30.8,35.62],[30.8056,35.6308],[30.8171,35.64],[30.9226,35.7003],[30.9422,35.7045],[30.9609,35.7153],[30.9768,35.7162],[30.9826,35.7128],[30.992,35.6936],[31.0029,35.6969],"zered"]},
 {name:"Way of the wilderness of Moab",kind:"track",note:"East of Edom and Moab along the desert edge (Deuteronomy 2:8).",pts:[[30,35.5],[30.19,35.73],[30.6,35.95],"iyeabarim",[31.25,35.9],[31.2882,35.9018],[31.3178,35.8976],[31.3475,35.9043],[31.3634,35.8967],[31.4075,35.8967],[31.4176,35.8875],[31.45,35.88],"dibon"]},
 {name:"Heshbon down to the plains of Moab",kind:"road",note:"Past Mount Nebo down to the Jordan Valley.",pts:["heshbon",[31.79,35.76],[31.7812,35.7499],[31.7733,35.7474],[31.7675,35.7348],"nebo",[31.7732,35.7247],[31.7768,35.7179],[31.7747,35.7045],[31.8,35.68],"plainsmoab",[31.84,35.55],"jericho"]}
];
/* the sea crossing is marked as a crossing on foot. It is drawn by hand from shore to shore, straight through the
   middle of the water ("the waters being a wall to them on their right hand and on their left", Exodus 14:22):
   from the camp to the water's edge, across, and up from the far shore to the marker (points 1 to 2 are in the sea).
   Traditional: the head of the Gulf of Suez, due east from the camp below Jebel Ataqa to the Sinai shore near 'Ayun Musa:
   13 km across, up to about 30 m deep, with water at least 1.5 km to either side the whole way.
   Arabian view: from the beach at Nuweiba across the Gulf of Aqaba to the Arabian shore. */
const SEA_ROUTES_FIXED = {
  "pihahiroth>crossing":{p:[[29.8995,32.4712],[29.8893,32.6054]],a:1,b:2},
  "pihahiroth_a>crossing_a":{p:[[28.972,34.661],[28.884,34.829]],a:1,b:2}
};
const LAKESIDE = ["pihahiroth","crossing","pihahiroth_a","crossing_a"], BOAT_ARRIVALS = [];
const WATER_WALK = {crossing:"On dry ground through the midst of the sea (Exodus 14:21–22, 29)"};
const WALK_NOTE = "The LORD drove the sea back by a strong east wind all night and made it dry land; the waters were a wall to them on their right and on their left (Exodus 14:21–22).";

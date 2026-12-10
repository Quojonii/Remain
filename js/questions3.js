// Extra hand-written game questions that deepen weeks 7-52 (batch files are joined at the bottom).
// R(game, week, level, question, right answer, wrong 1, wrong 2, why, where found). The runtime shuffles the answers.
const R = (g, w, l, q, r, x, y, why, ref) => ({ g, w, l, q, o: [r, x, y], a: 0, why, ref });
const A = [
  // ---- Week 7: Jacob and Esau ----
  R('quiz','y-7',1,'What did the Lord tell Rebekah about the twins in her womb?','The older will serve the younger','Both will become kings','They will never be parted','The Lord said two nations were in her womb, and the older would serve the younger.','Genesis 25:23'),
  R('quiz','y-7',1,'What did Isaac say about Rebekah when the men of Gerar asked about her?','She is my sister','She is my servant','She is my cousin','Isaac was afraid, so he repeated Abraham’s mistake and called his wife his sister.','Genesis 26:7'),
  R('quiz','y-7',1,'What did Isaac name the well that nobody quarrelled over?','Rehoboth','Esek','Sitnah','After two wells were fought over, Isaac dug a third and said, “Now the Lord has given us room.”','Genesis 26:22'),
  R('quiz','y-7',1,'Which nation came from Esau?','Edom','Moab','Ammon','Esau was also called Edom, and the Edomites were his descendants.','Genesis 36:1'),
  R('xref','y-7',2,'Paul’s words “Jacob I loved, but Esau I hated” quote which prophet?','Malachi','Hosea','Amos','Paul uses Malachi’s words to show that God’s purpose rests on His call, not on human effort.','Romans 9:13; Malachi 1:2-3'),
  // ---- Week 8: Jacob’s ladder and Laban’s tents ----
  R('quiz','y-8',1,'What did Jacob use as a pillow at Bethel?','A stone','A bundle of grass','His cloak and bag','Jacob took one of the stones there and put it under his head.','Genesis 28:11'),
  R('quiz','y-8',1,'What does the name Bethel mean?','House of God','Gate of heaven','Place of rest','Jacob said, “This is none other than the house of God; this is the gate of heaven.”','Genesis 28:17-19'),
  R('quiz','y-8',1,'What did Jacob promise to give God of all that he received?','A tenth','A half','The firstborn lamb','Jacob vowed, “Of all that you give me I will give you a tenth.”','Genesis 28:22'),
  R('quiz','y-8',1,'Who stole her father’s household gods when Jacob left?','Rachel','Leah','Dinah','Rachel took the idols and hid them in her camel’s saddle.','Genesis 31:19, 34'),
  R('quiz','y-8',1,'What did Jacob and Laban set up as a witness to their covenant?','A heap of stones','A wooden altar','A bronze pillar','They piled up stones and ate beside them, agreeing not to harm each other.','Genesis 31:44-54'),
  // ---- Week 9: Wrestling with God ----
  R('quiz','y-9',1,'How many men were with Esau when he came toward Jacob?','Four hundred','Forty','Four thousand','Messengers told Jacob that Esau was coming with four hundred men, and Jacob was terrified.','Genesis 32:6-7'),
  R('quiz','y-9',1,'What part of Jacob’s body was touched, leaving him limping?','His hip','His knee','His foot','The man touched the socket of Jacob’s hip so that it was wrenched.','Genesis 32:25'),
  R('quiz','y-9',1,'What did Jacob call the place where he wrestled?','Peniel','Bethel','Mahanaim','Peniel means “face of God”: “I saw God face to face, and yet my life was spared.”','Genesis 32:30'),
  R('quiz','y-9',1,'How did Esau greet Jacob when they met?','He ran, hugged him and wept','He bowed to the ground','He refused to speak','Esau ran to meet him, threw his arms around him, kissed him, and they wept.','Genesis 33:4'),
  R('quiz','y-9',1,'What did Jacob bury under the oak at Shechem before going to Bethel?','The foreign gods his household had','His father’s sword','The stones from Bethel','Jacob told his household to get rid of their foreign gods and purify themselves.','Genesis 35:2-4'),
  // ---- Week 10: Joseph ----
  R('quiz','y-10',1,'What special gift did Jacob give Joseph that made his brothers jealous?','A richly ornamented robe','A flock of his own','A silver ring','Jacob loved Joseph more than his other sons and made him a richly ornamented robe.','Genesis 37:3-4'),
  R('quiz','y-10',1,'For how much silver did the brothers sell Joseph?','Twenty shekels','Ten shekels','Thirty shekels','They sold him to the Ishmaelites for twenty shekels of silver.','Genesis 37:28'),
  R('quiz','y-10',1,'Which brother suggested selling Joseph instead of killing him?','Judah','Reuben','Simeon','Judah said, “What will we gain if we kill our brother? Let’s sell him.”','Genesis 37:26-27'),
  R('quiz','y-10',1,'When Potiphar’s wife tempted him, Joseph said it would be a sin against whom?','God','Potiphar','His father','Joseph said, “How then could I do such a wicked thing and sin against God?”','Genesis 39:9'),
  R('quiz','y-10',1,'Who forgot Joseph in prison after Joseph had explained his dream?','The chief cupbearer','The chief baker','The captain of the guard','The cupbearer was restored to Pharaoh’s court but did not remember Joseph for two more years.','Genesis 40:23; 41:1'),
  // ---- Week 11: From prison to palace ----
  R('quiz','y-11',1,'What did Pharaoh give Joseph as a sign of his authority?','His signet ring','A golden crown','A royal staff','Pharaoh took the signet ring from his finger and put it on Joseph’s.','Genesis 41:42'),
  R('quiz','y-11',1,'How old was Joseph when he entered Pharaoh’s service?','Thirty','Seventeen','Forty','Joseph was thirty when he stood before Pharaoh, king of Egypt.','Genesis 41:46'),
  R('quiz','y-11',1,'Which brother did Joseph keep in prison while the others went home?','Simeon','Reuben','Levi','Joseph had Simeon bound before their eyes to make sure they would come back with Benjamin.','Genesis 42:24'),
  R('quiz','y-11',1,'What was hidden in Benjamin’s sack to test the brothers?','Joseph’s silver cup','A bag of gold','Pharaoh’s signet ring','Joseph’s steward put the silver cup in Benjamin’s sack, and then the brothers were stopped.','Genesis 44:1-12'),
  R('word','y-11',2,'The name Manasseh, given to Joseph’s firstborn, means…','God has made me forget my trouble','God has made me fruitful','God sees me','Joseph said that God had made him forget all his trouble and his father’s household.','Genesis 41:51'),
  // ---- Week 12: Meant for good ----
  R('quiz','y-12',1,'About how many members of Jacob’s family went down to Egypt?','Seventy','Twelve','Three hundred','The total of Jacob’s descendants who went to Egypt was seventy.','Genesis 46:27'),
  R('quiz','y-12',1,'In which region of Egypt did Jacob’s family settle?','Goshen','Memphis','On','Joseph settled his father and brothers in the best part of the land, the region of Goshen.','Genesis 47:6, 11'),
  R('quiz','y-12',1,'When Jacob blessed Joseph’s sons, which son did he put his right hand on?','Ephraim, the younger','Manasseh, the older','Neither, he used his left on both','Jacob crossed his hands, putting his right hand on Ephraim, even though Manasseh was the firstborn.','Genesis 48:13-20'),
  R('quiz','y-12',1,'Where did Jacob ask to be buried?','In the cave at Machpelah','In Egypt beside Joseph','At Bethel','He asked to be buried with Abraham and Sarah, Isaac and Rebekah, and Leah.','Genesis 49:29-31'),
  R('quiz','y-12',1,'Joseph told his brothers, “You intended to harm me, but God intended it for…”','Good','Judgment','Your learning','He said God meant it for good, to save many lives.','Genesis 50:20'),
  // ---- Week 13: Job ----
  R('quiz','y-13',1,'How long did Job’s three friends sit silently with him?','Seven days and seven nights','Three days','One night','They sat on the ground with him and no one said a word, because they saw how great his suffering was.','Job 2:13'),
  R('quiz','y-13',1,'After losing everything, Job said, “The Lord gave and the Lord has taken away; may the name of the Lord be…”','Praised','Feared','Remembered','In all this, Job did not sin by charging God with wrongdoing.','Job 1:21-22'),
  R('quiz','y-13',1,'What did Job’s wife tell him to do?','Curse God and die','Run away','Ask the friends for help','Job answered that we accept good from God, so shall we not accept trouble?','Job 2:9-10'),
  R('quiz','y-13',1,'Out of what did the Lord answer Job?','A storm','A cloud of fire','A still small voice','The Lord spoke to Job out of the storm and asked him where he was when the earth was made.','Job 38:1-4'),
  R('quiz','y-13',1,'Whom did God tell Job’s friends to ask to pray for them?','Job','Eliphaz','Moses','God said that He would accept Job’s prayer, because the friends had not spoken rightly of Him.','Job 42:7-9'),
  // ---- Week 14: Moses is called ----
  R('quiz','y-14',1,'What were the names of the two midwives who refused to kill Hebrew baby boys?','Shiphrah and Puah','Miriam and Jochebed','Rahab and Ruth','They feared God and let the boys live.','Exodus 1:15-17'),
  R('quiz','y-14',1,'Why did Pharaoh’s daughter name the baby Moses?','She drew him out of the water','He was born in the palace','He was a gift from the god of the Nile','The name sounds like the Hebrew for “draw out.”','Exodus 2:10'),
  R('quiz','y-14',1,'Whom did Moses marry in Midian?','Zipporah','Miriam','Rebekah','Moses settled in Midian and was given Zipporah, one of the priest’s daughters, as his wife.','Exodus 2:21'),
  R('quiz','y-14',1,'What did God tell Moses to do at the burning bush because the ground was holy?','Take off his sandals','Bow down with his face to the ground','Cover his eyes','The Lord said, “Take off your sandals, for the place where you are standing is holy ground.”','Exodus 3:5'),
  R('quiz','y-14',1,'What happened when Moses threw his staff on the ground?','It became a snake','It became a tree','It broke in two','God used the staff as a sign that Moses had been sent.','Exodus 4:2-4'),
  // ---- Week 15: The plagues ----
  R('quiz','y-15',1,'Which plague made Pharaoh’s magicians say, “This is the finger of God”?','Gnats','Frogs','Boils','The magicians could not copy the gnats, and they admitted that it was the finger of God.','Exodus 8:16-19'),
  R('quiz','y-15',1,'Which region was spared from the swarms of flies?','Goshen','Memphis','Thebes','God set apart the land of Goshen, where His people lived.','Exodus 8:22-23'),
  R('quiz','y-15',1,'What was the ninth plague?','Darkness for three days','Locusts','Hail','It was a darkness that could be felt, but the Israelites had light where they lived.','Exodus 10:21-23'),
  R('quiz','y-15',1,'What was the tenth and final plague?','The death of every firstborn','A plague of boils','A great fire','At midnight the Lord struck down every firstborn in Egypt, but not in Israel.','Exodus 11:4-7'),
  // ---- Week 16: Passover and the sea ----
  R('quiz','y-16',1,'What kind of animal was killed for the first Passover meal?','A year-old male lamb without defect','A bull','A dove','Each family took a lamb without defect and killed it at twilight.','Exodus 12:3-6'),
  R('quiz','y-16',1,'What led Israel by day and by night?','A pillar of cloud and a pillar of fire','The ark of the covenant','An angel with a sword','The Lord went ahead of them so that they could travel by day or night.','Exodus 13:21-22'),
  R('quiz','y-16',1,'What did God use to push back the waters of the sea?','A strong east wind','A great earthquake','A fire from heaven','The Lord drove the sea back with a strong east wind all night.','Exodus 14:21'),
  R('quiz','y-16',1,'Who led the women in song with a timbrel after crossing the sea?','Miriam','Zipporah','Deborah','Miriam the prophet took a timbrel, and the women followed her with dancing.','Exodus 15:20-21'),
  R('word','y-16',2,'The word “manna” is said to mean…','What is it?','Bread of heaven','Daily mercy','When the Israelites saw it, they asked, “What is it?”','Exodus 16:15, 31'),
  // ---- Week 17: Sinai ----
  R('quiz','y-17',1,'At Sinai, God said Israel would be a kingdom of what?','Priests','Kings','Prophets','God said, “You will be for me a kingdom of priests and a holy nation.”','Exodus 19:6'),
  R('quiz','y-17',1,'How long was Moses on the mountain with God when he received the law?','Forty days and forty nights','Seven days','Three days','Moses stayed on the mountain forty days and forty nights.','Exodus 24:18'),
  R('quiz','y-17',1,'Who made the golden calf for the people?','Aaron','Joshua','Hur','Aaron took their gold earrings and fashioned an idol cast in the shape of a calf.','Exodus 32:2-4'),
  R('quiz','y-17',1,'What did Moses do with the tablets when he saw the golden calf?','He threw them down and broke them','He hid them in a cave','He gave them back to God','He burned with anger and threw the tablets to the foot of the mountain.','Exodus 32:19'),
  R('quiz','y-17',1,'Why did God ask the people to build the tabernacle?','So He could dwell among them','So they could hide from enemies','To store their gold','The Lord said, “Have them make a sanctuary for me, and I will dwell among them.”','Exodus 25:8'),
  // ---- Week 18: A holy people ----
  R('quiz','y-18',1,'On the Day of Atonement, where was the live goat sent carrying the people’s sins?','Into the wilderness','To the temple','Across the Jordan','Aaron laid his hands on its head and confessed Israel’s sins, and it was led away.','Leviticus 16:21-22'),
  R('quiz','y-18',1,'Which command from Leviticus 19 did Jesus call the second greatest?','Love your neighbour as yourself','Do not steal','Honour your parents','Leviticus 19:18 was quoted by Jesus in Matthew 22.','Leviticus 19:18'),
  R('quiz','y-18',1,'How many spies did Moses send into Canaan?','Twelve','Seven','Two','Moses sent one man from each of the twelve tribes.','Numbers 13:1-16'),
  R('quiz','y-18',1,'Which two spies encouraged Israel to trust God and enter the land?','Caleb and Joshua','Aaron and Hur','Moses and Eleazar','They said, “If the Lord is pleased with us, he will lead us into that land.”','Numbers 14:6-9'),
  R('quiz','y-18',1,'How long did Israel wander in the wilderness because they refused to enter?','Forty years','Seven years','Four hundred years','One year for each of the forty days the spies explored the land.','Numbers 14:33-34'),
  // ---- Week 19: Moses’ farewell ----
  R('quiz','y-19',1,'In the Shema, “Hear, O Israel, the Lord our God, the Lord is…”','One','Holy','King','This is the opening of the great command to love the Lord with all your heart, soul and strength.','Deuteronomy 6:4-5'),
  R('xref','y-19',2,'Which book did Jesus quote when He answered the devil’s temptations?','Deuteronomy','Psalms','Isaiah','“Man shall not live on bread alone” comes from Deuteronomy 8:3.','Matthew 4:4; Deuteronomy 8:3'),
  R('quiz','y-19',1,'From which mountain did Moses see the promised land?','Mount Nebo','Mount Sinai','Mount Carmel','The Lord showed Moses the whole land from the top of Pisgah on Mount Nebo.','Deuteronomy 34:1-4'),
  R('quiz','y-19',1,'What did Moses set before the people in Deuteronomy 30?','Life and death, blessings and curses','Gold and silver','Peace and war','He urged them, “Choose life, so that you and your children may live.”','Deuteronomy 30:19'),
];
export const MORE2 = A;

// More hand-written game questions: weeks 20-32.
const R = (g, w, l, q, r, x, y, why, ref) => ({ g, w, l, q, o: [r, x, y], a: 0, why, ref });
export const MORE3 = [
  // ---- Week 20: Joshua ----
  R('quiz','y-20',1,'What did God tell Joshua to do with the Book of the Law?','Meditate on it day and night','Carve it on the city gate','Read it only on the Sabbath','God said to keep it on his lips and meditate on it so that he would be careful to obey it.','Joshua 1:8'),
  R('quiz','y-20',1,'Where did Rahab hide the two spies?','Under stalks of flax on her roof','In a well','Behind the city gate','She hid them under the stalks of flax laid out on her roof.','Joshua 2:6'),
  R('quiz','y-20',1,'How many stones did Israel take from the Jordan as a memorial?','Twelve','Seven','Forty','One man from each tribe took a stone, to remind their children what God had done.','Joshua 4:2-7'),
  R('quiz','y-20',1,'How many times did Israel march around Jericho on the seventh day?','Seven','Three','Twelve','On the seventh day they got up at daybreak and marched around the city seven times.','Joshua 6:15'),
  R('quiz','y-20',1,'Whose hidden plunder caused Israel to be defeated at Ai?','Achan','Caleb','Phinehas','Achan took some of what had been set apart for the Lord and hid it in his tent.','Joshua 7:1, 20-21'),
  // ---- Week 21: Judges ----
  R('quiz','y-21',1,'Under which tree did Deborah sit to judge Israel?','A palm tree','An oak','A fig tree','Deborah held court under the Palm of Deborah between Ramah and Bethel.','Judges 4:4-5'),
  R('quiz','y-21',1,'What did Gideon put out twice to be sure of God’s promise?','A wool fleece','A silver cup','A lamb','He asked that the fleece be wet and the ground dry, and then the opposite.','Judges 6:36-40'),
  R('quiz','y-21',1,'How did God choose the 300 men from Gideon’s army?','By how they drank water','By their skill with a sling','By a draw of lots','Those who lapped water with their tongues, like a dog, were kept.','Judges 7:5-7'),
  R('quiz','y-21',1,'What did Gideon’s 300 carry into battle?','Trumpets and jars with torches inside','Swords and shields','Slings and stones','They broke the jars, held up the torches and blew the trumpets, and the enemy fled.','Judges 7:16-22'),
  R('quiz','y-21',1,'In which temple did Samson push down the pillars?','The temple of Dagon','The temple of Baal','The temple of Asherah','Samson prayed for strength one more time and pushed the two central pillars.','Judges 16:23-30'),
  // ---- Week 22: Ruth ----
  R('quiz','y-22',1,'Which land was Ruth from?','Moab','Egypt','Edom','Naomi’s family had moved to Moab, and her sons married Moabite women.','Ruth 1:1-4'),
  R('quiz','y-22',1,'What name did Naomi say she should be called, meaning “bitter”?','Mara','Orpah','Obed','She said, “The Almighty has made my life very bitter.”','Ruth 1:20'),
  R('quiz','y-22',1,'What did Ruth gather behind the harvesters in Boaz’s field?','Leftover barley','Olives','Grapes','She went to glean among the sheaves of barley.','Ruth 2:2-3, 17'),
  R('quiz','y-22',1,'What did the nearer relative take off to seal the transfer of his right to redeem?','His sandal','His cloak','His ring','In those days, this was how a transaction was confirmed in Israel.','Ruth 4:7-8'),
  R('quiz','y-22',1,'Ruth’s son Obed became the grandfather of which king?','David','Saul','Solomon','Obed was the father of Jesse, and Jesse was the father of David.','Ruth 4:17, 22'),
  // ---- Week 23: Hannah and Samuel ----
  R('quiz','y-23',1,'Who thought Hannah was drunk while she prayed?','Eli the priest','Her husband','Peninnah','Her lips were moving but she made no sound, and Eli told her to stop.','1 Samuel 1:12-14'),
  R('quiz','y-23',1,'What does the name Samuel recall about his birth?','Hannah asked the Lord for him','He was born in the temple','He was born in a storm','Hannah said, “Because I asked the Lord for him.”','1 Samuel 1:20'),
  R('quiz','y-23',1,'How many times did the Lord call Samuel before Eli understood?','Three','Seven','Once','On the third time, Eli told Samuel to answer, “Speak, Lord, for your servant is listening.”','1 Samuel 3:8-9'),
  R('quiz','y-23',1,'What did Israel carry into battle, as if it were a lucky charm?','The ark of the covenant','The bronze snake','The golden calf','They brought the ark from Shiloh, but they still lost, and the ark was captured.','1 Samuel 4:3-11'),
  R('quiz','y-23',1,'What did Samuel say when he set up the stone called Ebenezer?','“Thus far the Lord has helped us.”','“The battle belongs to the Lord.”','“Here I stand.”','Ebenezer means “stone of help.”','1 Samuel 7:12'),
  // ---- Week 24: Saul ----
  R('quiz','y-24',1,'What was Saul looking for when he first met Samuel?','His father’s lost donkeys','A wife','His brother','Saul went out to find the donkeys and ended up being anointed king.','1 Samuel 9:3-20'),
  R('quiz','y-24',1,'What did Samuel pour on Saul’s head to anoint him?','Olive oil from a flask','Water from a spring','Wine','Samuel took a flask of oil, poured it on Saul’s head and kissed him.','1 Samuel 10:1'),
  R('quiz','y-24',1,'Samuel told Saul, “To obey is better than…”','Sacrifice','Wealth','Strength','Saul had spared the best animals, saying they were for sacrifice.','1 Samuel 15:22'),
  R('quiz','y-24',1,'Which son of Jesse was out with the sheep when Samuel came to anoint a king?','David','Eliab','Abinadab','Jesse brought seven sons before Samuel, but the Lord had chosen the youngest.','1 Samuel 16:10-13'),
  R('quiz','y-24',1,'How many smooth stones did David pick up from the stream?','Five','Twelve','One','He put them in his shepherd’s bag, and then went out to meet Goliath.','1 Samuel 17:40'),
  // ---- Week 25: David on the run ----
  R('quiz','y-25',1,'How did Jonathan warn David about Saul’s plan?','He shot arrows past a boy','He sent a letter','He lit a fire','Jonathan said the arrows would be beyond the boy if David should flee.','1 Samuel 20:20-22, 35-42'),
  R('quiz','y-25',1,'Who was Abigail’s foolish husband?','Nabal','Uriah','Doeg','Nabal was surly and mean, and he insulted David’s men.','1 Samuel 25:3, 10-11'),
  R('quiz','y-25',1,'What did David take from beside the sleeping Saul?','His spear and water jug','His crown','His sword and shield','David said that he would not lift his hand against the Lord’s anointed.','1 Samuel 26:11-12'),
  R('quiz','y-25',1,'On which mountain did Saul and Jonathan die?','Mount Gilboa','Mount Carmel','Mount Hermon','The Philistines fought Israel, and Saul’s sons were killed on Mount Gilboa.','1 Samuel 31:1-6'),
  R('quiz','y-25',1,'Psalm 27 says, “The Lord is my light and my salvation, whom shall I…”','Fear','Trust','Serve','David wrote the psalm during years of danger from his enemies.','Psalm 27:1'),
  // ---- Week 26: David’s reign ----
  R('quiz','y-26',1,'Which city did David capture and make his capital?','Jerusalem','Hebron','Bethel','David took the fortress of Zion, which became the City of David.','2 Samuel 5:6-9'),
  R('quiz','y-26',1,'Who died when he reached out to steady the ark?','Uzzah','Obed-Edom','Ahio','God struck him down, and David was afraid and angry.','2 Samuel 6:6-7'),
  R('quiz','y-26',1,'Who was Bathsheba’s husband that David had killed?','Uriah the Hittite','Joab','Ahithophel','David arranged for Uriah to be put at the front of the fiercest battle.','2 Samuel 11:3, 14-17'),
  R('quiz','y-26',1,'Who confronted David with a story about a poor man’s lamb?','Nathan','Samuel','Gad','Nathan said, “You are the man!”, and David answered, “I have sinned against the Lord.”','2 Samuel 12:1-13'),
  // ---- Week 27: Solomon ----
  R('quiz','y-27',1,'What did Solomon propose to do with the baby that two women both claimed?','Cut him in two','Give him to the king','Take him to a priest','The real mother gave him up rather than see him harmed, and Solomon knew whose child he was.','1 Kings 3:24-27'),
  R('quiz','y-27',1,'How many years did it take Solomon to build the temple?','Seven','Three','Twenty','The temple was finished in the eleventh year of his reign, having taken seven years.','1 Kings 6:37-38'),
  R('quiz','y-27',1,'What filled the temple when the priests brought in the ark?','A cloud','A fire','A sound of trumpets','The glory of the Lord filled the temple, and the priests could not continue.','1 Kings 8:10-11'),
  R('quiz','y-27',1,'What turned Solomon’s heart away from the Lord?','His foreign wives','His wealth in gold','His enemies','They led his heart after other gods in his old age.','1 Kings 11:1-4'),
  R('quiz','y-27',1,'Proverbs 3:5 says, “Trust in the Lord with all your heart and lean not on your own…”','Understanding','Strength','Wisdom','This is a father’s call to trust God over his own thinking.','Proverbs 3:5'),
  // ---- Week 28: Elijah ----
  R('quiz','y-28',1,'Who became king of the northern tribes after the kingdom split?','Jeroboam','Rehoboam','Omri','Ten tribes made Jeroboam king, while Rehoboam kept Judah.','1 Kings 12:20'),
  R('quiz','y-28',1,'What did Jeroboam set up at Bethel and Dan?','Golden calves','Stone pillars','Altars to Baal','He did not want the people to go to Jerusalem to worship.','1 Kings 12:28-30'),
  R('quiz','y-28',1,'Who brought Elijah bread and meat by the Kerith Ravine?','Ravens','Angels','A widow','The Lord told the ravens to feed him there.','1 Kings 17:2-6'),
  R('quiz','y-28',1,'How many prophets of Baal met Elijah on Mount Carmel?','450','70','12','Elijah stood alone against the 450 prophets of Baal.','1 Kings 18:19, 22'),
  R('quiz','y-28',1,'How did God speak to Elijah at Mount Horeb?','In a gentle whisper','In a strong wind','In an earthquake','The Lord was not in the wind, earthquake or fire, but in a gentle whisper.','1 Kings 19:11-13'),
  // ---- Week 29: Elisha and Jonah ----
  R('quiz','y-29',1,'How was Elijah taken up to heaven?','In a whirlwind with a chariot of fire','On a cloud','Through a gate of light','A chariot and horses of fire appeared and separated the two men.','2 Kings 2:11'),
  R('quiz','y-29',1,'What did Elisha ask for from Elijah before he left?','A double portion of his spirit','His cloak and staff only','His servant','Elijah said that it would be so if Elisha saw him taken.','2 Kings 2:9-10'),
  R('quiz','y-29',1,'Who told Naaman about the prophet who could heal him?','An Israelite servant girl','His wife','The king of Aram','The young girl said that the prophet in Samaria would cure him.','2 Kings 5:2-3'),
  R('quiz','y-29',1,'How many times did Naaman wash in the Jordan?','Seven','Three','Twelve','His skin was restored like that of a young boy.','2 Kings 5:14'),
  R('quiz','y-29',1,'How long was Jonah inside the great fish?','Three days and three nights','One night','Seven days','Jesus used this as a sign of His own time in the tomb.','Jonah 1:17; Matthew 12:40'),
  // ---- Week 30: Amos and Hosea ----
  R('quiz','y-30',1,'What was Amos’s work before God called him?','A shepherd and fig farmer','A priest','A soldier','Amos said, “I was neither a prophet nor the son of a prophet.”','Amos 7:14-15'),
  R('quiz','y-30',1,'“Let justice roll on like a…”','River','Wave','Fire','Amos 5:24 continues, “and righteousness like a never-failing stream.”','Amos 5:24'),
  R('quiz','y-30',1,'Who was Hosea’s wife?','Gomer','Abigail','Hannah','God told Hosea to marry Gomer, whose unfaithfulness pictured Israel’s.','Hosea 1:2-3'),
  R('quiz','y-30',1,'Hosea buying back his wife is a picture of what?','God’s love for unfaithful Israel','Israel’s victory over Assyria','The law of Moses','The Lord said, “Love her as the Lord loves the Israelites, though they turn to other gods.”','Hosea 3:1-3'),
  R('quiz','y-30',1,'Micah 6:8 says to act justly, love mercy and walk…','Humbly with your God','Quietly before kings','Daily in the temple','This is the answer to what the Lord requires of you.','Micah 6:8'),
  // ---- Week 31: Isaiah ----
  R('quiz','y-31',1,'How many wings did the seraphim above the Lord’s throne have?','Six','Four','Two','With two they covered their faces, with two their feet, and with two they flew.','Isaiah 6:2'),
  R('quiz','y-31',1,'What did the seraph touch to Isaiah’s lips?','A burning coal from the altar','A scroll','A drop of water','It touched his lips and said that his guilt was taken away.','Isaiah 6:6-7'),
  R('quiz','y-31',1,'Isaiah answered God’s call with, “Here am I. Send…”','Me','Them','Aaron','The Lord had asked, “Whom shall I send?”','Isaiah 6:8'),
  R('quiz','y-31',1,'Which of these is a name given to the coming child in Isaiah 9?','Prince of Peace','Prince of Light','Prince of Wisdom','The child is called Wonderful Counsellor, Mighty God, Everlasting Father and Prince of Peace.','Isaiah 9:6'),
  R('quiz','y-31',1,'In Isaiah 11, the wolf will live with the…','Lamb','Ox','Child','It is a picture of the peace that the coming King brings.','Isaiah 11:6'),
  // ---- Week 32: Hezekiah and the Servant ----
  R('quiz','y-32',1,'Which Assyrian king threatened Jerusalem in Hezekiah’s time?','Sennacherib','Nebuchadnezzar','Shalmaneser','Sennacherib’s officers mocked Hezekiah’s trust in God.','2 Kings 18:13, 17-35'),
  R('quiz','y-32',1,'What did Hezekiah do with the letter from Assyria?','Spread it out before the Lord','Burned it','Sent it to Egypt','He went into the temple and prayed for rescue.','2 Kings 19:14-19'),
  R('quiz','y-32',1,'Isaiah 40:31 says that those who hope in the Lord will soar on wings like…','Eagles','Doves','Angels','They will run and not grow weary, walk and not be faint.','Isaiah 40:31'),
  R('quiz','y-32',1,'The Servant will not break a bruised…','Reed','Branch','Stone','Isaiah 42:3 says He will faithfully bring justice, gently.','Isaiah 42:3'),
  R('quiz','y-32',1,'Isaiah 53:5 says, “By his wounds we are…”','Healed','Rescued','Forgiven','He was pierced for our transgressions and crushed for our iniquities.','Isaiah 53:5'),
];

// Word Hunt campaign: the remaining books of the Bible (Genesis, Exodus, Psalms and the key New Testament books are in huntbooks.js).
const B = (s) => s.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const [w, clue, ref] = l.split('|'); return { w, clue, ref }; });
const bk = (id, name, txt) => ({ id, name, words: B(txt) });
export const MORE_BOOKS = [
bk('lev', 'Leviticus', `
PRIEST|Served God at the altar|Leviticus 1
ALTAR|Where sacrifices were burned|Leviticus 1
OFFERING|A gift brought to God|Leviticus 1
ATONEMENT|Being made right with God|Leviticus 16
SABBATH|The day of rest|Leviticus 23
JUBILEE|The fiftieth year of freedom|Leviticus 25
LEPROSY|A skin disease needing a priest's check|Leviticus 13
CLEAN|Fit to come before God|Leviticus 11
HOLY|Set apart for God|Leviticus 19
BLOOD|Life is in it|Leviticus 17
LAMB|A spotless sacrifice|Leviticus 3
GOAT|Sent away on the Day of Atonement|Leviticus 16
FEAST|A set time of celebration|Leviticus 23
INCENSE|Sweet smoke before the Lord|Leviticus 16
TENT|The tabernacle|Leviticus 1
GRAIN|An offering of flour|Leviticus 2
AARON|The first high priest|Leviticus 8
NEIGHBOR|Love him as yourself|Leviticus 19
`),
bk('num', 'Numbers', `
CENSUS|The counting of Israel|Numbers 1
TRIBE|One of twelve|Numbers 1
DESERT|Forty years of wandering|Numbers 14
SPY|One of twelve sent into Canaan|Numbers 13
CALEB|A spy who trusted God|Numbers 13
JOSHUA|A spy who became leader|Numbers 13
MIRIAM|Struck with leprosy for speaking against Moses|Numbers 12
KORAH|Led a rebellion and the earth swallowed him|Numbers 16
AARON|His staff budded|Numbers 17
ROCK|Moses struck it and water came out|Numbers 20
SERPENT|Bronze one lifted on a pole|Numbers 21
BALAAM|His donkey spoke|Numbers 22
DONKEY|It saw the angel|Numbers 22
BALAK|King of Moab who hired Balaam|Numbers 22
CLOUD|It led Israel by day|Numbers 9
QUAIL|Meat in the wilderness|Numbers 11
MANNA|Daily bread from heaven|Numbers 11
GRAPES|Carried back on a pole from Canaan|Numbers 13
`),
bk('deu', 'Deuteronomy', `
MOSES|Spoke his farewell sermons|Deuteronomy 1
COMMAND|What God gave Israel to keep|Deuteronomy 6
SHEMA|Hear, O Israel|Deuteronomy 6
LOVE|With all your heart|Deuteronomy 6
BLESSING|Reward for obedience|Deuteronomy 28
CURSE|Result of disobedience|Deuteronomy 28
NEBO|Mountain where Moses viewed the land|Deuteronomy 34
JORDAN|The river Israel was to cross|Deuteronomy 3
LAW|God's instructions|Deuteronomy 4
COVENANT|God's binding promise|Deuteronomy 29
CHOOSE|Life or death|Deuteronomy 30
HOREB|Another name for Sinai|Deuteronomy 5
MILK|The land flowed with it|Deuteronomy 6
HONEY|The land flowed with it|Deuteronomy 6
JOSHUA|Moses' successor|Deuteronomy 31
SONG|Moses taught it to Israel|Deuteronomy 32
EAGLE|It stirs up its nest|Deuteronomy 32
BREAD|Man does not live by it alone|Deuteronomy 8
`),
bk('jos', 'Joshua', `
JOSHUA|Led Israel into Canaan|Joshua 1
JORDAN|It parted for the priests|Joshua 3
JERICHO|Its walls fell down|Joshua 6
RAHAB|Hid the spies|Joshua 2
SPIES|Sent to look at Jericho|Joshua 2
ARK|Carried around the city|Joshua 6
TRUMPET|Blown by seven priests|Joshua 6
ACHAN|Hid forbidden treasure|Joshua 7
AI|The city Israel lost at first|Joshua 7
GIBEON|Tricked Israel into a treaty|Joshua 9
SUN|It stood still|Joshua 10
CALEB|Asked for the hill country at 85|Joshua 14
HEBRON|Caleb's inheritance|Joshua 14
SHECHEM|Where Joshua renewed the covenant|Joshua 24
SHOUT|What made the walls fall|Joshua 6
STONES|Set up as a memorial|Joshua 4
SCARLET|The color of Rahab's cord|Joshua 2
`),
bk('jdg', 'Judges', `
DEBORAH|Judge who sat under a palm tree|Judges 4
BARAK|Fought with Deborah|Judges 4
JAEL|Used a tent peg|Judges 4
GIDEON|Defeated Midian with 300 men|Judges 7
FLEECE|Gideon laid it out twice|Judges 6
TORCH|Carried inside a jar|Judges 7
SAMSON|The strongest judge|Judges 14
DELILAH|Cut his hair|Judges 16
LION|Samson killed one barehanded|Judges 14
JAWBONE|A donkey's, used as a weapon|Judges 15
JEPHTHAH|Made a rash vow|Judges 11
EHUD|The left-handed judge|Judges 3
OTHNIEL|The first judge|Judges 3
MIDIAN|Gideon's enemy|Judges 6
PHILISTINE|Samson's enemy|Judges 13
NAZIRITE|Never cut his hair|Judges 13
GAZA|Where Samson carried off the gates|Judges 16
`),
bk('rut', 'Ruth', `
RUTH|Said, "Your people shall be my people"|Ruth 1
NAOMI|Returned to Bethlehem bitter|Ruth 1
BOAZ|The kind landowner|Ruth 2
MOAB|Ruth's homeland|Ruth 1
ORPAH|Went back to her people|Ruth 1
GLEAN|Gather leftover grain|Ruth 2
BARLEY|The harvest in the fields|Ruth 2
HARVEST|When Ruth went to work|Ruth 2
REDEEMER|A relative who buys back|Ruth 3
BETHLEHEM|Naomi's hometown|Ruth 1
FIELD|Where Ruth worked|Ruth 2
GATE|Where Boaz settled the matter|Ruth 4
SANDAL|Exchanged to seal a deal|Ruth 4
OBED|Ruth's son|Ruth 4
DAVID|Ruth's great-grandson|Ruth 4
WIDOW|What Naomi and Ruth were|Ruth 1
LOYAL|How Ruth stayed with Naomi|Ruth 1
`),
bk('1sa', '1 Samuel', `
SAMUEL|Heard God's voice as a boy|1 Samuel 3
HANNAH|Prayed for a son|1 Samuel 1
ELI|The priest who raised Samuel|1 Samuel 1
SAUL|Israel's first king|1 Samuel 10
DAVID|The shepherd boy who became king|1 Samuel 16
GOLIATH|The giant of Gath|1 Samuel 17
SLING|David's weapon|1 Samuel 17
STONE|It struck the giant's forehead|1 Samuel 17
JONATHAN|Saul's son and David's friend|1 Samuel 18
SPEAR|Saul threw it at David|1 Samuel 18
HARP|David played it for Saul|1 Samuel 16
JESSE|David's father|1 Samuel 16
ARK|The Philistines captured it|1 Samuel 4
SHILOH|Where Eli served|1 Samuel 1
RAMAH|Samuel's home|1 Samuel 7
OIL|Poured on a new king|1 Samuel 16
CAVE|Where David spared Saul|1 Samuel 24
WITCH|Saul visited her at Endor|1 Samuel 28
`),
bk('2sa', '2 Samuel', `
DAVID|King over all Israel|2 Samuel 5
JERUSALEM|The city David captured|2 Samuel 5
ZION|The stronghold of David|2 Samuel 5
ARK|Brought up with dancing|2 Samuel 6
UZZAH|Touched the ark and died|2 Samuel 6
NATHAN|The prophet who told a parable|2 Samuel 12
BATHSHEBA|Mother of Solomon|2 Samuel 11
URIAH|Her husband, a Hittite soldier|2 Samuel 11
ABSALOM|The son who rebelled|2 Samuel 15
JOAB|David's army commander|2 Samuel 18
TAMAR|Absalom's sister|2 Samuel 13
MEPHIBOSHETH|Jonathan's son who ate at the king's table|2 Samuel 9
OAK|The tree that caught Absalom's hair|2 Samuel 18
HAIR|It caught on a branch|2 Samuel 18
PSALM|David's song of praise|2 Samuel 22
COVENANT|God's promise of an eternal throne|2 Samuel 7
HOUSE|David wanted to build one for God|2 Samuel 7
LAMB|Nathan's parable of the poor man's|2 Samuel 12
`),
bk('1ki', '1 Kings', `
SOLOMON|The wisest king|1 Kings 3
WISDOM|What Solomon asked for|1 Kings 3
TEMPLE|Built in Jerusalem|1 Kings 6
SHEBA|The queen who visited|1 Kings 10
ELIJAH|Prophet who called down fire|1 Kings 18
CARMEL|Mountain of the showdown|1 Kings 18
BAAL|The false god of Jezebel|1 Kings 18
AHAB|The wicked king of Israel|1 Kings 16
JEZEBEL|Ahab's wife|1 Kings 16
RAVENS|They fed Elijah|1 Kings 17
WIDOW|Her flour and oil never ran out|1 Kings 17
FIRE|It fell from heaven on the altar|1 Kings 18
WHISPER|How God spoke to Elijah|1 Kings 19
CEDAR|Wood from Lebanon for the temple|1 Kings 5
GOLD|Covered the temple walls|1 Kings 6
REHOBOAM|His harsh words split the kingdom|1 Kings 12
JEROBOAM|Set up golden calves|1 Kings 12
NABOTH|Owned the vineyard Ahab wanted|1 Kings 21
`),
bk('2ki', '2 Kings', `
ELISHA|Took Elijah's mantle|2 Kings 2
CHARIOT|Of fire, it took Elijah up|2 Kings 2
WHIRLWIND|It carried Elijah to heaven|2 Kings 2
NAAMAN|The commander healed of leprosy|2 Kings 5
JORDAN|He washed seven times in it|2 Kings 5
BEARS|Came out after the mockers|2 Kings 2
JEHU|Drove furiously|2 Kings 9
HEZEKIAH|The king who prayed over a letter|2 Kings 19
ISAIAH|The prophet who advised Hezekiah|2 Kings 19
JOSIAH|Found the Book of the Law|2 Kings 22
ASSYRIA|The empire that took Israel|2 Kings 17
BABYLON|The empire that took Judah|2 Kings 25
SHUNEM|Home of a woman who hosted Elisha|2 Kings 4
AXHEAD|It floated on water|2 Kings 6
OIL|A widow's jars were filled|2 Kings 4
SUNDIAL|The shadow went back ten steps|2 Kings 20
JOASH|The boy king|2 Kings 11
`),
bk('1ch', '1 Chronicles', `
ADAM|The first name in the genealogy|1 Chronicles 1
DAVID|Brought the ark to Jerusalem|1 Chronicles 11
JABEZ|Prayed to enlarge his territory|1 Chronicles 4
GENEALOGY|A list of ancestors|1 Chronicles 1
LEVITE|Served in the sanctuary|1 Chronicles 23
ARK|David carried it with singing|1 Chronicles 15
SINGER|Appointed to praise God|1 Chronicles 15
CYMBALS|Played in worship|1 Chronicles 15
HARP|Played in worship|1 Chronicles 15
TEMPLE|Solomon would build it|1 Chronicles 22
PLANS|David gave them for the temple|1 Chronicles 28
SOLOMON|David's son and heir|1 Chronicles 28
GOLIATH|His brother was also killed|1 Chronicles 20
ARAUNAH|David bought his threshing floor|1 Chronicles 21
GIVING|Willingly for the temple|1 Chronicles 29
PRAISE|Offered to the Lord|1 Chronicles 16
THANKS|Give it, for He is good|1 Chronicles 16
`),
bk('2ch', '2 Chronicles', `
SOLOMON|Asked for wisdom at Gibeon|2 Chronicles 1
TEMPLE|Dedicated with fire and glory|2 Chronicles 7
GLORY|It filled the house of the Lord|2 Chronicles 7
HUMBLE|If My people will ___ themselves|2 Chronicles 7
PRAY|Seek My face|2 Chronicles 7
JEHOSHAPHAT|Sent singers ahead of the army|2 Chronicles 20
ASA|Good king of Judah|2 Chronicles 14
HEZEKIAH|Reopened the temple doors|2 Chronicles 29
PASSOVER|Celebrated again under Hezekiah|2 Chronicles 30
JOASH|Repaired the temple|2 Chronicles 24
UZZIAH|Struck with leprosy in pride|2 Chronicles 26
MANASSEH|The evil king who repented|2 Chronicles 33
JOSIAH|Found the law in the temple|2 Chronicles 34
CYRUS|Let the exiles go home|2 Chronicles 36
SHEBA|Her visit amazed her|2 Chronicles 9
BRONZE|The sea and altar were made of it|2 Chronicles 4
CHOIR|Led the army in song|2 Chronicles 20
`),
bk('ezr', 'Ezra', `
EZRA|The scribe who taught the law|Ezra 7
CYRUS|The Persian king who gave the decree|Ezra 1
EXILE|Time away from home|Ezra 1
TEMPLE|The exiles rebuilt it|Ezra 3
ALTAR|Built first, on its foundation|Ezra 3
SCRIBE|One who copies the law|Ezra 7
ZERUBBABEL|Led the first group back|Ezra 2
JESHUA|The high priest who returned|Ezra 3
HAGGAI|Prophet who urged rebuilding|Ezra 5
ZECHARIAH|Prophet who urged rebuilding|Ezra 5
DARIUS|The king who found Cyrus' decree|Ezra 6
ARTAXERXES|Sent Ezra to Jerusalem|Ezra 7
FAST|Ezra called one by the river|Ezra 8
FOUNDATION|The people shouted when it was laid|Ezra 3
PERSIA|The empire that freed the Jews|Ezra 1
BABYLON|Where they had been exiles|Ezra 2
VESSELS|Gold and silver ones returned|Ezra 1
`),
bk('neh', 'Nehemiah', `
NEHEMIAH|The cupbearer who rebuilt a wall|Nehemiah 1
WALL|Built in 52 days|Nehemiah 6
CUPBEARER|His job for the king|Nehemiah 1
JERUSALEM|The city in ruins|Nehemiah 2
GATE|Burned and then rebuilt|Nehemiah 3
SANBALLAT|Mocked the builders|Nehemiah 4
TOBIAH|Opposed the work|Nehemiah 4
TROWEL|A builder's tool|Nehemiah 4
SWORD|Each builder carried one|Nehemiah 4
TRUMPET|Sounded the alarm|Nehemiah 4
EZRA|Read the law aloud|Nehemiah 8
BOOTHS|Built for the Feast|Nehemiah 8
JOY|The strength of the Lord|Nehemiah 8
PRAYER|Nehemiah began with one|Nehemiah 1
SUSA|The king's winter palace|Nehemiah 1
TORCH|Nehemiah's night ride|Nehemiah 2
`),
bk('est', 'Esther', `
ESTHER|The Jewish queen of Persia|Esther 2
MORDECAI|Her cousin who would not bow|Esther 2
HAMAN|The villain with a gallows|Esther 3
XERXES|The king of Persia|Esther 1
VASHTI|The queen who refused the king|Esther 1
PURIM|The feast of lots|Esther 9
SCEPTER|Held out to spare her life|Esther 5
GALLOWS|Built for Mordecai|Esther 7
FAST|Three days without food|Esther 4
BANQUET|Esther held two for the king|Esther 5
SUSA|The citadel|Esther 1
PERSIA|The empire she lived in|Esther 1
CROWN|Royal headdress|Esther 2
ROYAL|For such a time as this|Esther 4
EDICT|A decree to destroy the Jews|Esther 3
LOTS|Cast by Haman|Esther 3
SACKCLOTH|Worn in mourning|Esther 4
`),
bk('job', 'Job', `
JOB|The man from Uz|Job 1
UZ|Job's homeland|Job 1
SATAN|Challenged Job's faith|Job 1
ELIPHAZ|The first friend to speak|Job 4
BILDAD|The second friend|Job 8
ZOPHAR|The third friend|Job 11
ELIHU|The young man who spoke last|Job 32
WHIRLWIND|God answered from it|Job 38
BOILS|Sores covering Job's body|Job 2
ASHES|Where Job sat|Job 2
PATIENCE|Job is known for it|James 5
CATTLE|Thousands were lost|Job 1
CAMELS|Stolen by raiders|Job 1
BEHEMOTH|A great beast God described|Job 40
LEVIATHAN|A sea monster|Job 41
REDEEMER|Job knew He lives|Job 19
WIFE|Told him to curse God|Job 2
STARS|Morning ones sang together|Job 38
`),
bk('pro', 'Proverbs', `
WISDOM|Cries out in the streets|Proverbs 1
FOLLY|The opposite of wisdom|Proverbs 9
FEAR|Of the Lord is the beginning of knowledge|Proverbs 1
TRUST|With all your heart|Proverbs 3
PATH|Make it straight|Proverbs 3
ANT|Go to it, you sluggard|Proverbs 6
SLUGGARD|A lazy person|Proverbs 6
SOLOMON|The main author|Proverbs 1
SON|Hear your father's instruction|Proverbs 1
TONGUE|The power of life and death|Proverbs 18
GOLD|Better to get wisdom than it|Proverbs 16
PRIDE|Goes before destruction|Proverbs 16
FRIEND|Loves at all times|Proverbs 17
HEART|Guard it above all|Proverbs 4
RICHES|Make themselves wings|Proverbs 23
GENTLE|A ___ answer turns away wrath|Proverbs 15
VIRTUOUS|The woman worth more than rubies|Proverbs 31
RUBIES|Worth less than a wise wife|Proverbs 31
`),
bk('ecc', 'Ecclesiastes', `
PREACHER|The Teacher of the book|Ecclesiastes 1
VANITY|Meaningless, a vapor|Ecclesiastes 1
SUN|Nothing new under it|Ecclesiastes 1
SEASON|A time for everything|Ecclesiastes 3
TIME|To be born and a time to die|Ecclesiastes 3
LABOR|Toil under the sun|Ecclesiastes 2
WISDOM|Better than folly|Ecclesiastes 2
FOLLY|Foolishness|Ecclesiastes 2
CORD|A threefold one is not quickly broken|Ecclesiastes 4
WIND|Chasing it is meaningless|Ecclesiastes 1
DUST|You will return to it|Ecclesiastes 3
YOUTH|Remember your Creator in it|Ecclesiastes 12
BREAD|Cast it upon the waters|Ecclesiastes 11
LAUGH|A time to|Ecclesiastes 3
WEEP|A time to|Ecclesiastes 3
DANCE|A time to|Ecclesiastes 3
EVERYTHING|It is beautiful in its time|Ecclesiastes 3
`),
bk('son', 'Song of Songs', `
BELOVED|The one my soul loves|Song of Songs 1
BRIDE|The woman in the song|Song of Songs 4
LOVE|Strong as death|Song of Songs 8
ROSE|Of Sharon|Song of Songs 2
LILY|Of the valleys|Song of Songs 2
VINEYARD|A place of love|Song of Songs 1
SPRING|The winter is past|Song of Songs 2
DOVE|Her eyes are like these|Song of Songs 1
GAZELLE|Leaping upon the mountains|Song of Songs 2
MYRRH|A sweet perfume|Song of Songs 1
SPICES|Fragrant ones|Song of Songs 4
APPLE|Tree among the trees of the forest|Song of Songs 2
CEDAR|The beams of our house|Song of Songs 1
LEBANON|Mountain range of cedars|Song of Songs 4
SEAL|Set me as one upon your heart|Song of Songs 8
FLAME|Love burns like the Lord's|Song of Songs 8
BANNER|His over me is love|Song of Songs 2
`),
bk('isa', 'Isaiah', `
ISAIAH|The prophet who saw the Lord|Isaiah 6
SERAPH|A six-winged angel|Isaiah 6
COAL|Touched his lips|Isaiah 6
EMMANUEL|God with us|Isaiah 7
VIRGIN|Will conceive|Isaiah 7
WONDERFUL|Counselor, Mighty God|Isaiah 9
SHOOT|From the stump of Jesse|Isaiah 11
WOLF|Will dwell with the lamb|Isaiah 11
LAMB|Led to the slaughter|Isaiah 53
SERVANT|The suffering one|Isaiah 53
EAGLES|Those who wait mount up with wings like|Isaiah 40
COMFORT|Comfort, comfort My people|Isaiah 40
GRASS|Withers while God's word stands|Isaiah 40
SNOW|Sins as scarlet become white as|Isaiah 1
SCARLET|Sins will be white as snow|Isaiah 1
HEZEKIAH|King who was healed|Isaiah 38
ZION|The city of the Holy One|Isaiah 60
`),
bk('jer', 'Jeremiah', `
JEREMIAH|The weeping prophet|Jeremiah 1
POTTER|He shaped the clay|Jeremiah 18
CLAY|In the potter's hand|Jeremiah 18
YOKE|Jeremiah wore a wooden one|Jeremiah 27
SCROLL|Burned by the king|Jeremiah 36
JEHOIAKIM|The king who burned it|Jeremiah 36
BARUCH|Jeremiah's scribe|Jeremiah 36
CISTERN|Where Jeremiah was lowered|Jeremiah 38
FIELD|Jeremiah bought one in Anathoth|Jeremiah 32
FIG|Good and bad baskets|Jeremiah 24
COVENANT|A new one written on hearts|Jeremiah 31
HOPE|A future and a|Jeremiah 29
BABYLON|Seventy years of captivity|Jeremiah 29
FIRE|His word was like it in his bones|Jeremiah 20
BALM|In Gilead|Jeremiah 8
EGYPT|Where Jeremiah ended up|Jeremiah 43
TREE|Planted by the water|Jeremiah 17
ZEDEKIAH|The last king of Judah|Jeremiah 39
`),
bk('lam', 'Lamentations', `
LAMENT|A song of grief|Lamentations 1
JERUSALEM|The city in ruins|Lamentations 1
ZION|Her roads mourn|Lamentations 1
WEEP|She weeps bitterly in the night|Lamentations 1
MERCY|New every morning|Lamentations 3
FAITHFUL|Great is Your ___ness|Lamentations 3
MORNING|When mercies are new|Lamentations 3
HOPE|I call this to mind|Lamentations 3
WIDOW|The city is like one|Lamentations 1
ASHES|Instead of bread|Lamentations 3
WORMWOOD|Bitter plant|Lamentations 3
GALL|Bitterness|Lamentations 3
TEARS|Run down like a river|Lamentations 2
SILENCE|Elders sit in it|Lamentations 2
SOUL|The Lord is my portion, says my|Lamentations 3
TEMPLE|Destroyed by Babylon|Lamentations 2
LOVE|Steadfast, never ceases|Lamentations 3
`),
bk('eze', 'Ezekiel', `
EZEKIEL|The prophet by the river Chebar|Ezekiel 1
WHEEL|Within a wheel|Ezekiel 1
CHEBAR|The river of his visions|Ezekiel 1
SCROLL|He ate it and it was sweet|Ezekiel 3
WATCHMAN|Warns the people|Ezekiel 3
BONES|They came together and lived|Ezekiel 37
VALLEY|Of dry bones|Ezekiel 37
BREATH|Entered the bones|Ezekiel 37
SHEPHERD|The Lord is the true one|Ezekiel 34
TEMPLE|A vision of a new one|Ezekiel 40
RIVER|Flowed from the temple|Ezekiel 47
HEART|Of stone replaced by flesh|Ezekiel 36
GLORY|It left the temple|Ezekiel 10
CEDAR|A tender twig planted on a mountain|Ezekiel 17
SIEGE|Ezekiel acted out Jerusalem's|Ezekiel 4
BRICK|Drawn on with the city|Ezekiel 4
FACES|Man, lion, ox and eagle|Ezekiel 1
SPIRIT|Lifted him up|Ezekiel 3
`),
bk('dan', 'Daniel', `
DANIEL|Thrown to the lions|Daniel 6
LIONS|They did not harm Daniel|Daniel 6
DEN|Where the lions were kept|Daniel 6
SHADRACH|Walked in the fire|Daniel 3
MESHACH|Walked in the fire|Daniel 3
ABEDNEGO|Walked in the fire|Daniel 3
FURNACE|Heated seven times|Daniel 3
NEBUCHADNEZZAR|King of Babylon|Daniel 2
STATUE|A great image in a dream|Daniel 2
GOLD|The head of the statue|Daniel 2
DREAM|Daniel interpreted it|Daniel 2
BELSHAZZAR|Saw writing on the wall|Daniel 5
HAND|It wrote on the wall|Daniel 5
DARIUS|The king who signed the decree|Daniel 6
BABYLON|Where Daniel served|Daniel 1
BEAST|One in his visions|Daniel 7
VEGETABLES|His diet test|Daniel 1
ANGEL|Shut the lions' mouths|Daniel 6
`),
bk('hos', 'Hosea', `
HOSEA|The prophet who married Gomer|Hosea 1
GOMER|Hosea's wife|Hosea 1
JEZREEL|Name of his first son|Hosea 1
LOVE|Steadfast, not sacrifice|Hosea 6
UNFAITHFUL|What Israel was to God|Hosea 4
EPHRAIM|Another name for Israel|Hosea 5
SILVER|Hosea paid fifteen pieces|Hosea 3
BARLEY|He also paid a homer and a half|Hosea 3
WIND|They sow it and reap the whirlwind|Hosea 8
WHIRLWIND|The harvest of sowing wind|Hosea 8
DEW|I will be like it to Israel|Hosea 14
LILY|Israel shall blossom like one|Hosea 14
CORDS|Of kindness drew them|Hosea 11
GRAPES|Found in the wilderness|Hosea 9
RETURN|Come, let us ___ to the Lord|Hosea 6
HEAL|He will ___ us|Hosea 6
BIRTH|Pains of Ephraim|Hosea 13
`),
bk('joe', 'Joel', `
JOEL|The prophet of the locusts|Joel 1
LOCUST|They stripped the land|Joel 1
SWARM|A plague of insects|Joel 2
FAST|A sacred one called|Joel 1
TRUMPET|Blow it in Zion|Joel 2
SPIRIT|Poured out on all flesh|Joel 2
DREAMS|Old men shall dream them|Joel 2
VISIONS|Young men shall see them|Joel 2
SUN|Turned to darkness|Joel 2
MOON|Turned to blood|Joel 2
WINE|Sweet, will drip from mountains|Joel 3
GRAIN|Cut off from the house|Joel 1
HARVEST|The sickle is ripe|Joel 3
VALLEY|Of decision|Joel 3
RETURN|With all your heart|Joel 2
TEARS|Rend your heart, not just clothes|Joel 2
DAY|Of the Lord is near|Joel 2
`),
bk('amo', 'Amos', `
AMOS|The shepherd from Tekoa|Amos 1
TEKOA|His hometown|Amos 1
SHEPHERD|Amos's job|Amos 1
FIGS|Amos tended sycamore|Amos 7
PLUMB|A line held against a wall|Amos 7
BASKET|Of summer fruit|Amos 8
LION|Roars when it has prey|Amos 3
JUSTICE|Let it roll down like waters|Amos 5
RIGHTEOUSNESS|Like an ever-flowing stream|Amos 5
STREAM|Ever-flowing|Amos 5
POOR|Trampled by the rich|Amos 2
BETHEL|The king's sanctuary|Amos 7
FAMINE|Not of bread but of hearing the Lord|Amos 8
LOCUSTS|Amos saw them in a vision|Amos 7
FIRE|Another vision|Amos 7
GRAIN|Sifted|Amos 9
`),
bk('oba', 'Obadiah', `
OBADIAH|The shortest prophet book|Obadiah 1
EDOM|The nation judged|Obadiah 1
ESAU|Ancestor of Edom|Obadiah 1
JACOB|His brother's descendants|Obadiah 1
PRIDE|Deceived Edom's heart|Obadiah 1
ROCK|Edom lived in clefts of it|Obadiah 1
EAGLE|Though you soar like one|Obadiah 1
STARS|Nest among them|Obadiah 1
THIEVES|They would only steal enough|Obadiah 1
ZION|Mount where deliverance would be|Obadiah 1
SAVIORS|Will go up to Mount Zion|Obadiah 1
DAY|Of the Lord is near|Obadiah 1
KINGDOM|Shall be the Lord's|Obadiah 1
VISION|What Obadiah saw|Obadiah 1
BROTHER|Do not gloat over your|Obadiah 1
JERUSALEM|The city Edom mocked|Obadiah 1
`),
bk('jon', 'Jonah', `
JONAH|The reluctant prophet|Jonah 1
NINEVEH|The great city|Jonah 1
JOPPA|The port he fled from|Jonah 1
TARSHISH|Where he tried to go|Jonah 1
SHIP|He boarded it to flee|Jonah 1
STORM|It threatened the ship|Jonah 1
LOTS|Cast to find the cause|Jonah 1
FISH|It swallowed him|Jonah 1
THREE|Days and nights inside|Jonah 1
PRAYER|He prayed from inside|Jonah 2
REPENT|Nineveh turned from evil|Jonah 3
SACKCLOTH|Worn by the king|Jonah 3
VINE|It grew and withered|Jonah 4
WORM|It ate the vine|Jonah 4
SHADE|Jonah sat under a booth for|Jonah 4
ANGRY|How Jonah felt at God's mercy|Jonah 4
MERCY|God's compassion|Jonah 4
CATTLE|God cared for them too|Jonah 4
`),
bk('mic', 'Micah', `
MICAH|The prophet from Moresheth|Micah 1
BETHLEHEM|Where the ruler would come from|Micah 5
RULER|From Bethlehem|Micah 5
JUSTICE|Do it|Micah 6
MERCY|Love it|Micah 6
HUMBLY|Walk ___ with your God|Micah 6
WALK|Humbly with your God|Micah 6
SWORDS|Beaten into plowshares|Micah 4
PLOWSHARES|Made from swords|Micah 4
SPEARS|Made into pruning hooks|Micah 4
VINE|Each under his own|Micah 4
FIG|Each under his own tree|Micah 4
MOUNTAIN|The house of the Lord on top|Micah 4
SEA|Sins cast into its depths|Micah 7
DEPTHS|Where sins are cast|Micah 7
PARDON|God delights to give it|Micah 7
ZION|From it comes the law|Micah 4
SAMARIA|A heap of ruins|Micah 1
`),
bk('nah', 'Nahum', `
NAHUM|Prophet of Nineveh's fall|Nahum 1
NINEVEH|The city destroyed|Nahum 1
ELKOSH|His hometown|Nahum 1
JEALOUS|God is a ___ God|Nahum 1
STRONGHOLD|The Lord is good, a ___ in trouble|Nahum 1
STORM|The Lord's way is in it|Nahum 1
WHIRLWIND|The Lord's way|Nahum 1
FLOOD|Overflowing, it ends Nineveh|Nahum 1
CHARIOTS|Rage in the streets|Nahum 2
LIONS|Their den is ruined|Nahum 2
SHIELD|Made red|Nahum 2
FIG|Fall into the eater's mouth|Nahum 3
HARLOT|Nineveh is called one|Nahum 3
LOCUSTS|Like them, her guards|Nahum 3
FEET|Of him who brings good news|Nahum 1
PEACE|Good news of it|Nahum 1
ASSYRIA|The empire of Nineveh|Nahum 3
`),
bk('hab', 'Habakkuk', `
HABAKKUK|The prophet who questioned God|Habakkuk 1
WATCHTOWER|Where he stood to wait|Habakkuk 2
WAIT|For the vision|Habakkuk 2
FAITH|The righteous shall live by it|Habakkuk 2
VISION|Write it plainly|Habakkuk 2
TABLETS|Write it on them|Habakkuk 2
BABYLON|The Chaldeans rose|Habakkuk 1
CHALDEANS|A fierce nation|Habakkuk 1
FIG|Though the tree should not blossom|Habakkuk 3
OLIVE|Though its crop fails|Habakkuk 3
REJOICE|Yet I will ___ in the Lord|Habakkuk 3
DEER|He makes my feet like its|Habakkuk 3
HEIGHTS|He makes me tread on them|Habakkuk 3
GLORY|The earth will be filled with it|Habakkuk 2
VIOLENCE|Habakkuk cried out about it|Habakkuk 1
EYES|Too pure to look on evil|Habakkuk 1
SEA|Waters cover it|Habakkuk 2
`),
bk('zep', 'Zephaniah', `
ZEPHANIAH|Prophet in Josiah's day|Zephaniah 1
JOSIAH|The king of the day|Zephaniah 1
JUDAH|The nation warned|Zephaniah 1
DAY|Of the Lord is near|Zephaniah 1
WRATH|Of the Lord|Zephaniah 1
SEEK|The Lord, all you humble|Zephaniah 2
HUMBLE|Seek righteousness and be|Zephaniah 2
NINEVEH|To become a desolation|Zephaniah 2
LAMP|God will search Jerusalem with them|Zephaniah 1
REMNANT|The humble who trust in the Lord|Zephaniah 3
SING|God will rejoice over you with|Zephaniah 3
QUIET|He will quiet you by His love|Zephaniah 3
LOVE|God quiets by it|Zephaniah 3
MIGHTY|The Lord is ___ to save|Zephaniah 3
SAVE|He is mighty to|Zephaniah 3
LORD|He is in your midst|Zephaniah 3
FEAR|Do not|Zephaniah 3
`),
bk('hag', 'Haggai', `
HAGGAI|The prophet who urged rebuilding|Haggai 1
TEMPLE|The house to be rebuilt|Haggai 1
CONSIDER|Your ways|Haggai 1
PANELED|Houses of the people were|Haggai 1
SILVER|The Lord's, and gold|Haggai 2
GOLD|The Lord's, and silver|Haggai 2
GLORY|The latter house will be greater|Haggai 2
ZERUBBABEL|The governor|Haggai 1
JOSHUA|The high priest|Haggai 1
DROUGHT|The Lord called one on the land|Haggai 1
SEED|Sown, yet little harvest|Haggai 2
WINE|Not enough to drink|Haggai 1
SIGNET|Zerubbabel was made like one|Haggai 2
STRONG|Be ___, all you people|Haggai 2
WORK|For I am with you|Haggai 2
PEACE|He will give it in this place|Haggai 2
SHAKE|I will ___ the heavens|Haggai 2
`),
bk('zec', 'Zechariah', `
ZECHARIAH|Prophet of visions|Zechariah 1
HORSES|Four colors in a vision|Zechariah 1
LAMPSTAND|Gold, with seven lamps|Zechariah 4
OLIVE|Trees beside the lampstand|Zechariah 4
SCROLL|Flying in a vision|Zechariah 5
MOUNTAIN|Become a plain before Zerubbabel|Zechariah 4
SPIRIT|Not by might, but by My|Zechariah 4
BRANCH|The Messiah|Zechariah 3
KING|Coming on a donkey|Zechariah 9
DONKEY|The king rides on one|Zechariah 9
HUMBLE|The king is lowly|Zechariah 9
SILVER|Thirty pieces|Zechariah 11
SHEPHERD|Struck, the sheep scatter|Zechariah 13
FOUNTAIN|Opened for sin and uncleanness|Zechariah 13
APPLE|Of His eye|Zechariah 2
JOSHUA|Stood before the angel in dirty clothes|Zechariah 3
ROBES|Clean ones given to Joshua|Zechariah 3
`),
bk('mal', 'Malachi', `
MALACHI|The last Old Testament prophet|Malachi 1
MESSENGER|The name Malachi means|Malachi 1
TITHE|Bring the full amount|Malachi 3
STOREHOUSE|Where the tithe is brought|Malachi 3
WINDOWS|Of heaven|Malachi 3
ELIJAH|Will come before the day of the Lord|Malachi 4
REFINER|Sits like one purifying silver|Malachi 3
FIRE|A refiner's|Malachi 3
SOAP|Of launderers|Malachi 3
SUN|Of righteousness shall rise|Malachi 4
WINGS|Healing in them|Malachi 4
CALVES|Leap like them from the stall|Malachi 4
SCROLL|Of remembrance|Malachi 3
FATHERS|Hearts turned to children|Malachi 4
ALTAR|Blemished offerings|Malachi 1
PRIEST|Lips guard knowledge|Malachi 2
COVENANT|Of Levi|Malachi 2
`),
bk('1co', '1 Corinthians', `
CORINTH|The city Paul wrote to|1 Corinthians 1
LOVE|Is patient and kind|1 Corinthians 13
GIFTS|Of the Spirit|1 Corinthians 12
BODY|Many members, one|1 Corinthians 12
HAND|Cannot say to the foot I do not need you|1 Corinthians 12
RESURRECTION|Of Christ, the first fruits|1 Corinthians 15
TRUMPET|Will sound and the dead will be raised|1 Corinthians 15
MYSTERY|Paul told them one|1 Corinthians 15
TEMPLE|Your body is one|1 Corinthians 6
BREAD|The Lord's Supper|1 Corinthians 11
CUP|Of blessing|1 Corinthians 10
APOLLOS|Watered what Paul planted|1 Corinthians 3
FOUNDATION|Jesus Christ|1 Corinthians 3
FAITH|Hope and love abide|1 Corinthians 13
HOPE|Faith and love abide|1 Corinthians 13
TONGUES|Spiritual gift of language|1 Corinthians 14
MIRROR|We see dimly in one|1 Corinthians 13
RACE|Run to win|1 Corinthians 9
`),
bk('2co', '2 Corinthians', `
COMFORT|The God of all|2 Corinthians 1
AMBASSADOR|Of Christ|2 Corinthians 5
CREATION|A new one in Christ|2 Corinthians 5
GRACE|Is sufficient|2 Corinthians 12
WEAKNESS|Power is perfected in it|2 Corinthians 12
THORN|In the flesh|2 Corinthians 12
TREASURE|In jars of clay|2 Corinthians 4
CLAY|Jars of|2 Corinthians 4
LIGHT|Shone in our hearts|2 Corinthians 4
CHEERFUL|God loves a ___ giver|2 Corinthians 9
GIVER|God loves a cheerful|2 Corinthians 9
SEED|The sower supplies it|2 Corinthians 9
TITUS|Paul's co-worker|2 Corinthians 7
TENT|Our earthly one|2 Corinthians 5
SIGHT|We walk by faith, not by|2 Corinthians 5
SHIPWRECK|Paul suffered three|2 Corinthians 11
BASKET|Paul escaped Damascus in one|2 Corinthians 11
LETTER|Written on hearts|2 Corinthians 3
`),
bk('gal', 'Galatians', `
GALATIA|A region Paul wrote to|Galatians 1
GRACE|Not law|Galatians 2
LAW|A guardian until Christ|Galatians 3
FAITH|Justified by it|Galatians 2
CROSS|Crucified with Christ|Galatians 2
SPIRIT|Walk by it|Galatians 5
FRUIT|Of the Spirit|Galatians 5
LOVE|The first fruit of the Spirit|Galatians 5
JOY|The second fruit|Galatians 5
PEACE|The third fruit|Galatians 5
PATIENCE|The fourth fruit|Galatians 5
KINDNESS|The fifth fruit|Galatians 5
GOODNESS|The sixth fruit|Galatians 5
GENTLENESS|The eighth fruit|Galatians 5
FLESH|Desires opposed to the Spirit|Galatians 5
FREEDOM|For freedom Christ set us free|Galatians 5
SLAVE|No longer a ___ but a son|Galatians 4
ABRAHAM|Father of faith|Galatians 3
`),
bk('eph', 'Ephesians', `
EPHESUS|The city Paul wrote to|Ephesians 1
GRACE|Saved by it through faith|Ephesians 2
FAITH|A gift of God|Ephesians 2
ARMOR|Put on the whole|Ephesians 6
SHIELD|Of faith|Ephesians 6
HELMET|Of salvation|Ephesians 6
SWORD|Of the Spirit|Ephesians 6
BELT|Of truth|Ephesians 6
BREASTPLATE|Of righteousness|Ephesians 6
SHOES|Of the gospel of peace|Ephesians 6
CHURCH|The body of Christ|Ephesians 5
HUSBAND|Love your wife|Ephesians 5
CHILDREN|Obey your parents|Ephesians 6
UNITY|Of the Spirit|Ephesians 4
CORNERSTONE|Christ Jesus is|Ephesians 2
WORKMANSHIP|We are God's|Ephesians 2
SEALED|With the Holy Spirit|Ephesians 1
LOVE|Wide and long and high and deep|Ephesians 3
`),
bk('php', 'Philippians', `
PHILIPPI|The city Paul wrote to|Philippians 1
JOY|Rejoice always|Philippians 4
PRISON|Where Paul wrote from|Philippians 1
HUMBLE|Christ's mindset|Philippians 2
SERVANT|Christ took the form of one|Philippians 2
KNEE|Every one shall bow|Philippians 2
NAME|Above every name|Philippians 2
TIMOTHY|Paul's young helper|Philippians 2
EPAPHRODITUS|Sick, nearly died|Philippians 2
PRESS|On toward the goal|Philippians 3
RACE|Straining toward the prize|Philippians 3
PRIZE|Of the upward call|Philippians 3
CITIZENS|Of heaven|Philippians 3
PEACE|Guards your hearts|Philippians 4
PRAYER|With thanksgiving|Philippians 4
CONTENT|Learned to be in any state|Philippians 4
STRENGTH|I can do all things through Christ who gives me|Philippians 4
`),
bk('col', 'Colossians', `
COLOSSAE|The city Paul wrote to|Colossians 1
IMAGE|Of the invisible God|Colossians 1
FIRSTBORN|Of all creation|Colossians 1
HEAD|Of the body, the church|Colossians 1
FULLNESS|Dwells in Christ|Colossians 1
RECONCILE|To bring us back to God|Colossians 1
CROSS|Where He made peace|Colossians 1
RISEN|Raised with Christ|Colossians 3
CLOTHE|Yourselves with compassion|Colossians 3
COMPASSION|Put it on|Colossians 3
FORGIVE|As the Lord forgave you|Colossians 3
PEACE|Of Christ rule in your hearts|Colossians 3
SONGS|Spiritual ones|Colossians 3
ONESIMUS|The faithful brother|Colossians 4
TYCHICUS|Paul's messenger|Colossians 4
EPAPHRAS|Founded the church there|Colossians 1
LUKE|The beloved physician|Colossians 4
SALT|Let your speech be seasoned with|Colossians 4
`),
bk('1th', '1 Thessalonians', `
THESSALONICA|The city Paul wrote to|1 Thessalonians 1
FAITH|Your work of it|1 Thessalonians 1
HOPE|Your steadfastness of it|1 Thessalonians 1
LOVE|Your labor of it|1 Thessalonians 1
IDOLS|They turned from them|1 Thessalonians 1
SILAS|Traveled with Paul|1 Thessalonians 1
TIMOTHY|Sent to encourage them|1 Thessalonians 3
NURSE|Paul was gentle like one|1 Thessalonians 2
TRUMPET|Of God|1 Thessalonians 4
CLOUDS|We will meet the Lord in them|1 Thessalonians 4
ARCHANGEL|His voice will call|1 Thessalonians 4
THIEF|The day comes like one|1 Thessalonians 5
PRAY|Without ceasing|1 Thessalonians 5
THANKS|In all circumstances|1 Thessalonians 5
REJOICE|Always|1 Thessalonians 5
ENCOURAGE|One another|1 Thessalonians 5
SLEEP|Those who have fallen asleep|1 Thessalonians 4
HELMET|The hope of salvation|1 Thessalonians 5
`),
bk('2th', '2 Thessalonians', `
THESSALONICA|The church in Macedonia|2 Thessalonians 1
SUFFER|They endured persecution|2 Thessalonians 1
FLAMING|Fire when the Lord returns|2 Thessalonians 1
ANGELS|Mighty ones with the Lord|2 Thessalonians 1
REBELLION|Comes first|2 Thessalonians 2
MAN|Of lawlessness|2 Thessalonians 2
TEMPLE|Where he takes his seat|2 Thessalonians 2
TRADITIONS|Hold fast to them|2 Thessalonians 2
LAZY|Idlers who would not work|2 Thessalonians 3
WORK|If anyone will not, let him not eat|2 Thessalonians 3
EAT|If anyone will not work, he shall not|2 Thessalonians 3
BREAD|Eat your own|2 Thessalonians 3
GRACE|Of our Lord Jesus|2 Thessalonians 3
PEACE|The Lord of it|2 Thessalonians 3
STRENGTHEN|Establish you in every good word|2 Thessalonians 2
PRAY|For us|2 Thessalonians 3
LOVE|Direct your hearts to God's|2 Thessalonians 3
`),
bk('1ti', '1 Timothy', `
TIMOTHY|Paul's young protege|1 Timothy 1
EPHESUS|Where he stayed|1 Timothy 1
YOUTH|Let no one despise it|1 Timothy 4
ELDER|An overseer|1 Timothy 3
DEACON|A servant of the church|1 Timothy 3
BISHOP|An overseer|1 Timothy 3
FAITH|Fight the good fight of|1 Timothy 6
FIGHT|The good one of faith|1 Timothy 6
MONEY|The love of it is a root of evil|1 Timothy 6
ROOT|Of all kinds of evil|1 Timothy 6
MEDIATOR|One between God and men|1 Timothy 2
PRAYERS|For all people|1 Timothy 2
KINGS|Pray for them|1 Timothy 2
SCRIPTURE|Devote yourself to its reading|1 Timothy 4
EXAMPLE|Set one in speech and conduct|1 Timothy 4
GIFT|Do not neglect it|1 Timothy 4
WINE|A little for your stomach|1 Timothy 5
PEACE|A quiet life|1 Timothy 2
`),
bk('2ti', '2 Timothy', `
TIMOTHY|Paul's beloved child|2 Timothy 1
LOIS|His grandmother|2 Timothy 1
EUNICE|His mother|2 Timothy 1
FLAME|Fan into ___ the gift of God|2 Timothy 1
SOLDIER|Endure hardship as a good one|2 Timothy 2
ATHLETE|Competes according to rules|2 Timothy 2
FARMER|Works hard and shares the crops|2 Timothy 2
WORKMAN|Not ashamed|2 Timothy 2
SCRIPTURE|God-breathed|2 Timothy 3
BREATHED|God-___|2 Timothy 3
USEFUL|For teaching and training|2 Timothy 3
CROWN|Of righteousness|2 Timothy 4
RACE|I have finished the|2 Timothy 4
COURSE|I have finished the|2 Timothy 4
DEMAS|Loved this present world|2 Timothy 4
MARK|Useful for ministry|2 Timothy 4
CLOAK|Paul left it at Troas|2 Timothy 4
SCROLLS|And parchments Paul wanted|2 Timothy 4
`),
bk('tit', 'Titus', `
TITUS|Paul's co-worker|Titus 1
CRETE|The island where he was left|Titus 1
ELDERS|Appoint them in every town|Titus 1
SOBER|Self-controlled|Titus 2
GRACE|Has appeared, bringing salvation|Titus 2
GOODWORKS|Be zealous for them|Titus 2
WASHING|Of regeneration|Titus 3
RENEWAL|By the Holy Spirit|Titus 3
MERCY|He saved us according to His|Titus 3
HOPE|The blessed one|Titus 2
LIARS|Cretans were called this|Titus 1
BELLIES|Lazy ones|Titus 1
PURE|To the ___ all things are pure|Titus 1
SLAVES|To be submissive|Titus 2
ZENAS|The lawyer|Titus 3
APOLLOS|Help him on his way|Titus 3
NICOPOLIS|Where Paul wanted to winter|Titus 3
`),
bk('phm', 'Philemon', `
PHILEMON|The master who received the letter|Philemon 1
ONESIMUS|The runaway slave|Philemon 1
APPHIA|A sister greeted|Philemon 1
ARCHIPPUS|A fellow soldier|Philemon 1
PAUL|Wrote it from prison|Philemon 1
PRISONER|Paul's status|Philemon 1
COLOSSAE|Where Philemon lived|Philemon 1
SLAVE|Onesimus|Philemon 1
BROTHER|Beloved, no longer a slave|Philemon 1
REFRESH|Paul asked him to ___ his heart|Philemon 1
OWE|Charge it to my account|Philemon 1
ACCOUNT|Charge it to mine|Philemon 1
GUEST|Prepare a room for me|Philemon 1
PRAYERS|Paul hoped to be restored through|Philemon 1
LOVE|Paul appealed on its basis|Philemon 1
USEFUL|Onesimus means|Philemon 1
FRIEND|Welcome him as you would me|Philemon 1
`),
bk('heb', 'Hebrews', `
FAITH|The assurance of things hoped for|Hebrews 11
ABEL|By faith he offered a better sacrifice|Hebrews 11
ENOCH|Taken up and did not die|Hebrews 11
NOAH|Built an ark by faith|Hebrews 11
ABRAHAM|Obeyed and went out|Hebrews 11
SARAH|Considered Him faithful|Hebrews 11
MOSES|Chose to suffer with God's people|Hebrews 11
RAHAB|The prostitute who welcomed spies|Hebrews 11
CLOUD|Of witnesses|Hebrews 12
WITNESSES|A great cloud of them|Hebrews 12
RACE|Run with endurance the one set before us|Hebrews 12
ANCHOR|Hope is one for the soul|Hebrews 6
PRIEST|Our great high one|Hebrews 4
MELCHIZEDEK|A priest without beginning or end|Hebrews 7
SWORD|The word of God is sharper than any two-edged|Hebrews 4
THRONE|Of grace|Hebrews 4
VEIL|Torn, opening the way|Hebrews 10
SABBATH|Rest|Hebrews 4
`),
bk('jas', 'James', `
JAMES|The brother of Jesus|James 1
TRIALS|Count it all joy|James 1
JOY|When you meet trials|James 1
PATIENCE|Steadfastness has its full effect|James 1
WISDOM|Ask God for it|James 1
WAVE|A doubter is like one of the sea|James 1
DOER|Not just a hearer|James 1
MIRROR|The law is like one|James 1
FAITH|Without works is dead|James 2
WORKS|Faith without them is dead|James 2
RAHAB|Justified by works|James 2
TONGUE|A small fire|James 3
FIRE|The tongue is like a|James 3
BIT|Put in horses' mouths|James 3
RUDDER|Steers a great ship|James 3
MIST|Your life is a|James 4
ELIJAH|A man like us who prayed|James 5
OIL|Anoint the sick with|James 5
`),
bk('1pe', '1 Peter', `
PETER|The apostle|1 Peter 1
EXILES|Scattered across Asia|1 Peter 1
HOPE|A living one|1 Peter 1
INHERITANCE|Imperishable and undefiled|1 Peter 1
GOLD|Perishes though refined by fire|1 Peter 1
GRASS|All flesh is like|1 Peter 1
STONE|Living ones built into a house|1 Peter 2
CORNERSTONE|Chosen and precious|1 Peter 2
PRIESTHOOD|A royal one|1 Peter 2
NATION|A holy one|1 Peter 2
SHEPHERD|Christ, the overseer of souls|1 Peter 2
WIVES|Be submissive|1 Peter 3
HUSBANDS|Live with understanding|1 Peter 3
HUMBLE|Clothe yourselves with humility|1 Peter 5
LION|The devil prowls like a roaring one|1 Peter 5
CAST|Your anxieties on Him|1 Peter 5
ANXIETY|Cast it on Him|1 Peter 5
FLOOD|Noah's, in the days of the ark|1 Peter 3
`),
bk('2pe', '2 Peter', `
PETER|A servant and apostle|2 Peter 1
KNOWLEDGE|Add to your virtue|2 Peter 1
VIRTUE|Add knowledge to it|2 Peter 1
SELFCONTROL|Add to knowledge|2 Peter 1
GODLINESS|Added to endurance|2 Peter 1
AFFECTION|Brotherly|2 Peter 1
PROPHECY|Not of private interpretation|2 Peter 1
MOUNTAIN|Where Peter saw His majesty|2 Peter 1
STAR|The morning ___ rises in your hearts|2 Peter 1
FALSE|Teachers who secretly bring heresies|2 Peter 2
NOAH|A herald of righteousness|2 Peter 2
SODOM|Turned to ashes|2 Peter 2
GOMORRAH|Turned to ashes|2 Peter 2
LOT|Rescued, a righteous man|2 Peter 2
SCOFFERS|Will come in the last days|2 Peter 3
THIEF|The day of the Lord comes like one|2 Peter 3
PATIENT|The Lord is not slow, but|2 Peter 3
HEAVENS|New ones and a new earth|2 Peter 3
`),
bk('1jo', '1 John', `
LIGHT|God is|1 John 1
DARKNESS|There is none in Him|1 John 1
CONFESS|Our sins|1 John 1
FORGIVE|He is faithful and just to|1 John 1
ADVOCATE|Jesus Christ the righteous|1 John 2
WORLD|Do not love it|1 John 2
ANTICHRIST|Many have come|1 John 2
LOVE|God is|1 John 4
FEAR|Perfect love casts it out|1 John 4
BROTHER|Whoever hates his is in darkness|1 John 2
BLOOD|Of Jesus cleanses us|1 John 1
WITNESS|Three bear it|1 John 5
WATER|And the blood|1 John 5
SPIRIT|Test the spirits|1 John 4
CHILDREN|Little ones|1 John 2
TRUTH|Walk in it|1 John 1
LIFE|Eternal|1 John 5
`),
bk('2jo', '2 John', `
ELDER|The writer|2 John 1
LADY|The elect one|2 John 1
CHILDREN|Walking in truth|2 John 1
TRUTH|Abides in us forever|2 John 1
LOVE|One another|2 John 1
COMMANDMENT|To love|2 John 1
GRACE|Mercy and peace|2 John 1
MERCY|Be with you|2 John 1
PEACE|From God the Father|2 John 1
DECEIVER|Many have gone out|2 John 1
CHRIST|Who has come in the flesh|2 John 1
FLESH|Jesus came in the|2 John 1
TEACHING|Abide in it|2 John 1
REWARD|Do not lose it|2 John 1
HOUSE|Do not receive him into your|2 John 1
PAPER|Not with it and ink|2 John 1
INK|John did not want to use it|2 John 1
JOY|Made complete|2 John 1
`),
bk('3jo', '3 John', `
ELDER|The writer|3 John 1
GAIUS|The beloved who walked in truth|3 John 1
DIOTREPHES|Loved to be first|3 John 1
DEMETRIUS|Has a good testimony|3 John 1
TRUTH|My children walk in it|3 John 1
HOSPITALITY|Shown to the brothers|3 John 1
STRANGERS|Gaius welcomed them|3 John 1
CHURCH|Diotrephes put people out of it|3 John 1
HEALTH|I pray you are in good|3 John 1
SOUL|It is doing well|3 John 1
JOY|No greater than hearing my children walk in truth|3 John 1
EVIL|Do not imitate it|3 John 1
GOOD|Imitate it|3 John 1
FRIENDS|Greet them by name|3 John 1
PEACE|To you|3 John 1
TESTIMONY|Everyone speaks well of Demetrius|3 John 1
WORTHY|Send them on their journey in a manner|3 John 1
`),
bk('jud', 'Jude', `
JUDE|Brother of James|Jude 1
JAMES|Jude's brother|Jude 1
CONTEND|For the faith|Jude 1
FAITH|Once for all delivered|Jude 1
SODOM|Gave itself to immorality|Jude 1
GOMORRAH|Gave itself to immorality|Jude 1
MICHAEL|The archangel|Jude 1
ARCHANGEL|Michael|Jude 1
CAIN|Whose way they walked|Jude 1
BALAAM|Whose error they rushed into|Jude 1
KORAH|Whose rebellion they shared|Jude 1
ENOCH|Prophesied about them|Jude 1
CLOUDS|Without water|Jude 1
WAVES|Wild ones of the sea|Jude 1
STARS|Wandering|Jude 1
MERCY|Show it to those who doubt|Jude 1
KEEP|Yourselves in the love of God|Jude 1
GLORY|To Him who is able to keep you from stumbling|Jude 1
`)
];

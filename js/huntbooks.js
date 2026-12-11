// Word Hunt campaign: ten books, ten stages each. Words are names, places and key words from each book.
const B = (s) => s.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const [w, clue, ref] = l.split('|'); return { w, clue, ref }; });
import { MORE_BOOKS } from './huntbooks2.js';
const CORE_BOOKS = [
  { id: 'gen', name: 'Genesis', words: B(`
ADAM|The first man|Genesis 2
EVE|The first woman|Genesis 3
EDEN|The garden God planted|Genesis 2
CAIN|Adam and Eve's firstborn|Genesis 4
ABEL|His offering pleased God|Genesis 4
NOAH|Built the ark|Genesis 6
ARK|The boat that saved Noah's family|Genesis 6
FLOOD|Waters covered the earth|Genesis 7
RAINBOW|God's promise in the clouds|Genesis 9
BABEL|The tower that reached for the sky|Genesis 11
ABRAHAM|Father of many nations|Genesis 12
SARAH|Laughed when told she would have a son|Genesis 18
ISAAC|The son of promise|Genesis 21
REBEKAH|Isaac's wife, found at a well|Genesis 24
JACOB|Wrestled with God and was renamed Israel|Genesis 32
ESAU|Sold his birthright for stew|Genesis 25
LEAH|Jacob's first wife|Genesis 29
RACHEL|Jacob's beloved wife|Genesis 29
JOSEPH|Sold by his brothers, then ruled in Egypt|Genesis 41
EGYPT|Where Joseph rose to power|Genesis 41
BENJAMIN|Jacob's youngest son|Genesis 43
SERPENT|It tempted Eve|Genesis 3
`) },
  { id: 'exo', name: 'Exodus', words: B(`
MOSES|Led Israel out of Egypt|Exodus 3
AARON|Moses' brother and first high priest|Exodus 4
MIRIAM|Moses' sister, who led the women in song|Exodus 15
PHARAOH|The king who refused to let Israel go|Exodus 5
EGYPT|The land of slavery|Exodus 1
PLAGUE|One of ten that struck Egypt|Exodus 7
PASSOVER|The night the angel passed over|Exodus 12
BUSH|It burned but was not consumed|Exodus 3
SINAI|The mountain of the law|Exodus 19
MANNA|Bread from heaven|Exodus 16
QUAIL|Birds God sent for meat|Exodus 16
TABLET|What the commandments were written on|Exodus 31
TABERNACLE|God's tent among His people|Exodus 25
STAFF|Moses' shepherd's rod|Exodus 4
HEBREW|What the slaves of Egypt were called|Exodus 2
LAMB|Its blood marked the doorposts|Exodus 12
BRICK|What Israel's slaves had to make|Exodus 5
JETHRO|Moses' father-in-law|Exodus 18
CALF|The golden idol at Sinai|Exodus 32
SEA|It parted for Israel|Exodus 14
`) },
  { id: 'psa', name: 'Psalms', words: B(`
DAVID|The shepherd king who wrote many psalms|Psalm 23
SHEPHERD|The Lord is my ___|Psalm 23
PRAISE|What the psalms call us to give God|Psalm 150
ZION|The hill of the Lord|Psalm 48
HARP|Instrument played in praise|Psalm 33
SONG|A new one is sung to the Lord|Psalm 96
REFUGE|God is our ___ and strength|Psalm 46
ROCK|The Lord is my ___ and my fortress|Psalm 18
PASTURE|Green ones where He makes me lie down|Psalm 23
WATERS|He leads me beside still ___|Psalm 23
VALLEY|The shadow of death one|Psalm 23
CUP|Mine runs over|Psalm 23
LIGHT|A lamp to my feet|Psalm 119
MERCY|Goodness and ___ will follow me|Psalm 23
SHIELD|The Lord is my strength and my ___|Psalm 28
HEART|Create in me a clean one|Psalm 51
THRONE|Where the King sits|Psalm 45
HOPE|Put your ___ in God|Psalm 42
CEDAR|The righteous grow like this tree of Lebanon|Psalm 92
HILLS|I lift my eyes to the ___|Psalm 121
`) },
  { id: 'mat', name: 'Matthew', words: B(`
MAGI|They followed the star|Matthew 2
STAR|It led wise men to Bethlehem|Matthew 2
HEROD|The king who feared a newborn king|Matthew 2
JORDAN|Where Jesus was baptized|Matthew 3
JOHN|The Baptist, a voice in the wilderness|Matthew 3
SERMON|Jesus taught it on a mountain|Matthew 5
SALT|You are the ___ of the earth|Matthew 5
LILIES|Consider how they grow|Matthew 6
PEARL|The merchant sold all to buy one|Matthew 13
SOWER|Went out to sow seed|Matthew 13
TALENT|Money entrusted to servants|Matthew 25
MUSTARD|Faith as small as this seed|Matthew 17
SEED|It fell on four kinds of soil|Matthew 13
PETER|Walked on water, then denied Jesus|Matthew 14
KEYS|Of the kingdom, given to Peter|Matthew 16
ROCK|The wise builder's foundation|Matthew 7
PRAYER|The Lord's was taught on the mount|Matthew 6
TREASURE|Store it up in heaven|Matthew 6
SHEEP|Separated from the goats|Matthew 25
GOAT|Placed on the left in the judgment|Matthew 25
FAITH|The centurion showed great ___|Matthew 8
KINGDOM|Seek first the ___ of God|Matthew 6
`) },
  { id: 'mar', name: 'Mark', words: B(`
JESUS|The Son of God, the good news|Mark 1
LEPER|Healed after saying, if you are willing|Mark 1
JAIRUS|A synagogue leader whose daughter lived|Mark 5
STORM|Jesus calmed it on the lake|Mark 4
WIND|It obeyed Jesus' word|Mark 4
FISHERS|Of men: the first disciples|Mark 1
LEVI|The tax collector who followed Jesus|Mark 2
DEMON|Cast out of the man in the tombs|Mark 5
LEGION|The name of many unclean spirits|Mark 5
SOWER|Parable of the seed on four soils|Mark 4
WIDOW|She gave two small coins|Mark 12
MITES|The coins the widow gave|Mark 12
OLIVES|The mount where Jesus taught about the end|Mark 13
JUDAS|Betrayed Jesus with a kiss|Mark 14
PILATE|The governor who sentenced Jesus|Mark 15
BARABBAS|The prisoner who was set free|Mark 15
CROSS|Where Jesus was crucified|Mark 15
TOMB|It was found empty|Mark 16
BREAD|Five loaves fed thousands|Mark 6
BLIND|Bartimaeus received sight|Mark 10
`) },
  { id: 'luk', name: 'Luke', words: B(`
ANGEL|Told Mary she would have a son|Luke 1
GABRIEL|The angel sent to Mary|Luke 1
MARY|Chosen to be the mother of Jesus|Luke 1
ELIZABETH|Mother of John the Baptist|Luke 1
MANGER|Where the baby was laid|Luke 2
SHEPHERD|They heard the angels sing|Luke 2
SIMEON|Held the child in the temple|Luke 2
ANNA|A prophetess who served in the temple|Luke 2
ZACCHAEUS|The short tax collector in a tree|Luke 19
SAMARITAN|He helped the man beaten on the road|Luke 10
PRODIGAL|The son who came home|Luke 15
LOST|A sheep, a coin and a son were all this|Luke 15
COIN|A woman swept her house to find it|Luke 15
LAZARUS|The beggar at the rich man's gate|Luke 16
MARTHA|Busy serving while Mary listened|Luke 10
EMMAUS|The road where two met the risen Jesus|Luke 24
CENSUS|It brought Joseph to Bethlehem|Luke 2
BETHLEHEM|The town of Jesus' birth|Luke 2
INN|There was no room at the ___|Luke 2
HEROD|The ruler who mocked Jesus|Luke 23
`) },
  { id: 'joh', name: 'John', words: B(`
WORD|In the beginning was the ___|John 1
LIGHT|It shines in the darkness|John 1
LAMB|Behold, the ___ of God|John 1
NICODEMUS|Came to Jesus by night|John 3
WELL|Where Jesus met a woman of Samaria|John 4
WATER|Living ___ that never runs dry|John 4
WINE|What Jesus made at Cana|John 2
CANA|Site of the wedding miracle|John 2
BREAD|I am the ___ of life|John 6
SHEPHERD|I am the good ___|John 10
LAZARUS|Called out of the tomb|John 11
MARTHA|Said, I believe you are the Christ|John 11
THOMAS|Doubted until he saw the wounds|John 20
VINE|I am the true ___|John 15
PHILIP|Said, show us the Father|John 14
ANDREW|Brought his brother to Jesus|John 1
GATE|I am the ___ for the sheep|John 10
TRUTH|The way, the ___ and the life|John 14
SPIRIT|The Comforter Jesus promised|John 14
MAGDALENE|Mary who met the risen Lord in the garden|John 20
PETER|Asked, do you love me, three times|John 21
`) },
  { id: 'act', name: 'Acts', words: B(`
PENTECOST|The Spirit came with wind and fire|Acts 2
FLAME|They appeared above each believer|Acts 2
WIND|A rushing one filled the house|Acts 2
STEPHEN|The first martyr|Acts 7
PHILIP|Explained Isaiah to an Ethiopian|Acts 8
SAUL|The persecutor who met Jesus on the road|Acts 9
DAMASCUS|The road where Saul was struck down|Acts 9
TABITHA|Also called Dorcas, raised to life|Acts 9
CORNELIUS|The centurion who sent for Peter|Acts 10
BARNABAS|The encourager|Acts 11
SILAS|Sang with Paul in prison|Acts 16
TIMOTHY|Paul's young helper|Acts 16
LYDIA|The seller of purple cloth|Acts 16
JAILER|Asked, what must I do to be saved|Acts 16
ATHENS|Paul preached at the Areopagus here|Acts 17
EPHESUS|City of the great temple of Artemis|Acts 19
MALTA|Where Paul was shipwrecked|Acts 28
ROME|Where Paul finally arrived|Acts 28
PAUL|Apostle to the Gentiles|Acts 13
PETER|Healed a lame man at the gate|Acts 3
EUTYCHUS|Fell from a window during a long sermon|Acts 20
`) },
  { id: 'rom', name: 'Romans', words: B(`
GRACE|Unearned favour|Romans 5
FAITH|The just shall live by it|Romans 1
SIN|The wages of it is death|Romans 6
DEATH|Swallowed up by Christ's victory|Romans 6
LIFE|Eternal ___ is a gift|Romans 6
LAW|It shows us our sin|Romans 7
ROME|The city Paul wrote to|Romans 1
ABRAHAM|He believed God, and it was counted as righteousness|Romans 4
ADAM|Through one man sin entered the world|Romans 5
SPIRIT|He helps us in our weakness|Romans 8
HOPE|It does not put us to shame|Romans 5
LOVE|Nothing can separate us from God's ___|Romans 8
GIFT|Eternal life is God's free ___|Romans 6
SAVED|Everyone who calls on the Lord will be ___|Romans 10
OLIVE|A wild branch grafted into this tree|Romans 11
BODY|Present yours as a living sacrifice|Romans 12
SACRIFICE|A living one, holy and pleasing|Romans 12
MERCY|By the ___ of God|Romans 12
PEACE|With God through our Lord Jesus|Romans 5
JUSTIFIED|Declared righteous by faith|Romans 5
GENTILE|Not a Jew|Romans 3
PHOEBE|A servant of the church at Cenchreae|Romans 16
`) },
  { id: 'rev', name: 'Revelation', words: B(`
PATMOS|The island where John saw the vision|Revelation 1
ISLAND|Where John was exiled|Revelation 1
JOHN|The seer who wrote it down|Revelation 1
TRUMPET|Seven angels each sounded one|Revelation 8
SEAL|The Lamb opened seven|Revelation 5
LAMB|Worthy is the ___ who was slain|Revelation 5
THRONE|Surrounded by a rainbow|Revelation 4
CROWN|Faithful until death earns the ___ of life|Revelation 2
DRAGON|The ancient serpent|Revelation 12
BEAST|It rose out of the sea|Revelation 13
BABYLON|The great city that fell|Revelation 18
ALPHA|The first letter, with Omega|Revelation 1
OMEGA|The last letter|Revelation 1
LAMPSTAND|Seven golden ones are the churches|Revelation 1
CHURCH|Seven of them received letters|Revelation 2
EPHESUS|The church that left its first love|Revelation 2
SMYRNA|The suffering church|Revelation 2
SARDIS|The church with a name of being alive|Revelation 3
LAODICEA|Neither hot nor cold|Revelation 3
RIVER|Of the water of life|Revelation 22
TREE|Of life, with leaves for healing the nations|Revelation 22
HORSE|The rider on the white one is called Faithful and True|Revelation 19
ANGEL|Shown to John to give the vision|Revelation 22
`) }
];
export const HUNT_BOOKS = CORE_BOOKS.concat(MORE_BOOKS);
export const HUNT_STAGES = 10;
// Stage recipe: board radius, how many words bend, seconds on the clock
export const STAGE = (n) => { const R = n < 2 ? 2 : n < 7 ? 3 : 4; return { R, bent: [0, 0, 0, .2, .4, .6, .7, .8, .9, 1][n], sec: [60, 70, 90, 100, 110, 120, 130, 150, 160, 170][n] }; };

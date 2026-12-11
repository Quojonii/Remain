// Remain game questions. Every answer is a tap. Each question: game, week (null = whole Bible), level (1 beginner, 2 mature, 3 scholar),
// question, three options, index of the right one, why, and where it's found.
const Q = (g, w, l, q, o, a, why, ref) => ({ g, w, l, q, o, a, why, ref });
export const GAMES = [
  ['Quick and fun', [
    ['quiz', 'Weekly quiz', 'Multiple-choice questions on your readings'],
    ['fillverse', 'Fill the Verse', 'Type the missing words, race the clock'],
    ['wordhunt', 'Word Hunt', 'Trace Bible words across a honeycomb of letters'],
    ['wordwheel', 'Word Wheel', 'Swipe a wheel of letters to fill the crossword'],
    ['race', 'Verse race', 'Tap the next words to build the verse'],
    ['map', 'Map quest', 'Tap where places and journeys belong'],
    ['order', 'Put it in order', 'Tap events into the order they happened'],
    ['whoami', 'Who am I?', 'Guess the Bible character from clues'],
    ['said', 'Who said it?', 'Match famous lines to who said them']]],
  ['Challenging and mature', [
    ['really', 'Is it really in the Bible?', 'What the text actually says, and where'],
    ['context', 'Context detective', 'Book, speaker, audience and situation'],
    ['diff', 'Spot the difference', 'Compare parallel accounts side by side'],
    ['xref', 'Cross-reference hunt', 'Where the New Testament quotes the Old'],
    ['thread', 'Follow the thread', 'Trace a theme through Scripture'],
    ['prophecy', 'Prophecy and fulfilment', 'Match each promise to its fulfilment'],
    ['timeline', 'Kings and prophets timeline', 'Place kings, prophets and empires'],
    ['route', 'Map strategist', 'Routes and distances on the ancient map'],
    ['word', 'Word study', 'Hebrew and Greek words and their meaning'],
    ['recall', 'Whole-passage recall', 'Build a whole passage phrase by phrase']]],
  ['Discuss together (no scores)', [
    ['case', 'Real-life case', 'Pick the passage for a real situation, then talk', true],
    ['hard', 'Hard questions', 'See how the group answered, then discuss', true]]]
];
export const MATURE = ['really', 'context', 'diff', 'xref', 'thread', 'prophecy', 'timeline', 'route', 'word', 'recall'];

export const QUESTIONS = [
  // Weekly quiz
  Q('quiz', 'w-john-1', 1, 'Where did Jesus turn water into wine?', ['Cana in Galilee', 'Capernaum', 'Bethany'], 0, 'At a wedding in Cana, Jesus did the first of His signs, and His disciples believed in Him.', 'John 2:1-11'),
  Q('quiz', 'w-john-1', 1, 'How many stone water jars did the servants fill?', ['Four', 'Six', 'Twelve'], 1, 'Six stone jars stood there for Jewish washing, each holding twenty to thirty gallons.', 'John 2:6'),
  Q('quiz', 'w-john-1', 1, 'How long had the man at the pool of Bethesda been ill?', ['12 years', '38 years', '40 years'], 1, 'He had been an invalid for thirty-eight years when Jesus told him to pick up his mat and walk.', 'John 5:5'),
  Q('quiz', 'w-john-1', 2, 'What did Jesus tell Nicodemus a person must be to see the kingdom of God?', ['Born again', 'Baptised by John', 'A son of Abraham'], 0, 'Jesus said no one can see the kingdom of God unless they are born again, born of water and the Spirit.', 'John 3:3-5'),
  Q('quiz', 'w-john-2', 1, 'Whom did Jesus raise from the dead in Bethany?', ['Lazarus', 'Jairus’s daughter', 'The widow’s son'], 0, 'Jesus called, “Lazarus, come out!” and the man who had been dead four days came out.', 'John 11:43-44'),
  Q('quiz', 'w-john-2', 1, 'How did Jesus heal the man born blind?', ['Mud on his eyes, then washing in Siloam', 'Oil poured on his head', 'Water from the Jordan'], 0, 'Jesus spat on the ground, made mud, put it on the man’s eyes and told him to wash in the Pool of Siloam.', 'John 9:6-7'),
  Q('quiz', 'w-john-2', 1, 'What did Jesus do at the last supper to show His disciples how to serve?', ['Washed their feet', 'Gave each of them a coin', 'Anointed their heads'], 0, 'Jesus wrapped a towel around Himself and washed their feet, then told them to do the same for one another.', 'John 13:4-15'),
  Q('quiz', 'w-john-3', 1, 'Jesus said, “I am the true vine.” Who did He say is the gardener?', ['My Father', 'Peter', 'The prophets'], 0, '“I am the true vine, and My Father is the keeper of the vineyard.”', 'John 15:1'),
  Q('quiz', 'w-john-3', 1, 'Who was the first to see the risen Jesus in John’s Gospel?', ['Mary Magdalene', 'Peter', 'Thomas'], 0, 'Mary Magdalene stayed at the tomb weeping, and Jesus spoke her name.', 'John 20:14-16'),
  Q('quiz', 'w-john-3', 1, 'How many times did Jesus ask Peter, “Do you love Me?”', ['Twice', 'Three times', 'Seven times'], 1, 'Three times, matching Peter’s three denials, Jesus asked and then said, “Feed My sheep.”', 'John 21:15-17'),
  Q('quiz', 'y-1', 1, 'On which day did God rest?', ['The sixth', 'The seventh', 'The first'], 1, 'God finished His work and rested on the seventh day, and blessed it.', 'Genesis 2:2-3'),
  Q('quiz', 'y-1', 1, 'Which tree were Adam and Eve told not to eat from?', ['The tree of the knowledge of good and evil', 'The tree of life', 'The olive tree'], 0, 'God said they could eat from any tree except the tree of the knowledge of good and evil.', 'Genesis 2:16-17'),
  Q('quiz', 'y-1', 1, 'What did Cain do to his brother Abel?', ['Killed him in the field', 'Sold him to traders', 'Sent him away east'], 0, 'Cain attacked his brother Abel in the field and killed him.', 'Genesis 4:8'),
  Q('quiz', 'y-1', 2, 'Who “walked with God, and then he was no more, because God took him away”?', ['Enoch', 'Methuselah', 'Seth'], 0, 'Enoch walked faithfully with God, and God took him.', 'Genesis 5:24'),
  Q('quiz', 'y-2', 1, 'Why did God send the flood?', ['The earth was full of violence', 'People built a tower', 'People worshipped the sun'], 0, 'God saw that the earth was corrupt and filled with violence.', 'Genesis 6:11-13'),
  Q('quiz', 'y-2', 1, 'What did the dove bring back to Noah?', ['A freshly plucked olive leaf', 'A fig', 'A small stone'], 0, 'The dove returned in the evening with a freshly plucked olive leaf, so Noah knew the waters had gone down.', 'Genesis 8:11'),
  Q('quiz', 'y-2', 1, 'Where did the ark come to rest?', ['The mountains of Ararat', 'Mount Sinai', 'Mount Zion'], 0, 'On the seventeenth day of the seventh month, the ark rested on the mountains of Ararat.', 'Genesis 8:4'),
  Q('quiz', 'y-3', 1, 'Why did the people at Babel build their tower?', ['To make a name for themselves', 'To escape another flood', 'To worship the moon'], 0, '“Let us make a name for ourselves, so we will not be scattered.” God confused their language and scattered them.', 'Genesis 11:4-9'),
  Q('quiz', 'y-3', 1, 'Where did Terah’s family settle on the way to Canaan?', ['Haran', 'Ur', 'Egypt'], 0, 'They set out from Ur for Canaan, but when they came to Haran they settled there.', 'Genesis 11:31'),
  Q('quiz', 'y-3', 2, 'How old was Abram when he left Haran?', ['75', '99', '40'], 0, 'Abram was seventy-five years old when he left Haran, as the Lord had told him.', 'Genesis 12:4'),
  Q('quiz', 'y-4', 1, 'Where did Lot choose to live?', ['Near Sodom in the Jordan plain', 'In Hebron', 'In Egypt'], 0, 'Lot chose the well-watered plain of the Jordan and pitched his tent toward Sodom.', 'Genesis 13:10-12'),
  Q('quiz', 'y-4', 1, 'Who brought out bread and wine and blessed Abram?', ['Melchizedek', 'Pharaoh', 'Lot'], 0, 'Melchizedek, king of Salem and priest of God Most High, blessed Abram.', 'Genesis 14:18-19'),
  Q('quiz', 'y-4', 1, 'What did God tell Abram to count, to picture his descendants?', ['The stars', 'His sheep', 'The sand of Egypt'], 0, '“Look up at the sky and count the stars, if you can. So shall your offspring be.”', 'Genesis 15:5'),
  Q('quiz', 'y-5', 1, 'What new name did God give Abram?', ['Abraham', 'Israel', 'Isaac'], 0, '“No longer will you be called Abram, but your name will be Abraham, for I have made you a father of many nations.”', 'Genesis 17:5'),
  Q('quiz', 'y-5', 1, 'Why did Sarah laugh to herself?', ['She heard she would have a son in her old age', 'One of the visitors told a joke', 'She saw Lot running'], 0, 'Sarah was listening at the tent door and laughed at the promise of a son. “Is anything too hard for the Lord?”', 'Genesis 18:10-14'),
  Q('quiz', 'y-5', 1, 'What happened to Lot’s wife?', ['She looked back and became a pillar of salt', 'She stayed in Zoar', 'She went back to Haran'], 0, 'Lot’s wife looked back, and she became a pillar of salt.', 'Genesis 19:26'),
  Q('quiz', 'y-6', 1, 'What did God provide in place of Isaac?', ['A ram caught in a thicket', 'A lamb from Abraham’s flock', 'A dove'], 0, 'Abraham looked up and saw a ram caught by its horns, and offered it instead of his son.', 'Genesis 22:13'),
  Q('quiz', 'y-6', 1, 'Where did Abraham bury Sarah?', ['The cave of Machpelah', 'Bethel', 'Beersheba'], 0, 'Abraham bought the field and cave of Machpelah near Mamre and buried Sarah there.', 'Genesis 23:19'),
  Q('quiz', 'y-6', 1, 'How did Abraham’s servant know Rebekah was the one?', ['She offered water for him and his camels', 'She wore a gold ring', 'An angel pointed to her'], 0, 'He prayed for a sign, and before he finished praying Rebekah came and offered to water his camels too.', 'Genesis 24:14-19'),

  // Who said it?
  Q('said', 'w-john-1', 1, '“Look, the Lamb of God, who takes away the sin of the world!”', ['John the Baptist', 'Peter', 'Andrew'], 0, 'John the Baptist said this when he saw Jesus coming toward him.', 'John 1:29'),
  Q('said', 'w-john-1', 1, '“Can anything good come out of Nazareth?”', ['Nathanael', 'Philip', 'Nicodemus'], 0, 'Nathanael asked this when Philip told him about Jesus of Nazareth. Philip answered, “Come and see.”', 'John 1:45-46'),
  Q('said', 'w-john-1', 1, '“Sir, give me this water, so that I will not get thirsty.”', ['The Samaritan woman', 'Nicodemus', 'Martha'], 0, 'The woman at the well asked for the living water Jesus offered.', 'John 4:15'),
  Q('said', 'w-john-2', 1, '“I am the resurrection and the life.”', ['Jesus', 'Martha', 'Lazarus'], 0, 'Jesus said this to Martha before raising her brother Lazarus.', 'John 11:25'),
  Q('said', 'w-john-2', 1, '“One thing I do know: I was blind, but now I see!”', ['The man born blind', 'Bartimaeus', 'Lazarus'], 0, 'The healed man said this to the Pharisees who were questioning him.', 'John 9:25'),
  Q('said', 'w-john-3', 1, '“My Lord and my God!”', ['Thomas', 'Peter', 'Mary Magdalene'], 0, 'Thomas said this when the risen Jesus showed him His hands and side.', 'John 20:28'),
  Q('said', 'w-john-3', 1, '“What is truth?”', ['Pilate', 'Caiaphas', 'Herod'], 0, 'Pilate asked this after Jesus said He came to testify to the truth.', 'John 18:38'),
  Q('said', 'y-1', 1, '“Am I my brother’s keeper?”', ['Cain', 'Abel', 'Adam'], 0, 'Cain answered God this way when asked where Abel was.', 'Genesis 4:9'),
  Q('said', 'y-1', 1, '“The woman You gave me, she gave me fruit from the tree, and I ate it.”', ['Adam', 'Eve', 'The serpent'], 0, 'Adam blamed Eve, and Eve blamed the serpent.', 'Genesis 3:12-13'),
  Q('said', 'y-4', 1, '“You are the God who sees me.”', ['Hagar', 'Sarai', 'Rebekah'], 0, 'Hagar gave this name to the Lord who spoke to her in the desert.', 'Genesis 16:13'),
  Q('said', 'y-5', 2, '“Will not the Judge of all the earth do what is right?”', ['Abraham', 'Lot', 'Melchizedek'], 0, 'Abraham pleaded with the Lord for Sodom.', 'Genesis 18:25'),
  Q('said', 'y-6', 1, '“The fire and the wood are here, but where is the lamb?”', ['Isaac', 'Ishmael', 'Abraham’s servant'], 0, 'Isaac asked his father this on the way up the mountain.', 'Genesis 22:7'),
  Q('said', 'y-6', 1, '“God Himself will provide the lamb.”', ['Abraham', 'Isaac', 'The angel of the Lord'], 0, 'Abraham answered Isaac with these words of faith.', 'Genesis 22:8'),

  // Who am I?
  Q('whoami', 'w-john-1', 1, 'I came to Jesus at night with questions. Later I helped bury Him.', ['Nicodemus', 'Joseph of Arimathea', 'Zacchaeus'], 0, 'Nicodemus visited Jesus at night and later brought spices for His burial.', 'John 3:1-2; 19:39'),
  Q('whoami', 'w-john-1', 1, 'I was Simon Peter’s brother, and I brought him to Jesus.', ['Andrew', 'James', 'Philip'], 0, 'Andrew first found his brother Simon and said, “We have found the Messiah.”', 'John 1:40-42'),
  Q('whoami', 'w-john-2', 2, 'My brother died. Six days before the Passover I poured perfume on Jesus’ feet and wiped them with my hair.', ['Mary of Bethany', 'Martha', 'Mary Magdalene'], 0, 'Mary, the sister of Martha and Lazarus, anointed Jesus’ feet at Bethany.', 'John 12:1-3'),
  Q('whoami', 'w-john-3', 1, 'I said I would not believe unless I touched His wounds.', ['Thomas', 'Philip', 'Nathanael'], 0, 'Thomas was not with the others when Jesus first appeared.', 'John 20:24-25'),
  Q('whoami', 'w-john-3', 1, 'I denied knowing Jesus three times, and He restored me by the sea.', ['Peter', 'Judas', 'John'], 0, 'Peter denied Jesus in the high priest’s courtyard and was restored after the resurrection.', 'John 18:15-27; 21:15-19'),
  Q('whoami', 'y-1', 1, 'I lived longer than anyone else in the Bible: 969 years.', ['Methuselah', 'Adam', 'Noah'], 0, 'Methuselah lived 969 years.', 'Genesis 5:27'),
  Q('whoami', 'y-2', 1, 'I was a righteous man who walked faithfully with God, and I built an ark.', ['Noah', 'Enoch', 'Lamech'], 0, 'Noah was righteous and blameless among the people of his time.', 'Genesis 6:9-14'),
  Q('whoami', 'y-4', 2, 'I was king of Salem and priest of God Most High.', ['Melchizedek', 'Abimelech', 'Pharaoh'], 0, 'Melchizedek met Abram after the battle with the kings.', 'Genesis 14:18'),
  Q('whoami', 'y-4', 1, 'I was Sarai’s Egyptian servant, and I ran away into the desert.', ['Hagar', 'Keturah', 'Rebekah'], 0, 'Hagar fled from Sarai and met the angel of the Lord by a spring.', 'Genesis 16:1-7'),
  Q('whoami', 'y-6', 1, 'I came to the well with my jar and watered a stranger’s camels.', ['Rebekah', 'Rachel', 'Leah'], 0, 'Rebekah watered the camels of Abraham’s servant and became Isaac’s wife.', 'Genesis 24:15-20'),

  // Is it really in the Bible?
  Q('really', 'y-2', 2, '“God told Noah to take two of every animal onto the ark.”', ['Yes. Two of every animal.', 'Not quite. Seven pairs of some animals and birds.', 'Not quite. Only the birds came in pairs.'], 1, 'God first said two of every kind, then seven pairs of every clean animal and every kind of bird. The extra clean animals were used for Noah’s offering after the flood.', 'Genesis 6:19-20; 7:2-3; 8:20'),
  Q('really', 'y-2', 2, '“Noah shut the door of the ark once everyone was inside.”', ['Yes. Noah closed it.', 'Not quite. The Lord shut him in.', 'Not quite. His sons closed it.'], 1, 'Once Noah’s family and the animals were inside, it was God who closed the door. The rescue was His work.', 'Genesis 7:16'),
  Q('really', 'y-2', 2, '“The flood waters covered the earth for 40 days.”', ['Yes. Forty days.', 'Not quite. Rain for 40 days, waters for 150.', 'Not quite. It was seven days.'], 1, 'The rain fell for 40 days and nights, but the waters stayed on the earth for 150 days before they began to go down.', 'Genesis 7:12, 24; 8:3'),
  Q('really', 'y-2', 2, '“The first bird Noah sent out was a dove.”', ['Yes. A dove went first.', 'Not quite. A raven went first.', 'Not quite. He never sent birds.'], 1, 'Noah first sent out a raven, which kept flying back and forth. Then he sent the dove, which later returned with an olive leaf.', 'Genesis 8:6-11'),
  Q('really', 'y-2', 1, '“God gave the rainbow as the sign of His covenant with Noah.”', ['Yes. The rainbow is the sign.', 'Not quite. The sign was the olive branch.', 'Not quite. The sign was the altar.'], 0, 'God set His bow in the clouds as the sign of His promise never again to destroy all life with a flood.', 'Genesis 9:12-17'),
  Q('really', 'y-1', 1, '“Eve ate an apple.”', ['Yes. It was an apple.', 'Not quite. The Bible just says fruit.', 'Not quite. It was a fig.'], 1, 'Genesis only says “fruit” from the tree of the knowledge of good and evil. The apple comes from later art and tradition.', 'Genesis 3:6'),
  Q('really', 'y-1', 1, '“God formed man from the dust of the ground.”', ['Yes. From the dust of the ground.', 'Not quite. From a rib.', 'Not quite. From the sea.'], 0, 'God formed the man from the dust of the ground and breathed into his nostrils the breath of life. The rib is how the woman was made.', 'Genesis 2:7, 21-22'),
  Q('really', 'w-john-1', 2, '“John’s Gospel tells how Jesus was born in a stable.”', ['Yes. In a stable.', 'Not quite. John tells no birth story.', 'Not quite. John says it was the temple.'], 1, 'John starts before creation and says the Word became flesh, but tells no birth story. Luke records the manger.', 'John 1:1-14; Luke 2:7'),
  Q('really', 'w-john-2', 1, '“Jesus wept.”', ['Yes. At Lazarus’s tomb.', 'Not quite. That line is in the Psalms.', 'Not quite. It isn’t in the Bible.'], 0, 'At Lazarus’s tomb, seeing Mary and the others weeping, Jesus wept.', 'John 11:35'),
  Q('really', 'y-3', 2, '“God told Abram exactly where he was going before he set out.”', ['Yes. He was told the destination.', 'Not quite. He went without knowing where.', 'Not quite. He was told to go to Egypt.'], 1, 'God said, “Go to the land I will show you.” Hebrews says Abraham went out, not knowing where he was going.', 'Genesis 12:1; Hebrews 11:8'),
  Q('really', 'y-5', 2, '“The three visitors at Mamre ate the meal Abraham prepared.”', ['Yes. They ate.', 'Not quite. They refused food.', 'Not quite. Only Abraham ate.'], 0, 'Abraham stood by them under the tree while they ate.', 'Genesis 18:8'),
  Q('really', 'y-6', 3, '“The Bible says Isaac was a small child when Abraham took him to Moriah.”', ['Yes. A small child.', 'Not quite. His age isn’t given, and he carried the wood.', 'Not quite. He was 40.'], 1, 'Genesis does not give Isaac’s age here, but he was old enough to carry the wood for the offering up the mountain.', 'Genesis 22:6'),

  // Map quest
  Q('map', 'w-john-1', 1, 'Where did Jesus meet the woman at the well?', ['Sychar in Samaria', 'Jericho', 'Nazareth'], 0, 'Jesus came to a town in Samaria called Sychar, where Jacob’s well was.', 'John 4:5-6'),
  Q('map', 'w-john-2', 1, 'Lazarus, Martha and Mary lived in which village near Jerusalem?', ['Bethany', 'Bethlehem', 'Emmaus'], 0, 'Bethany was less than two miles from Jerusalem.', 'John 11:1, 18'),
  Q('map', 'y-2', 2, 'The ark rested on the mountains of Ararat. Which modern country are they in?', ['Türkiye', 'Egypt', 'Greece'], 0, 'The region of Ararat lies in eastern Türkiye, near Armenia and Iran.', 'Genesis 8:4'),
  Q('map', 'y-3', 1, 'Abram’s family came from which city?', ['Ur of the Chaldeans', 'Jericho', 'Damascus'], 0, 'Terah took Abram, Sarai and Lot and set out from Ur of the Chaldeans.', 'Genesis 11:31'),
  Q('map', 'y-3', 2, 'Where did God appear to Abram and Abram build his first altar in Canaan?', ['Shechem', 'Hebron', 'Beersheba'], 0, 'At the great tree of Moreh at Shechem the Lord appeared to Abram, and he built an altar there.', 'Genesis 12:6-7'),
  Q('map', 'y-4', 1, 'Abram settled by the great trees of Mamre. Which town is that near?', ['Hebron', 'Shechem', 'Bethel'], 0, 'Abram moved his tents and settled by the oaks of Mamre at Hebron.', 'Genesis 13:18'),
  Q('map', 'y-6', 1, 'In which region was Abraham told to offer Isaac?', ['The land of Moriah', 'Sinai', 'Mount Carmel'], 0, '“Go to the region of Moriah and sacrifice him there on one of the mountains I will show you.”', 'Genesis 22:2'),
  Q('map', 'y-1', 2, 'Genesis names four rivers flowing from Eden. Which two are still known today?', ['The Tigris and the Euphrates', 'The Nile and the Jordan', 'The Danube and the Rhine'], 0, 'The third river is the Tigris and the fourth the Euphrates. Both flow through modern Iraq.', 'Genesis 2:14'),

  // Put it in order
  Q('order', 'y-2', 1, 'When Noah came out of the ark, what did he do first?', ['Built an altar to the Lord', 'Planted a vineyard', 'Sent out a raven'], 0, 'Noah built an altar and offered burnt offerings. The raven had been sent earlier; the vineyard came later.', 'Genesis 8:20; 9:20'),
  Q('order', 'y-1', 1, 'In Genesis 1, which came first?', ['Light', 'The sun', 'Plants'], 0, 'Light came on the first day, plants on the third, and the sun on the fourth.', 'Genesis 1:3, 11, 16'),
  Q('order', 'y-3', 1, 'Which of these happened first?', ['The tower of Babel', 'The call of Abram', 'The flood'], 2, 'The flood (Genesis 7), then Babel (Genesis 11), then Abram’s call (Genesis 12).', 'Genesis 7; 11; 12'),
  Q('order', 'w-john-1', 1, 'Which sign did Jesus do first?', ['Turning water into wine', 'Feeding the 5,000', 'Walking on water'], 0, 'John calls the wine at Cana “the first of His signs”.', 'John 2:11'),
  Q('order', 'w-john-3', 2, 'After the resurrection, which comes last in John’s Gospel?', ['Breakfast by the sea with Peter', 'Jesus appearing to Thomas', 'Jesus appearing to Mary'], 0, 'Mary first (John 20:16), then Thomas a week later (20:26), then breakfast by the sea (21).', 'John 20-21'),
  Q('order', 'y-5', 1, 'Which came first?', ['Abram was renamed Abraham', 'Isaac was born', 'Sodom was destroyed'], 0, 'The new name and covenant (Genesis 17), then Sodom (19), then Isaac’s birth (21).', 'Genesis 17; 19; 21'),
  Q('order', 'y-6', 1, 'Which happened first?', ['Sarah died', 'Isaac married Rebekah', 'Abraham offered Isaac'], 2, 'Moriah (Genesis 22), then Sarah’s death (23), then Isaac and Rebekah (24).', 'Genesis 22-24'),
  Q('order', 'w-john-2', 1, 'Which happened first?', ['Jesus raised Lazarus', 'Jesus washed the disciples’ feet', 'Jesus was arrested'], 0, 'Lazarus (John 11), the foot washing (13), then the arrest (18).', 'John 11; 13; 18'),

  // Context detective
  Q('context', 'w-john-1', 2, 'In John 3:16, who is Jesus speaking to?', ['Nicodemus', 'The Samaritan woman', 'His disciples'], 0, 'John 3:16 comes in Jesus’ night conversation with Nicodemus, a Pharisee.', 'John 3:1-16'),
  Q('context', 'w-john-3', 2, 'Jesus said, “I am the way, the truth and the life.” What had Thomas just asked?', ['“How can we know the way?”', '“Who will betray You?”', '“When will You return?”'], 0, 'Thomas said, “Lord, we don’t know where You are going, so how can we know the way?”', 'John 14:5-6'),
  Q('context', 'y-2', 2, 'In 1 Peter 3, what does Peter compare the flood waters to?', ['Baptism', 'The Red Sea', 'The Lord’s Supper'], 0, 'The flood pictures baptism, which now saves you through the resurrection of Jesus Christ.', '1 Peter 3:20-21'),
  Q('context', 'y-3', 2, 'Galatians 3 uses Abraham to show that people are made right with God by…', ['Faith', 'Circumcision', 'Keeping the law'], 0, '“Abraham believed God, and it was credited to him as righteousness.” Those who have faith are children of Abraham.', 'Galatians 3:6-9'),
  Q('context', 'y-4', 3, 'Why does Hebrews 7 talk about Melchizedek?', ['He pictures Jesus as a priest forever', 'He built the first temple', 'He was Abraham’s father'], 0, 'Melchizedek, with no recorded beginning or end, resembles the Son of God, a priest forever.', 'Hebrews 7:1-3, 17'),
  Q('context', 'y-5', 2, 'In Luke 17, Jesus mentions Lot’s wife as a warning about…', ['Looking back when His day comes', 'Marrying foreigners', 'Building cities'], 0, '“Remember Lot’s wife! Whoever tries to keep their life will lose it.”', 'Luke 17:28-33'),
  Q('context', 'w-john-2', 3, 'Jesus said “I am the light of the world” around which festival?', ['The Feast of Tabernacles', 'Passover', 'Pentecost'], 0, 'John 7 sets the scene at the Feast of Tabernacles, when great lamps were lit in the temple courts.', 'John 7:2; 8:12'),
  Q('context', 'y-1', 2, 'Romans 5:12-21 compares Adam with…', ['Christ', 'Moses', 'Abraham'], 0, 'Sin came through one man, Adam; grace and life come through one man, Jesus Christ.', 'Romans 5:12-21'),

  // Spot the difference
  Q('diff', 'w-john-1', 2, 'John begins, “In the beginning was the Word.” How does Matthew begin?', ['With Jesus’ family line', 'With John the Baptist in the desert', 'With the wedding at Cana'], 0, 'Matthew opens with the genealogy of Jesus the Messiah, the son of David, the son of Abraham.', 'Matthew 1:1; John 1:1'),
  Q('diff', 'w-john-1', 3, 'In the feeding of the 5,000, which detail is only in John?', ['A boy had five barley loaves and two fish', 'Twelve baskets were left over', 'Jesus gave thanks'], 0, 'All four Gospels tell this story, but only John mentions the boy and the barley loaves.', 'John 6:9'),
  Q('diff', 'y-1', 2, 'Genesis 1 and 2 both describe creation. What does Genesis 2 focus on?', ['The making of man and woman in the garden', 'The seven days in order', 'The stars and the sea'], 0, 'Genesis 1 gives the seven days; Genesis 2 zooms in on Adam, the garden and Eve.', 'Genesis 2:4-25'),
  Q('diff', 'y-2', 2, 'Genesis 6 says two of every kind. What does Genesis 7 add?', ['Seven pairs of clean animals and birds', 'Only fish', 'No animals at all'], 0, 'The extra clean animals were for sacrifice after the flood.', 'Genesis 6:19; 7:2-3'),
  Q('diff', 'w-john-3', 2, 'In John, what does Jesus say just before He dies?', ['“It is finished.”', '“Father, into Your hands I commit My spirit.”', '“My God, why have You forsaken Me?”'], 0, 'John records “It is finished.” Luke records “Father, into Your hands”; Matthew and Mark record “My God, why…?”', 'John 19:30'),

  // Cross-reference hunt
  Q('xref', 'y-3', 2, 'Acts 2 reverses Babel. What happened at Pentecost?', ['People heard the gospel in their own languages', 'A tower fell', 'Everyone began speaking Hebrew'], 0, 'At Babel languages divided people; at Pentecost each heard the apostles speaking in their own language.', 'Acts 2:6; Genesis 11:7'),
  Q('xref', 'y-6', 2, 'John the Baptist’s words “the Lamb of God” echo which promise in Genesis?', ['“God Himself will provide the lamb”', '“Let there be light”', '“Be fruitful and multiply”'], 0, 'On Moriah Abraham said God would provide the lamb. John points to Jesus as that Lamb.', 'John 1:29; Genesis 22:8'),
  Q('xref', 'y-4', 2, 'Paul quotes Genesis 15:6 in Romans 4. What does it say?', ['Abram believed the Lord, and it was credited to him as righteousness', 'Abram obeyed and was blessed', 'Abram built an altar and was saved'], 0, 'Paul uses this verse to show that Abraham was made right with God by faith, before circumcision.', 'Romans 4:3; Genesis 15:6'),
  Q('xref', 'y-1', 1, 'Psalm 8 asks, “What is man that You are mindful of him?” Which chapter does it echo?', ['Genesis 1', 'Genesis 11', 'Genesis 22'], 0, 'Psalm 8 celebrates humans made a little lower than the angels and given rule over creation, as in Genesis 1.', 'Psalm 8:4-8; Genesis 1:26-28'),
  Q('xref', 'w-john-1', 1, 'John 1:1, “In the beginning”, deliberately echoes which verse?', ['Genesis 1:1', 'Psalm 23:1', 'Exodus 3:14'], 0, 'John opens his Gospel with the same words as the Bible’s first verse.', 'John 1:1; Genesis 1:1'),
  Q('xref', 'y-2', 1, 'Jesus compared the days before He returns to the days of…', ['Noah', 'Babel', 'Moses'], 0, 'People were eating, drinking and marrying until the flood came, and it will be like that when the Son of Man returns.', 'Luke 17:26-27'),
  Q('xref', 'w-john-2', 2, 'Jesus as the good shepherd in John 10 echoes which psalm?', ['Psalm 23', 'Psalm 1', 'Psalm 150'], 0, '“The Lord is my shepherd.” Jesus says, “I am the good shepherd.”', 'John 10:11; Psalm 23:1'),
  Q('xref', 'y-5', 2, 'Hebrews 11:12 says Abraham’s descendants became as many as…', ['The stars and the sand on the seashore', 'The trees of Lebanon', 'The fish of the sea'], 0, 'Hebrews picks up both pictures God used in His promises to Abraham.', 'Hebrews 11:12; Genesis 22:17'),

  // Follow the thread
  Q('thread', 'y-6', 2, 'Thread: God provides a sacrifice. Which comes first in the Bible?', ['The ram on Moriah', 'The Passover lamb', 'John’s “Lamb of God”'], 0, 'Genesis 22, then Exodus 12, then John 1: one thread pointing to Jesus.', 'Genesis 22:13'),
  Q('thread', 'w-john-1', 1, 'Thread: water. What does Jesus offer the Samaritan woman?', ['Living water', 'Wine', 'Holy oil'], 0, '“Whoever drinks the water I give them will never thirst.”', 'John 4:10-14'),
  Q('thread', 'y-2', 2, 'Thread: rescue through water. Which story belongs with Noah?', ['Crossing the Red Sea', 'The tower of Babel', 'Abraham at Mamre'], 0, 'Paul links the Red Sea with baptism, as Peter does the flood.', '1 Corinthians 10:1-2; 1 Peter 3:20-21'),
  Q('thread', 'y-1', 3, 'Thread: rest. God rested on the seventh day. Hebrews says believers can still…', ['Enter God’s rest', 'Earn God’s rest', 'Never rest'], 0, '“There remains a Sabbath rest for the people of God.”', 'Hebrews 4:9-10'),
  Q('thread', 'y-4', 2, 'Thread: faith that waits. Who does Hebrews 11 say died in faith without receiving the promises?', ['Abraham and the patriarchs', 'Pharaoh', 'Cain'], 0, 'They saw the promises from a distance and welcomed them.', 'Hebrews 11:13'),
  Q('thread', 'w-john-2', 2, 'Thread: light. Which verse begins this thread?', ['“Let there be light” (Genesis 1:3)', '“I am the light of the world”', '“The city does not need the sun”'], 0, 'The thread runs from Genesis 1 through Jesus (John 8:12) to the new creation (Revelation 21:23).', 'Genesis 1:3'),

  // Prophecy and fulfilment
  Q('prophecy', 'y-1', 2, 'God told the serpent that the woman’s offspring would…', ['Crush your head', 'Rule over Egypt', 'Build a great city'], 0, 'Christians have long read this as the first promise of Christ’s victory over evil.', 'Genesis 3:15'),
  Q('prophecy', 'y-3', 2, 'God promised that all peoples would be blessed through Abram. Where does Paul say this comes true?', ['The gospel reaching the nations through Christ', 'Solomon’s temple', 'The Exodus'], 0, 'Scripture “announced the gospel in advance to Abraham”. The blessing comes to the nations in Christ.', 'Galatians 3:8, 14'),
  Q('prophecy', 'w-john-3', 2, 'When soldiers cast lots for Jesus’ clothes, John says it fulfilled…', ['Psalm 22:18', 'Isaiah 53:5', 'Genesis 3:15'], 0, '“They divided My garments among them and cast lots for My clothing.”', 'John 19:24'),
  Q('prophecy', 'w-john-3', 3, 'None of Jesus’ bones were broken. This fulfilled Scripture about…', ['The Passover lamb', 'Jonah', 'David’s crown'], 0, 'The Passover lamb’s bones were not to be broken.', 'John 19:36; Exodus 12:46'),
  Q('prophecy', 'y-5', 1, 'God promised Sarah a son “at the appointed time next year”. What happened?', ['Isaac was born at the time God said', 'It took ten more years', 'Ishmael was the son meant'], 0, 'Sarah bore Abraham a son in his old age, at the very time God had promised.', 'Genesis 18:14; 21:2'),
  Q('prophecy', 'w-john-2', 2, 'Jesus rode into Jerusalem on a young donkey. John says this fulfilled…', ['Zechariah 9:9', 'Psalm 1', 'Daniel 7'], 0, '“Do not be afraid, Daughter Zion; see, your king is coming, seated on a donkey’s colt.”', 'John 12:14-15'),

  // Kings and prophets timeline (later in the story)
  Q('timeline', null, 1, 'Who was Israel’s first king?', ['Saul', 'David', 'Solomon'], 0, 'Samuel anointed Saul as the first king of Israel.', '1 Samuel 10:1'),
  Q('timeline', null, 1, 'Which king built the first temple in Jerusalem?', ['Solomon', 'David', 'Hezekiah'], 0, 'David planned it; Solomon built it.', '1 Kings 6:1'),
  Q('timeline', null, 2, 'Which empire took Judah into exile, destroying Jerusalem in 586 BC?', ['Babylon', 'Assyria', 'Rome'], 0, 'Nebuchadnezzar of Babylon burned the temple and took the people captive.', '2 Kings 25:8-11'),
  Q('timeline', null, 1, 'Which of these lived first?', ['Abraham', 'Moses', 'David'], 0, 'Abraham, then Moses several centuries later, then David.', 'Genesis 12; Exodus 3; 1 Samuel 16'),
  Q('timeline', null, 2, 'Which empire took the northern kingdom of Israel captive?', ['Assyria', 'Babylon', 'Persia'], 0, 'Samaria fell to Assyria in 722 BC.', '2 Kings 17:6'),

  // Map strategist
  Q('route', 'y-3', 3, 'Roughly how far is Ur from Haran along the Euphrates?', ['About 1,000 km', 'About 50 km', 'About 5,000 km'], 0, 'Ur lay near the head of the Persian Gulf in southern Iraq; Haran is in south-east Türkiye, about 1,000 km up the river.', 'Genesis 11:31'),
  Q('route', 'y-3', 2, 'Why did Abram’s family go north-west up the Euphrates instead of straight west to Canaan?', ['The Arabian Desert lay in between', 'The sea was in the way', 'Egypt blocked the road'], 0, 'Travellers followed the Fertile Crescent, where there was water, rather than cross the desert.', 'Genesis 11:31; 12:5'),
  Q('route', 'w-john-1', 1, 'Going from Judea to Galilee, Jesus “had to go through” which region?', ['Samaria', 'Egypt', 'Syria'], 0, 'Samaria lay between Judea in the south and Galilee in the north.', 'John 4:3-4'),
  Q('route', 'y-4', 2, 'From near Bethel, Lot looked out and chose…', ['The Jordan valley to the east', 'The coast to the west', 'The Negev to the south'], 0, 'Lot saw the whole plain of the Jordan was well watered, like the garden of the Lord.', 'Genesis 13:10-11'),

  // Word study
  Q('word', 'y-1', 2, '“Adam” is related to the Hebrew word for…', ['Ground (adamah)', 'Light', 'Breath'], 0, 'God formed adam from the adamah, the ground.', 'Genesis 2:7'),
  Q('word', 'y-5', 1, 'What does the name “Isaac” mean?', ['He laughs', 'God hears', 'Father of many'], 0, 'Sarah said, “God has brought me laughter, and everyone who hears about this will laugh with me.”', 'Genesis 21:3-6'),
  Q('word', 'y-5', 1, 'What does the name “Abraham” mean?', ['Father of many nations', 'Friend of God', 'Man of faith'], 0, '“Your name will be Abraham, for I have made you a father of many nations.”', 'Genesis 17:5'),
  Q('word', 'y-4', 2, 'What does the name “Ishmael” mean?', ['God hears', 'God sees', 'God provides'], 0, '“You shall name him Ishmael, for the Lord has heard of your misery.”', 'Genesis 16:11'),
  Q('word', 'w-john-1', 3, 'In John 1, “Word” translates which Greek word?', ['Logos', 'Agape', 'Ekklesia'], 0, 'Logos means word, message or reason. John uses it as a title for Jesus.', 'John 1:1'),
  Q('word', 'w-john-3', 3, '“Remain in Me” uses the Greek word menō. What does it mean?', ['To stay or abide', 'To run', 'To fight'], 0, 'Menō means to stay, continue or abide. It gives this app its name.', 'John 15:4'),
  Q('word', 'y-2', 2, 'The name “Noah” sounds like the Hebrew word for…', ['Rest or comfort', 'Water', 'Boat'], 0, 'Lamech named him Noah, saying, “He will comfort us.”', 'Genesis 5:29')
];

/* Words for the climb. Nothing here repeats until the whole bank has been used.
   Verses are King James Version (public domain). */

export const WORDS = [
  ['Every verse you read', 'is a step closer to Jesus.', 'Keep reading.'],
  ['You do not climb alone.'],
  ['One step is enough for today.'],
  ['He is already at the top,', 'waiting for you.'],
  ['Slow steps still reach the summit.'],
  ['The early days are the hardest.', 'You are still here.'],
  ['What you read today', 'is planted for tomorrow.'],
  ['Quiet faithfulness counts.'],
  ['You showed up.', 'God noticed.'],
  ['Small steps, taken daily,', 'change a life.'],
  ['The road is long,', 'and the Shepherd is near.'],
  ['Rest if you must.', 'Do not turn back.'],
  ['Another day in the Word.', 'Another step toward the Father.'],
  ['The view is already changing.'],
  ['Hold on to what you learned today.'],
  ['Keep your eyes on the cross.'],
  ["Today's reading is today's strength."],
  ['Not rushed. Not alone.', 'Still climbing.'],
  ['God is not in a hurry,', 'and neither are you.'],
  ['Every day you open the Word,', 'you are choosing the way.'],
  ['The ground is steep.', 'The light is ahead.'],
  ['You are closer', 'than you were yesterday.'],
  ['Grace meets you on the path.'],
  ['Take what you read', 'and walk with it.'],
  ['Thank Him for today,', 'then take the next step.'],
  ['A little more light', 'with every page.'],
  ['The cross is not far.'],
  ['Faith is built', 'one day at a time.'],
  ['The Father welcomes', 'everyone who seeks Him.'],
  ['Keep going.', 'Your reading is not wasted.'],
  ['Breathe. Read. Walk on.'],
  ['You are being led,', 'one step at a time.'],
];

/* [text, reference] */
export const VERSES = [
  ['Thy word is a lamp unto my feet, and a light unto my path.', 'Psalm 119:105'],
  ['Draw nigh to God, and he will draw nigh to you.', 'James 4:8'],
  ['Come unto me, all ye that labour and are heavy laden, and I will give you rest.', 'Matthew 11:28'],
  ['Ye shall seek me, and find me, when ye shall search for me with all your heart.', 'Jeremiah 29:13'],
  ['O taste and see that the LORD is good.', 'Psalm 34:8'],
  ['They that wait upon the LORD shall renew their strength.', 'Isaiah 40:31'],
  ['Trust in the LORD with all thine heart; and lean not unto thine own understanding.', 'Proverbs 3:5'],
  ['The LORD is my shepherd; I shall not want.', 'Psalm 23:1'],
  ['I can do all things through Christ which strengtheneth me.', 'Philippians 4:13'],
  ['I am the way, the truth, and the life.', 'John 14:6'],
  ['Let us not be weary in well doing: for in due season we shall reap, if we faint not.', 'Galatians 6:9'],
  ['I will lift up mine eyes unto the hills, from whence cometh my help.', 'Psalm 121:1'],
  ['Fear thou not; for I am with thee: be not dismayed; for I am thy God.', 'Isaiah 41:10'],
  ['Seek ye first the kingdom of God, and his righteousness.', 'Matthew 6:33'],
  ['Be strong and of a good courage; for the LORD thy God is with thee whithersoever thou goest.', 'Joshua 1:9'],
  ["His compassions fail not. They are new every morning: great is thy faithfulness.", 'Lamentations 3:22-23'],
  ['The LORD is my light and my salvation; whom shall I fear?', 'Psalm 27:1'],
  ['Lo, I am with you alway, even unto the end of the world.', 'Matthew 28:20'],
  ['I am the light of the world: he that followeth me shall not walk in darkness, but shall have the light of life.', 'John 8:12'],
  ['Shew me thy ways, O LORD; teach me thy paths.', 'Psalm 25:4'],
  ['My sheep hear my voice, and I know them, and they follow me.', 'John 10:27'],
  ['We walk by faith, not by sight.', '2 Corinthians 5:7'],
  ['Commit thy way unto the LORD; trust also in him; and he shall bring it to pass.', 'Psalm 37:5'],
  ['Thy word have I hid in mine heart, that I might not sin against thee.', 'Psalm 119:11'],
  ['Looking unto Jesus the author and finisher of our faith.', 'Hebrews 12:2'],
  ['Be still, and know that I am God.', 'Psalm 46:10'],
];

/* Short lines for the Home screen. */
export const GREET = [
  'Every verse you read is a step closer to Jesus.',
  'Take the next step. He is already there.',
  'A little of the Word each day goes a long way.',
  'You do not climb alone.',
  'Small steps, taken daily, change a life.',
  'Today is a good day to remain.',
  'Quiet faithfulness counts.',
  'The Father welcomes everyone who seeks Him.',
  'Read slowly. Pray honestly. Walk on.',
  'One step is enough for today.',
  'What you read today is planted for tomorrow.',
  'Keep your eyes on the cross.',
  'God is not in a hurry, and neither are you.',
  'Another day to draw near.',
  'Grace meets you on the path.',
  'Begin with the Word. The rest will follow.',
  'You are closer than you were yesterday.',
  'The road is long, and the Shepherd is near.',
];

/* After a gap */
export const RETURN = [
  'Welcome back. The road waited for you.',
  'The path is still open. Pick up where you left off.',
  'No guilt here. Just the next step.',
  'You came back. That is what counts.',
  'The Father never closed the door. Come in.',
  'Missed days are not lost. Walk on from here.',
];

/* Non-repeating pick: uses every item once before any comes round again. */
export function pick(mem, key, list) {
  mem.seen = mem.seen || {};
  let seen = mem.seen[key] || [];
  if (seen.length >= list.length) seen = [];
  const left = list.map((_, i) => i).filter((i) => !seen.includes(i));
  const i = left[Math.floor(Math.random() * left.length)];
  seen.push(i); mem.seen[key] = seen;
  return list[i];
}

/* What kind of moment this completion is. Mostly words and verses, sometimes a pause or silence. */
export const STYLES = ['words', 'verse', 'glow', 'words', 'verse', 'quiet'];

/* Wrap a sentence to short lines for the mountain sky. */
export function wrap(text, max) {
  const out = []; let line = '';
  text.split(' ').forEach((w) => { if ((line + ' ' + w).trim().length > max && line) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); });
  if (line) out.push(line);
  return out;
}

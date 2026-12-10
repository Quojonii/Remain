/* Daily rhythm nudges: shared by the app (which fills in today's reading, prayers and goals) and the
   notification scheduler (which uses this as the fallback when the app hasn't been opened lately). */

import { WORDS, VERSES } from './journey-msgs.js';

export const STEPS = [
  { k: 'dedicate', label: 'Dedicate the day', hint: 'First moment of your day' },
  { k: 'fast', label: 'Fast begins', hint: 'Fasting days only' },
  { k: 'morning', label: 'Recall the promise', hint: 'Morning' },
  { k: 'lunch', label: 'Read and pray', hint: 'Lunch break' },
  { k: 'afternoon', label: 'Keep going gently', hint: 'Afternoon' },
  { k: 'close', label: 'Close with thanksgiving', hint: 'End of work' },
  { k: 'evening', label: 'Finish the day', hint: 'Evening reading' },
];

const mins = (t) => { const [h, m] = String(t || '00:00').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
const hhmm = (n) => { n = Math.max(0, Math.min(23 * 60 + 55, Math.round(n / 5) * 5)); return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); };

/* times for every step, following the time the person starts their day */
export function rhythmTimes(start, fastStart) {
  const s = mins(start || '05:30');
  const morning = s + 210, lunch = Math.max(750, morning + 120), afternoon = lunch + 150, close = Math.max(1020, afternoon + 120), evening = Math.max(1200, close + 180);
  return { dedicate: hhmm(s), fast: fastStart || '06:00', morning: hhmm(morning), lunch: hhmm(lunch), afternoon: hhmm(afternoon), close: hhmm(close), evening: hhmm(Math.min(evening, 22 * 60 + 30)) };
}
export function defaultRhythm(start, fastStart) {
  const t = rhythmTimes(start, fastStart), steps = {};
  STEPS.forEach((s) => { steps[s.k] = { on: true, t: t[s.k] }; });
  return { on: true, start: start || '05:30', steps };
}

const PRAYERS = [
  'Lord, slow me down and lead the next hour.',
  'Father, I give You this afternoon. Order my work and my words.',
  'Holy Spirit, remind me that You are with me in this very task.',
  'God, give me patience with the people I will meet before the day ends.',
  'Lord, keep my heart clean and my mind on You while I work.',
  'Father, thank You for getting me this far today. Carry me the rest of the way.',
  'Jesus, where I am tired or tempted to rush, be my strength.',
  'God, show me one person I can be kind to before the day is over.',
];

/* variants: [title, body, needs] */
const V = {
  dedicate: [
    ['You made a plan. Follow through.', 'You said you would meet with God today. {planName}: {ref} is waiting.', ['ref', 'planName']],
    ['Before the day takes over', 'Hand God the first minutes, {name}. Pray, then open {ref}.', ['name', 'ref']],
    ['Start with God, not your phone', 'Five quiet minutes with {ref} will set the tone for the whole day.', ['ref']],
    ['Dedicate the day', 'Pray, read, and write down your one focus for today.', []],
    ['The day belongs to Him', 'Before the messages and the meetings, give this day to God.', []],
    ['He has been up before you', 'Come and sit with Him a while. {planTitle} is next.', ['planTitle']],
    ['Today you fast', 'Dedicate the day with prayer. Your focus: {fastFocus}.', ['fastOn', 'fastFocus']],
  ],
  fast: [
    ['Your fast begins', '{fastType}. Today’s focus: {fastFocus}. Take it one hour at a time.', ['fastOn', 'fastFocus']],
    ['Your fast begins', '{fastType}. Keep it simple, keep it prayerful. God sees what is hidden.', ['fastOn']],
  ],
  morning: [
    ['Recall the promise', 'Bring {verse} to mind between tasks. Say it once, out loud if you can.', ['verse']],
    ['A thought for the morning', 'You asked God about “{prayer}”. Pray about it again before your next task.', ['prayer']],
    ['Try this today', '{apply}', ['apply']],
    ['Quick check-in', 'Has God crossed your mind yet today? Take ten seconds right now and say hello.', []],
    ['Do not let the morning run away', 'One minute: breathe, pray, and ask God to lead your next hour.', []],
    ['A word for today', '@word', []],
    ['Your goal is watching', 'You are working toward: {goal}. What small step can you take today?', ['goal']],
  ],
  lunch: [
    ['Lunch with God', 'Ten quiet minutes. {ref} is waiting. Read it, then tell God one honest thing.', ['ref']],
    ['Step away for ten minutes', 'Your inbox can wait. Open {planName} and read today’s passage.', ['planName']],
    ['Half the day is gone', 'Do not let the best part of it go by without God. Read, pray, breathe.', []],
    ['Feed your soul too', 'You will eat something today. Give your spirit something as well: {ref}.', ['ref']],
    ['Read it, then do it', '{apply}', ['apply']],
    ['Pray it over lunch', '“{prayer}”. Bring it to God before you eat.', ['prayer']],
  ],
  afternoon: [
    ['Involve God this afternoon', 'The Holy Spirit is waiting for an invitation. Say one line to Him before your next task.', []],
    ['Keep going gently', 'Work with patience. The One who started the day with you is still here.', []],
    ['Pray this right now', '@prayer', []],
    ['Is today still your plan?', 'You planned to follow through with God today. There is still time. Open {ref}.', ['ref']],
    ['Pause for thirty seconds', 'Whatever is in front of you, give it to God first.', []],
    ['Remember what you asked', '“{prayer}”. Has anything changed? Tell God about it.', ['prayer']],
  ],
  close: [
    ['Close with thanksgiving', 'Name three things from today you are grateful for. Say them to God before you leave work.', []],
    ['Time to break your fast', 'Close with thanksgiving, then eat something light.', ['fastOn', '@fastclose']],
    ['The day is almost over', 'Finish well. If you have not read {ref} yet, there is still time.', ['ref']],
    ['Before the evening begins', 'Thank God for one thing that went right today, and one thing He carried you through.', []],
    ['Wrap up well', 'Leave the day’s worries with God. Tomorrow has its own.', []],
  ],
  evening: [
    ['The day is almost over', 'Finish what you started. Read {ref} and close with thanks.', ['ref']],
    ['Today’s reading is still waiting', '{planName}: {planTitle}. Ten minutes before you sleep.', ['planName', 'planTitle']],
    ['Before you sleep', '@verse', []],
    ['Look back on today', 'Where did you see God today? Write it in your journal before you rest.', []],
    ['Pray before you sleep', '“{prayer}”. Hand it over for the night.', ['prayer']],
    ['Do not carry it to bed', 'Put the day in God’s hands. A few minutes with Scripture will help you rest.', []],
    ['Finish the day with Him', 'You began with a plan. Land the day with God. Open {ref}.', ['ref']],
  ],
};

const HASH = { dedicate: 'plan', lunch: 'plan', evening: 'plan', afternoon: '#home', morning: 'verse', close: '#journal', fast: '#fast' };

const seedOf = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };
const fill = (s, c) => s.replace(/\{(\w+)\}/g, (_, k) => (c[k] == null ? '' : c[k]));

/* ctx: { name, planName, planTitle, ref, verse, apply, prayer, goal, fastOn, fastType, fastFocus, href } */
export function buildStep(step, ctx, date) {
  const c = { ...ctx };
  c.name = clip(c.name, 24); c.prayer = clip(c.prayer, 90); c.goal = clip(c.goal, 60); c.apply = clip(c.apply, 130); c.fastFocus = clip(c.fastFocus, 80);
  const has = (k) => (k === 'fastOn' ? !!c.fastOn : k === '@fastclose' ? true : !!c[k]);
  let pool = (V[step] || []).filter((v) => v[2].every(has));
  if (step === 'close' && c.fastOn) pool = pool.filter((v) => v[2].includes('@fastclose'));
  if (step === 'close' && !c.fastOn) pool = pool.filter((v) => !v[2].includes('@fastclose'));
  if (step !== 'close' && step !== 'fast' && !c.fastOn) pool = pool.filter((v) => !v[2].includes('fastOn'));
  if (!pool.length) return null;
  const seed = seedOf(date + '|' + step + '|' + (c.name || ''));
  const v = pool[seed % pool.length];
  const dayIdx = Math.floor(Date.parse(date) / 864e5);
  const body = v[1] === '@prayer' ? PRAYERS[seedOf(date + 'p') % PRAYERS.length]
    : v[1] === '@word' ? WORDS[dayIdx % WORDS.length].join(' ')
    : v[1] === '@verse' ? '“' + VERSES[dayIdx % VERSES.length][0] + '” ' + VERSES[dayIdx % VERSES.length][1]
    : fill(v[1], c);
  const h = HASH[step];
  const url = h === 'plan' ? (c.href || '#home') : h === 'verse' ? (c.verse ? '#verse' : '#home') : h;
  return { t: v[0], b: body, u: url };
}

export function buildDay(rhythm, ctx, date) {
  const out = {};
  STEPS.forEach((s) => { const r = rhythm && rhythm.steps && rhythm.steps[s.k]; if (!r || !r.on) return; const n = buildStep(s.k, ctx, date); if (n) out[s.k] = n; });
  return out;
}

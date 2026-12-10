// Remain notification scheduler. Runs every 15 minutes on GitHub Actions.
// Sends reminders at each person's chosen times, the evening-before-fast reminder, and queued game invites and results.
import admin from 'firebase-admin';
import fs from 'fs';
import { STEPS, buildDay } from '../js/nudges.js';

if (!process.env.FIREBASE_SERVICE_ACCOUNT) { console.log('FIREBASE_SERVICE_ACCOUNT secret is not set yet; nothing to send.'); process.exit(0); }
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
const db = admin.firestore(), fcm = admin.messaging();
const plan = JSON.parse(fs.readFileSync(new URL('../data/plan.json', import.meta.url), 'utf8'));
const APP = 'https://quojonii.github.io/Remain/';
const now = new Date();
const pretty = (r) => r.replace(/(\d)-(\d)/g, '$1–$2');

function local(tz) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'UTC', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const p = Object.fromEntries(f.formatToParts(now).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, mins: +p.hour * 60 + +p.minute };
}
const planDays = (warm) => (warm ? plan.warmup : []).concat(plan.year).flatMap((w) => w.days.map((d) => ({ ...d, week: w })));
const dayN = (start, date) => Math.round((Date.parse(date) - Date.parse(start)) / 864e5) + 1;

async function send(ref, tokens, data) {
  if (!tokens || !tokens.length) return 0;
  const r = await fcm.sendEachForMulticast({ tokens, data, webpush: { headers: { Urgency: 'high', TTL: '3600' } } });
  const bad = r.responses.map((x, i) => (!x.success && /not-registered|invalid-registration|invalid-argument/.test((x.error && x.error.code) || '') ? tokens[i] : null)).filter(Boolean);
  if (bad.length) await ref.update({ tokens: admin.firestore.FieldValue.arrayRemove(...bad) });
  return r.successCount;
}

let sentCount = 0;
const users = await db.collection('users').get();
for (const doc of users.docs) {
  const u = doc.data();
  if (!u.tokens || !u.tokens.length || !u.reminders) continue;
  const L = local(u.tz), sent = u.sent || {}, upd = {}, app = u.app || APP;
  const list = planDays(u.warmup !== false), n = u.startDate ? dayN(u.startDate, L.date) : 0;
  const d = n >= 1 && n <= list.length ? list[n - 1] : null;
  const rh = u.reminders.rhythm && u.reminders.rhythm.steps ? u.reminders.rhythm : null;
  const items = (rh || u.paused) ? [] : [
    ['morning', u.reminders.morning, 'Good morning' + (u.name ? ', ' + u.name : ''), d ? `Day ${n}: ${pretty(d.ref)}. ${d.context}` : 'Time for today’s reading.', '#home'],
    ['midday', u.reminders.midday, 'Midday check-in', d ? `Can you say ${pretty(d.week.verse)} without looking? Have you practised today’s answer to question 6?` : 'Recall your memory verse without looking.', '#verse'],
    ['evening', u.reminders.evening, 'Evening reflection', 'Look back on the day and pray. Your journal is waiting.', '#journal']
  ];
  const quiet = u.paused || u.lastOpen && Date.now() - u.lastOpen > 5 * 864e5; // gone for more than five days: stop the daily nudges and wait
  if (rh && rh.on && !quiet) {
    let day = u.nudges && u.nudges[L.date];
    if (!day) {
      const ctx = { name: (u.name || '').split(/\s+/)[0], fastOn: !!(u.fasting && u.nextFast === L.date), fastType: u.fasting && u.fasting.type, fastFocus: u.fastFocus };
      if (d) { ctx.planName = 'The Whole Story'; ctx.planTitle = d.week.title; ctx.ref = pretty(d.ref); ctx.verse = pretty(d.week.verse); ctx.href = '#day/' + n; }
      day = buildDay(rh, ctx, L.date);
    }
    for (const st of STEPS) {
      const c = rh.steps[st.k], nd = day[st.k];
      if (!c || !c.on || !c.t || !nd) continue;
      const [h, m] = c.t.split(':').map(Number), diff = L.mins - (h * 60 + m), key = 'rh_' + st.k;
      if (diff >= 0 && diff < 30 && sent[key] !== L.date) { sentCount += await send(doc.ref, u.tokens, { title: nd.t, body: nd.b, url: app + (nd.u || '#home'), tag: key }); upd['sent.' + key] = L.date; }
    }
  }
  if (u.reminders.fastEve && u.nextFast) {
    const eve = new Date(Date.parse(u.nextFast) - 864e5).toISOString().slice(0, 10);
    if (eve === L.date) items.push(['fasteve', u.reminders.evening, 'Fast tomorrow', `Tomorrow: ${u.fastFocus || 'a fasting day'}. Prepare your heart and your meals.`, '#fast']);
  }
  for (const [key, time, title, body, hash] of items) {
    if (!time) continue;
    const [h, m] = time.split(':').map(Number), diff = L.mins - (h * 60 + m);
    if (diff >= 0 && diff < 60 && sent[key] !== L.date) { sentCount += await send(doc.ref, u.tokens, { title, body, url: app + hash, tag: key }); upd['sent.' + key] = L.date; }
  }
  const wd = new Date(Date.parse(L.date)).getUTCDay();
  for (const a of (u.reminders.alarms || [])) {
    if (!a || !a.on || !a.time || !(a.days || []).includes(wd)) continue;
    const [h, m] = a.time.split(':').map(Number), diff = L.mins - (h * 60 + m), key = 'al_' + a.id;
    if (diff >= 0 && diff < 30 && sent[key] !== L.date) { sentCount += await send(doc.ref, u.tokens, { title: a.name || 'Time with God', body: `Time with God. Your goal today: ${u.reminders.goal || 20} minutes.`, url: app + '#home', tag: key }); upd['sent.' + key] = L.date; }
  }
  if (Object.keys(upd).length) await doc.ref.update(upd);
}

const queue = await db.collection('notifications').limit(300).get();
for (const nd of queue.docs) {
  const x = nd.data(), ref = db.collection('users').doc(x.to), us = await ref.get();
  if (us.exists && Date.now() - (x.createdAt || 0) < 2 * 864e5) {
    const u = us.data();
    sentCount += await send(ref, u.tokens, { title: x.title || 'Remain', body: x.body || '', url: (u.app || APP) + (x.type === 'game' ? '#games' : '#home'), tag: 'game-' + (x.game || '') });
  }
  await nd.ref.delete();
}
console.log(`Checked ${users.size} people and ${queue.size} queued messages; sent ${sentCount} notifications.`);
process.exit(0);

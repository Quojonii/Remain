import { getPassage, getVerseText, outsideLinks, parseRef, BOOKS } from './bible.js';
import { heroFor } from './heroes.js';
import { STEPS as RSTEPS, defaultRhythm, rhythmTimes, buildDay } from './nudges.js';
import { gameArt } from './gamearts.js';
import { MAP_E, MAP_SVG } from './map.js';
import { GAMES, MATURE, QUESTIONS as GQ0 } from './questions.js';
import { MORE as GQ1 } from './questions2.js';
import { MORE2 } from './questions3.js';
import { MORE3 } from './questions3b.js';
import { MORE4 } from './questions3c.js';
import { MORE5 } from './questions3d.js';
import { openRidge } from './ridge.js';
import { makePuzzle, boardSvg, linePath, hexXY, hexAdj, retile, settle, packBottom, TILE_THEMES, themeFor } from './hunt.js';
import { buildWheel } from './wheel.js';
import { musicStart, musicStop, musicToggle, musicMuted } from './music.js';
import { BOOK_INFO } from './huntinfo.js';
import { HUNT_BOOKS, HUNT_STAGES, STAGE } from './huntbooks.js';
import { makeRound, roundHtml, countBlanks, fvScore, FV_LEVELS, FV_DESC } from './fillverse.js';
import { openClimb } from './journey.js';
import { GREET as JGREET, RETURN as JRETURN } from './journey-msgs.js';
const GQ = GQ0.concat(GQ1, MORE2, MORE3, MORE4, MORE5);

/* ---------- helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parseIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const diffDays = (a, b) => Math.round((b - a) / 864e5);
const fmt = (d, o) => d.toLocaleDateString('en-GB', o || { weekday: 'long', day: 'numeric', month: 'long' });
const dShort = (d) => fmt(d, { weekday: 'short' }) + ' ' + d.getDate();
const dayMonth = (d) => d.getDate() + ' ' + fmt(d, { month: 'long' });
const dm = (d) => d.getDate() + ' ' + fmt(d, { month: 'short' });
const pretty = (ref) => ref.replace(/(\d)-(\d)/g, '$1–$2');
const fmtTime = (t) => { const [h, m] = t.split(':').map(Number); const hh = h % 12 || 12; return hh + (m ? ':' + pad(m) : '') + ' ' + (h < 12 ? 'AM' : 'PM'); };
const fmtTimeLong = (t) => { const [h, m] = t.split(':').map(Number); return (h % 12 || 12) + ':' + pad(m) + ' ' + (h < 12 ? 'AM' : 'PM'); };
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const QUESTIONS = ['What is happening in this passage?', 'What does this passage reveal?', 'What is God teaching me through this passage?', 'Is there anything I need to change or practise?', 'How can I respond to God?', 'How will I apply it today?'];
const STEPS = [['R', 'Read'], ['E', 'Encounter'], ['M', 'Meditate'], ['A', 'Apply'], ['I', 'Intercede'], ['N', 'Never stop']];
const STEP_TEXT = ['Read the whole story', 'Meet God in the passage', 'Hold on to one truth', 'Live it out today', 'Pray for yourself and others', 'Missed a day? Keep going'];
const MILESTONES = [['The Word became flesh', 'Gospel of John'], ['In the beginning', 'Creation to the Tower of Babel · Genesis 1–11'], ['The Patriarchs', 'Abraham, Isaac, Jacob and Joseph · Genesis 12–50, Job'], ['Out of Egypt', 'Exodus'], ['The Law is complete', 'Leviticus–Deuteronomy'], ['Into the Promised Land', 'Joshua'], ['When judges ruled', 'Judges, Ruth'], ['A king for Israel', 'Samuel, Psalms'], ['A kingdom divided', 'Kings, prophets'], ['Exile in Babylon', 'Jeremiah, Ezekiel, Daniel'], ['Back from exile', 'Ezra, Nehemiah, Esther'], ['The Messiah arrives', 'The Gospels'], ['The Church is born', 'Acts 1–12'], ['To the ends of the earth', 'Acts 13–28, letters'], ['All things new', 'Revelation']];
const VERSIONS = [['BSB', 'BSB · Berean Standard'], ['WEB', 'WEB · World English'], ['KJV', 'KJV · King James'], ['ASV', 'ASV · American Standard'], ['TWI', 'Twi · Akuapem'], ['TWIA', 'Twi · Asante'], ['EWE', 'Ewe · Eʋegbe']];
const CRED = { TWI: 'Akuapem Twi', TWIA: 'Asante Twi', EWE: 'Ewe' };
const bibleCredit = () => (CRED[S.profile.translation] ? `<p style="margin: 10px 0 0; font-size: 12px; color: #6B655D">${CRED[S.profile.translation]} Bible © Biblica, Inc. Used under CC BY-SA 4.0. Original at open.bible. Reformatted for Remain.</p>` : '');
const LOGO = (w, c = '#B85C0E') => `<svg width="${w}" viewBox="330 300 540 600" role="img" aria-label="Remain logo"><path d="M415 323H672C770 323 835 405 835 505C835 575 800 628 752 660L836 830C846 852 832 875 812 875H390C370 875 357 860 357 840V383C357 350 385 323 415 323Z" fill="#FFFFFF"/><path d="M521 875L440 622C428 585 445 545 485 528L620 472L662 540L590 572C572 581 566 600 574 618L692 875Z" fill="${c}"/><rect x="612" y="380" width="50" height="180" rx="6" fill="${c}"/><rect x="560" y="418" width="154" height="44" rx="6" fill="${c}"/></svg>`;
const I = {
  home: '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3Z"/>',
  plan: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',
  journal: '<path d="M5 3h11l3 3v15H5Z"/><path d="M9 9h6M9 13h6M9 17h3"/>',
  prayer: '<path d="M12 3c-1.5 3-1.5 6 0 9 1.5-3 1.5-6 0-9Z"/><path d="M5 21c2-4 4-6 7-7 3 1 5 3 7 7"/>',
  verse: '<path d="M12 21s-7-4.5-7-11a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 6.5-7 11-7 11Z"/>',
  fast: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2Z"/><path d="M9 4v14M15 6v14"/>',
  progress: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  goals: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="0.5"/>',
  roots: '<path d="M12 21v-9"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6z"/><path d="M12 15c0-3-2-5-6-5 0 3 2 5 6 5z"/>',
  library: '<path d="M4 4h4v16H4zM10 4h4v16h-4z"/><path d="M16 6l4 1-3 13-4-1z"/>',
  games: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10.5v4M5 12.5h4"/><circle cx="16" cy="11.5" r=".8"/><circle cx="18" cy="13.8" r=".8"/>',
  back: '<path d="M15 18l-6-6 6-6"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 10h0a2 2 0 1 1 0 4Z"/>'
};
const ico = (n, w = 20, extra = '') => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${I[n]}</svg>`;
const BACK_SVG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
const BELL = (w) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="#1F1D1A" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4"/></svg>`;
const SR = 'position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)';
const isPhone = () => window.innerWidth < 640;

/* ---------- saved state (on this device) ---------- */
const KEY = 'remain.v1';
const blank = () => ({
  onboarded: false,
  profile: { name: '', startDate: iso(today()), warmup: true, translation: 'BSB', outside: 'NIV', outsideSite: 'gw', textSize: 18, theme: 'light', together: true },
  fasting: { day: 1, often: 'off', start: '06:00', end: '17:00', type: 'Water only' },
  reminders: { morning: '04:45', midday: '11:45', evening: '21:00', fastEve: true, goal: 20, alarms: [] },
  god: { days: {} },
  backupEvery: 'Every Sunday', goal: '', days: {}, prayers: [], fasts: {}, fastNotes: {}, learned: {}, lastBackup: null, celebrated: {}, welcomed: '', goals: [], reviews: {}, tracks: { days: {}, started: {} }, lib: { read: {} }
});
let S;
function load() {
  const b = blank();
  let d = null; try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; }
  S = Object.assign(b, d || {});
  ['profile', 'fasting', 'reminders'].forEach((k) => { S[k] = Object.assign(blank()[k], (d && d[k]) || {}); });
  if (S.profile.theme === 'auto') S.profile.theme = 'light';
}
let saveTimer;
function save(now) {
  const write = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage unavailable */ } };
  clearTimeout(saveTimer); if (now) write(); else saveTimer = setTimeout(write, 300);
  if (net.user && !net.applying) pushCloud();
}
const dayRec = (n) => (S.days[n] = S.days[n] || { read: false, answers: ['', '', '', '', '', ''], prayer: '', prayed: false, done: false });

/* ---------- the plan ---------- */
let PLAN, DAYS = [], WEEKS = [];
function buildPlan() {
  WEEKS = (S.profile.warmup ? PLAN.warmup : []).concat(PLAN.year);
  DAYS = [];
  WEEKS.forEach((w, wi) => w.days.forEach((d, di) => DAYS.push({ n: DAYS.length + 1, wi, di, week: w, day: d })));
}
const TOTAL = () => (S.profile.warmup ? 21 : 0) + 364;
const start = () => parseIso(S.profile.startDate);
const dateOf = (n) => addDays(start(), n - 1);
const todayN = () => diffDays(start(), today()) + 1;
const curN = () => Math.min(Math.max(todayN(), 1), DAYS.length);
const weekOfN = (n) => DAYS[n - 1].wi;
const firstNOfWeek = (wi) => WEEKS.slice(0, wi).reduce((a, w) => a + w.days.length, 0) + 1;
const isDone = (n) => !!(S.days[n] && S.days[n].done);
const doneCount = () => DAYS.filter((d) => isDone(d.n)).length;
const answeredCount = (n) => (S.days[n] ? S.days[n].answers.filter((a) => a && a.trim()).length : 0);
const warmCount = () => (S.profile.warmup ? PLAN.warmup.length : 0);
const weekLabel = (wi) => (wi < warmCount() ? 'Warm-up week ' + (wi + 1) : 'Week ' + (wi + 1 - warmCount()));
const shortTitle = (w) => (w.summary && w.summary.title) || w.title;
const milestoneIndex = (name) => Math.max(0, MILESTONES.findIndex((m) => m[0] === name));

function isFastDay(d) {
  const f = S.fasting;
  if (f.often === 'off' || d.getDay() !== f.day) return false;
  if (f.often === 'monthly') return d.getDate() <= 7;
  if (f.often === 'biweekly') return Math.floor(diffDays(start(), d) / 7) % 2 === 0;
  return true;
}
function nextFastFrom(d) { for (let i = 0; i < 70; i++) { const x = addDays(d, i); if (isFastDay(x)) return x; } return null; }
function weekOfDate(d) { const n = Math.min(Math.max(diffDays(start(), d) + 1, 1), DAYS.length); return weekOfN(n); }
function fastTimes(d = new Date()) {
  const [sh, sm] = S.fasting.start.split(':').map(Number), [eh, em] = S.fasting.end.split(':').map(Number);
  const s = new Date(d); s.setHours(sh, sm, 0, 0); const e = new Date(d); e.setHours(eh, em, 0, 0);
  return { s, e };
}
function pastFastDates() {
  const out = [], t = today();
  for (let d = start(); d <= t; d = addDays(d, 1)) if (isFastDay(d)) out.push(iso(d));
  return out;
}
const fastKept = (key) => { if (S.fasts[key] === false) return false; if (key !== iso(today())) return true; return new Date() > fastTimes().e || S.fasts[key] === true; };
const fastsKeptCount = () => pastFastDates().filter(fastKept).length;

function refsSummary(w) {
  const groups = [];
  w.days.forEach((d) => parseRef(d.ref).forEach((s) => {
    const name = BOOKS[s.b][0], g = groups.find((x) => x.name === name);
    if (g) { g.lo = Math.min(g.lo, s.c1); g.hi = Math.max(g.hi, s.c2); } else groups.push({ name, lo: s.c1, hi: s.c2 });
  }));
  return groups.map((g) => (g.name === 'Psalms' ? 'Psalm' : g.name) + ' ' + g.lo + (g.hi > g.lo ? '–' + g.hi : '')).join(', ');
}
function milestoneDays(name) { return DAYS.filter((d) => d.week.milestone === name); }
function verseLearnedCount() { return Object.keys(S.learned).length; }
function journalEntries() {
  return Object.keys(S.days).map(Number).filter((n) => DAYS[n - 1] && (S.days[n].answers.some((a) => a.trim()) || (S.days[n].prayer || '').trim()));
}

/* ---------- screen pieces ---------- */
const app = () => $('#app');
const topbar = (max, right) => `<header style="background: #FFFFFF; border-bottom: 1px solid #E8E3DC">
  <div style="max-width: ${max}px; margin: 0 auto; box-sizing: border-box; padding: 14px clamp(16px, 3vw, 40px); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px">
    <a href="#home" style="display: inline-flex; align-items: center; gap: 8px; min-height: 44px; text-decoration: none; color: #1F1D1A; font-weight: 500">${BACK_SVG}Back to today</a>${right || ''}</div></header>`;
const page = (inner) => `<div style="min-height: 100vh; font-family: Inter, system-ui, sans-serif; color: #1F1D1A; background: #F7F5F2; font-size: 15px; line-height: 1.5">${inner}</div>`;
const flat = (gap) => `display: flex; flex-direction: column; gap: ${gap}px; padding: 18px 0 6px; border-top: 1px solid #E8E3DC`;
const card = (gap, pad = 24, r = 18) => `background: #FFFFFF; border: 1px solid #E8E3DC; border-radius: ${r}px; padding: ${pad}px; display: flex; flex-direction: column; gap: ${gap}px`;
const eyebrow = (color = '#6B655D') => `font-size: 12px; text-transform: uppercase; letter-spacing: .1em; color: ${color}; font-weight: 600`;
const chipBase = 'font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;';
const CHIP = { done: chipBase + 'background:#E3EFE6;color:#2F5F3E', today: chipBase + 'background:#B85C0E;color:#FFFFFF', next: 'font-size:12px;padding:4px 10px;border-radius:999px;background:#F1EEE9;color:#6B655D', catch: chipBase + 'background:#FBEEE2;color:#8A440A' };
const verseSpan = (ref, style) => `<p data-verse="${esc(ref)}" style="${style}">…</p>`;

function heroLayers(w, ratio) {
  return heroFor(w.id, w).map((h, i) => `<svg class="layer" viewBox="0 0 900 340" preserveAspectRatio="${ratio} slice" role="img" aria-label="${esc(h.alt)}" style="position:absolute;inset:0;width:100%;height:100%;z-index:0;opacity:${i === 0 ? 1 : 0}" data-slide="${i}">${h.svg('h' + w.id.replace(/\W/g, '') + i + ratio.slice(-3))}</svg>`).join('');
}
function heroDots(w, wdot) {
  return heroFor(w.id, w).map((h, i) => `<button type="button" aria-label="Show image ${i + 1}: ${esc(h.cap)}" data-act="slide" data-i="${i}" style="width: 28px; height: 28px; border: 0; background: transparent; display: grid; place-items: center; padding: 0; cursor: pointer"><span data-dot="${i}" style="display:block;height:8px;border-radius:4px;transition:all .3s;${i === 0 ? `width:${wdot}px;background:#F7F5F2` : 'width:8px;background:rgba(247,245,242,.45)'}"></span></button>`).join('');
}
let heroTimer = null, heroCur = 0;
function startHero() {
  clearInterval(heroTimer); heroCur = 0;
  if (!$('.hero svg.layer')) return;
  heroTimer = setInterval(() => showSlide((heroCur + 1) % 3), 6000);
}
function showSlide(i) {
  const hero = $('.hero'); if (!hero) { clearInterval(heroTimer); return; }
  heroCur = i;
  hero.querySelectorAll('svg.layer').forEach((s) => { s.style.opacity = +s.dataset.slide === i ? 1 : 0; });
  const w = WEEKS[+hero.dataset.wi], wide = +hero.dataset.wdot;
  hero.querySelectorAll('[data-dot]').forEach((d) => { const on = +d.dataset.dot === i; d.style.width = (on ? wide : 8) + 'px'; d.style.background = on ? '#F7F5F2' : 'rgba(247,245,242,.45)'; });
  const cap = $('[data-caption]', hero); if (cap) cap.textContent = heroFor(w.id, w)[i].cap;
}

/* ---------- Today (desktop) ---------- */
function sideNav(cur) {
  const items = [['home', 'Today', '#home'], ['plan', 'Plans', '#plans'], ['journal', 'Journal', '#journal'], ['prayer', 'Prayers', '#prayers'], ['verse', 'Memory verses', '#verse'], ['library', 'Library', '#library'], ['fast', 'Fasting', '#fast'], ['map', 'Journey map', '#map'], ['progress', 'Progress', '#progress'], ['goals', 'Goals', '#goals'], ['games', 'Games', '#games'], ['settings', 'Settings', '#settings']];
  const backup = S.lastBackup ? 'Last backup ' + agoText(parseIso(S.lastBackup)) : 'Not backed up yet';
  return `<button type="button" id="sbshow" data-act="sidetoggle" aria-label="Show menu" title="Show menu"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="#4A453F" stroke-width="2" stroke-linecap="round" fill="none"/></svg></button><nav aria-label="Main" class="side-nav" style="position: relative; flex: 1 1 220px; max-width: 264px; box-sizing: border-box; padding: 28px 18px; display: flex; flex-direction: column; gap: 28px; background: #FFFFFF; border-right: 1px solid #E8E3DC">
  <button type="button" data-act="sidetoggle" aria-label="Hide menu" title="Hide menu" style="position: absolute; top: 10px; right: 10px; width: 34px; height: 34px; border-radius: 10px; border: 0; background: transparent; display: grid; place-items: center; cursor: pointer; padding: 0"><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="#4A453F" stroke-width="2" stroke-linecap="round" fill="none"/></svg></button>
  <a href="#home" style="display: flex; align-items: center; gap: 10px; padding: 0 10px; text-decoration: none; color: #1F1D1A">
    <span style="flex: 0 0 auto; width: 56px; height: 56px; border-radius: 14px; background: #B85C0E; display: grid; place-items: center">${LOGO(34)}</span>
    <span style="display: flex; flex-direction: column; line-height: 1.15"><span style="font-family: Outfit, sans-serif; font-weight: 700; font-size: 24px">Remain</span><span style="font-size: 13px; color: #6B655D">Rooted in the Word.</span></span>
  </a>
  <div style="display: flex; flex-direction: column; gap: 4px">${items.map(([ic, l, h]) => h.slice(1) === cur
    ? `<a href="${h}" aria-current="page" style="display: flex; align-items: center; gap: 12px; padding: 11px 12px; border-radius: 10px; background: #FBEEE2; color: #8A440A; text-decoration: none; font-weight: 600">${ico(ic)}${l}</a>`
    : `<a href="${h}" style="display: flex; align-items: center; gap: 12px; padding: 11px 12px; border-radius: 10px; color: #4A453F; text-decoration: none">${ico(ic)}${l}</a>`).join('')}</div>
  <div style="margin-top: auto; display: flex; flex-direction: column; gap: 10px; padding: 16px; border: 1px solid #E8E3DC; border-radius: 14px">
    <span style="font-weight: 600">Keep your journal safe</span>
    <span style="font-size: 13px; color: #6B655D">${backup}</span>
    <button type="button" data-act="backup" style="min-height: 44px; border: 1px solid #D9D2C8; background: #FFFFFF; border-radius: 10px; font-weight: 500; font-size: 14px; color: #1F1D1A">Back up journal</button>
  </div>
</nav>`;
}
function agoText(d) { const n = diffDays(d, today()); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n + ' days ago'; }
function greeting() { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; }
function headerLabel(short) {
  const tn = todayN(), t = today();
  const date = short ? fmt(t, { weekday: 'short', day: 'numeric', month: 'short' }) : fmt(t, { weekday: 'long', day: 'numeric', month: 'long' });
  if (tn < 1) return date + ' · Starts ' + fmt(start(), { weekday: short ? 'short' : 'long', day: 'numeric', month: short ? 'short' : 'long' });
  return date + ' · Day ' + tn + ' of ' + TOTAL();
}
function continuesChip(n) {
  const d = DAYS[n - 1]; if (d.day.kind === 'linked') return '';
  for (let k = n - 1; k >= 1 && k >= n - 7; k--) {
    const p = DAYS[k - 1];
    if (p.day.kind === 'main') return k === n - 1 ? '' : `<span style="font-size: 13px; padding: 5px 12px; border-radius: 999px; background: #F1EEE9; color: #4A453F">Continues from ${WEEKDAYS[dateOf(k).getDay()]} · ${esc(pretty(p.day.ref))}</span>`;
  }
  return '';
}
function weekRows(wi, tn) {
  const w = WEEKS[wi], f = firstNOfWeek(wi);
  return w.days.map((x, i) => {
    const nn = f + i, dd = dateOf(nn), fast = isFastDay(dd);
    const st = isDone(nn) ? ['Done', CHIP.done] : nn === tn ? ['Today', CHIP.today] : nn < tn ? ['Catch up', CHIP.catch] : ['Upcoming', CHIP.next];
    const note = (x.kind === 'linked' ? 'Linked: ' : '') + x.context + (fast ? ' · Fast day' : '');
    return `<a href="#day/${nn}" class="rowlink" style="display: grid; grid-template-columns: 56px minmax(0, 1fr) auto; gap: 14px; align-items: center; padding: 10px 0; border-top: 1px solid #F1EEE9">
      <span style="font-size: 13px; color: #6B655D; font-variant-numeric: tabular-nums">${dShort(dd)}</span>
      <div style="display: flex; flex-direction: column; min-width: 0"><span style="font-weight: 600">${esc(pretty(x.ref))}</span><span style="font-size: 13px; color: #6B655D">${esc(note)}</span></div>
      <span style="${st[1]}">${st[0]}</span></a>`;
  }).join('');
}
function lookBackCard() {
  const tn = todayN();
  const past = Object.keys(S.days).map(Number).filter((n) => n < tn - 6 && DAYS[n - 1] && S.days[n].answers && (S.days[n].answers[5] || '').trim());
  if (!past.length) return '';
  const n = past[tn % past.length], d = DAYS[n - 1], ago = tn - n;
  const label = ago >= 28 ? 'A month ago you wrote' : ago >= 21 ? 'Three weeks ago you wrote' : ago >= 14 ? 'Two weeks ago you wrote' : 'Last week you wrote';
  return `<section style="${card(12)}">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 8px"><span style="${eyebrow()}">${label}</span><span style="font-size: 13px; color: #6B655D">Day ${n} · ${dm(dateOf(n))} · ${esc(pretty(d.day.ref))}</span></div>
    <p style="margin: 0; font-family: Literata, Georgia, serif; font-size: 18px; line-height: 1.6; color: #2A2622; max-width: 640px">“${esc(S.days[n].answers[5].trim())}”</p>
    <span style="font-size: 13px; color: #6B655D">Your answer to “How will I apply it today?”</span>
    <a href="#day/${n}" style="font-size: 14px; font-weight: 500">Read that day again</a></section>`;
}

function viewHome() {
  const n = curN(), d = DAYS[n - 1], w = d.week, wi = d.wi, tn = todayN();
  const name = S.profile.name ? ', ' + esc(S.profile.name) : '';
  const rec = S.days[n] || {};
  const openP = S.prayers.filter((p) => !p.answered).length, ansP = S.prayers.filter((p) => p.answered).length;
  const done = doneCount(), total = TOTAL(), pct = done / total;
  const f = firstNOfWeek(wi);
  const weekDone = w.days.filter((x, i) => isDone(f + i)).length;
  const caught = DAYS.filter((x) => isDone(x.n) && S.days[x.n].doneAt && parseIso(S.days[x.n].doneAt) > dateOf(x.n)).length;
  const wk = w.days.map((x, i) => { const nn = f + i, st = isDone(nn) ? 'background:#4F8A63' : nn === tn ? 'border:3px solid #B85C0E;background:#FFFFFF' : 'background:#F1EEE9'; return `<div style="display: flex; flex-direction: column; align-items: center; gap: 3px"><span style="display:block;width:26px;height:26px;border-radius:50%;box-sizing:border-box;${st}"></span><span style="font-size: 11px; color: #6B655D">${fmt(dateOf(nn), { weekday: 'narrow' })}</span></div>`; }).join('');
  const m90 = Math.min(done, 90), endDate = addDays(start(), total - 1);
  // milestone
  const ms = w.milestone, mi = milestoneIndex(ms), mDays = milestoneDays(ms), mDone = mDays.filter((x) => isDone(x.n)).length;
  const lastM = mDays[mDays.length - 1], nextMs = MILESTONES[mi + 1];
  const toGo = mDays.length - mDone;
  const reached = MILESTONES.filter((m) => { const md = milestoneDays(m[0]); return md.length && md.every((x) => isDone(x.n)); });
  // fasting
  const nf = S.fasting.often !== 'off' ? nextFastFrom(isFastDay(today()) && new Date() > fastTimes().e ? addDays(today(), 1) : today()) : null;
  const nfWeek = nf ? WEEKS[weekOfDate(nf)] : null;
  const kept = pastFastDates().slice(-5);
  const bars = Array.from({ length: 5 }, (_, i) => `<span style="width: 28px; height: 8px; border-radius: 4px; background: ${kept[i] && fastKept(kept[i]) ? '#C9650F' : '#EBD3BD'}"></span>`).join('');
  const learned = verseLearnedCount(), entries = journalEntries().length;
  const ringLen = 2 * Math.PI * 58;
  return `<div style="min-height: 100vh; display: flex; flex-wrap: wrap; font-family: Inter, system-ui, sans-serif; color: #1F1D1A; background: #F7F5F2; font-size: 15px; line-height: 1.5">
${sideNav('home')}
<main style="flex: 999 1 560px; min-width: 0; box-sizing: border-box; padding: 32px clamp(16px, 3vw, 40px) 48px; display: flex; flex-direction: column; gap: 24px">
  <header style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px">
    <div style="display: flex; flex-direction: column; gap: 2px">
      <span style="font-size: 13px; color: #6B655D; text-transform: uppercase; letter-spacing: .08em">${esc(headerLabel(false))}</span>
      <h1 style="font-size: 30px; font-weight: 600">${greeting()}${name}</h1>
      <p class="cl-line" style="margin: 4px 0 0; font-size: 15px; color: #6B655D">${esc(homeLine())}</p>
    </div>
    <div style="display: flex; align-items: center; gap: 12px">
      <a href="#settings/reminders" aria-label="Reminders" style="width: 44px; height: 44px; border-radius: 12px; border: 1px solid #E8E3DC; background: #FFFFFF; display: grid; place-items: center">${BELL(20)}</a>
      <a href="#settings" aria-label="Your profile" style="width: 44px; height: 44px; border-radius: 50%; background: #2B2723; color: #F7F5F2; display: grid; place-items: center; font-weight: 600; text-decoration: none">${esc((S.profile.name || 'R').trim().charAt(0).toUpperCase())}</a>
    </div>
  </header>

  <div style="display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start">
    <div style="flex: 2 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 24px">

      <section class="hero" data-wi="${wi}" data-wdot="22" style="position: relative; overflow: hidden; border-radius: 20px; background: #1C232B; color: #F7F5F2; padding: 32px; min-height: 380px; box-sizing: border-box; display: flex; flex-direction: column; gap: 14px">
        ${heroLayers(w, 'xMaxYMid')}
        <div class="layer" aria-hidden="true" style="position: absolute; inset: 0; z-index: 1; background: linear-gradient(90deg, rgba(18,16,14,.88) 0%, rgba(18,16,14,.6) 42%, rgba(18,16,14,0) 72%)"></div>
        <span style="font-size: 12px; text-transform: uppercase; letter-spacing: .1em; color: #E9A25C; font-weight: 600">This week · ${wi < warmCount() ? 'Warm-up week ' + (wi + 1) : 'Week ' + (wi + 1 - warmCount()) + ' of the year'}</span>
        <h2 style="font-size: 34px; font-weight: 600; max-width: 520px; line-height: 1.15">${esc(w.title)}</h2>
        <p style="margin: 0; max-width: 480px; color: #D6D0C7">${esc(w.intro)}</p>
        <div style="display: flex; flex-wrap: wrap; gap: 12px; margin-top: 6px">
          <a href="#day/${n}" style="display: inline-flex; align-items: center; min-height: 38px; padding: 0 18px; border-radius: 999px; background: #F7F5F2; color: #1F1D1A; text-decoration: none; font-weight: 600; font-size: 14px">${rec.done ? 'Open today’s study' : 'Start today’s reading'}</a>
          <a href="#week/${wi}" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 12px; color: #F7F5F2; text-decoration: none; border: 1px solid #6A635A">Read week intro</a>
        </div>
        <div style="margin-top: auto; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; padding-top: 12px">
          <span data-caption style="font-size: 13px; color: #E8E3DC">${esc(heroFor(w.id, w)[0].cap)}</span>
          <div style="display: flex; gap: 4px">${heroDots(w, 22)}</div>
        </div>
      </section>

      <section style="${card(16)}">
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 8px">
          <h3 style="font-size: 18px; font-weight: 600">Today's reading</h3>
          <span data-mins="${esc(d.day.ref)}" style="font-size: 13px; color: #6B655D"></span>
        </div>
        <a href="#day/${n}" style="display: flex; flex-wrap: wrap; gap: 20px; align-items: center; text-decoration: none; color: inherit">
          <div style="width: 64px; height: 64px; border-radius: 14px; background: #FBEEE2; color: #8A440A; display: grid; place-items: center; font-family: Outfit, sans-serif; font-weight: 700; font-size: 22px">${n}</div>
          <div style="flex: 1 1 300px; min-width: 0; display: flex; flex-direction: column; gap: 4px">
            <span style="font-family: Outfit, sans-serif; font-size: 22px; font-weight: 600">${esc(pretty(d.day.ref))}</span>
            <span style="color: #4A453F">${esc(d.day.context)}</span>
          </div>
        </a>
        <div style="display: flex; flex-wrap: wrap; gap: 8px">
          <span style="font-size: 13px; padding: 5px 12px; border-radius: 999px; background: #F1EEE9; color: #4A453F">${d.day.kind === 'linked' ? 'Linked passage' : 'Main story'}</span>
          ${continuesChip(n)}
          <span style="font-size: 13px; padding: 5px 12px; border-radius: 999px; background: ${rec.done ? '#E3EFE6' : '#F1EEE9'}; color: ${rec.done ? '#2F5F3E' : '#4A453F'}">${rec.done ? '✓ Day complete' : answeredCount(n) + ' of 6 questions answered'}</span>
        </div>
      </section>

      <section style="background: #FBEEE2; border-radius: 18px; padding: 24px; display: flex; flex-direction: column; gap: 14px">
        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px">
          <div style="display: flex; align-items: center; gap: 10px">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8A440A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I.prayer}</svg>
            <h3 style="font-size: 18px; font-weight: 600">Today's prayer</h3>
          </div>
          <span style="font-size: 13px; color: #6B4A2C">From ${esc(pretty(d.day.ref).split(':')[0])}</span>
        </div>
        <p style="margin: 0; font-style: italic; font-size: 17px; line-height: 1.6; color: #3A2A1C; max-width: 640px">${esc(d.day.prayer)}</p>
        <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center">
          <a href="#day/${n}/pray" style="display: inline-flex; align-items: center; min-height: 38px; padding: 0 18px; border-radius: 999px; font-size: 14px; background: #B85C0E; color: #FFFFFF; text-decoration: none; font-weight: 600; font-size: 14px">Write my own prayer</a>
          <a href="#prayers" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 12px; border: 1px solid #E0C3A6; color: #5A3410; text-decoration: none; font-weight: 500; font-size: 14px">My prayer list · ${openP} open</a>
          ${ansP ? `<a href="#prayers/answered" style="display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 14px; border-radius: 12px; background: #E3EFE6; color: #2F5F3E; text-decoration: none; font-weight: 600; font-size: 14px"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>${ansP} answered</a>` : ''}
        </div>
      </section>

      ${lookBackCard()}

      <section style="${card(6)}">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 8px">
          <h3 style="font-size: 18px; font-weight: 600">This week's journey</h3>
          <span style="display: inline-flex; gap: 14px; align-items: baseline"><button type="button" data-act="storyreset" style="background: none; border: 0; padding: 0; font: inherit; font-size: 14px; color: #B85C0E; font-weight: 500; text-decoration: underline; text-underline-offset: 3px; cursor: pointer">Reset to today</button><a href="#plan" style="font-size: 14px; font-weight: 500">Full plan</a></span>
        </div>
        ${weekRows(wi, tn)}
      </section>
    </div>

    <aside style="flex: 1 1 300px; min-width: 0; display: flex; flex-direction: column; gap: 24px">
      <section style="${card(16)}; align-items: center; text-align: center">
        <h3 style="font-size: 18px; font-weight: 600; align-self: flex-start">Your journey through the Bible</h3>
        <div style="position: relative; width: 140px; height: 140px">
          <svg width="140" height="140" viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="58" fill="none" stroke="#F1EEE9" stroke-width="12"/>${done ? `<circle cx="70" cy="70" r="58" fill="none" stroke="#C9650F" stroke-width="12" stroke-linecap="round" stroke-dasharray="${Math.max(1, pct * ringLen).toFixed(1)} ${ringLen.toFixed(1)}" transform="rotate(-90 70 70)"/>` : ''}</svg>
          <div style="position: absolute; inset: 0; display: grid; place-content: center">
            <span style="font-family: Outfit, sans-serif; font-size: 32px; font-weight: 700; line-height: 1">${Math.round(pct * 100)}%</span>
            <span style="font-size: 12px; color: #6B655D">${done} of ${total} days</span>
          </div>
        </div>
        <span style="font-size: 13px; color: #6B655D; margin-top: -6px">${fmt(start(), { day: 'numeric', month: 'short', year: 'numeric' })} – ${fmt(endDate, { day: 'numeric', month: 'short', year: 'numeric' })} · the whole Bible</span>
        <div style="width: 100%; display: flex; flex-direction: column; gap: 6px; text-align: left; padding: 14px; border-radius: 12px; background: #FBFAF8; border: 1px solid #F1EEE9; box-sizing: border-box">
          <div style="display: flex; justify-content: space-between; gap: 8px; font-size: 13px"><span style="font-weight: 600">Milestone: first 90 days</span><span style="color: #6B655D; font-variant-numeric: tabular-nums">${m90} / 90</span></div>
          <div style="height: 6px; border-radius: 3px; background: #EDE8E1; overflow: hidden"><div style="width: ${Math.round(m90 / 90 * 100)}%; height: 100%; background: #C9650F"></div></div>
          <span style="font-size: 12px; color: #6B655D">${m90 >= 90 ? 'Reached! On to the rest of the year' : 'Reached on ' + dayMonth(addDays(start(), 89)) + ', then on to the rest of the year'}</span>
        </div>
        <div style="width: 100%; display: flex; flex-direction: column; gap: 8px; text-align: left">
          <div style="display: flex; justify-content: space-between; gap: 8px; font-size: 13px"><span style="font-weight: 600">This week</span><span style="color: #6B655D">${weekDone} ${weekDone === 1 ? 'day' : 'days'} so far</span></div>
          <div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; text-align: center">${wk}</div>
          <span style="font-size: 12px; color: #6B655D">${done} ${done === 1 ? 'reading' : 'readings'} done${caught ? ', ' + caught + ' of them caught up later' : ''}. Missed a day? Just pick up where you left off.</span>
        </div>
        <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; width: 100%">
          <div style="display: flex; flex-direction: column"><span style="font-family: Outfit, sans-serif; font-size: 22px; font-weight: 600">${entries}</span><span style="font-size: 12px; color: #6B655D">journal ${entries === 1 ? 'entry' : 'entries'}</span></div>
          <div style="display: flex; flex-direction: column"><span style="font-family: Outfit, sans-serif; font-size: 22px; font-weight: 600">${learned}</span><span style="font-size: 12px; color: #6B655D">${learned === 1 ? 'verse' : 'verses'} learned</span></div>
        </div>
      </section>

      <section style="${card(12)}">
        <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px">
          <span style="${eyebrow('#A9530C')}">Story milestone</span>
          <a href="#map" style="font-size: 13px; font-weight: 500">Journey map</a>
        </div>
        <h3 style="font-size: 19px; font-weight: 600">${esc(ms)}</h3>
        <span style="font-size: 13px; color: #6B655D">${esc(MILESTONES[mi][1])}</span>
        <div style="height: 8px; border-radius: 4px; background: #F1EEE9; overflow: hidden"><div style="width: ${mDays.length ? Math.round(mDone / mDays.length * 100) : 0}%; height: 100%; background: #C9650F"></div></div>
        <span style="font-size: 13px; color: #6B655D">${toGo ? toGo + (toGo === 1 ? ' day' : ' days') + ' to go' : 'Every reading done'}${nextMs && lastM ? ' · then ' + esc(nextMs[0]) + ', from ' + dayMonth(dateOf(lastM.n + 1)) : ''}</span>
        ${reached.length ? `<div style="display: flex; flex-direction: column; gap: 2px; padding: 12px 14px; border-radius: 12px; background: #FBFAF8; border: 1px solid #F1EEE9">
          <span style="font-size: 12px; font-weight: 600; color: #4A453F">Already reached</span>
          ${reached.map((m) => `<span style="font-size: 14px">✓ ${esc(m[0])} · ${esc(m[1].split(' · ')[0])}</span>`).join('')}
        </div>` : ''}
      </section>

      <section style="${card(12)}">
        <span style="${eyebrow()}">Memory verse · ${weekLabel(wi)}</span>
        ${verseSpan(w.verse, 'margin: 0; font-family: Outfit, sans-serif; font-size: 19px; line-height: 1.4; font-weight: 500')}
        <span style="font-size: 14px; color: #A9530C; font-weight: 600">${esc(pretty(w.verse))}</span>
        <div style="display: flex; gap: 8px; flex-wrap: wrap">
          <a href="#verse/${wi}" style="flex: 0 0 auto; padding: 0 18px; min-height: 38px; border-radius: 999px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 14px; display: inline-flex; align-items: center; justify-content: center; text-decoration: none">Practise from memory</a>
          <a href="#verse/${wi}/list" style="flex: 1 1 100px; min-height: 44px; border-radius: 10px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; color: #1F1D1A; display: inline-flex; align-items: center; justify-content: center; text-decoration: none">Review past verses</a>
        </div>
      </section>

      ${godCard()}${nf ? `<a href="#fast" style="background: #FBEEE2; border-radius: 18px; padding: 24px; display: flex; flex-direction: column; gap: 10px; text-decoration: none; color: inherit">
        <span style="${eyebrow('#8A440A')}">Next fast · ${fmt(nf, { weekday: 'long', day: 'numeric', month: 'long' })}</span>
        <h3 style="font-size: 18px; font-weight: 600">${esc(nfWeek.fast.focus)}</h3>
        <span style="color: #4A453F; font-size: 14px">Suggested ${fmtTime(S.fasting.start)} – ${fmtTime(S.fasting.end)}. Adjust to your work and health.</span>
        <div style="display: flex; gap: 6px; align-items: center; margin-top: 4px">${bars}<span style="font-size: 13px; color: #6B4A2C; margin-left: 6px">${fastsKeptCount()} ${fastsKeptCount() === 1 ? 'fast' : 'fasts'} kept</span></div>
      </a>` : ''}
    </aside>
  </div>
</main>
</div>`;
}

/* ---------- Today (phone) ---------- */
const DOTS_SVG = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>';
const PERSON = (w) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="#1F1D1A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7"/></svg>`;
function phoneNav(cur) {
  const main = [['home', 'Today', '#home'], ['plan', 'Plan', '#plans'], ['journal', 'Journal', '#journal'], ['verse', 'Verses', '#verse'], ['library', 'Library', '#library']];
  const more = [['progress', 'Progress', '#progress'], ['prayer', 'Prayers', '#prayers'], ['fast', 'Fasting', '#fast'], ['goals', 'Goals', '#goals'], ['games', 'Games', '#games'], ['map', 'Journey', '#map']];
  const onMore = more.some((x) => x[2].slice(1) === cur);
  const tab = (icon, l, extra, on) => `style="display: flex; flex-direction: column; align-items: center; gap: 2px; min-height: 48px; justify-content: center; text-decoration: none; ${on ? 'color: #8A440A; font-size: 11px; font-weight: 600' : 'color: #6B655D; font-size: 11px'}; ${extra || ''}"`;
  const link = ([ic, l, h]) => { const on = h.slice(1) === cur; return `<a href="${h}" ${on ? 'aria-current="page" ' : ''}${tab(ic, l, '', on)}>${ico(ic, 22)}${l}</a>`; };
  const btn = (act, icon, l, label) => `<button type="button" data-act="${act}" aria-label="${label}" ${tab(0, l, 'border: 0; background: transparent; padding: 0; cursor: pointer; font-family: inherit', false)}>${icon}${l}</button>`;
  const row = 'display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); align-items: stretch; width: 100%';
  const mainHtml = main.map(link).join('') + btn('navmore', DOTS_SVG, 'More', 'More: progress, prayers, fasting, goals, games and journey map');
  const moreHtml = btn('navback', ico('back', 22), 'Back', 'Back to the main tabs') + more.map(link).join('');
  window.__navRows = { main: mainHtml, more: moreHtml, row };
  return `<nav aria-label="Main" class="phone-nav" style="flex: 0 0 auto; background: #FFFFFF; border-top: 1px solid #E8E3DC; padding: 6px 4px 14px; overflow: hidden">
  <div id="pnRow" data-state="${onMore ? 'more' : 'main'}" style="${row}">${onMore ? moreHtml : mainHtml}</div>
</nav>`;
}
function setNavMore(on) {
  const r = $('#pnRow'); if (!r || !window.__navRows) return;
  const hadFocus = r.contains(document.activeElement);
  r.dataset.state = on ? 'more' : 'main';
  r.innerHTML = on ? window.__navRows.more : window.__navRows.main;
  r.classList.remove('pn-in-r', 'pn-in-l'); void r.offsetWidth; r.classList.add(on ? 'pn-in-r' : 'pn-in-l');
  if (hadFocus) { const f = r.querySelector('a,button'); if (f) f.focus({ preventScroll: true }); }
}
function homePos() {
  if (!ROOTS) return null;
  const lp = S.lastPlan, set = lp === 'prin' ? PRIN : lp === 'roots' ? ROOTS : storyOpen() ? null : ROOTS;
  if (!set) return null;
  const r = rResume(set) || (set === ROOTS && PRIN ? rResume(PRIN) : null);
  return r ? { ...r, set: pOrder().includes(r.p) && PRIN && PRIN.plans.includes(r.p) ? PRIN : ROOTS } : null;
}
function viewHomePhone() {
  const hp = homePos();
  const n = curN(), d = DAYS[n - 1], w = d.week, wi = d.wi, tn = todayN();
  const name = S.profile.name ? ', ' + esc(S.profile.name) : '';
  const ans = answeredCount(n), rec = S.days[n] || {};
  const f = firstNOfWeek(wi);
  const base = 'width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:600;position:relative;';
  const week = w.days.map((x, i) => {
    const nn = f + i, dd = dateOf(nn);
    let st = isDone(nn) ? base + 'background:#E3EFE6;color:#2F5F3E' : nn === tn ? base + 'background:#B85C0E;color:#FFFFFF' : base + 'background:#F1EEE9;color:#6B655D';
    if (isFastDay(dd)) st += ';box-shadow:0 0 0 2px #F7F5F2, 0 0 0 4px #E9A25C';
    return `<a href="#day/${nn}" style="display: flex; flex-direction: column; align-items: center; gap: 4px; text-decoration: none"><span style="font-size: 11px; color: #6B655D">${fmt(dd, { weekday: 'short' })}</span><span style="${st}">${dd.getDate()}</span></a>`;
  }).join('');
  const nf = S.fasting.often !== 'off' ? nextFastFrom(isFastDay(today()) && new Date() > fastTimes().e ? addDays(today(), 1) : today()) : null;
  const nfWeek = nf ? WEEKS[weekOfDate(nf)] : null, kept = fastsKeptCount();
  return `<div style="min-height: 100vh; box-sizing: border-box; display: flex; flex-direction: column; font-family: Inter, system-ui, sans-serif; color: #1F1D1A; background: #F7F5F2; font-size: 14px; line-height: 1.5">
  <div style="flex: 1; padding: 20px 16px 96px; display: flex; flex-direction: column; gap: 16px">
    <div style="display: flex; align-items: center; justify-content: space-between">
      <div style="display: flex; align-items: center; gap: 8px">
        <span style="flex: 0 0 auto; width: 42px; height: 42px; border-radius: 11px; background: #B85C0E; display: grid; place-items: center">${LOGO(26)}</span>
        <span style="font-family: Outfit, sans-serif; font-weight: 600; font-size: 18px">Remain</span>
      </div>
      <div style="display: flex; gap: 8px">
        <button type="button" data-act="notifs" aria-label="Notifications" style="width: 44px; height: 44px; border-radius: 12px; border: 1px solid #E8E3DC; background: #FFFFFF; display: grid; place-items: center; padding: 0; position: relative">${BELL(19)}${net.user && net.games.some((g) => isInvitePending(g)) ? '<span aria-hidden="true" style="position: absolute; top: 9px; right: 10px; width: 9px; height: 9px; border-radius: 50%; background: #C2410C; border: 2px solid #FFFFFF"></span>' : ''}</button>
        <button type="button" data-act="profmenu" aria-label="Profile and menu" style="width: 44px; height: 44px; border-radius: 50%; border: 0; background: #2B2723; color: #F7F5F2; display: grid; place-items: center; padding: 0; font-family: inherit; font-size: 15px; font-weight: 600; line-height: 1">${esc((S.profile.name || 'R').trim().charAt(0).toUpperCase())}</button>
      </div>
    </div>

    <div style="display: flex; flex-direction: column; gap: 2px">
      <span style="font-size: 12px; color: #6B655D; text-transform: uppercase; letter-spacing: .08em">${esc(hp ? new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : headerLabel(true))}</span>
      <h1 style="font-size: 25px; font-weight: 600">${greeting()}${name}</h1>
      <p class="cl-line" style="margin: 4px 0 0; font-size: 14px; color: #6B655D">${esc(homeLine())}</p>
    </div>

    <section class="hero" data-wi="${wi}" data-wdot="20" style="position: relative; overflow: hidden; margin: 0 -16px; border-radius: 0; background: #1C232B; color: #F7F5F2; padding: 24px 16px 20px; min-height: 360px; box-sizing: border-box; display: flex; flex-direction: column; gap: 8px">
      ${heroLayers(w, 'xMaxYMax')}
      <div class="layer" aria-hidden="true" style="position: absolute; inset: 0; z-index: 1; background: linear-gradient(180deg, rgba(18,16,14,.88) 0%, rgba(18,16,14,.45) 50%, rgba(18,16,14,.15) 70%, rgba(18,16,14,.8) 100%)"></div>
      <span style="font-size: 11px; text-transform: uppercase; letter-spacing: .1em; color: #E9A25C; font-weight: 600">${hp ? (hp.set === PRIN ? 'Principles' : 'Roots') + ' · Plan ' + hp.p.n : 'This week · ' + weekLabel(wi)}</span>
      <h2 style="font-size: 22px; font-weight: 600; line-height: 1.2; max-width: 260px">${esc(hp ? hp.p.title : w.title)}</h2>
      <a href="${hp ? '#rday/' + hp.p.id + '/' + hp.k : '#day/' + n}" style="align-self: flex-start; display: inline-flex; align-items: center; min-height: 38px; padding: 0 18px; margin-top: 6px; border-radius: 999px; background: #F7F5F2; color: #1F1D1A; text-decoration: none; font-weight: 600; font-size: 14px">${rec.done ? 'Open today’s study' : 'Start today’s reading'}</a>
      <div style="margin-top: auto; display: flex; align-items: center; justify-content: space-between; gap: 8px">
        <span data-caption style="font-size: 12px; color: #E8E3DC">${hp ? 'Day ' + hp.k + ' of ' + hp.p.days.length : esc(heroFor(w.id, w)[0].cap)}</span>
        <div style="display: flex; gap: 2px">${hp ? '' : heroDots(w, 20)}</div>
      </div>
    </section>

    ${hp ? `<a href="#rday/${hp.p.id}/${hp.k}" style="display: flex; flex-direction: column; gap: 8px; padding: 4px 0 16px; border-bottom: 1px solid #E8E3DC; text-decoration: none; color: inherit">
      <span style="font-size: 12px; text-transform: uppercase; letter-spacing: .08em; color: #6B655D; font-weight: 600">Today's reading</span>
      <span style="font-family: Outfit, sans-serif; font-size: 20px; font-weight: 600">${esc(pretty(hp.p.days[hp.k - 1].ref))}</span>
      <span style="color: #4A453F">${esc(hp.p.question || hp.p.title)}</span>
      <div style="height: 6px; border-radius: 3px; background: #F1EEE9; overflow: hidden"><div style="width: ${Math.round(rCount(hp.p) / hp.p.days.length * 100)}%; height: 100%; background: #C9650F"></div></div>
      <span style="font-size: 12px; color: #6B655D">Day ${hp.k} of ${hp.p.days.length} · ${rCount(hp.p)} done</span>
    </a>` : `<a href="#day/${n}" style="display: flex; flex-direction: column; gap: 8px; padding: 4px 0 16px; border-bottom: 1px solid #E8E3DC; text-decoration: none; color: inherit">
      <span style="font-size: 12px; text-transform: uppercase; letter-spacing: .08em; color: #6B655D; font-weight: 600">Today's reading</span>
      <span style="font-family: Outfit, sans-serif; font-size: 20px; font-weight: 600">${esc(pretty(d.day.ref))}</span>
      <span style="color: #4A453F">${esc(d.day.context)}</span>
      <div style="height: 6px; border-radius: 3px; background: #F1EEE9; overflow: hidden"><div style="width: ${Math.round(ans / 6 * 100)}%; height: 100%; background: #C9650F"></div></div>
      <span style="font-size: 12px; color: #6B655D">${rec.done ? '✓ Day complete' : ans + ' of 6 questions answered'}</span>
    </a>`}

    ${hp ? `<section style="${card(12, 16, 16)}">
      <div style="display: flex; justify-content: space-between; align-items: baseline">
        <span style="font-size: 12px; text-transform: uppercase; letter-spacing: .08em; color: #6B655D; font-weight: 600">This plan</span>
        <span style="display: inline-flex; gap: 12px; align-items: baseline"><button type="button" data-act="ragain" data-id="${hp.p.id}" style="background: none; border: 0; padding: 0; font: inherit; font-size: 13px; color: #B85C0E; font-weight: 500; text-decoration: underline; text-underline-offset: 3px; cursor: pointer">Reset to today</button><a href="${rBase(hp.set)}/${hp.p.id}" style="font-size: 13px; font-weight: 500">All days</a></span>
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 6px">${hp.p.days.map((_, j) => { const dn = rDone(hp.p.id, j + 1), cur = j + 1 === hp.k; return `<a href="#rday/${hp.p.id}/${j + 1}" aria-label="Day ${j + 1}" style="width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; text-decoration: none; font-size: 13px; font-weight: 600; ${dn ? 'background: #4F8A63; color: #FFFFFF' : cur ? 'background: #B85C0E; color: #FFFFFF' : 'background: #F1EEE9; color: #6B655D'}">${dn ? '✓' : j + 1}</a>`; }).join('')}</div>
    </section>` : `<section style="${card(12, 16, 16)}">
      <div style="display: flex; justify-content: space-between; align-items: baseline">
        <span style="font-size: 12px; text-transform: uppercase; letter-spacing: .08em; color: #6B655D; font-weight: 600">This week</span>
        <span style="display: inline-flex; gap: 12px; align-items: baseline"><button type="button" data-act="storyreset" style="background: none; border: 0; padding: 0; font: inherit; font-size: 13px; color: #B85C0E; font-weight: 500; text-decoration: underline; text-underline-offset: 3px; cursor: pointer">Reset to today</button><a href="#plan" style="font-size: 13px; font-weight: 500">Full plan</a></span>
      </div>
      <div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; text-align: center">${week}</div>
      ${S.fasting.often !== 'off' ? `<span style="font-size: 12px; color: #6B655D">Ring = fasting ${WEEKDAYS[S.fasting.day]}</span>` : ''}
    </section>`}

    <section style="display: flex; flex-direction: column; gap: 8px; padding: 4px 0 16px; border-bottom: 1px solid #E8E3DC">
      <span style="font-size: 12px; text-transform: uppercase; letter-spacing: .08em; color: #6B655D; font-weight: 600">Memory verse</span>
      ${verseSpan(hp ? hp.p.days[hp.k - 1].verse : w.verse, 'margin: 0; font-family: Outfit, sans-serif; font-size: 16px; line-height: 1.4; font-weight: 500')}
      <span style="font-size: 13px; color: #A9530C; font-weight: 600">${esc(pretty(hp ? hp.p.days[hp.k - 1].verse : w.verse))}</span>
      ${hp ? '' : `<a href="#verse/${wi}" style="min-height: 38px; padding: 0 18px; align-self: flex-start; border-radius: 999px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 14px; margin-top: 4px; display: inline-flex; align-items: center; justify-content: center; text-decoration: none">Practise from memory</a>`}
    </section>

    ${godCard()}${nf ? `<a href="#fast" style="background: #FBEEE2; border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 4px; text-decoration: none; color: inherit">
      <span style="font-size: 12px; text-transform: uppercase; letter-spacing: .08em; color: #8A440A; font-weight: 600">Next fast · ${fmt(nf, { weekday: 'short', day: 'numeric', month: 'short' })}</span>
      <span style="font-family: Outfit, sans-serif; font-size: 17px; font-weight: 600">${esc(nfWeek.fast.focus)}</span>
      <span style="font-size: 13px; color: #4A453F">${kept} ${kept === 1 ? 'fast' : 'fasts'} kept so far</span>
    </a>` : ''}
  </div>
  ${phoneNav('home')}
</div>`;
}

/* ---------- Welcome back (sheet over Today) ---------- */
function welcomeSheet() {
  const tn = todayN();
  if (tn < 2 || S.welcomed === iso(today())) return '';
  const missed = DAYS.filter((x) => x.n < tn && x.n >= tn - 7 && !isDone(x.n));
  if (!missed.length || !Object.values(S.days).some((r) => r.done)) return '';
  const m = missed[missed.length - 1], md = dateOf(m.n), day = WEEKDAYS[md.getDay()];
  const f = firstNOfWeek(weekOfN(Math.min(tn, DAYS.length)));
  const studied = DAYS.filter((x) => x.n >= f && x.n < tn && isDone(x.n)).length;
  const opt = (v, title, sub, on) => `<label style="display: flex; gap: 12px; align-items: flex-start; padding: 14px; border-radius: 14px; ${on ? 'border: 2px solid #B85C0E; background: #FFFBF6' : 'border: 1px solid #E1DBD2'}; cursor: pointer">
        <input type="radio" name="catch" value="${v}" ${on ? 'checked' : ''} data-act="catchpick" style="width: 20px; height: 20px; margin: 2px 0 0; accent-color: #B85C0E">
        <span style="display: flex; flex-direction: column"><span style="font-weight: 600">${title}</span><span style="font-size: 13px; color: #6B655D">${sub}</span></span></label>`;
  return `<div id="welcome" style="position: fixed; inset: 0; z-index: 40; background: rgba(36,33,29,.55); display: flex; align-items: flex-end; justify-content: center">
  <section role="dialog" aria-modal="true" aria-labelledby="wbTitle" style="width: min(100%, 520px); max-height: 100vh; overflow-y: auto; background: #FFFFFF; border-radius: 24px 24px 0 0; padding: 12px 20px 28px; display: flex; flex-direction: column; gap: 16px; font-size: 14px; line-height: 1.5">
    <span aria-hidden="true" style="align-self: center; width: 40px; height: 5px; border-radius: 3px; background: #E1DBD2"></span>
    <div style="display: flex; flex-direction: column; gap: 6px">
      <span style="${eyebrow('#A9530C')}">${fmt(today())}</span>
      <h1 id="wbTitle" style="font-size: 28px; font-weight: 600">Welcome back</h1>
      <p style="margin: 0; color: #3A3530; font-size: 15px">Good to see you. ${day}'s reading is still here for you, and nothing is lost.</p>
    </div>
    <div style="display: flex; gap: 12px; align-items: center; padding: 14px; border-radius: 14px; background: #FBEEE2">
      <span style="flex: 0 0 48px; height: 48px; border-radius: 12px; background: #FFFFFF; color: #8A440A; display: grid; place-items: center; font-family: Outfit, sans-serif; font-weight: 700">${day.slice(0, 3)}</span>
      <div style="display: flex; flex-direction: column; min-width: 0"><span style="font-weight: 600">${esc(pretty(m.day.ref))}</span><span style="font-size: 13px; color: #6B4A2C">${esc(m.day.context)}</span></div>
    </div>
    <fieldset style="border: 0; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px">
      <legend style="font-weight: 600; margin-bottom: 8px">How would you like to catch up?</legend>
      ${opt('both', 'Read both today', `${day}'s and today's readings · about 25 min`, true)}
      ${opt('spread', 'Spread it over next week', 'A few extra verses each day, Monday to Thursday', false)}
      ${opt('carry', 'Carry on from today', `${day} stays in your plan to come back to any time`, false)}
      ${opt('reset', 'Reset to today', 'Move the plan’s dates so your next unfinished day is today. Finished days are kept', false)}
    </fieldset>
    <button type="button" data-act="welcomego" data-n="${m.n}" style="min-height: 52px; border-radius: 14px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 16px">Continue</button>
    <span style="text-align: center; font-size: 13px; color: #6B655D">${studied ? `You've studied ${studied} ${studied === 1 ? 'day' : 'days'} this week. That still counts.` : 'Every day you come back counts.'}</span>
  </section></div>`;
}

/* ---------- Fasting day ---------- */
document.addEventListener('mousemove', (e) => {
  const b = document.body; if (!b.classList.contains('side-off')) return;
  const on = b.classList.contains('side-peek');
  if (!on && e.clientX <= 6) b.classList.add('side-peek');
  else if (on && e.clientX > 290) b.classList.remove('side-peek');
});
function storyResetDo() {
  let n0 = 1; while (n0 <= DAYS.length && isDone(n0)) n0++;
  if (n0 > DAYS.length) { toast('Every day is finished.'); return; }
  const want = iso(addDays(today(), -(n0 - 1)));
  if (want === S.profile.startDate) { toast('You are already on today’s day.'); return; }
  S.profile.startDate = want; save(true); toast('Dates moved to today. Finished days are kept.'); rerender();
}
function viewFast() {
  const t = today(), fastToday = isFastDay(t) && todayN() >= 1;
  const fd = fastToday ? t : nextFastFrom(t) || t;
  const wi = weekOfDate(fd), w = WEEKS[wi], key = iso(fd);
  const n = curN(), d = DAYS[n - 1];
  const { s, e } = fastTimes(fd), now = new Date();
  const ended = S.fasts[key] === false;
  const count = pastFastDates().length + (fastToday ? 0 : 1);
  const ord = (k) => k + (k % 10 === 1 && k % 100 !== 11 ? 'st' : k % 10 === 2 && k % 100 !== 12 ? 'nd' : k % 10 === 3 && k % 100 !== 13 ? 'rd' : 'th');
  const totalMs = e - s, left = Math.max(0, e - now), pct = fastToday ? Math.min(1, Math.max(0, (now - s) / totalMs)) : 0;
  const ringC = 2 * Math.PI * 76;
  const big = !fastToday ? fmt(fd, { weekday: 'short' }) : ended ? 'Ended' : now < s ? fmtTime(S.fasting.start) : now > e ? 'Done' : Math.floor(left / 36e5) + 'h ' + Math.floor(left % 36e5 / 6e4) + 'm';
  const small = !fastToday ? 'next fast · ' + dm(fd) : ended ? 'and that’s okay' : now < s ? 'your fast begins' : now > e ? 'fast complete' : 'to go until ' + fmtTime(S.fasting.end);
  const mins = (h, m) => h * 60 + m, nm = fastToday ? now.getHours() * 60 + now.getMinutes() : -1;
  const sm = mins(s.getHours(), s.getMinutes()), em = mins(e.getHours(), e.getMinutes());
  const phases = [
    [fmtTime(addMin(S.fasting.start, -30)), 'Dedicate the day', 'Pray, read the fasting Scriptures and write your focus', sm - 30, sm],
    [fmtTime(S.fasting.start), 'Fast begins', S.fasting.type, sm, sm + 1],
    ['Morning', 'Recall the promise', `Bring ${pretty(w.verse)} to mind between tasks`, sm + 1, 720],
    ['Lunch break', 'Read and pray', '10–15 quiet minutes with the Scriptures on the right', 720, 840],
    ['Afternoon', 'Keep going gently', 'Work with patience and self-control', 840, em],
    [fmtTime(S.fasting.end), 'Close with thanksgiving', 'Break your fast with something light', em, em + 60],
    ['Evening', 'Journal what you learned', 'Answer the three fasting questions', em + 60, 1440]
  ];
  const nowIdx = phases.findIndex((p) => nm >= p[3] && nm < p[4]);
  const dot = 'width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:700;box-sizing:border-box;';
  const steps = phases.map((p, i) => {
    const st = nowIdx === -1 ? (nm >= 1440 ? 'done' : '') : i < nowIdx ? 'done' : i === nowIdx ? 'now' : '';
    return `<div style="display: grid; grid-template-columns: 92px 28px minmax(0, 1fr); gap: 12px; align-items: start; padding: 10px 0; border-top: 1px solid #F1EEE9">
          <span style="font-size: 13px; color: #6B655D; font-variant-numeric: tabular-nums; padding-top: 3px">${p[0]}</span>
          <span style="${dot}${st === 'done' ? 'background:#4F8A63;color:#FFFFFF' : st === 'now' ? 'border:3px solid #B85C0E;background:#FFFFFF' : 'border:2px solid #E1DBD2'}">${st === 'done' ? '✓' : ''}</span>
          <div style="display: flex; flex-direction: column; min-width: 0"><span style="font-weight:${st === 'now' ? '700;color:#8A440A' : '600'}">${esc(p[1])}</span><span style="font-size: 13px; color: #6B655D">${esc(p[2])}</span></div></div>`;
  }).join('');
  const notes = S.fastNotes[key] || ['', '', ''];
  const L = (ref) => outsideLinks(ref, S.profile.outside);
  const phaseName = nowIdx >= 0 ? phases[nowIdx][0] : 'Today';
  return page(`<header style="background: #FFFFFF; border-bottom: 1px solid #E8E3DC">
  <div style="max-width: 1240px; margin: 0 auto; box-sizing: border-box; padding: 14px clamp(16px, 3vw, 40px); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px">
    <a href="#today" style="display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: #1F1D1A"><span style="flex: 0 0 auto; width: 42px; height: 42px; border-radius: 11px; background: #B85C0E; display: grid; place-items: center">${LOGO(26)}</span><span style="font-family: Outfit, sans-serif; font-weight: 600; font-size: 18px">Remain</span></a>
    <span style="display: inline-flex; align-items: center; gap: 14px; flex-wrap: wrap"><span style="font-size: 14px; color: #6B655D">${fmt(t)}${todayN() >= 1 ? ' · Day ' + todayN() : ''} · ${fmtTime(pad(now.getHours()) + ':' + pad(now.getMinutes()))}</span><a href="#today" style="display: inline-flex; align-items: center; min-height: 38px; padding: 0 18px; border-radius: 999px; font-size: 14px; background: #B85C0E; color: #FFFFFF; font-weight: 600; text-decoration: none">Back to Today</a></span>
  </div>
</header>
<main style="max-width: 1240px; margin: 0 auto; box-sizing: border-box; padding: 28px clamp(16px, 3vw, 40px) 56px; display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start">
<div style="flex: 1 1 100%">${godCard()}</div>
  <div style="flex: 2 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 24px">
    <section style="background: #3B2A1E; color: #F7F5F2; border-radius: 20px; padding: 32px; display: flex; flex-wrap: wrap; gap: 28px; align-items: center">
      <div style="flex: 1 1 300px; min-width: 0; display: flex; flex-direction: column; gap: 10px">
        <span style="${eyebrow('#F0B878')}">${fastToday ? 'Fasting day' : 'Next fasting day'} · ${ord(count)} fast</span>
        <h1 style="font-size: 34px; font-weight: 600; line-height: 1.15">${esc(w.fast.focus)}</h1>
        <p style="margin: 0; color: #E3D6C8">${fastToday ? 'Today you set aside food to give God your full attention. Each hunger pang is a reminder to turn back to Him.' : `On ${fmt(fd, { weekday: 'long', day: 'numeric', month: 'long' })} you set aside food to give God your full attention. Here is how the day will go.`}</p>
        <span style="font-size: 14px; color: #E3D6C8">${esc(S.fasting.type)} · ${fmtTimeLong(S.fasting.start)} to ${fmtTimeLong(S.fasting.end)} · <a href="#settings" style="color: #F0B878">change in Settings</a></span>
      </div>
      <div style="position: relative; width: 180px; height: 180px; flex: 0 0 auto">
        <svg width="180" height="180" viewBox="0 0 180 180" aria-hidden="true"><circle cx="90" cy="90" r="76" fill="none" stroke="#54402F" stroke-width="12"/>${pct > 0 ? `<circle cx="90" cy="90" r="76" fill="none" stroke="#F0B878" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(pct * ringC).toFixed(1)} ${ringC.toFixed(1)}" transform="rotate(-90 90 90)"/>` : ''}</svg>
        <div style="position: absolute; inset: 0; display: grid; place-content: center; text-align: center">
          <span style="font-family: Outfit, sans-serif; font-size: 30px; font-weight: 700; line-height: 1">${esc(big)}</span>
          <span style="font-size: 12px; color: #E3D6C8">${esc(small)}</span>
        </div>
      </div>
    </section>

    <section style="${card(4)}">
      <h2 style="font-size: 19px; font-weight: 600; margin-bottom: 10px">Your fasting day</h2>
      ${steps}
    </section>

    <section style="${card(12)}">
      <h2 style="font-size: 19px; font-weight: 600">Fasting questions</h2>
      ${w.fast.questions.map((q, i) => `<label for="fq${i}" style="font-weight: 600">${i + 1}. ${esc(q)}</label>
      <textarea id="fq${i}" data-fq="${i}" data-key="${key}" style="min-height: 70px; box-sizing: border-box; width: 100%; resize: vertical; padding: 12px 14px; border: 1px solid #E1DBD2; border-radius: 12px; background: #FBFAF8; font-family: inherit; font-size: 15px; color: #1F1D1A">${esc(notes[i])}</textarea>`).join('')}
    </section>
  </div>

  <aside style="flex: 1 1 320px; min-width: 0; display: flex; flex-direction: column; gap: 20px">
    <section style="background: #FBEEE2; border-radius: 18px; padding: 22px; display: flex; flex-direction: column; gap: 12px">
      <span style="${eyebrow('#8A440A')}">${fastToday ? esc(phaseName) + ' · now' : 'During the fast'}</span>
      <h3 style="font-size: 18px; font-weight: 600">Read and pray for 10–15 minutes</h3>
      <div style="display: flex; flex-wrap: wrap; gap: 8px">${w.fast.refs.split(';').map((r) => r.trim()).filter(Boolean).map((r) => `<a href="${L(r).gateway}" target="_blank" rel="noopener" style="font-size: 14px; padding: 6px 12px; border-radius: 999px; background: #FFFFFF; text-decoration: none">${esc(pretty(r))}</a>`).join('')}</div>
      <p style="margin: 0; font-family: Literata, Georgia, serif; font-style: italic; color: #3A2A1C; line-height: 1.6">${esc(w.fast.prayer)}</p>
    </section>

    <section style="${card(10, 22)}">
      <span style="${eyebrow()}">Today's reading</span>
      <span style="font-family: Outfit, sans-serif; font-size: 20px; font-weight: 600">${esc(pretty(d.day.ref))}</span>
      <span style="color: #4A453F; font-size: 14px">${esc(d.day.context)}</span>
      <a href="#day/${n}" style="display: inline-flex; align-items: center; justify-content: center; min-height: 38px; padding: 0 18px; align-self: flex-start; border-radius: 999px; background: #24211D; color: #F7F5F2; text-decoration: none; font-weight: 600; font-size: 14px">Open today's study</a>
    </section>

    <section style="${card(10, 22)}">
      <h3 style="font-size: 16px; font-weight: 600">Take care of yourself</h3>
      <span style="font-size: 14px; color: #4A453F">Drink water through the day. If you feel faint or unwell, it's right to stop. A fast is an offering, not a test.</span>
      ${fastToday ? `<button type="button" data-act="endfast" data-key="${key}" style="min-height: 44px; border-radius: 10px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; color: #1F1D1A">${ended ? 'Fast ended early · undo' : 'I need to end my fast early'}</button>` : ''}
    </section>
  </aside>
</main>`);
}
function addMin(t, m) { const [h, mm] = t.split(':').map(Number); const x = h * 60 + mm + m; return pad(Math.floor(((x % 1440) + 1440) % 1440 / 60)) + ':' + pad(((x % 60) + 60) % 60); }

/* ---------- Day study ---------- */
const qOpen = {};
document.addEventListener('toggle', (e) => { const t = e.target; if (t && t.dataset && t.dataset.qk) { qOpen[t.dataset.qk] = t.open; const m = t.querySelector('summary span[aria-hidden]'); if (m) m.textContent = t.open ? '−' : '+'; } }, true);
const readerState = { n: 0, all: false, chapter: false };
function stepStates(n) {
  const r = dayRec(n), a = r.answers.map((x) => !!(x && x.trim()));
  return [r.read, a[0] && a[1], a[2], a[3] && a[5], a[4] && (r.prayed || !!(r.prayer || '').trim()), r.done];
}

/* commentary: short notes on each day's reading, loaded only when a day page is open */
const COMM = {};
function commBox(set, key) {
  return `<details data-comm="${set}" data-key="${esc(key)}" style="${card(0, 0, 14)}; padding: 0; border-color: #E5D3BE; background: #FFFBF6" hidden><summary style="cursor: pointer; padding: 14px 18px; min-height: 44px; box-sizing: border-box; font-weight: 600; display: flex; align-items: center; gap: 10px; color: #8A440A"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>Today’s insight</summary><div data-comm-body style="padding: 0 18px 18px; display: flex; flex-direction: column; gap: 12px"></div></details>`;
}
async function fillComm() {
  for (const el of document.querySelectorAll('[data-comm]')) {
    const set = el.dataset.comm;
    try {
      if (!COMM[set]) COMM[set] = await fetch('data/comm/' + set + '.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
      const c = COMM[set][el.dataset.key]; if (!c) continue;
      el.querySelector('[data-comm-body]').innerHTML = c.p.map((x) => `<p style="margin: 0; font-size: 16px; line-height: 1.7; color: #2A2622">${esc(x)}</p>`).join('') + (c.c ? `<p style="margin: 4px 0 0; padding: 12px 14px; border-left: 4px solid #B85C0E; background: #FBEEE2; border-radius: 0 12px 12px 0; font-size: 15px; line-height: 1.55; font-weight: 600; color: #5A2E06">${esc(c.c)}</p>` : '');
      el.hidden = false;
    } catch (e) { /* offline: leave hidden */ }
  }
}
function viewDay(n) {
  n = Math.min(Math.max(n, 1), DAYS.length);
  if (readerState.n !== n) { readerState.n = n; readerState.all = false; readerState.chapter = false; }
  const d = DAYS[n - 1], w = d.week, wi = d.wi, r = dayRec(n), date = dateOf(n);
  const answered = answeredCount(n), unlocked = answered === 6;
  const L = outsideLinks(d.day.ref, S.profile.outside);
  const st = stepStates(n), nowIdx = st.indexOf(false);
  const targets = ['read', 'questions', 'questions', 'questions', 'pray', 'finish'];
  const steps = STEPS.map(([l, word], i) => {
    const circle = st[i] ? 'background:#4F8A63; color:#FFFFFF' : i === nowIdx ? 'background:#B85C0E; color:#FFFFFF' : 'background:#F1EEE9; color:#8A8178';
    const lab = st[i] ? 'color:#2F5F3E; font-weight:600' : i === nowIdx ? 'color:#8A440A; font-weight:700' : 'color:#6B655D';
    return `<a href="#day/${n}/${targets[i]}" data-act="jump" data-to="${targets[i]}" style="display: flex; align-items: center; gap: 8px; padding: 6px 10px 6px 6px; border-radius: 999px; text-decoration: none; background: #FFFFFF; border: 1px solid #E8E3DC"><span style="width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; font-family: Outfit, sans-serif; font-weight: 700; font-size: 14px; ${circle}">${l}</span><span style="font-size: 13px; ${lab}">${word}</span></a>`;
  }).join('');
  const prevD = n > 1 ? dateOf(n - 1) : null, nextD = n < DAYS.length ? dateOf(n + 1) : null;
  const navBtn = (href, label) => `<a href="${href}" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 14px; border-radius: 10px; border: 1px solid #E8E3DC; text-decoration: none; color: #1F1D1A">${label}</a>`;
  const f = firstNOfWeek(wi);
  const dDone = 'width:12px;height:12px;border-radius:50%;background:#4F8A63;margin-top:5px', dNow = 'width:14px;height:14px;border-radius:50%;background:#B85C0E;box-shadow:0 0 0 4px #FBEEE2;margin-top:4px', dNext = 'width:12px;height:12px;border-radius:50%;border:2px solid #D9D2C8;box-sizing:border-box;margin-top:5px';
  const flow = w.days.map((x, i) => {
    const nn = f + i, now = nn === n;
    return `<a href="#day/${nn}" style="display: grid; grid-template-columns: 18px minmax(0, 1fr); gap: 12px; align-items: start; text-decoration: none; color: inherit">
            <div style="display: flex; flex-direction: column; align-items: center; height: 100%"><span style="${now ? dNow : isDone(nn) ? dDone : dNext}"></span>${i < w.days.length - 1 ? '<span style="flex: 1; width: 2px; background: #EDE8E1; min-height: 22px"></span>' : ''}</div>
            <div style="display: flex; flex-direction: column; padding-bottom: 12px"><span style="${now ? 'font-weight:700;font-size:14px;color:#8A440A' : 'font-weight:600;font-size:14px'}">${esc(pretty(x.ref))}</span><span style="font-size: 13px; color: #6B655D">${now ? 'Today: ' : x.kind === 'linked' ? 'Linked: ' : ''}${esc(x.context)}</span></div></a>`;
  }).join('');
  const sh = (k, l) => `<label style="display: flex; align-items: center; gap: 10px; min-height: 40px; cursor: pointer; font-size: 14px"><input type="checkbox" data-share="${k}" checked style="width: 18px; height: 18px; accent-color: #B85C0E">${l}</label>`;
  const q = QUESTIONS.map((qq, i) => { const done = !!(r.answers[i] || '').trim(), k = 'd' + n + '.' + i; return `<details data-qk="${k}" ${qOpen[k] ? 'open' : ''} style="border: 1px solid #E8E3DC; border-radius: 14px; background: #FFFFFF; overflow: hidden">
          <summary style="cursor: pointer; list-style: none; display: flex; gap: 12px; align-items: center; min-height: 52px; box-sizing: border-box; padding: 10px 14px; font-weight: 600"><span style="flex: 0 0 26px; width: 26px; height: 26px; border-radius: 8px; background: ${done ? '#E3EFE6' : '#FBEEE2'}; color: ${done ? '#2F5F3E' : '#8A440A'}; display: inline-flex; align-items: center; justify-content: center; line-height: 1; font-size: 13px">${done ? '✓' : i + 1}</span><span style="flex: 1">${qq}</span><span aria-hidden="true" style="color: #8A8178; font-size: 18px; line-height: 1">${qOpen[k] ? '−' : '+'}</span></summary>
          <div style="padding: 0 14px 14px"><label for="a${i}" style="${SR}">${qq}</label><textarea id="a${i}" data-ans="${i}" placeholder="Write your answer…" style="min-height: 76px; box-sizing: border-box; width: 100%; resize: vertical; padding: 12px 14px; border: 1px solid #E1DBD2; border-radius: 12px; background: #FBFAF8; font-size: 15px; line-height: 1.5; color: #1F1D1A">${esc(r.answers[i])}</textarea></div></details>`; }).join('');
  const fastNote = isFastDay(date) ? ' · Fast day' : '';
  return `<div style="min-height: 100vh; font-family: Inter, system-ui, sans-serif; color: #1F1D1A; background: #F7F5F2; font-size: 15px; line-height: 1.55">
<header style="background: #FFFFFF; border-bottom: 1px solid #E8E3DC">
  <div style="max-width: 1200px; margin: 0 auto; box-sizing: border-box; padding: 14px clamp(16px, 3vw, 40px); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px">
    <a href="#home" style="display: inline-flex; align-items: center; gap: 8px; min-height: 44px; text-decoration: none; color: #1F1D1A; font-weight: 500">${BACK_SVG}Back to today</a>
    <a href="#week/${wi}" style="font-size: 14px; color: #6B655D; text-decoration: none">${weekLabel(wi)} · ${esc(w.title)}</a>
    <div style="display: flex; gap: 8px">
      ${prevD ? navBtn('#day/' + (n - 1), '← ' + fmt(prevD, { weekday: 'short' })) : ''}
      ${nextD ? navBtn('#day/' + (n + 1), fmt(nextD, { weekday: 'short' }) + ' →') : ''}
      <a href="#day/${n}/share" data-act="jump" data-to="share" style="display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 16px; border-radius: 10px; background: #24211D; color: #F7F5F2; text-decoration: none; font-weight: 600"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v7h14v-7"/></svg>Share</a>
    </div>
  </div>
</header>

<main style="max-width: 1200px; margin: 0 auto; box-sizing: border-box; padding: 32px clamp(16px, 3vw, 40px) 56px; display: flex; flex-wrap: wrap; gap: 28px; align-items: flex-start">
  <div style="flex: 2 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 24px">
    <nav aria-label="Study steps" style="display: flex; flex-wrap: wrap; gap: 6px">${steps}</nav>

    <section style="display: flex; flex-direction: column; gap: 10px">
      <span style="font-size: 13px; color: #6B655D; text-transform: uppercase; letter-spacing: .08em">Day ${n} · ${fmt(date)} · ${d.day.kind === 'linked' ? 'Linked passage' : 'Main story'}${fastNote}</span>
      <h1 style="font-size: 40px; font-weight: 600; line-height: 1.1">${esc(pretty(d.day.ref))}</h1>
      <p style="margin: 0; font-size: 17px; color: #4A453F; max-width: 640px">${esc(d.day.context)}</p>
    </section>

    <section id="read" style="background: #FFFFFF; border: 1px solid #E8E3DC; border-radius: 18px; overflow: hidden; display: flex; flex-direction: column; scroll-margin-top: 16px">
      <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 20px; border-bottom: 1px solid #F1EEE9; background: #FBFAF8">
        <div style="display: flex; align-items: center; gap: 10px">
          <label for="version" style="font-size: 13px; color: #6B655D; font-weight: 500">Read in</label>
          <select id="version" data-act="translation" style="min-height: 32px; padding: 0 12px; border: 1px solid #D9D2C8; border-radius: 999px; background: #FFFFFF; font-family: inherit; font-size: 13px; font-weight: 600; color: #1F1D1A">${VERSIONS.map(([k, l]) => `<option value="${k}" ${S.profile.translation === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
        </div>
        <div style="display: flex; align-items: center; gap: 6px">
          <button type="button" data-act="size-" aria-label="Smaller text" style="width: 32px; height: 32px; border-radius: 999px; padding: 0; border: 1px solid #E1DBD2; background: #FFFFFF; font-size: 13px; color: #1F1D1A">A−</button>
          <button type="button" data-act="size+" aria-label="Larger text" style="width: 32px; height: 32px; border-radius: 999px; padding: 0; border: 1px solid #E1DBD2; background: #FFFFFF; font-size: 17px; color: #1F1D1A">A+</button>
          <button type="button" data-act="chapter" aria-pressed="${readerState.chapter}" style="min-height: 32px; padding: 0 14px; border-radius: 999px; border: ${readerState.chapter ? '1.5px solid #B85C0E' : '1px solid #E1DBD2'}; background: ${readerState.chapter ? '#FFFBF6' : '#FFFFFF'}; font-size: 13px; color: #1F1D1A">${readerState.chapter ? 'Just today’s verses' : 'Whole chapter'}</button>
        </div>
      </div>
      <div id="passage" style="padding: 24px 28px 8px; display: flex; flex-direction: column; gap: 12px; font-family: Inter, system-ui, sans-serif; font-size: ${S.profile.textSize}px; line-height: 1.75; color: #2A2622; max-width: 680px">Loading the passage…</div>
      <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 28px 20px">
        <span id="showall"></span>
        <label style="display: inline-flex; align-items: center; gap: 10px; min-height: 44px; cursor: pointer; font-weight: 500"><input type="checkbox" data-act="read" ${r.read ? 'checked' : ''} style="width: 18px; height: 18px; accent-color: #B85C0E">I've read it</label>
      </div>
      <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: 16px 20px; border-top: 1px solid #F1EEE9; background: #FBFAF8">
        <span style="font-size: 14px; color: #4A453F; flex: 1 1 200px">Prefer another version? Opens ${esc(pretty(d.day.ref))} directly.</span>
        <label for="outside" style="${SR}">Other version</label>
        <select id="outside" data-act="outside" style="min-height: 32px; padding: 0 12px; border: 1px solid #D9D2C8; border-radius: 999px; font-size: 13px; background: #FFFFFF; font-family: inherit; font-size: 14px; font-weight: 600; color: #1F1D1A">${['NIV', 'ESV', 'NLT', 'NKJV', 'AMP', 'NEGAB'].map((v) => `<option value="${v}" ${S.profile.outside === v ? 'selected' : ''}>${v === 'NEGAB' ? 'Ga (online only)' : v}</option>`).join('')}</select>
        ${S.profile.outside === 'NEGAB' ? '' : `<a href="${L.gateway}" target="_blank" rel="noopener" style="display: inline-flex; align-items: center; gap: 6px; min-height: 32px; padding: 0 14px; border-radius: 999px; font-size: 13px; background: #24211D; color: #F7F5F2; text-decoration: none; font-size: 14px; font-weight: 600">Bible Gateway ↗</a>`}
        <a href="${L.yv}" target="_blank" rel="noopener" style="display: inline-flex; align-items: center; gap: 6px; min-height: 32px; padding: 0 14px; border-radius: 999px; font-size: 13px; border: 1px solid #D9D2C8; color: #1F1D1A; text-decoration: none; font-size: 14px; font-weight: 600">YouVersion ↗</a>
      </div>
    </section>

    <section id="questions" class="eb" style="${card(22)}; scroll-margin-top: 16px">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 8px">
        <div style="display: flex; flex-direction: column; gap: 2px"><h2 style="font-size: 20px; font-weight: 600"><span style="color: #B85C0E">E</span> · Encounter: questions on today's reading</h2><span style="font-size: 14px; color: #6B655D">Answer from ${esc(pretty(d.day.ref))}, the passage above</span></div>
        <span id="saved" style="font-size: 13px; color: #6B655D">${answered} of 6 answered · saves as you type</span>
      </div>
      ${q}
    </section>

    ${commBox('story', w.id + '|' + d.day.ref)}

    <section id="connection" style="${unlocked ? 'border: 1px solid #CFE2D4; background: #F2F7F3' : 'border: 1px dashed #D9D2C8'}; border-radius: 18px; padding: 22px 24px; display: flex; flex-wrap: wrap; gap: 16px; align-items: center; justify-content: space-between">
      <div style="display: flex; flex-direction: column; gap: 4px; flex: 1 1 320px; min-width: 0">
        <span style="font-weight: 600; display: inline-flex; align-items: center; gap: 8px${unlocked ? '; color: #2F5F3E' : ''}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${unlocked ? '#2F5F3E' : '#6B655D'}" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="${unlocked ? 'M8 11V7a4 4 0 0 1 7.5-2' : 'M8 11V7a4 4 0 0 1 8 0v4'}"/></svg>See the connection</span>
        <span style="font-size: ${unlocked ? '15px; color: #2A3A2E; line-height: 1.6' : '14px; color: #6B655D'}">${unlocked ? esc(d.day.connection) : 'How today’s reading links to the rest of the week and the wider Bible. Unlocks when you’ve answered all six questions.'}</span>
      </div>
      ${unlocked ? '' : `<button type="button" disabled style="min-height: 38px; padding: 0 18px; font-size: 14px; border-radius: 999px; border: 1px solid #E1DBD2; background: #F1EEE9; color: #6B655D; font-size: 14px">${6 - answered} more to go</button>`}
    </section>

    <button type="button" id="finish" data-act="done" style="align-self: flex-start; min-height: 48px; padding: 0 24px; border-radius: 12px; border: 0; background: ${r.done ? '#4F8A63' : '#B85C0E'}; color: #FFFFFF; font-weight: 600; font-size: 15px">${r.done ? '✓ Day ' + n + ' complete' : 'Mark day ' + n + ' complete'}</button>
    <button type="button" data-act="climb" data-kind="story" data-n="${n}" style="align-self: flex-start; min-height: 44px; padding: 0 4px; background: none; border: 0; color: #B85C0E; font-weight: 600; font-size: 14px; cursor: pointer">See my climb →</button>
  </div>

  <aside style="flex: 1 1 300px; min-width: 0; display: flex; flex-direction: column; gap: 20px">
    <section class="eb" style="background: #24211D; color: #F7F5F2; border-radius: 18px; padding: 24px; display: flex; flex-direction: column; gap: 10px">
      <span style="${eyebrow('#E9A25C')}">Memory verse · ${weekLabel(wi)}</span>
      ${verseSpan(w.verse, 'margin: 0; font-family: Outfit, sans-serif; font-size: 18px; line-height: 1.4')}
      <span style="font-size: 14px; color: #E9A25C; font-weight: 600">${esc(pretty(w.verse))}${inPassage(w.verse, d.day.ref) ? ' · in today’s reading' : ''}</span>
    </section>

    <section style="${card(12, 22)}">
      <h3 style="font-size: 16px; font-weight: 600">Where this fits</h3>
      <div style="display: flex; flex-direction: column; gap: 0">${flow}</div>
    </section>

    <section style="${card(8, 22)}">
      <h3 style="font-size: 16px; font-weight: 600">During the day</h3>
      <span style="font-size: 14px; color: #4A453F">Midday check-in at ${fmtTimeLong(S.reminders.midday)}: recall the verse without looking, and ask whether you've practised today's answer to question 6.</span>
    </section>

    <section id="pray" class="eb" style="${card(12, 22)}; scroll-margin-top: 16px">
      <div style="display: flex; align-items: center; gap: 8px">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#B85C0E" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I.prayer}</svg>
        <h3 style="font-size: 16px; font-weight: 600">Pray</h3>
      </div>
      <div style="background: #FBEEE2; border-radius: 12px; padding: 14px 16px; display: flex; flex-direction: column; gap: 6px">
        <span style="font-size: 11px; text-transform: uppercase; letter-spacing: .1em; color: #8A440A; font-weight: 600">A prayer to start with</span>
        <p style="margin: 0; font-style: italic; color: #3A2A1C; font-size: 15px; line-height: 1.6">${esc(d.day.prayer)}</p>
      </div>
      <label for="myprayer" style="font-weight: 600; font-size: 14px">My prayer</label>
      <textarea id="myprayer" data-act="myprayer" placeholder="Write your own prayer in response to today's reading…" style="min-height: 130px; box-sizing: border-box; width: 100%; resize: vertical; padding: 12px 14px; border: 1px solid #E1DBD2; border-radius: 12px; background: #FBFAF8; font-size: 15px; line-height: 1.5; color: #1F1D1A">${esc(r.prayer)}</textarea>
      <label style="display: inline-flex; align-items: center; gap: 10px; min-height: 44px; cursor: pointer; font-weight: 500; font-size: 14px"><input type="checkbox" data-act="prayed" ${r.prayed ? 'checked' : ''} style="width: 18px; height: 18px; accent-color: #B85C0E">I've prayed</label>
    </section>

    <section id="share" class="eb" style="${card(14, 22)}; scroll-margin-top: 16px">
      <div style="display: flex; flex-direction: column; gap: 4px">
        <h3 style="font-size: 16px; font-weight: 600">Share this study</h3>
        <span style="font-size: 13px; color: #6B655D">Send today's study to a friend or your group. You choose what goes in.</span>
      </div>
      <fieldset style="border: 0; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2px">
        <legend style="${SR}">Include in share</legend>
        ${sh('passage', 'Passage and context')}${sh('answers', 'My answers')}${sh('prayer', 'My prayer')}${sh('verse', 'Memory verse')}
      </fieldset>
      <a href="#" data-act="wa" target="_blank" rel="noopener" style="display: inline-flex; align-items: center; justify-content: center; gap: 6px; align-self: flex-start; min-height: 34px; padding: 0 14px; border-radius: 999px; border: 0; background: #1F7A4D; color: #FFFFFF; font-weight: 600; font-size: 13px; text-decoration: none"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 1-13.5 7.8L3 21l1.3-4.3A9 9 0 1 1 21 12Z"/></svg>Share on WhatsApp</a>
      <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px">
        <button type="button" data-act="copy" style="min-height: 44px; border-radius: 10px; border: 1px solid #D9D2C8; background: #FFFFFF; color: #1F1D1A; font-weight: 500; font-size: 13px">Copy text</button>
        <button type="button" data-act="image" style="min-height: 44px; border-radius: 10px; border: 1px solid #D9D2C8; background: #FFFFFF; color: #1F1D1A; font-weight: 500; font-size: 13px">Image</button>
        <button type="button" data-act="share" style="min-height: 44px; border-radius: 10px; border: 1px solid #D9D2C8; background: #FFFFFF; color: #1F1D1A; font-weight: 500; font-size: 13px">More…</button>
      </div>
    </section>
  </aside>
</main>
</div>`;
}
function inPassage(vref, pref) {
  const v = parseRef(vref)[0]; if (!v) return false;
  return parseRef(pref).some((s) => s.b === v.b && (s.c1 < v.c1 || (s.c1 === v.c1 && (s.v1 == null || s.v1 <= v.v1))) && (s.c2 > v.c1 || (s.c2 === v.c1 && (s.v2 == null || s.v2 >= (v.v2 || v.v1)))));
}
function isMemoryVerse(vref, b, c, v) {
  const m = parseRef(vref)[0]; if (!m || m.b !== b) return false;
  if (c < m.c1 || c > m.c2) return false;
  if (c === m.c1 && m.v1 != null && v < m.v1) return false;
  if (c === m.c2 && m.v2 != null && v > m.v2) return false;
  return true;
}
async function fillPassage(n) {
  const el = $('#passage'); if (!el) return;
  const d = DAYS[n - 1];
  let ref = d.day.ref;
  if (readerState.chapter) ref = parseRef(ref).map((s) => BOOKS[s.b][0] + ' ' + s.c1 + (s.c2 > s.c1 ? '-' + s.c2 : '')).join('; ');
  try {
    const segs = await getPassage(S.profile.translation, ref);
    if (!$('#passage') || readerState.n !== n) return;
    const sup = (v) => `<sup style="font-family: Inter, sans-serif; font-size: 11px; color: #A9530C; font-weight: 600; margin-right: 3px">${v}</sup>`;
    const total = segs.reduce((a, s) => a + s.verses.length, 0);
    const collapse = !readerState.all && !readerState.chapter && total > 8;
    const segsB = parseRef(ref);
    let html = '', shown = 0;
    segs.forEach((s, si) => {
      const b = segsB[si] ? segsB[si].b : null;
      let lastC = null, para = [];
      const flush = (mv) => { if (para.length) { html += mv ? `<p style="margin: 0; background: #FBEEE2; border-radius: 8px; padding: 6px 10px">${para.join(' ')} <span style="font-family: Inter, sans-serif; font-size: 12px; color: #8A440A; font-weight: 600">Memory verse</span></p>` : `<p style="margin: 0">${para.join(' ')}</p>`; para = []; } };
      let gap = false;
      s.verses.forEach((v, i) => {
        if (v.c !== lastC) { flush(); html += `<h3 style="font-family: Outfit, sans-serif; font-size: 15px; font-weight: 600; color: #6B655D">${esc(BOOKS[b] ? (b === 18 ? "Psalm" : BOOKS[b][0]) : s.label)} ${v.c}</h3>`; lastC = v.c; }
        const mv = b != null && isMemoryVerse(d.week.verse, b, v.c, v.v);
        const idx = shown++;
        if (collapse && idx >= 5 && !mv) { if (!gap) { flush(); html += '<p style="margin: 0; color: #9A938A">…</p>'; gap = true; } return; }
        gap = false;
        if (mv) { flush(); para.push(vsp(b, v.c, v.v, sup(v.v) + esc(v.text))); flush(true); return; }
        para.push(vsp(b, v.c, v.v, sup(v.v) + esc(v.text)));
        if (para.length >= 3) flush();
      });
      flush();
    });
    el.innerHTML = html + bibleCredit();
    const sa = $('#showall');
    if (sa) sa.innerHTML = (!readerState.chapter && total > 8) ? `<button type="button" data-act="showall" style="min-height: 44px; padding: 0 16px; border-radius: 10px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; font-weight: 500; color: #1F1D1A">${readerState.all ? 'Show fewer verses' : 'Show all ' + total + ' verses'}</button>` : '';
  } catch (e) { el.innerHTML = '<p style="margin: 0">This passage couldn’t be loaded. Check your connection, or open it in another version below.</p>'; }
}
function shareText(n) {
  const d = DAYS[n - 1], r = dayRec(n), on = (k) => { const el = $(`[data-share="${k}"]`); return !el || el.checked; };
  let t = `Remain · Day ${n}: ${pretty(d.day.ref)}\n`;
  if (on('passage')) t += d.day.context + '\n';
  if (on('answers')) QUESTIONS.forEach((q, i) => { if (r.answers[i].trim()) t += `\n${i + 1}. ${q}\n${r.answers[i].trim()}\n`; });
  if (on('prayer') && r.prayer.trim()) t += `\nMy prayer:\n${r.prayer.trim()}\n`;
  if (on('verse')) { const vt = verseCache[S.profile.translation + d.week.verse]; t += `\nMemory verse: ${pretty(d.week.verse)}${vt ? '\n“' + vt + '”' : ''}`; }
  return t;
}

/* ---------- Week intro ---------- */
function viewWeek(wi) {
  wi = Math.min(Math.max(wi, 0), WEEKS.length - 1);
  const w = WEEKS[wi], f = firstNOfWeek(wi), prev = WEEKS[wi - 1], next = WEEKS[wi + 1];
  const fd = (() => { for (let i = 0; i < w.days.length; i++) { const x = dateOf(f + i); if (isFastDay(x)) return x; } return null; })();
  const h = heroFor(w.id, w)[2] || heroFor(w.id, w)[0];
  const box = (lab, ww, cur) => ww ? (cur
    ? `<div style="background: #FBEEE2; border: 2px solid #E0B88E; border-radius: 14px; padding: 18px; display: flex; flex-direction: column; gap: 4px"><span style="font-size: 12px; color: #8A440A; font-weight: 600">${lab}</span><span style="font-weight: 600">${esc(shortTitle(ww))}</span><span style="font-size: 14px; color: #3A2A1C">${esc(ww.summary ? ww.summary.text : ww.question)}</span></div>`
    : `<a href="#week/${WEEKS.indexOf(ww)}" style="background: #FFFFFF; border: 1px solid #E8E3DC; border-radius: 14px; padding: 18px; display: flex; flex-direction: column; gap: 4px; text-decoration: none; color: inherit"><span style="font-size: 12px; color: #6B655D; font-weight: 600">${lab}</span><span style="font-weight: 600">${esc(shortTitle(ww))}</span><span style="font-size: 14px; color: #4A453F">${esc(ww.summary ? ww.summary.text : ww.question)}</span></a>`) : '';
  const t = 'font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;';
  const rows = w.days.map((x, i) => {
    const nn = f + i, dd = dateOf(nn), fast = isFastDay(dd), last = i === w.days.length - 1;
    const tag = (x.kind === 'linked' ? 'Linked passage' : 'Main story') + (fast ? ' · Fast day' : '') + (last && dd.getDay() === 0 ? ' · Review' : '');
    const style = fast ? t + 'background:#FBEEE2;color:#8A440A' : x.kind === 'linked' ? t + 'background:#E4ECF4;color:#2C4A66' : t + 'background:#F1EEE9;color:#4A453F';
    return `<a href="#day/${nn}" class="rowlink" style="display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 14px; padding: 12px 0; border-top: 1px solid #F1EEE9">
          <span style="font-size: 13px; color: #6B655D; padding-top: 2px">${dShort(dd)}</span>
          <div style="display: flex; flex-direction: column; gap: 2px; min-width: 0"><span style="display: flex; flex-wrap: wrap; gap: 8px; align-items: baseline"><span style="font-weight: 600">${esc(pretty(x.ref))}</span><span style="${style}">${tag}</span></span><span style="font-size: 14px; color: #4A453F">${esc(x.context)}</span></div></a>`;
  }).join('');
  const lastD = dateOf(f + w.days.length - 1);
  return `<div style="min-height: 100vh; font-family: Inter, system-ui, sans-serif; color: #1F1D1A; background: #F7F5F2; font-size: 15px; line-height: 1.55">
${topbar(1100, `<span style="font-size: 14px; color: #6B655D">${weekLabel(wi)} · ${dm(dateOf(f))}–${dm(lastD)}</span>`)}
<section style="position: relative; overflow: hidden; background: #24405A; color: #F7F5F2">
  <svg class="layer" viewBox="0 0 900 340" preserveAspectRatio="xMaxYMax slice" role="img" aria-label="${esc(h.alt)}" style="position: absolute; inset: 0; width: 100%; height: 100%">${h.svg('wi' + wi)}</svg>
  <div aria-hidden="true" style="position: absolute; inset: 0; background: linear-gradient(90deg, rgba(18,22,28,.88) 0%, rgba(18,22,28,.55) 50%, rgba(18,22,28,0) 80%)"></div>
  <div style="position: relative; max-width: 1100px; margin: 0 auto; box-sizing: border-box; padding: 56px clamp(16px, 3vw, 40px) 64px; display: flex; flex-direction: column; gap: 14px">
    <span style="font-size: 12px; text-transform: uppercase; letter-spacing: .12em; color: #F0C27A; font-weight: 600">This week's story</span>
    <h1 style="font-size: clamp(30px, 5vw, 44px); font-weight: 600; line-height: 1.1; max-width: 620px">${esc(w.title)}</h1>
    <p style="margin: 0; max-width: 560px; font-size: 18px; color: #E6E2DC">The big question: ${esc(w.question.charAt(0).toLowerCase() + w.question.slice(1))}</p>
  </div>
</section>

<main style="max-width: 1100px; margin: 0 auto; box-sizing: border-box; padding: 32px clamp(16px, 3vw, 40px) 56px; display: flex; flex-direction: column; gap: 28px">
  <section style="display: flex; flex-direction: column; gap: 12px">
    <h2 style="font-size: 20px; font-weight: 600">Where we are in the story</h2>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 12px">${box('LAST WEEK', prev)}${box('THIS WEEK', w, true)}${box('NEXT WEEK', next)}</div>
  </section>

  <div style="display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start">
    <section style="flex: 2 1 520px; min-width: 0; ${card(4)}">
      <h2 style="font-size: 20px; font-weight: 600; margin-bottom: 10px">How the week flows</h2>
      ${rows}
    </section>
    <aside style="flex: 1 1 300px; min-width: 0; display: flex; flex-direction: column; gap: 20px">
      <section style="background: #24211D; color: #F7F5F2; border-radius: 18px; padding: 22px; display: flex; flex-direction: column; gap: 10px">
        <span style="${eyebrow('#E9A25C')}">Memory verse</span>
        ${verseSpan(w.verse, 'margin: 0; font-family: Inter, system-ui, sans-serif; font-size: 17px; line-height: 1.55')}
        <span style="font-size: 14px; color: #E9A25C; font-weight: 600">${esc(pretty(w.verse))}</span>
      </section>
      ${S.fasting.often !== 'off' ? `<section style="background: #FBEEE2; border-radius: 18px; padding: 22px; display: flex; flex-direction: column; gap: 6px">
        <span style="${eyebrow('#8A440A')}">Fast${fd ? ' · ' + fmt(fd, { weekday: 'long', day: 'numeric', month: 'long' }) : ''}</span>
        <span style="font-family: Outfit, sans-serif; font-size: 18px; font-weight: 600">${esc(w.fast.focus)}</span>
        <span style="font-size: 14px; color: #3A2A1C">${esc(pretty(w.fast.refs))}. ${esc(w.fast.questions[0])}</span>
      </section>` : ''}
      <section style="${card(6, 22)}">
        <h3 style="font-size: 16px; font-weight: 600">Look out for this</h3>
        <span style="font-size: 14px; color: #4A453F">${esc(w.look)}</span>
      </section>
    </aside>
  </div>

  <a href="#day/${f}" style="align-self: flex-start; display: inline-flex; align-items: center; min-height: 38px; padding: 0 18px; border-radius: 999px; font-size: 14px; background: #B85C0E; color: #FFFFFF; text-decoration: none; font-weight: 600">Start ${WEEKDAYS[dateOf(f).getDay()]}'s reading</a>
</main>
</div>`;
}

/* ---------- Reading plan ---------- */
const planState = { month: null, open: null, q: '' };
function viewPlan() {
  const tn = todayN(), cw = weekOfN(curN());
  const end = addDays(start(), TOTAL() - 1);
  const months = []; for (let d = new Date(start().getFullYear(), start().getMonth(), 1); d <= end; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) months.push(d);
  const curMonth = planState.month != null ? planState.month : Math.max(0, months.findIndex((m) => m.getMonth() === today().getMonth() && m.getFullYear() === today().getFullYear()));
  if (planState.open == null) planState.open = cw;
  const mStart = months[curMonth] || months[0], mEnd = new Date(mStart.getFullYear(), mStart.getMonth() + 1, 0);
  const q = planState.q.toLowerCase();
  const chip = (s) => 'font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;white-space:nowrap;' + (s === 'Done' ? 'background:#E3EFE6;color:#2F5F3E' : s === 'This week' ? 'background:#B85C0E;color:#FFFFFF' : 'background:#F1EEE9;color:#6B655D');
  const dayStyle = (s) => 'display:flex;flex-direction:column;gap:1px;padding:10px 12px;border-radius:10px;text-decoration:none;' + (s === 'done' ? 'background:#F2F7F3;border:1px solid #D7E7DB' : s === 'today' ? 'background:#FBEEE2;border:2px solid #B85C0E' : 'background:#FBFAF8;border:1px solid #EDE8E1');
  const weeks = WEEKS.map((w, wi) => ({ w, wi, f: firstNOfWeek(wi) })).filter(({ w, wi, f }) => {
    if (q) return (w.title + ' ' + refsSummary(w) + ' ' + w.verse + ' ' + w.days.map((x) => x.ref + ' ' + x.context).join(' ')).toLowerCase().includes(q);
    const a = dateOf(f), b = dateOf(f + w.days.length - 1);
    return b >= mStart && a <= mEnd;
  });
  const monthLabel = (m, i) => (i === 0 || m.getMonth() === 0 || i === months.length - 1 ? fmt(m, { month: 'short', year: 'numeric' }) : fmt(m, { month: 'short' }));
  const lastContent = dateOf(DAYS.length);
  return `<div style="min-height: 100vh; font-family: Inter, system-ui, sans-serif; color: #1F1D1A; background: #F7F5F2; font-size: 15px; line-height: 1.5">
${topbar(1100, `<label for="find" style="display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 14px; border: 1px solid #E1DBD2; border-radius: 12px; background: #FBFAF8; flex: 0 1 320px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6B655D" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span style="${SR}">Find a passage or theme</span><input id="find" type="search" value="${esc(planState.q)}" placeholder="Find a passage or theme" style="border: 0; background: transparent; outline-offset: 4px; font-size: 14px; width: 100%; color: #1F1D1A"></label>`)}
<main style="max-width: 1100px; margin: 0 auto; box-sizing: border-box; padding: 28px clamp(16px, 3vw, 40px) 56px; display: flex; flex-direction: column; gap: 20px">
  <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 12px">
    <div style="display: flex; flex-direction: column; gap: 4px">
      <span style="font-size: 13px; color: #6B655D; text-transform: uppercase; letter-spacing: .08em">${fmt(start(), { day: 'numeric', month: 'short', year: 'numeric' })} – ${fmt(end, { day: 'numeric', month: 'short', year: 'numeric' })} · ${TOTAL()} days</span>
      <h1 style="font-size: 36px; font-weight: 600">Reading plan</h1>
    </div>
    <a href="#map" style="font-size: 14px; font-weight: 500">See it on the journey map</a>
  </div>

  <nav aria-label="Months" style="overflow-x: auto">
    <div style="display: flex; gap: 6px; width: max-content">${months.map((m, i) => {
      const past = new Date(m.getFullYear(), m.getMonth() + 1, 0) < today(), on = i === curMonth && !q;
      return `<button type="button" data-act="month" data-i="${i}" aria-current="${on ? 'page' : 'false'}" style="display:inline-flex;align-items:center;min-height:40px;padding:0 14px;border-radius:999px;font-size:14px;cursor:pointer;${on ? 'border:0;background:#24211D;color:#F7F5F2;font-weight:600' : past ? 'border:0;background:#E3EFE6;color:#2F5F3E' : 'background:#FFFFFF;color:#4A453F;border:1px solid #E8E3DC'}">${monthLabel(m, i)}</button>`;
    }).join('')}</div>
  </nav>

  <section style="display: flex; flex-direction: column; gap: 14px">
    ${weeks.length ? weeks.map(({ w, wi, f }) => {
      const dn = w.days.filter((x, i) => isDone(f + i)).length;
      const status = dn === w.days.length ? 'Done' : wi === cw ? 'This week' : 'Coming up';
      const open = planState.open === wi || !!q;
      const a = dateOf(f), b = dateOf(f + w.days.length - 1);
      const dates = a.getMonth() === b.getMonth() ? a.getDate() + '–' + dm(b) : dm(a) + ' – ' + dm(b);
      const hh = heroFor(w.id, w)[0], pad = isPhone() ? 0 : 0;
      return `<div style="background: #FFFFFF; border: 1px solid #E8E3DC; border-radius: 20px; overflow: hidden; display: flex; flex-direction: column">
        <button type="button" data-act="openweek" data-wi="${wi}" aria-expanded="${open}" style="position: relative; display: block; width: 100%; border: 0; padding: 0; margin: 0; text-align: left; color: #F7F5F2; font: inherit; cursor: pointer; background: #24405A; overflow: hidden; min-height: ${isPhone() ? 132 : 150}px">
          <svg viewBox="0 0 900 340" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" style="position: absolute; inset: 0; width: 100%; height: 100%; display: block">${hh.svg('pt' + wi)}</svg>
          <span aria-hidden="true" style="position: absolute; inset: 0; background: linear-gradient(90deg, rgba(18,22,28,.88) 0%, rgba(18,22,28,.55) 55%, rgba(18,22,28,0) 85%)"></span>
          <span style="position: relative; display: flex; flex-direction: column; gap: 6px; padding: ${isPhone() ? '16px' : '22px 26px'}; max-width: ${isPhone() ? '78%' : '620px'}">
            <span style="font-size: 12px; text-transform: uppercase; letter-spacing: .1em; color: #F0C27A; font-weight: 600">${weekLabel(wi)} · ${dates}</span>
            <span style="font-family: Outfit, sans-serif; font-size: ${isPhone() ? 20 : 24}px; font-weight: 600; line-height: 1.2">${esc(w.title)}</span>
            <span style="font-size: 13px; color: #E6E2DC">${esc(refsSummary(w))} · Memory verse ${esc(pretty(w.verse))}</span>
          </span>
          <span style="position: absolute; right: 12px; top: 12px; ${chip(status)}">${status}</span>
        </button>
        <div style="padding: ${open ? (isPhone() ? '14px 16px 16px' : '16px 22px 20px') : '0'}; display: flex; flex-direction: column; gap: 10px">
        ${open ? `<div style="display: grid; grid-template-columns: ${isPhone() ? 'repeat(2, minmax(0, 1fr))' : 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))'}; gap: 8px; padding-left: 0">${w.days.map((x, i) => {
          const nn = f + i, dd = dateOf(nn), s = isDone(nn) ? 'done' : nn === tn ? 'today' : '';
          return `<a href="#day/${nn}" style="${dayStyle(s)}"><span style="font-size: 12px; color: #6B655D">${dShort(dd)}${isFastDay(dd) ? ' · Fast' : ''}${nn === tn ? ' · Today' : ''}</span><span style="font-weight: 600; color: #1F1D1A">${esc(pretty(x.ref))}</span><span style="font-size: 12px; color: #6B655D">${x.kind === 'linked' ? 'Linked passage' : 'Main story'}</span></a>`;
        }).join('')}</div>
        <a href="#week/${wi}" style="font-size: 13px; font-weight: 500">Read the week intro</a>` : ''}
        </div>
      </div>`;
    }).join('') : `<div style="padding: 22px 0; color: #6B655D">${q ? 'Nothing in the plan matches that yet.' : `The readings for this month are being written. So far the plan runs to ${fmt(lastContent, { day: 'numeric', month: 'long' })}.`}</div>`}
  </section>
  <span style="font-size: 13px; color: #6B655D">Later months are added in batches as the year goes on.</span>
</main>
</div>`;
}

/* ---------- Journal ---------- */
const journalState = { filter: 'all', q: '', sel: null };
function journalItems() {
  const items = [];
  journalEntries().forEach((n) => { const r = S.days[n], d = DAYS[n - 1]; items.push({ kind: 'Study', key: 'd' + n, n, date: dateOf(n), ref: pretty(d.day.ref), text: r.answers.join(' ') + ' ' + (r.prayer || ''), excerpt: (r.answers.find((a) => a.trim()) || r.prayer || '').trim(), prayerOnly: !r.answers.some((a) => a.trim()) }); });
  Object.keys(S.fastNotes).forEach((k) => { const a = S.fastNotes[k]; if (!a.some((x) => x.trim())) return; const dd = parseIso(k), w = WEEKS[weekOfDate(dd)]; items.push({ kind: 'Fast', key: 'f' + k, fk: k, date: dd, ref: (w ? w.fast.focus : 'Fasting day'), text: a.join(' '), excerpt: a.find((x) => x.trim()).trim() }); });
  Object.keys(S.reviews || {}).forEach((id) => { const txt = (S.reviews[id] || '').trim(); const wi = WEEKS.findIndex((w) => w.id === id); if (!txt || wi < 0) return; const f = firstNOfWeek(wi); items.push({ kind: 'Review', key: 'r' + id, wi, date: dateOf(f + WEEKS[wi].days.length - 1), ref: 'Sunday review · ' + weekLabel(wi), text: txt, excerpt: txt }); });
  return items.sort((a, b) => b.date - a.date);
}
function viewJournal() {
  const q = journalState.q.toLowerCase();
  const all = journalItems();
  const items = all.filter((it) => (journalState.filter === 'all' || (journalState.filter === 'study' && it.kind === 'Study') || (journalState.filter === 'prayers' && it.kind === 'Study' && (S.days[it.n].prayer || '').trim()) || (journalState.filter === 'fast' && it.kind === 'Fast') || (journalState.filter === 'reviews' && it.kind === 'Review')) && (!q || (it.ref + ' ' + it.text).toLowerCase().includes(q)));
  const sel = items.find((it) => it.key === journalState.sel) || items[0];
  const it = (on) => 'display:flex;flex-direction:column;gap:2px;padding:14px 16px;border-radius:12px;text-decoration:none;border:0;text-align:left;font:inherit;cursor:pointer;' + (on ? 'background:#FBEEE2' : 'background:transparent');
  const fbtn = (k, l) => journalState.filter === k
    ? `<button type="button" data-act="jfilter" data-k="${k}" aria-pressed="true" style="min-height: 40px; padding: 0 14px; border-radius: 999px; border: 0; background: #24211D; color: #F7F5F2; font-size: 14px; font-weight: 600">${l}</button>`
    : `<button type="button" data-act="jfilter" data-k="${k}" aria-pressed="false" style="min-height: 40px; padding: 0 14px; border-radius: 999px; border: 1px solid #E1DBD2; background: #FFFFFF; font-size: 14px; color: #1F1D1A">${l}</button>`;
  let detail = '';
  if (sel && sel.kind === 'Study') {
    const r = S.days[sel.n], d = DAYS[sel.n - 1];
    detail = `<div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 10px; align-items: flex-start">
        <div style="display: flex; flex-direction: column; gap: 4px">
          <span style="font-size: 13px; color: #6B655D">Day ${sel.n} · ${fmt(sel.date)} · ${d.day.kind === 'linked' ? 'Linked passage' : 'Main story'}</span>
          <h2 style="font-size: 28px; font-weight: 600">${esc(sel.ref)}</h2>
          <span style="font-size: 14px; color: #4A453F">${weekLabel(d.wi)} · ${esc(d.week.title)}</span>
        </div>
        <div style="display: flex; gap: 8px">
          <a href="#day/${sel.n}" style="min-height: 44px; padding: 0 14px; border-radius: 10px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; color: #1F1D1A; display: inline-flex; align-items: center; text-decoration: none">Edit</a>
          <button type="button" data-act="jshare" data-n="${sel.n}" style="min-height: 44px; padding: 0 14px; border-radius: 10px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; color: #1F1D1A">Share</button>
        </div>
      </div>
      ${QUESTIONS.map((qq, i) => r.answers[i].trim() ? `<div style="display: flex; flex-direction: column; gap: 4px"><span style="font-size: 13px; font-weight: 600; color: #8A440A">${i + 1}. ${qq}</span><p style="margin: 0; font-family: Literata, Georgia, serif; font-size: 16px; line-height: 1.6; color: #2A2622; white-space: pre-wrap">${esc(r.answers[i].trim())}</p></div>` : '').join('')}
      ${(r.prayer || '').trim() ? `<div style="display: flex; flex-direction: column; gap: 4px; padding: 16px; border-radius: 12px; background: #FBEEE2"><span style="font-size: 13px; font-weight: 600; color: #8A440A">My prayer</span><p style="margin: 0; font-family: Literata, Georgia, serif; font-style: italic; font-size: 16px; line-height: 1.6; color: #3A2A1C; white-space: pre-wrap">${esc(r.prayer.trim())}</p></div>` : ''}`;
  } else if (sel && sel.kind === 'Review') {
    const w = WEEKS[sel.wi];
    detail = `<div style="display: flex; flex-direction: column; gap: 4px"><span style="font-size: 13px; color: #6B655D">${esc(sel.ref)} · ${fmt(sel.date)}</span><h2 style="font-size: 28px; font-weight: 600">${esc(w.title)}</h2><span style="font-size: 14px; color: #4A453F">Memory verse ${esc(pretty(w.verse))}</span></div>
      <div style="display: flex; flex-direction: column; gap: 4px"><span style="font-size: 13px; font-weight: 600; color: #8A440A">Where did you see God at work this week?</span><p style="margin: 0; font-family: Literata, Georgia, serif; font-size: 16px; line-height: 1.6; color: #2A2622; white-space: pre-wrap">${esc(sel.text)}</p></div>
      <a href="#progress" style="font-size: 14px; font-weight: 500">Edit in Progress</a>`;
  } else if (sel) {
    const w = WEEKS[weekOfDate(sel.date)], a = S.fastNotes[sel.fk];
    detail = `<div style="display: flex; flex-direction: column; gap: 4px"><span style="font-size: 13px; color: #6B655D">Fasting day · ${fmt(sel.date)}</span><h2 style="font-size: 28px; font-weight: 600">${esc(sel.ref)}</h2><span style="font-size: 14px; color: #4A453F">${esc(pretty(w.fast.refs))}</span></div>
      ${w.fast.questions.map((qq, i) => (a[i] || '').trim() ? `<div style="display: flex; flex-direction: column; gap: 4px"><span style="font-size: 13px; font-weight: 600; color: #8A440A">${i + 1}. ${esc(qq)}</span><p style="margin: 0; font-family: Literata, Georgia, serif; font-size: 16px; line-height: 1.6; color: #2A2622; white-space: pre-wrap">${esc(a[i].trim())}</p></div>` : '').join('')}`;
  }
  return `<div style="min-height: 100vh; font-family: Inter, system-ui, sans-serif; color: #1F1D1A; background: #F7F5F2; font-size: 15px; line-height: 1.5">
${topbar(1240, `<button type="button" data-act="backup" style="min-height: 44px; padding: 0 16px; border-radius: 10px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; color: #1F1D1A">Back up journal</button>`)}
<main style="max-width: 1240px; margin: 0 auto; box-sizing: border-box; padding: 28px clamp(16px, 3vw, 40px) 56px; display: flex; flex-direction: column; gap: 20px">
  <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 12px">
    <div style="display: flex; flex-direction: column; gap: 4px">
      <span style="font-size: 13px; color: #6B655D; text-transform: uppercase; letter-spacing: .08em">${all.length} ${all.length === 1 ? 'entry' : 'entries'} · since ${dayMonth(start())}</span>
      <h1 style="font-size: 36px; font-weight: 600">Journal</h1>
    </div>
    <label for="jsearch" style="display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 14px; border: 1px solid #E1DBD2; border-radius: 12px; background: #FFFFFF; flex: 0 1 360px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6B655D" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span style="${SR}">Search your journal</span><input id="jsearch" type="search" value="${esc(journalState.q)}" placeholder="Search your words, e.g. worry" style="border: 0; background: transparent; font-size: 14px; width: 100%; color: #1F1D1A"></label>
  </div>

  <div style="display: flex; flex-wrap: wrap; gap: 8px">${fbtn('all', 'All')}${fbtn('study', 'Study answers')}${fbtn('prayers', 'Prayers')}${fbtn('reviews', 'Sunday reviews')}${fbtn('fast', 'Fasting days')}</div>

  ${items.length ? `<div style="display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start">
    <section style="flex: 1 1 360px; min-width: 0; background: #FFFFFF; border: 1px solid #E8E3DC; border-radius: 18px; padding: 8px; display: flex; flex-direction: column">
      ${items.map((e) => `<button type="button" data-act="jsel" data-k="${e.key}" style="${it(sel && e.key === sel.key)}">
          <span style="display: flex; justify-content: space-between; gap: 8px; font-size: 12px; color: #6B655D"><span>${fmt(e.date, { weekday: 'short', day: 'numeric', month: 'short' })}</span><span>${e.kind}</span></span>
          <span style="font-weight: 600; color: #1F1D1A">${esc(e.ref)}</span>
          <span style="font-size: 14px; color: #4A453F">${esc(e.excerpt.slice(0, 110))}${e.excerpt.length > 110 ? '…' : ''}</span>
        </button>`).join('')}
    </section>
    <article style="flex: 2 1 520px; min-width: 0; background: #FFFFFF; border: 1px solid #E8E3DC; border-radius: 18px; padding: 28px; display: flex; flex-direction: column; gap: 18px">${detail}</article>
  </div>` : `<section style="${card(10)}"><span style="font-weight: 600">${q ? 'Nothing matches that search.' : journalState.filter === 'reviews' ? 'No Sunday reviews yet.' : journalState.filter === 'fast' ? 'No fasting-day notes yet.' : 'Your journal is empty for now.'}</span><span style="color: #6B655D">${q ? 'Try another word.' : journalState.filter === 'reviews' ? 'Your weekly reviews will appear here.' : 'Answers and prayers you write appear here.'}</span>${q ? '' : `<a href="#day/${curN()}" style="align-self: flex-start; min-height: 44px; padding: 0 18px; border-radius: 10px; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 14px; display: inline-flex; align-items: center; text-decoration: none">Open today's study</a>`}</section>`}
</main>
</div>`;
}

/* ---------- Prayer list ---------- */
let answering = null;
function viewPrayers(tab) {
  const open = S.prayers.filter((p) => !p.answered), answered = S.prayers.filter((p) => p.answered);
  const t = iso(today()), ans = tab === 'answered';
  const done = 'min-height:40px;padding:0 14px;border-radius:10px;border:0;background:#B85C0E;color:#FFFFFF;font-size:13px;font-weight:600';
  const todo = 'min-height:40px;padding:0 14px;border-radius:10px;border:1px solid #D9D2C8;background:#FFFFFF;color:#1F1D1A;font-size:13px';
  const meta = (p) => { const c = (p.prayed || []).length; return 'Since ' + dm(parseIso(p.created)) + ' · prayed ' + (c === 0 ? 'not yet' : c === 1 ? 'once' : c + ' times') + (p.verse ? ' · ' + pretty(p.verse) : ''); };
  const tabA = (href, label, on, green) => on
    ? `<a href="${href}" aria-current="page" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 10px; background: #24211D; color: #F7F5F2; text-decoration: none; font-weight: 600">${label}</a>`
    : `<a href="${href}" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 10px; ${green ? 'color: #2F5F3E; border: 1px solid #CFE2D4; background: #F2F7F3' : 'color: #1F1D1A; border: 1px solid #E8E3DC; background: #FFFFFF'}; text-decoration: none; font-weight: 600">${label}</a>`;
  const list = ans ? answered : open;
  return `<div style="min-height: 100vh; font-family: Inter, system-ui, sans-serif; color: #1F1D1A; background: #F7F5F2; font-size: 15px; line-height: 1.5">
${topbar(1100, `<div style="display: flex; gap: 6px">${tabA('#prayers', 'Open · ' + open.length, !ans)}${tabA('#prayers/answered', 'Answered · ' + answered.length, ans, true)}</div>`)}
<main style="max-width: 1100px; margin: 0 auto; box-sizing: border-box; padding: 28px clamp(16px, 3vw, 40px) 56px; display: flex; flex-direction: column; gap: 22px">
  <h1 style="font-size: 36px; font-weight: 600">${ans ? 'Answered prayers' : 'Prayer list'}</h1>

  ${ans ? '' : `<form id="addprayer" style="background: #FFFFFF; border: 1px solid #E8E3DC; border-radius: 18px; padding: 22px; display: flex; flex-direction: column; gap: 14px">
    <h2 style="font-size: 18px; font-weight: 600">Add a request</h2>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 12px">
      <label for="pr" style="display: flex; flex-direction: column; gap: 6px; font-weight: 600; grid-column: 1 / -1">What would you like to pray for?<input id="pr" type="text" required placeholder="e.g. Strength for my sister's exams" style="min-height: 48px; padding: 0 14px; border: 1px solid #E1DBD2; border-radius: 12px; font-size: 15px; font-weight: 400; color: #1F1D1A"></label>
      <label for="pfor" style="display: flex; flex-direction: column; gap: 6px; font-weight: 600">For<select id="pfor" style="min-height: 48px; padding: 0 14px; border: 1px solid #E1DBD2; border-radius: 12px; background: #FFFFFF; font-size: 15px; font-weight: 400; color: #1F1D1A">${['Me', 'Family', 'Friends', 'Church', 'Work', 'The world'].map((x) => `<option>${x}</option>`).join('')}</select></label>
      <label for="pverse" style="display: flex; flex-direction: column; gap: 6px; font-weight: 600">A verse to pray with (optional)<input id="pverse" type="text" placeholder="e.g. Philippians 4:6–7" style="min-height: 48px; padding: 0 14px; border: 1px solid #E1DBD2; border-radius: 12px; font-size: 15px; font-weight: 400; color: #1F1D1A"></label>
    </div>
    <button type="submit" style="align-self: flex-start; min-height: 44px; padding: 0 20px; border-radius: 10px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 14px">Add to my list</button>
  </form>`}

  ${list.length ? `<section style="background: #FFFFFF; border: 1px solid #E8E3DC; border-radius: 18px; padding: 8px 22px; display: flex; flex-direction: column">
    ${list.map((p) => { const pt = (p.prayed || []).includes(t);
      return `<div style="display: flex; flex-wrap: wrap; gap: 14px; align-items: center; padding: 16px 0; border-bottom: 1px solid #F1EEE9">
        <div style="flex: 1 1 320px; min-width: 0; display: flex; flex-direction: column; gap: 2px">
          <span style="display: flex; flex-wrap: wrap; gap: 8px; align-items: baseline"><span style="font-weight: 600">${esc(p.text)}</span><span style="font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 999px; background: #F1EEE9; color: #4A453F">${esc(p.for)}</span></span>
          <span style="font-size: 13px; color: #6B655D">${esc(meta(p))}</span>
          ${p.answered ? `<span style="font-size: 14px; color: #2F5F3E; margin-top: 4px"><b>Answered ${dm(parseIso(p.answered.date))}:</b> ${esc(p.answered.note)}</span>` : ''}
        </div>
        ${p.answered ? `<button type="button" data-act="unanswer" data-id="${p.id}" style="${todo}">Move back to open</button>`
          : `<button type="button" data-act="prayedfor" data-id="${p.id}" style="${pt ? done : todo}">${pt ? '✓ Prayed today' : 'Prayed today'}</button>
        <button type="button" data-act="answerform" data-id="${p.id}" style="min-height: 40px; padding: 0 14px; border-radius: 10px; border: 1px solid #CFE2D4; background: #F2F7F3; color: #2F5F3E; font-size: 13px; font-weight: 600">Mark answered</button>`}
        ${answering === p.id ? `<div style="flex-basis: 100%; display: flex; flex-direction: column; gap: 8px; padding: 14px 16px; border-radius: 12px; background: #F2F7F3; border: 1px solid #CFE2D4">
          <label for="an" style="font-weight: 600; color: #2F5F3E">What happened?</label>
          <textarea id="an" placeholder="Write how God answered…" style="min-height: 76px; box-sizing: border-box; width: 100%; resize: vertical; padding: 12px 14px; border: 1px solid #CFE2D4; border-radius: 12px; background: #FFFFFF; font-size: 15px; color: #1F1D1A"></textarea>
          <div style="display: flex; flex-wrap: wrap; gap: 8px"><button type="button" data-act="answer" data-id="${p.id}" style="min-height: 40px; padding: 0 16px; border-radius: 10px; border: 0; background: #4F8A63; color: #FFFFFF; font-size: 13px; font-weight: 600">Save as answered</button><button type="button" data-act="answercancel" style="${todo}">Cancel</button><button type="button" data-act="delprayer" data-id="${p.id}" style="${todo}; margin-left: auto">Remove request</button></div>
        </div>` : ''}
      </div>`; }).join('')}
  </section>` : `<section style="${card(6, 22)}"><span style="font-weight: 600">${ans ? 'No answered prayers yet.' : 'No open requests yet.'}</span><span style="font-size: 14px; color: #6B655D">${ans ? 'When God answers, mark the request answered and write what happened. This list becomes a record of His faithfulness.' : 'Add the people and situations you want to pray for.'}</span></section>`}

  ${ans ? '' : `<section style="background: #F2F7F3; border: 1px solid #CFE2D4; border-radius: 18px; padding: 20px 22px; display: flex; flex-wrap: wrap; gap: 14px; align-items: center; justify-content: space-between">
    <div style="display: flex; flex-direction: column; gap: 2px; flex: 1 1 300px; min-width: 0">
      <span style="font-weight: 600; color: #2F5F3E">When God answers, write it down</span>
      <span style="font-size: 14px; color: #3A4A3E">Marking a prayer answered asks what happened, then moves it to your Answered list.</span>
    </div>
    <a href="#prayers/answered" style="font-size: 14px; font-weight: 600; color: #2F5F3E">See answered prayers</a>
  </section>`}
</main>
</div>`;
}

/* ---------- Memory verse practice ---------- */
const vp = { wi: null, mode: 0, level: 0, typed: 0, slips: 0, built: [], list: false, wrong: null };
const verseCache = {};
const curW = () => { if (vp.my) { const m = (S.mylearn || []).find((x) => x.id === vp.my); return m ? { id: 'my:' + m.id, verse: m.ref, my: true, text: m.text } : { id: 'my:' + vp.my, verse: '', my: true, text: '' }; } return WEEKS[vp.wi]; };
const curText = async () => { const w = curW(); return w.my ? w.text : await verseText(w.verse); };
async function verseText(ref) { const k = S.profile.translation + ref; if (!verseCache[k]) verseCache[k] = (await getVerseText(S.profile.translation, ref).catch(() => '')).replace(/^[“"‘']+|[”"’']+$/g, ''); return verseCache[k]; }
function viewVerse(wi, sub) {
  const reachedMax = weekOfN(curN());
  const myId = typeof wi === 'string' && wi.startsWith('my:') ? wi.slice(3) : null;
  const myOn = !!(myId && (S.mylearn || []).some((x) => x.id === myId));
  if (myOn || wi == null || typeof wi === 'string' || isNaN(wi)) wi = reachedMax;
  wi = Math.min(Math.max(wi, 0), WEEKS.length - 1);
  const key = myOn ? 'my:' + myId : wi;
  if (vp.key !== key) { Object.assign(vp, { key, wi, my: myOn ? myId : null, level: 0, typed: 0, slips: 0, built: [], wrong: null, ok: {} }); }
  vp.list = sub === 'list';
  const w = vp.my ? curW() : WEEKS[wi];
  const tab = (on) => 'min-height:40px;border:0;border-radius:9px;font-size:13px;cursor:pointer;' + (on ? 'background:#FFFFFF;color:#1F1D1A;font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.08)' : 'background:transparent;color:#6B655D');
  const coll = WEEKS.slice(0, reachedMax + 1).map((x, i) => i).filter((i) => i !== wi);
  const nextUp = coll.length ? WEEKS[coll[coll.length - 1]] : null;
  return `<div style="min-height: 100vh; background: #F7F5F2; display: flex; justify-content: center">
<div style="width: min(100%, 520px); min-height: 100vh; box-sizing: border-box; padding: 20px 16px 24px; display: flex; flex-direction: column; gap: 16px; font-family: Inter, system-ui, sans-serif; color: #1F1D1A; font-size: 14px; line-height: 1.5">
  <div style="display: flex; align-items: center; justify-content: space-between">
    <a href="#home" aria-label="Close practice" style="width: 44px; height: 44px; border-radius: 12px; border: 1px solid #E8E3DC; background: #FFFFFF; display: grid; place-items: center; color: #1F1D1A"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></a>
    <span style="font-size: 13px; color: #6B655D">${vp.my ? 'My verse' : weekLabel(wi) + ' verse'} · 3 min</span>
    <span style="width: 44px"></span>
  </div>

  ${vp.list ? '' : `<div role="tablist" aria-label="Practice type" style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; padding: 4px; border-radius: 12px; background: #EDE8E1">${['Fade words', 'First letters', 'Put in order'].map((l, i) => `<button type="button" role="tab" aria-selected="${vp.mode === i}" data-act="vmode" data-i="${i}" style="${tab(vp.mode === i)}">${l}</button>`).join('')}</div>`}

  <section id="practice" style="flex: 1; background: #FFFFFF; border: 1px solid #E8E3DC; border-radius: 18px; padding: 20px; display: flex; flex-direction: column; gap: 16px">
    ${vp.list ? `<span style="font-size: 13px; font-weight: 600; color: #A9530C">Your collection · ${reachedMax + 1} of ${WEEKS.length}</span>
      <div style="display: flex; flex-direction: column; gap: 8px">${WEEKS.slice(0, reachedMax + 1).map((x, i) => `<a href="#verse/${i}" style="display: flex; justify-content: space-between; gap: 10px; align-items: center; padding: 12px 14px; border-radius: 12px; border: 1px solid ${i === wi ? '#E0B88E' : '#EDE8E1'}; background: ${i === wi ? '#FBEEE2' : '#FBFAF8'}; text-decoration: none; color: #1F1D1A"><span style="display: flex; flex-direction: column"><span style="font-weight: 600">${esc(pretty(x.verse))}</span><span style="font-size: 12px; color: #6B655D">${weekLabel(i)} · ${esc(shortTitle(x))}</span></span>${S.learned[x.id] ? '<span style="font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 999px; background: #E3EFE6; color: #2F5F3E">Learned</span>' : ''}</a>`).join('')}</div>
      <span style="font-size: 13px; font-weight: 600; color: #A9530C; margin-top: 8px">My verses to learn${(S.mylearn || []).length ? ' · ' + S.mylearn.length : ''}</span>
      ${(S.mylearn || []).length ? `<div style="display: flex; flex-direction: column; gap: 8px">${S.mylearn.map((m) => `<div style="display: flex; align-items: center; gap: 8px"><a href="#verse/my:${m.id}" style="flex: 1; min-width: 0; display: flex; justify-content: space-between; gap: 10px; align-items: center; padding: 12px 14px; border-radius: 12px; border: 1px solid #EDE8E1; background: #FBFAF8; text-decoration: none; color: #1F1D1A"><span style="font-weight: 600">${esc(pretty(m.ref))}</span>${S.learned['my:' + m.id] ? '<span style="font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 999px; background: #E3EFE6; color: #2F5F3E">Learned</span>' : ''}</a><button type="button" data-act="mydel" data-id="${m.id}" aria-label="Remove ${esc(m.ref)} from my list" style="min-height: 40px; padding: 0 12px; border-radius: 999px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 13px; color: #6B655D">Remove</button></div>`).join('')}</div>` : '<span style="font-size: 13px; color: #6B655D">Select one or more verses while you read, then tap Learn. They show up here.</span>'}`
    : `<span style="font-size: 13px; font-weight: 600; color: #A9530C">${esc(pretty(w.verse))}</span><div id="vbody" style="display: flex; flex-direction: column; gap: 16px; flex: 1">Loading…</div>`}
  </section>
  ${vp.list ? '' : `<div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap"><button type="button" data-act="vsay" style="min-height: 40px; padding: 0 18px; border-radius: 999px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; font-weight: 600; color: #1F1D1A">${SPEECH ? 'Say it' : 'I said it from memory'}</button><span id="vsayn" role="status" style="font-size: 13px; color: #6B655D; flex: 1; min-width: 0">${SPEECH ? 'Tap, then say the verse. I will listen.' : 'Your browser cannot listen. Say it out loud, then tap.'}</span>${vp.my ? `<button type="button" data-act="mydel" data-id="${vp.my}" style="background: none; border: 0; padding: 6px 0; font: inherit; font-size: 13px; color: #6B655D; text-decoration: underline">Remove from my list</button>` : ''}</div>`}

  <div style="display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; border-radius: 14px; background: #FBEEE2">
    <span style="font-size: 13px; color: #3A2A1C"><strong style="color: #8A440A">Practise as often as you like.</strong> ${nextUp ? `Next up: ${esc(pretty(nextUp.verse))} from your collection.` : 'Each week adds a new verse to your collection.'}</span>
    <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
      <a href="${vp.list ? '#verse/' + wi : nextUp ? '#verse/' + WEEKS.indexOf(nextUp) : '#verse/' + wi}" data-act="${vp.list || !nextUp ? 'vagain' : ''}" style="min-height: 44px; border-radius: 10px; border: 1px solid #E0C3A6; background: #FFFFFF; font-size: 14px; color: #1F1D1A; display: inline-flex; align-items: center; justify-content: center; text-decoration: none">${vp.list ? 'Back to practice' : nextUp ? 'Practise ' + esc(pretty(nextUp.verse)) : 'Practise again'}</a>
      <a href="#verse/${wi}/list" style="min-height: 44px; border-radius: 10px; border: 1px solid #E0C3A6; background: #FFFFFF; font-size: 14px; color: #1F1D1A; display: inline-flex; align-items: center; justify-content: center; text-decoration: none">Choose any verse</a>
    </div>
  </div>
</div></div>`;
}
const SPEECH = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
async function fillPractice() {
  const el = $('#vbody'); if (!el) return;
  const text = await curText();
  if (!$('#vbody')) return;
  if (!text) { el.textContent = 'This verse couldn’t be loaded.'; return; }
  const words = text.split(/\s+/);
  if (vp.mode === 0 || vp.mode === 1) {
    vp.ok = vp.ok || {};
    const first = vp.mode === 1;
    const order = words.map((_, i) => i).sort((a, c) => ((a * 37) % 11) - ((c * 37) % 11) || a - c);
    const hidden = first ? new Set(words.map((_, i) => i)) : new Set(order.slice(0, Math.round(words.length * [0, .25, .5, .75, 1][vp.level])));
    const left = [...hidden].filter((i) => !vp.ok[i]).length, typing = hidden.size > 0;
    const blank = (x, i) => {
      if (!hidden.has(i)) return `<span>${esc(x)}</span>`;
      if (vp.ok[i]) return `<span class="vok">${esc(x)}</span>`;
      const w = Math.max(2, x.length) * 0.62 + 0.9;
      return `<input class="vb" type="text" data-i="${i}" data-w="${esc(x)}" aria-label="Word ${i + 1}" placeholder="${first ? esc(firstLetter(x)) : ''}" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next" style="width: ${w.toFixed(2)}em">`;
    };
    const hints = first ? 'Type each word. The first letter is your hint.' : ['Read it aloud two or three times, then tap Hide words.', 'A few words are hidden. Type them in.', 'Half the words are hidden. Type them in.', 'Most words are hidden. Type them in.', 'Every word is hidden. Type the whole verse.'][vp.level];
    const done = typing && left === 0;
    el.innerHTML = `<p style="margin: 0; display: flex; flex-wrap: wrap; gap: 8px 6px; align-items: baseline; font-family: Inter, system-ui, sans-serif; font-size: 21px; line-height: 1.6">${words.map(blank).join('')}</p>
        ${done ? `<span role="status" style="display: inline-flex; align-items: center; gap: 8px; font-weight: 600; color: #2F5F3E"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2F5F3E" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#E3EFE6" stroke="none"/><path d="M7 12.5l3.2 3.2L17 9"/></svg>Well done</span>`
        : `<span id="vnote2" role="status" style="font-size: 13px; color: #6B655D">${hints}</span>`}
        ${first ? '' : `<div style="height: 6px; border-radius: 3px; background: #F1EEE9; overflow: hidden; margin-top: auto"><div style="height:100%;background:#C9650F;width:${vp.level * 25}%"></div></div>`}
        <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: ${first ? 'auto' : '0'}">
          ${first ? '' : `<button type="button" data-act="vshow" style="min-height: 36px; padding: 0 16px; border-radius: 999px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; color: #1F1D1A">Show all</button>`}
          ${first ? (done ? `<button type="button" data-act="vreset" style="min-height: 36px; padding: 0 18px; border-radius: 999px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 14px">Practise again</button>` : '') : (vp.level === 4 && done ? `<button type="button" data-act="vreset" style="min-height: 36px; padding: 0 18px; border-radius: 999px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 14px">Practise again</button>` : vp.level < 4 && (done || vp.level === 0) ? `<button type="button" data-act="vhide" style="min-height: 36px; padding: 0 18px; border-radius: 999px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 14px">Hide ${vp.level === 0 ? '' : 'more '}words</button>` : '')}
        </div>`;
    if (done && (first || vp.level === 4)) markLearned();
    const inp = el.querySelector('input.vb'); if (inp && !isPhone()) inp.focus();
  } else {
    const parts = phrases(text);
    const left = parts.map((p, i) => i).filter((i) => !vp.built.includes(i)).sort((a, b) => ((a * 7) % 5) - ((b * 7) % 5) || b - a);
    el.innerHTML = `<span style="font-size: 14px; color: #3A3530">Tap the phrases in the right order.</span>
        <div style="min-height: 120px; border: 2px dashed #E1DBD2; border-radius: 14px; padding: 12px; display: flex; flex-wrap: wrap; gap: 8px; align-content: flex-start">${vp.built.map((i) => `<span style="font-family: Literata, Georgia, serif; font-size: 16px; padding: 8px 12px; border-radius: 10px; background: #E3EFE6; color: #2F5F3E">${esc(parts[i])}</span>`).join('')}</div>
        ${left.length ? `<div style="display: flex; flex-wrap: wrap; gap: 8px">${left.map((i) => `<button type="button" data-act="piece" data-i="${i}" class="${vp.wrong === i ? 'shake' : ''}" style="font-family: Literata, Georgia, serif; font-size: 16px; min-height: 44px; padding: 0 14px; border-radius: 10px; border: 1px solid ${vp.wrong === i ? '#C2410C' : '#D9D2C8'}; background: #FFFFFF; color: #1F1D1A">${esc(parts[i])}</button>`).join('')}</div>`
        : `<span style="font-weight: 600; color: #2F5F3E">✓ That's the verse. Well done.</span><button type="button" data-act="vreset" style="min-height: 48px; border-radius: 12px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 15px">Practise again</button>`}`;
  }
}
const firstLetter = (w) => (w.match(/[A-Za-z0-9]/) || [w[0]])[0];
function phrases(text) {
  const p = (text.match(/[^,;:.!?”]+[,;:.!?”]*/g) || []).map((x) => x.trim()).filter(Boolean);
  if (p.length >= 3) return p;
  const w = text.split(/\s+/), out = [];
  for (let i = 0; i < w.length; i += 4) out.push(w.slice(i, i + 4).join(' '));
  return out;
}

/* ---------- Settings ---------- */
function viewSettings() {
  const f = S.fasting, p = S.profile, r = S.reminders;
  const chip = (on) => 'min-height:44px;padding:0 14px;border-radius:10px;font-size:14px;cursor:pointer;' + (on ? 'border:2px solid #B85C0E;background:#B85C0E;color:#FFFFFF;font-weight:600' : 'border:1px solid #E0C3A6;background:#FFFFFF;color:#3A2A1C');
  const often = [['weekly', 'Every week'], ['monthly', 'First of each month'], ['biweekly', 'Every two weeks'], ['off', 'No fasting for now']];
  const nf = nextFastFrom(today());
  const summary = f.often === 'off' ? 'Fasting is off. Your plan still shows each week’s focus prayer, and you can turn fasting back on any time.'
    : `You’ll fast ${f.often === 'weekly' ? 'every ' + WEEKDAYS[f.day] : f.often === 'monthly' ? 'on the first ' + WEEKDAYS[f.day] + ' of each month' : 'every other ' + WEEKDAYS[f.day]}, ${fmtTime(f.start)} to ${fmtTime(f.end)}.${nf ? ' The next one is ' + fmt(nf, { weekday: 'long', day: 'numeric', month: 'long' }) + '.' : ''}`;
  const inp = 'min-height: 44px; padding: 0 12px; border: 1px solid #E1DBD2; border-radius: 10px; background: #FFFFFF; font-size: 15px; color: #1F1D1A; font-weight: 400';
  const lab = 'display: flex; flex-direction: column; gap: 6px; font-weight: 600';
  const outsideVal = (p.outsideSite || 'gw') + ':' + p.outside;
  const outsideOpts = [['gw:NIV', 'NIV on Bible Gateway'], ['gw:ESV', 'ESV on Bible Gateway'], ['yv:NIV', 'NIV on YouVersion'], ['yv:NEGAB', 'Ga on YouVersion (online only)']];
  if (!outsideOpts.some((o) => o[0] === outsideVal)) outsideOpts.push([outsideVal, p.outside + ' on ' + (p.outsideSite === 'yv' ? 'YouVersion' : 'Bible Gateway')]);
  const theme = (k, l) => `<button type="button" role="radio" aria-checked="${p.theme === k}" data-act="theme" data-v="${k}" style="min-height: 44px; padding: 0 18px; border-radius: 10px; ${p.theme === k ? 'border: 2px solid #B85C0E; background: #FFFBF6; font-weight: 600; color: #8A440A' : 'border: 1px solid #E1DBD2; background: #FFFFFF; color: #1F1D1A'}; font-size: 14px">${l}</button>`;
  return `<div style="min-height: 100vh; font-family: Inter, system-ui, sans-serif; color: #1F1D1A; background: #F7F5F2; font-size: 15px; line-height: 1.5">
<header style="background: #FFFFFF; border-bottom: 1px solid #E8E3DC">
  <div style="max-width: 1000px; margin: 0 auto; box-sizing: border-box; padding: 14px clamp(16px, 3vw, 40px); display: flex; align-items: center; justify-content: space-between; gap: 12px">
    <a href="#home" style="display: inline-flex; align-items: center; gap: 8px; min-height: 44px; text-decoration: none; color: #1F1D1A; font-weight: 500">${BACK_SVG}Back to today</a>
    <span style="font-size: 13px; color: #6B655D">Changes save automatically</span>
  </div>
</header>
<main style="max-width: 1000px; margin: 0 auto; box-sizing: border-box; padding: 28px clamp(16px, 3vw, 40px) 56px; display: flex; flex-direction: column; gap: 22px">
  <h1 style="font-size: 36px; font-weight: 600">Settings</h1>

  <section style="padding: 18px 0 6px; border-top: 1px solid #E8E3DC; display: flex; flex-direction: column; gap: 18px">
    <div style="display: flex; flex-direction: column; gap: 4px">
      <h2 style="font-size: 20px; font-weight: 600">Fasting</h2>
      <span style="font-size: 14px; color: #6B4A2C">Choose the day and pattern that suit your work and health. Your plan, reminders and home page follow it.</span>
    </div>
    <div style="display: flex; flex-direction: column; gap: 8px">
      <span id="dayLabel" style="font-weight: 600">Fasting day</span>
      <div role="radiogroup" aria-labelledby="dayLabel" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(46px, 1fr)); gap: 8px">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<button type="button" role="radio" aria-checked="${f.day === d}" data-act="fday" data-v="${d}" style="${chip(f.day === d)};padding:0 4px">${WEEKDAYS[d].slice(0, 3)}</button>`).join('')}</div>
    </div>
    <div style="display: flex; flex-direction: column; gap: 8px">
      <span id="oftenLabel" style="font-weight: 600">How often</span>
      <div role="radiogroup" aria-labelledby="oftenLabel" style="display: flex; flex-wrap: wrap; gap: 8px">${often.map(([k, l]) => `<button type="button" role="radio" aria-checked="${f.often === k}" data-act="foften" data-v="${k}" style="${chip(f.often === k)}">${l}</button>`).join('')}</div>
    </div>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: 14px">
      <label for="fStart" style="${lab}">Start<input id="fStart" type="time" data-set="fasting.start" value="${f.start}" style="min-height: 44px; padding: 0 12px; border: 1px solid #E0C3A6; border-radius: 10px; background: #FFFFFF; font-size: 15px; color: #1F1D1A"></label>
      <label for="fEnd" style="${lab}">End<input id="fEnd" type="time" data-set="fasting.end" value="${f.end}" style="min-height: 44px; padding: 0 12px; border: 1px solid #E0C3A6; border-radius: 10px; background: #FFFFFF; font-size: 15px; color: #1F1D1A"></label>
      <label for="fType" style="${lab}">Type of fast<select id="fType" data-set="fasting.type" style="min-height: 44px; padding: 0 12px; border: 1px solid #E0C3A6; border-radius: 10px; background: #FFFFFF; font-size: 15px; color: #1F1D1A">${['Water only', 'One simple meal', 'Non-food fast (social media, TV)'].map((x) => `<option ${f.type === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    </div>
    <div style="padding: 4px 0; font-size: 14px; color: #3A2A1C">${summary}</div>
    <span style="font-size: 13px; color: #6B4A2C">If you have a medical condition, take medication with food or are pregnant, speak to a health professional first, or choose a non-food fast.</span>
  </section>

  <section id="reminders" style="${flat(16)}; scroll-margin-top: 16px">
    <h2 style="font-size: 20px; font-weight: 600">Reminders</h2>
    ${(() => { const rh = rhythmOf(); const row = (st) => { const c = rh.steps[st.k]; return `<div style="display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 10px 0; border-top: 1px solid #EFE7DC; ${rh.on ? '' : 'opacity: .5'}"><label style="display: flex; align-items: center; gap: 10px; min-width: 0; cursor: pointer"><input type="checkbox" data-act="rhstep" data-k="${st.k}" ${c.on ? 'checked' : ''} style="width: 18px; height: 18px; flex: none; accent-color: #B85C0E"><span style="display: flex; flex-direction: column; min-width: 0"><span style="font-weight: 600; font-size: 15px">${esc(st.label)}</span><span style="font-size: 13px; color: #6B655D">${esc(st.hint)}</span></span></label><input type="time" aria-label="${esc(st.label)} time" data-set="reminders.rhythm.steps.${st.k}.t" value="${c.t}" style="${inp}; width: 128px"></div>`; };
      return `<div style="display: flex; flex-direction: column; gap: 4px"><label style="display: flex; align-items: center; gap: 10px; min-height: 44px; cursor: pointer"><input type="checkbox" data-act="rhon" ${rh.on ? 'checked' : ''} style="width: 18px; height: 18px; accent-color: #B85C0E"><span style="font-weight: 600">Daily rhythm: nudges through your day</span></label><span style="font-size: 13px; color: #6B655D; margin: -2px 0 8px 28px">Short, personal nudges drawn from today\u2019s reading, your prayers and your goals. They work for every plan, every day.</span><label for="rhStart" style="${lab}">My day starts at<input id="rhStart" type="time" data-set="reminders.rhythm.start" value="${rh.start}" style="${inp}; max-width: 200px"></label><div style="margin-top: 6px">${RSTEPS.map(row).join('')}</div></div>`; })()}
    <label style="display: flex; align-items: center; gap: 10px; min-height: 44px"><input type="checkbox" data-act="fasteve" ${r.fastEve ? 'checked' : ''} style="width: 18px; height: 18px; accent-color: #B85C0E">Remind me the evening before a fast</label>
    <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; padding: 12px 0; border-top: 1px solid #EDE8E1">
      <span style="display: flex; flex-direction: column; flex: 1 1 280px; min-width: 0"><span style="font-weight: 600">Get these reminders on your phone</span><span style="font-size: 13px; color: #6B655D">${net.push ? 'Notifications are on for this device. Reminders, invites and game results arrive even when Remain is closed.' : net.user ? 'Turn on notifications to get reminders, invites and game results even when Remain is closed. On iPhone, add Remain to your Home Screen first.' : 'Sign in to turn on notifications, or add the reminders to your phone\u2019s calendar.'}</span></span>
      <span style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center"><span style="display: inline-flex; align-items: center; gap: 10px; font-weight: 600">${PUSHSW('pushSet')}<span>${net.push ? 'On' : 'Off'}</span></span><button type="button" data-act="ics" style="min-height: 44px; padding: 0 16px; border-radius: 10px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; color: #1F1D1A">Add to my calendar</button></span>
    </div>
  </section>

  ${godSettings(card, lab, inp)}  <section style="${flat(16)}">
    <h2 style="font-size: 20px; font-weight: 600">Reading</h2>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 14px">
      <div style="grid-column: 1 / -1; display: flex; flex-direction: column; gap: 8px"><span id="verLabel" style="font-weight: 600">Bible in the app</span><div role="radiogroup" aria-labelledby="verLabel" style="display: flex; flex-wrap: wrap; gap: 8px">${VERSIONS.map(([k, l]) => `<button type="button" role="radio" aria-checked="${p.translation === k}" data-act="version" data-v="${k}" style="min-height: 44px; padding: 0 16px; border-radius: 10px; ${p.translation === k ? 'border: 2px solid #B85C0E; background: #FFFBF6; font-weight: 600; color: #8A440A' : 'border: 1px solid #E1DBD2; background: #FFFFFF; color: #1F1D1A'}; font-size: 14px; cursor: pointer; font-family: inherit">${esc(l)}</button>`).join('')}</div></div>
      <label for="sOutside" style="${lab}">Version to open outside<select id="sOutside" data-act="outsidepick" style="${inp}; background: #FFFFFF">${outsideOpts.map(([k, l]) => `<option value="${k}" ${outsideVal === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label for="sSize" style="${lab}">Text size<input id="sSize" type="range" min="14" max="24" value="${p.textSize}" data-act="textsize" style="min-height: 44px; accent-color: #B85C0E"></label>
    </div>
    <div style="display: flex; flex-direction: column; gap: 8px">
      <span id="themeLabel" style="font-weight: 600">Appearance</span>
      <div role="radiogroup" aria-labelledby="themeLabel" style="display: flex; flex-wrap: wrap; gap: 8px">${theme('light', 'Light')}${theme('dark', 'Dark')}${theme('night', 'Dark before 6 AM')}</div>
    </div>
  </section>

  <section style="${flat(16)}">
    <div style="display: flex; flex-direction: column; gap: 4px">
      <h2 style="font-size: 20px; font-weight: 600">Your journal backup</h2>
      <span style="font-size: 14px; color: #6B655D">Your answers and prayers are saved on this device. Keep a copy so nothing is lost.</span>
    </div>
    <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center">
      <button type="button" data-act="backup" style="min-height: 44px; padding: 0 18px; border-radius: 10px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 14px">Download backup now</button>
      <label for="restore" style="min-height: 44px; padding: 0 18px; border-radius: 10px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; color: #1F1D1A; display: inline-flex; align-items: center; cursor: pointer">Restore from a backup<input type="file" id="restore" accept="application/json,.json" style="${SR}"></label>
      <span style="font-size: 13px; color: #6B655D">${S.lastBackup ? 'Last backup: ' + fmt(parseIso(S.lastBackup)) : 'No backup yet'}</span>
    </div>
    <label for="bEvery" style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px; font-weight: 600">Remind me to back up<select id="bEvery" data-set="backupEvery" style="min-height: 44px; padding: 0 12px; border: 1px solid #E1DBD2; border-radius: 10px; background: #FFFFFF; font-size: 15px; font-weight: 400; color: #1F1D1A">${['Every Sunday', 'Every month', 'Never'].map((x) => `<option ${S.backupEvery === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
    <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; padding: 12px 0; border-top: 1px solid #EDE8E1">
      <span style="display: flex; flex-direction: column; flex: 1 1 280px; min-width: 0"><span style="font-weight: 600">Sync between Mac and phone</span><span style="font-size: 13px; color: #6B655D">${net.user ? (syncOn() ? 'On' : 'Off on this device') + ' · signed in as ' + esc(net.user.email || net.user.name) + (syncOn() && net.lastSync ? ' · synced ' + new Date(net.lastSync).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' }) : '') : 'Sign in to keep one journal on all your devices.'}</span></span>
      ${net.user ? SWITCH('syncSet', syncOn(), 'Sync between Mac and phone') : ''}
      <button type="button" data-act="${net.user ? 'signout' : 'signin'}" style="min-height: 44px; padding: 0 16px; border-radius: 10px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; color: #1F1D1A">${net.user ? 'Sign out' : 'Turn on sync'}</button>
    </div>
  </section>

  <section id="profileinfo" style="${flat(14)}; scroll-margin-top: 16px">
    <h2 style="font-size: 20px; font-weight: 600">Profile and plan</h2>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 14px">
      <label for="pName" style="${lab}">Your name<input id="pName" type="text" data-set="profile.name" value="${esc(p.name)}" style="${inp}"></label>
      <label for="pStart" style="${lab}">Plan started<input id="pStart" type="date" data-set="profile.startDate" value="${p.startDate}" style="${inp}"></label>
    </div>
    <label style="display: flex; align-items: center; gap: 10px; min-height: 44px"><input type="checkbox" data-act="together" ${p.together ? 'checked' : ''} style="width: 18px; height: 18px; accent-color: #B85C0E">Show "Studying together" with friends</label>
    ${net.user ? (delOpen ? `<div id="delbox" role="alertdialog" aria-labelledby="delTitle" style="display: flex; flex-direction: column; gap: 10px; padding: 16px; border-radius: 12px; background: #FDF0EA; border: 1px solid #F0C9B4">
      <span id="delTitle" style="font-weight: 600; color: #9A3412">Delete your Remain account?</span>
      <span style="font-size: 14px; color: #3A3530">This removes your sign-in, your synced journal, prayers and progress, your profile, your friends list and notifications for ${esc(net.user.email || 'this account')}. Games you played stay in your friends' results. This can't be undone.</span>
      <label style="display: flex; align-items: center; gap: 10px; min-height: 40px; font-size: 14px"><input type="checkbox" id="delLocal" style="width: 18px; height: 18px; accent-color: #9A3412">Also clear Remain from this device</label>
      <div style="display: flex; flex-wrap: wrap; gap: 8px"><button type="button" data-act="delconfirm" style="min-height: 44px; padding: 0 18px; border-radius: 10px; border: 0; background: #9A3412; color: #FFFFFF; font-weight: 600; font-size: 14px">Delete my account</button><button type="button" data-act="delcancel" style="min-height: 44px; padding: 0 18px; border-radius: 10px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; color: #1F1D1A">Cancel</button></div>
    </div>` : '<button type="button" data-act="delopen" style="align-self: flex-start; min-height: 40px; border: 0; background: transparent; padding: 0; font-size: 14px; color: #9A3412; text-decoration: underline">Delete my account</button>') : ''}
  </section>
  <p style="margin: 0; text-align: center; font-size: 13px; color: #6B655D">${LEGAL_LINKS}</p>
  <p style="margin: 0; text-align: center; font-size: 12px; color: #8A8178">Remain · version ${APPV}</p>
</main>
</div>`;
}

/* ---------- First-time setup ---------- */
let setupStep = 1, delOpen = false, fastTouched = false;
function viewSetup() {
  const p = S.profile, f = S.fasting, r = S.reminders, t = today();
  const total = 6;
  const bars = Array.from({ length: total }, (_, i) => `<span style="width: 22px; height: 6px; border-radius: 3px; background: ${i + 1 < setupStep ? '#4F8A63' : i + 1 === setupStep ? '#B85C0E' : '#E1DBD2'}"></span>`).join('');
  const names = ['Welcome', 'Start date', 'Fasting', 'Daily rhythm', 'Your goal', 'Your plan'];
  const coming = names.map((nm, i) => [i + 1, nm]).filter(([i]) => i > setupStep);
  const already = [];
  if (setupStep > 1 && p.name) already.push('your name (' + esc(p.name) + ')');
  if (setupStep > 2) already.push('start date (' + fmt(start(), { weekday: 'long', day: 'numeric', month: 'long' }) + ')');
  if (setupStep > 3) already.push(f.often === 'off' ? 'no fasting for now' : 'fasting on ' + WEEKDAYS[f.day] + 's');
  if (setupStep > 4) already.push('daily rhythm');
  if (setupStep > 5) already.push('goal');
  const pick = (on) => `min-height: 52px; border-radius: 12px; ${on ? 'border: 2px solid #B85C0E; background: #B85C0E; color: #FFFFFF; font-weight: 600' : 'border: 1px solid #E1DBD2; background: #FFFFFF; color: #1F1D1A'}; font-size: 15px`;
  const opt = (act, v, title, sub, on) => `<button type="button" data-act="${act}" data-v="${v}" style="display: flex; gap: 12px; align-items: flex-start; padding: 14px; border-radius: 14px; ${on ? 'border: 2px solid #B85C0E; background: #FFFBF6' : 'border: 1px solid #E1DBD2; background: #FFFFFF'}; cursor: pointer; text-align: left; font: inherit; color: #1F1D1A">
        <span aria-hidden="true" style="flex: 0 0 20px; height: 20px; margin-top: 2px; border-radius: 50%; box-sizing: border-box; ${on ? 'border: 6px solid #B85C0E' : 'border: 2px solid #B8B1A7'}"></span>
        <span style="display: flex; flex-direction: column"><span style="font-weight: 600">${title}</span><span style="font-size: 13px; color: #6B655D">${sub}</span></span></button>`;
  let head = '', body = '';
  if (setupStep === 1) {
    head = ['Welcome to Remain', 'A year-long walk through the whole Bible as one connected story, with daily questions, prayer and memory verses.'];
    body = `<label for="oname" style="display: flex; flex-direction: column; gap: 6px; font-weight: 600">What should we call you?<input id="oname" type="text" data-set="profile.name" value="${esc(p.name)}" placeholder="Your first name" autocomplete="given-name" required aria-required="true" aria-describedby="nameErr" style="min-height: 52px; padding: 0 16px; border: 1px solid #E1DBD2; border-radius: 12px; background: #FFFFFF; font-size: 16px; font-weight: 400; color: #1F1D1A"></label>
    <span id="nameErr" role="alert" style="display: none; margin-top: -12px; font-size: 13px; color: #C2410C; font-weight: 500">Please enter your name to continue.</span>
    <div style="display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; border-radius: 14px; background: #FFFFFF; border: 1px solid #E8E3DC">
      ${net.user ? `<div style="display: flex; align-items: center; gap: 12px; justify-content: space-between"><span style="display: flex; flex-direction: column; min-width: 0"><span style="font-weight: 600; color: #2F5F3E">✓ Signed in · sync is ${syncOn() ? 'on' : 'off'}</span><span style="font-size: 13px; color: #6B655D">${esc(net.user.email || net.user.name)}. ${syncOn() ? 'Your journal will stay the same on all your devices.' : 'Your journal stays on this device only.'}</span></span>${SWITCH('syncSetup', syncOn(), 'Sync my journal')}</div>`
      : `<span style="font-weight: 600">Already use Remain on another device?</span><span style="font-size: 13px; color: #6B655D">Sign in to bring your journal, prayers and progress here, and keep them in sync. You can also do this later in Settings.</span>
      <button type="button" data-act="signin" data-mode="login" style="align-self: flex-start; min-height: 44px; padding: 0 18px; border-radius: 10px; border: 1px solid #D9D2C8; background: #FFFFFF; font-weight: 600; font-size: 14px; color: #1F1D1A">Sign in and sync</button>`}
    </div>`;
  } else if (setupStep === 2) {
    const nextMon = addDays(t, ((8 - t.getDay()) % 7) || 7), jan1 = new Date(t.getFullYear() + (t.getMonth() === 0 && t.getDate() === 1 ? 0 : 1), 0, 1);
    const opts = [[iso(t), 'Today', fmt(t, { weekday: 'long', day: 'numeric', month: 'long' })], [iso(nextMon), 'Next Monday', fmt(nextMon, { day: 'numeric', month: 'long' })], [iso(jan1), '1 January', 'Start the year with it · ' + jan1.getFullYear()]];
    const custom = !opts.some((o) => o[0] === p.startDate);
    head = ['When would you like to start?', 'Day 1 is the day you choose. You can change it any time in Settings.'];
    body = `<div style="display: flex; flex-direction: column; gap: 10px">${opts.map(([v, l, s]) => opt('pickstart', v, l, s, p.startDate === v)).join('')}
      <label for="ostart" style="display: flex; flex-direction: column; gap: 6px; padding: 14px; border-radius: 14px; ${custom ? 'border: 2px solid #B85C0E; background: #FFFBF6' : 'border: 1px solid #E1DBD2; background: #FFFFFF'}; font-weight: 600">Pick a date<input id="ostart" type="date" data-set="profile.startDate" value="${p.startDate}" style="min-height: 44px; padding: 0 12px; border: 1px solid #E1DBD2; border-radius: 10px; background: #FFFFFF; font-size: 15px; font-weight: 400; color: #1F1D1A"></label></div>
      <label style="display: flex; align-items: center; gap: 10px; min-height: 44px; font-weight: 500"><input type="checkbox" data-act="warmup" ${p.warmup ? 'checked' : ''} style="width: 18px; height: 18px; accent-color: #B85C0E">Begin with a 3-week warm-up in the Gospel of John</label>`;
  } else if (setupStep === 3) {
    head = ['Would you like a weekly fasting day?', 'Pick a day that fits your work. You can change it any time in Settings.'];
    body = `<div role="radiogroup" aria-label="Fasting day" style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<button type="button" role="radio" aria-checked="${f.often !== 'off' && f.day === d}" data-act="fday" data-v="${d}" style="${pick(f.often !== 'off' && f.day === d)}">${WEEKDAYS[d].slice(0, 3)}</button>`).join('')}<button type="button" role="radio" aria-checked="${f.often === 'off' && fastTouched}" data-act="foften" data-v="off" style="${pick(f.often === 'off' && fastTouched)}; font-size: 13px">Not now</button></div>
      ${f.often === 'off' ? '' : `<div style="display: flex; flex-direction: column; gap: 10px"><span style="font-weight: 600">How often</span>${[['weekly', 'Every week', 'Every ' + WEEKDAYS[f.day]], ['biweekly', 'Every two weeks', 'Every other ' + WEEKDAYS[f.day]], ['monthly', 'Once a month', 'The first ' + WEEKDAYS[f.day] + ' of each month']].map(([k, l, sub]) => opt('foften', k, l, sub, f.often === k)).join('')}</div>`}`;
  } else if (setupStep === 4) {
    const rh = rhythmOf();
    head = ['When does your day start?', 'We will nudge you through the day from this time: a prayer to begin, the reading at lunch, a word in the afternoon and a finish in the evening. You can switch any of them off in Settings.'];
    body = `<label for="oStart" style="display: flex; flex-direction: column; gap: 6px; font-weight: 600">My day starts at<input id="oStart" type="time" data-set="reminders.rhythm.start" value="${rh.start}" style="min-height: 48px; padding: 0 12px; border: 1px solid #E1DBD2; border-radius: 12px; background: #FFFFFF; font-size: 15px; font-weight: 400; color: #1F1D1A"></label>`;
  } else if (setupStep === 5) {
    head = ['A goal for your first 90 days', 'Something to aim for. Missing a day never breaks it: you just pick up where you left off.'];
    const goals = [['daily', 'Read every day', 'One reading a day for 90 days'], ['five', 'Five days a week', 'Room for busy days, still steady'], ['verses', 'Learn every memory verse', 'One new verse a week, all kept fresh']];
    body = `<div style="display: flex; flex-direction: column; gap: 10px">${goals.map(([k, l, s]) => opt('pickgoal', k, l, s, S.goal === k)).join('')}</div>`;
  } else {
    head = ['Where would you like to begin?', 'Pick the plan you will follow first. You can pause it or switch any time, and the others stay in Plans.'];
    const cur = S.lastPlan || 'roots';
    body = `<div style="display: flex; flex-direction: column; gap: 10px">${[['roots', 'Roots: Start Here', '90 days · ten stages that lay the foundation. Best if you are new.'], ['prin', 'Biblical Principles', '30 days · practical truths to live by'], ['story', 'The Whole Story', 'A year through the whole Bible, one connected story']].map(([k, l, sub]) => opt('pickplan', k, l, sub, cur === k)).join('')}</div>`;
  }
  return `<div style="min-height: 100vh; background: #F7F5F2; display: flex; justify-content: center">
<div style="width: min(100%, 480px); min-height: 100vh; box-sizing: border-box; padding: 24px 20px 28px; display: flex; flex-direction: column; gap: 22px; font-family: Inter, system-ui, sans-serif; color: #1F1D1A; font-size: 14px; line-height: 1.5">
  <div style="display: flex; align-items: center; justify-content: space-between">
    ${setupStep > 1 ? `<button type="button" aria-label="Back" data-act="setupback" style="width: 44px; height: 44px; border-radius: 12px; border: 1px solid #E8E3DC; background: #FFFFFF; display: grid; place-items: center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1F1D1A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></button>` : `<span style="flex: 0 0 auto; width: 44px; height: 44px; border-radius: 12px; background: #B85C0E; display: grid; place-items: center">${LOGO(27)}</span>`}
    <div aria-label="Step ${setupStep} of ${total}" style="display: flex; gap: 6px">${bars}</div>
    ${setupStep > 1 ? '<button type="button" data-act="setupnext" style="min-height: 44px; padding: 0 8px; border: 0; background: transparent; color: #6B655D; font-size: 14px">Skip</button>' : '<span style="width: 44px"></span>'}
  </div>
  <div style="display: flex; flex-direction: column; gap: 8px">
    <span style="${eyebrow('#A9530C')}">Step ${setupStep} of ${total} · ${names[setupStep - 1]}</span>
    <h1 style="font-size: 28px; font-weight: 600; line-height: 1.2">${head[0]}</h1>
    <p style="margin: 0; color: #3A3530; font-size: 15px">${head[1]}</p>
  </div>
  ${body}
  ${coming.length ? `<div style="display: flex; flex-direction: column; gap: 6px; padding: 14px 16px; border-radius: 14px; background: #FFFFFF; border: 1px solid #E8E3DC">
    <span style="font-weight: 600">Coming next</span>
    <span style="font-size: 13px; color: #6B655D">${coming.map(([i, nm]) => i + '. ' + nm).join(' · ')}</span>
  </div>` : ''}
  ${already.length ? `<span style="font-size: 12px; color: #6B655D">Already done: ${already.join(', ')}.</span>` : ''}
  <button type="button" data-act="setupnext" style="margin-top: auto; min-height: 52px; border-radius: 14px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 16px">${setupStep === total ? 'Open Remain' : 'Continue'}</button>
</div></div>`;
}

/* ---------- Progress ---------- */
const CHAPTERS = [50, 40, 27, 36, 34, 24, 21, 4, 31, 24, 22, 25, 29, 36, 10, 13, 10, 42, 150, 31, 12, 8, 66, 52, 5, 48, 12, 14, 3, 9, 1, 4, 7, 3, 3, 3, 2, 14, 4, 28, 16, 24, 21, 28, 16, 16, 13, 6, 6, 4, 4, 5, 3, 6, 4, 3, 1, 13, 5, 5, 3, 5, 1, 1, 1, 22];
function booksFinished() {
  const read = {};
  DAYS.filter((d) => isDone(d.n)).forEach((d) => parseRef(d.day.ref).forEach((s) => { for (let c = s.c1; c <= s.c2; c++) (read[s.b] = read[s.b] || new Set()).add(c); }));
  return Object.keys(read).filter((b) => read[b].size >= CHAPTERS[b]).length;
}
const PLANNED_WEEKS = () => warmCount() + 52;
function progressTabs(cur) {
  const t = (href, l, on) => on ? `<a href="${href}" aria-current="page" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 10px; background: #24211D; color: #F7F5F2; text-decoration: none; font-weight: 600">${l}</a>` : `<a href="${href}" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 10px; color: #1F1D1A; text-decoration: none; border: 1px solid #E8E3DC">${l}</a>`;
  return `<nav aria-label="Progress sections" style="display: flex; gap: 6px">${t('#map', 'Journey map', cur === 'map')}${t('#progress', 'Progress', cur === 'progress')}</nav>`;
}
function reviewWeek() {
  const wi = weekOfN(curN()), f = firstNOfWeek(wi);
  const any = WEEKS[wi].days.some((x, i) => isDone(f + i));
  return any || wi === 0 ? wi : wi - 1;
}
function viewProgress() {
  const t = today(), tn = todayN();
  // calendar: up to five weeks, Monday first
  let from = addDays(t, -34); if (from < start()) from = start();
  from = addDays(from, -((from.getDay() + 6) % 7));
  const to = addDays(t, 6 - ((t.getDay() + 6) % 7));
  const base = 'display:grid;place-items:center;aspect-ratio:1;border-radius:8px;font-size:12px;font-variant-numeric:tabular-nums;box-sizing:border-box;';
  const cal = [];
  for (let d = from; d <= to; d = addDays(d, 1)) {
    const n = diffDays(start(), d) + 1, k = iso(d), r = S.days[n];
    let st;
    if (n < 1 || n > DAYS.length) st = 'color:#B8B1A7';
    else if (k === iso(t)) st = r && r.done ? 'background:#4F8A63;color:#FFFFFF;border:2px solid #B85C0E;font-weight:700' : 'border:2px solid #B85C0E;color:#8A440A;font-weight:700';
    else if (r && r.done) st = r.doneAt && r.doneAt > k ? 'background:#F6E3CC;border:2px solid #D9A066;color:#6B4A2C' : 'background:#4F8A63;color:#FFFFFF';
    else if (d > t) st = 'background:#F7F5F2;color:#8A8178';
    else st = 'color:#6B655D;border:1px solid #EDE8E1';
    const label = d.getDate() === 1 ? dm(d) : d.getDate();
    cal.push(`<span style="${base}${st}${d.getDate() === 1 ? ';font-size:10px' : ''}">${label}</span>`);
  }
  const done = doneCount(), caught = DAYS.filter((x) => isDone(x.n) && S.days[x.n].doneAt && parseIso(S.days[x.n].doneAt) > dateOf(x.n)).length;
  const cw = weekOfN(curN()), cf = firstNOfWeek(cw), weekDone = WEEKS[cw].days.filter((x, i) => isDone(cf + i)).length;
  // review
  const rw = reviewWeek(), w = WEEKS[rw], rf = firstNOfWeek(rw);
  const applied = w.days.map((x, i) => ({ n: rf + i })).filter((x) => S.days[x.n] && (S.days[x.n].answers[5] || '').trim()).slice(-3);
  const review = (S.reviews || {})[w.id] || '';
  // prayers
  const ans = S.prayers.filter((p) => p.answered).sort((a, b) => (b.answered.date > a.answered.date ? 1 : -1));
  const openCount = S.prayers.filter((p) => !p.answered).length;
  // verses
  const reached = WEEKS.slice(0, cw + 1);
  const vDone = 'font-size:13px;font-weight:600;padding:8px 12px;border-radius:10px;background:#E3EFE6;color:#2F5F3E;text-decoration:none';
  const vNow = 'font-size:13px;font-weight:600;padding:8px 12px;border-radius:10px;background:#FBEEE2;color:#8A440A;border:1px dashed #D9A066;text-decoration:none';
  const vOld = 'font-size:13px;font-weight:600;padding:8px 12px;border-radius:10px;background:#F1EEE9;color:#4A453F;text-decoration:none';
  const learned = verseLearnedCount(), planned = PLANNED_WEEKS();
  const reviewIdx = (() => { const pool = reached.map((x, i) => i); return pool[(tn * 7) % pool.length] || 0; })();
  // fasts
  const pf = pastFastDates().filter((k) => k !== iso(t) || new Date() > fastTimes().e || S.fasts[k] === false).slice(-4);
  const nf = S.fasting.often !== 'off' ? nextFastFrom(isFastDay(t) && new Date() > fastTimes().e ? addDays(t, 1) : t) : null;
  const fChipBase = 'font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;';
  const fastRow = (k, status) => { const dd = parseIso(k), fw = WEEKS[weekOfDate(dd)]; const chip = status === 'Kept' ? fChipBase + 'background:#4F8A63;color:#FFFFFF' : status === 'Next' ? fChipBase + 'background:#FFFFFF;color:#8A440A;border:1px solid #E0C3A6' : fChipBase + 'background:#FFFFFF;color:#6B4A2C';
    return `<a href="${status === 'Next' ? '#fast' : '#journal'}" ${status === 'Next' ? '' : `data-act="jfast" data-k="f${k}"`} style="display: grid; grid-template-columns: 54px minmax(0, 1fr) auto; gap: 12px; align-items: center; padding: 10px 0; border-top: 1px solid #EBD3BD; text-decoration: none; color: inherit">
          <span style="font-family: Outfit, sans-serif; font-weight: 600; font-size: 15px; color: #5A3410">${dm(dd)}</span>
          <div style="display: flex; flex-direction: column; min-width: 0"><span style="font-weight: 600">${esc(fw.fast.focus)}</span><span style="font-size: 13px; color: #6B4A2C">${esc(pretty(fw.fast.refs.split(';')[0].trim()))}</span></div>
          <span style="${chip}">${status}</span></a>`; };
  const entries = journalEntries().length;
  const endDate = addDays(start(), TOTAL() - 1);
  return page(`<header style="background: #FFFFFF; border-bottom: 1px solid #E8E3DC">
  <div style="max-width: 1320px; margin: 0 auto; box-sizing: border-box; padding: 14px clamp(16px, 3vw, 40px); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px">
    <a href="#home" style="display: inline-flex; align-items: center; gap: 8px; min-height: 44px; text-decoration: none; color: #1F1D1A; font-weight: 500">${BACK_SVG}Back to today</a>
    ${progressTabs('progress')}
  </div>
</header>
<main style="max-width: 1320px; margin: 0 auto; box-sizing: border-box; padding: 28px clamp(16px, 3vw, 40px) ${isPhone() ? 96 : 56}px; display: flex; flex-direction: column; gap: 24px">
  <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 12px">
    <div style="display: flex; flex-direction: column; gap: 4px">
      <span style="font-size: 13px; color: #6B655D; text-transform: uppercase; letter-spacing: .08em">${tn < 1 ? 'Starts ' + dayMonth(start()) : 'Day ' + tn + ' of ' + TOTAL()}</span>
      <h1 style="font-size: 36px; font-weight: 600">How far you've come</h1>
    </div>
    <a href="#goals" style="font-size: 14px; font-weight: 500">My goals</a>
  </div>

  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr)); gap: 24px; align-items: start">
    <section style="${card(14)}">
      <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px">
        <h2 style="font-size: 19px; font-weight: 600">Days you've studied</h2>
        <span style="font-size: 13px; color: #6B655D">${dm(from < start() ? start() : from)} – today</span>
      </div>
      <div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; text-align: center">
        ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((x) => `<span style="font-size: 11px; color: #6B655D">${x}</span>`).join('')}
        ${cal.join('')}
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 14px; font-size: 12px; color: #4A453F">
        <span style="display: inline-flex; align-items: center; gap: 6px"><span style="width: 12px; height: 12px; border-radius: 4px; background: #4F8A63"></span>Studied</span>
        <span style="display: inline-flex; align-items: center; gap: 6px"><span style="width: 12px; height: 12px; border-radius: 4px; background: #F6E3CC; border: 2px solid #D9A066; box-sizing: border-box"></span>Caught up later</span>
        <span style="display: inline-flex; align-items: center; gap: 6px"><span style="width: 12px; height: 12px; border-radius: 4px; border: 2px solid #B85C0E; box-sizing: border-box"></span>Today</span>
      </div>
      <p style="margin: 0; color: #3A3530">${done} ${done === 1 ? 'reading' : 'readings'} done${caught ? ', including ' + caught + ' you caught up on' : ''}. This week: ${weekDone} ${weekDone === 1 ? 'day' : 'days'} so far.</p>
    </section>

    <section style="background: #24211D; color: #F7F5F2; border-radius: 18px; padding: 24px; display: flex; flex-direction: column; gap: 14px">
      <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px">
        <span style="${eyebrow('#E9A25C')}">Sunday review · ${weekLabel(rw)}</span>
        <span style="font-size: 13px; color: #CFC8BE">${fmt(dateOf(rf + w.days.length - 1), { weekday: 'short', day: 'numeric', month: 'short' })}</span>
      </div>
      <h2 style="font-size: 21px; font-weight: 600">${esc(w.title)}</h2>
      <div style="display: flex; flex-direction: column; gap: 4px; padding: 14px; border-radius: 12px; background: #322E29">
        <span style="font-size: 12px; color: #E9A25C; font-weight: 600">Memory verse · ${esc(pretty(w.verse))}</span>
        ${verseSpan(w.verse, 'margin: 0; font-family: Inter, system-ui, sans-serif; font-size: 16px; line-height: 1.5')}
      </div>
      <div style="display: flex; flex-direction: column; gap: 6px">
        <span style="font-size: 13px; color: #CFC8BE; font-weight: 600">What you said you'd apply</span>
        ${applied.length ? applied.map((x) => `<span style="font-size: 14px">${fmt(dateOf(x.n), { weekday: 'short' })} · ${esc(S.days[x.n].answers[5].trim())}</span>`).join('') : '<span style="font-size: 14px; color: #CFC8BE">Your answers to “How will I apply it today?” will gather here through the week.</span>'}
      </div>
      <label for="godatwork" style="font-weight: 600; font-size: 14px">Where did you see God at work this week?</label>
      <textarea id="godatwork" data-review="${w.id}" placeholder="Write a sentence or two…" style="min-height: 76px; box-sizing: border-box; width: 100%; resize: vertical; padding: 12px 14px; border: 1px solid #4A443D; border-radius: 12px; background: #2B2723; color: #F7F5F2; font-size: 15px; line-height: 1.5">${esc(review)}</textarea>
    </section>

    <section style="${card(14)}">
      <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px">
        <h2 style="font-size: 19px; font-weight: 600">Answered prayers</h2>
        <span style="font-family: Outfit, sans-serif; font-size: 28px; font-weight: 700; color: #2F5F3E">${ans.length}</span>
      </div>
      ${ans.length ? ans.slice(0, 4).map((p) => `<div style="display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 12px; padding-top: 12px; border-top: 1px solid #F1EEE9">
          <span aria-hidden="true" style="width: 28px; height: 28px; border-radius: 50%; background: #E3EFE6; color: #2F5F3E; display: grid; place-items: center"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
          <div style="display: flex; flex-direction: column; min-width: 0"><span style="font-weight: 600">${esc(p.text)}</span><span style="font-size: 14px; color: #3A3530">${esc(p.answered.note)}</span><span style="font-size: 12px; color: #6B655D">Prayed from ${dm(parseIso(p.created))} · answered ${dm(parseIso(p.answered.date))}</span></div></div>`).join('')
        : '<span style="font-size: 14px; color: #6B655D; padding-top: 12px; border-top: 1px solid #F1EEE9">When God answers a prayer, mark it answered and it will be remembered here.</span>'}
      <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; padding-top: 4px">
        <span style="font-size: 14px; color: #6B655D">${openCount} ${openCount === 1 ? 'request' : 'requests'} still open</span>
        <a href="#prayers" style="min-height: 44px; padding: 0 16px; border-radius: 10px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; font-weight: 500; color: #1F1D1A; display: inline-flex; align-items: center; text-decoration: none">Mark a prayer answered</a>
      </div>
    </section>

    <section style="${card(14)}">
      <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px">
        <h2 style="font-size: 19px; font-weight: 600">Memory verse collection</h2>
        <span style="font-size: 13px; color: #6B655D; font-variant-numeric: tabular-nums">${learned} of ${planned}</span>
      </div>
      <div style="height: 8px; border-radius: 4px; background: #F1EEE9; overflow: hidden"><div style="width: ${Math.round(learned / planned * 100)}%; height: 100%; background: #C9650F"></div></div>
      <div style="display: flex; flex-wrap: wrap; gap: 8px">${reached.map((x, i) => `<a href="#verse/${i}" style="${S.learned[x.id] ? vDone : i === cw ? vNow : vOld}">${esc(pretty(x.verse))}${!S.learned[x.id] && i === cw ? ' · learning' : ''}</a>`).join('')}</div>
      <p style="margin: 0; font-size: 14px; color: #3A3530">Quick review mixes this week's verse with older ones so you keep them. One new verse each week, ${planned} by ${fmt(endDate, { day: 'numeric', month: 'long', year: 'numeric' })}.</p>
      <a href="#verse/${reviewIdx}" style="align-self: flex-start; min-height: 44px; padding: 0 18px; border-radius: 10px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 14px; display: inline-flex; align-items: center; text-decoration: none">Start a 3-minute review</a>
    </section>

    <section style="background: #FBEEE2; border-radius: 18px; padding: 24px; display: flex; flex-direction: column; gap: 12px">
      <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px">
        <h2 style="font-size: 19px; font-weight: 600">${S.fasting.often === 'off' ? 'Fasting' : WEEKDAYS[S.fasting.day] + ' fasts'}</h2>
        <span style="font-size: 13px; color: #6B4A2C">${fastsKeptCount()} kept</span>
      </div>
      ${pf.map((k) => fastRow(k, fastKept(k) ? 'Kept' : 'Ended early')).join('')}${nf ? fastRow(iso(nf), 'Next') : ''}
      ${!pf.length && !nf ? '<span style="font-size: 14px; color: #6B4A2C">Fasting is off. Turn it on any time in Settings.</span>' : '<span style="font-size: 13px; color: #6B4A2C">Tap a fast to read the prayer and what you wrote that day.</span>'}
    </section>

    <section style="${card(14)}">
      <div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px">
        <h2 style="font-size: 19px; font-weight: 600">Studying together</h2>
        <span style="font-size: 12px; padding: 3px 10px; border-radius: 999px; background: #F1EEE9; color: #4A453F">Optional</span>
      </div>
      <span style="font-size: 14px; color: #3A3530">Friends see that you've finished today's reading. They never see your answers or prayers.</span>
      ${net.friends.length ? net.friends.map((f) => { const r2 = f.readOn === iso(today()); return `<div style="display: flex; align-items: center; gap: 12px"><span aria-hidden="true" style="width: 40px; height: 40px; border-radius: 50%; background: #2B2723; color: #F7F5F2; display: grid; place-items: center; font-weight: 600">${initial(f.name)}</span><span style="flex: 1; font-weight: 500">${esc(f.name)}</span><span style="font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;${r2 ? 'background:#E3EFE6;color:#2F5F3E' : 'background:#F1EEE9;color:#6B655D'}">${r2 ? 'Read today' : 'Not yet'}</span></div>`; }).join('') : `<span style="font-size: 14px; color: #6B655D">${net.user ? 'Invite friends with your code ' + esc(S.friendCode || '') + '.' : 'Sign in to study alongside friends.'}</span>`}
      <button type="button" data-act="invite" style="align-self: flex-start; min-height: 44px; padding: 0 16px; border-radius: 10px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; font-weight: 500; color: #1F1D1A">Invite a friend</button>
    </section>
  </div>

  <section style="border: 1px dashed #CDBB98; background: #FBF7EF; border-radius: 18px; padding: 24px; display: flex; flex-wrap: wrap; gap: 24px; align-items: center; justify-content: space-between">
    <div style="display: flex; flex-direction: column; gap: 6px; flex: 1 1 360px; min-width: 0">
      <span style="font-size: 12px; text-transform: uppercase; letter-spacing: .1em; color: #8A6A44; font-weight: 600">Ready on ${fmt(endDate, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
      <h2 style="font-size: 22px; font-weight: 600">Your year in the Word</h2>
      <span style="color: #4A453F">A page to keep or share: the books you read, the verses you learned, your answered prayers and some of your best journal entries.</span>
    </div>
    <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; flex: 1 1 420px; min-width: 0; text-align: center">
      <div style="display: flex; flex-direction: column"><span style="font-family: Outfit, sans-serif; font-size: 26px; font-weight: 700">${booksFinished()}</span><span style="font-size: 12px; color: #6B655D">of 66 books finished</span></div>
      <div style="display: flex; flex-direction: column"><span style="font-family: Outfit, sans-serif; font-size: 26px; font-weight: 700">${learned}</span><span style="font-size: 12px; color: #6B655D">verses learned</span></div>
      <div style="display: flex; flex-direction: column"><span style="font-family: Outfit, sans-serif; font-size: 26px; font-weight: 700">${ans.length}</span><span style="font-size: 12px; color: #6B655D">answered prayers</span></div>
      <div style="display: flex; flex-direction: column"><span style="font-family: Outfit, sans-serif; font-size: 26px; font-weight: 700">${entries}</span><span style="font-size: 12px; color: #6B655D">journal entries</span></div>
    </div>
  </section>
</main>${isPhone() ? phoneNav('progress') : ''}`);
}

/* ---------- Goals ---------- */
const GOAL_KINDS = { 'Reading days': ['#2C4A66', '#E4ECF4'], 'Memory verses': ['#8A440A', '#FBEEE2'], 'Prayer': ['#8A3F3A', '#F8E4E0'], 'Fasting': ['#6B4A2C', '#F6E3CC'], 'Milestone': ['#2F5F3E', '#E3EFE6'], 'My own goal': ['#4A453F', '#F1EEE9'] };
function goalCount(g) {
  const from = g.created, to = g.by || '9999';
  if (g.kind === 'Reading days') return DAYS.filter((d) => isDone(d.n) && S.days[d.n].doneAt >= from && S.days[d.n].doneAt <= to).length;
  if (g.kind === 'Memory verses') return Object.values(S.learned).filter((d) => d >= from && d <= to).length + (g.carry || 0);
  if (g.kind === 'Prayer') { const days = new Set(); S.prayers.forEach((p) => (p.prayed || []).forEach((d) => { if (d >= from && d <= to) days.add(d); })); DAYS.forEach((d) => { const r = S.days[d.n]; if (r && r.prayed && r.doneAt && r.doneAt >= from) days.add(r.doneAt); }); return days.size; }
  if (g.kind === 'Fasting') return pastFastDates().filter((k) => k >= from && k <= to && fastKept(k)).length;
  if (g.kind === 'Milestone') return Math.min(doneCount(), g.target);
  return g.manual || 0;
}
function goalNote(g, n) {
  if (n >= g.target) return 'Reached!';
  const left = g.target - n;
  if (g.kind === 'Fasting' && S.fasting.often !== 'off') { const nf = nextFastFrom(addDays(today(), isFastDay(today()) ? 1 : 0)); if (nf) return 'Next fast ' + fmt(nf, { weekday: 'long', day: 'numeric', month: 'long' }); }
  if (n / g.target >= .3 && n / g.target < .4) return 'A third of the way';
  if (n / g.target >= .5 && n / g.target < .6) return 'Halfway there';
  return left === 1 ? 'One more to go' : left + ' more to go';
}
function checkGoals() {
  let hit = null;
  (S.goals || []).forEach((g) => { if (!g.reached && goalCount(g) >= g.target) { g.reached = iso(today()); hit = g; } });
  if (hit) { save(true); celebrateGoal(hit); }
}
function viewGoals() {
  S.goals = S.goals || [];
  const active = S.goals.filter((g) => !g.reached), reached = S.goals.filter((g) => g.reached);
  const byText = (g) => { if (!g.by) return 'No end date'; const d = parseIso(g.by); return diffDays(today(), d) <= 6 && diffDays(today(), d) >= 0 ? 'This week' : 'By ' + dm(d); };
  const ideas = [['Reading days', 'Study 5 days every week', 5, 6], ['Memory verses', 'Learn 12 memory verses in three months', 12, 90], ['Prayer', 'Pray through my list on 20 days this month', 20, 30], ['Fasting', 'Keep every fast this month', 4, 30], ['Milestone', 'Reach the first 90 days', 90, 0]];
  const inp = 'min-height: 44px; padding: 0 12px; border: 1px solid #E1DBD2; border-radius: 10px; background: #FFFFFF; font-size: 15px; font-weight: 400; color: #1F1D1A';
  const def = addDays(today(), 90);
  return page(`<header style="background: #FFFFFF; border-bottom: 1px solid #E8E3DC">
  <div style="max-width: 1100px; margin: 0 auto; box-sizing: border-box; padding: 14px clamp(16px, 3vw, 40px); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px">
    <a href="#home" style="display: inline-flex; align-items: center; gap: 8px; min-height: 44px; text-decoration: none; color: #1F1D1A; font-weight: 500">${BACK_SVG}Back to today</a>
    <a href="#progress" style="font-size: 14px; font-weight: 500">See all progress</a>
  </div>
</header>
<main style="max-width: 1100px; margin: 0 auto; box-sizing: border-box; padding: 28px clamp(16px, 3vw, 40px) 56px; display: flex; flex-direction: column; gap: 22px">
  <div style="display: flex; flex-direction: column; gap: 4px">
    <span style="font-size: 13px; color: #6B655D; text-transform: uppercase; letter-spacing: .08em">${active.length} active · ${reached.length} reached</span>
    <h1 style="font-size: 36px; font-weight: 600">My goals</h1>
    <span style="color: #4A453F; max-width: 640px">Goals are there to encourage you, not to judge you. Change, pause or remove them any time. When you reach one, you'll get a celebration.</span>
  </div>

  ${active.length ? `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); gap: 16px">${active.map((g) => { const n = Math.min(goalCount(g), g.target), [c, b] = GOAL_KINDS[g.kind] || GOAL_KINDS['My own goal'];
    return `<section style="background: #FFFFFF; border: 1px solid #E8E3DC; border-radius: 18px; padding: 20px; display: flex; flex-direction: column; gap: 10px">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px"><span style="font-size:12px;font-weight:600;padding:3px 10px;border-radius:999px;background:${b};color:${c}">${esc(g.kind)}</span><span style="font-size: 13px; color: #6B655D">${byText(g)}</span></div>
        <h2 style="font-size: 18px; font-weight: 600; line-height: 1.3">${esc(g.title)}</h2>
        ${g.why ? `<span style="font-size: 13px; color: #6B655D; margin-top: -4px">${esc(g.why)}</span>` : ''}
        <div style="height: 8px; border-radius: 4px; background: #F1EEE9; overflow: hidden"><div style="height:100%;background:#C9650F;width:${Math.round(n / g.target * 100)}%"></div></div>
        <div style="display: flex; justify-content: space-between; gap: 8px; font-size: 13px"><span style="font-weight: 600; font-variant-numeric: tabular-nums">${n} of ${g.target}</span><span style="color: #6B655D">${goalNote(g, n)}</span></div>
        <div style="display: flex; gap: 14px; justify-content: flex-end">${g.kind === 'My own goal' ? `<button type="button" data-act="goalplus" data-id="${g.id}" style="min-height: 36px; padding: 0 12px; border-radius: 8px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 13px; color: #1F1D1A; margin-right: auto">+1 done</button>` : ''}<button type="button" data-act="goaldel" data-id="${g.id}" style="min-height: 36px; border: 0; background: transparent; padding: 0; font-size: 13px; color: #6B655D; text-decoration: underline">Remove</button></div>
      </section>`; }).join('')}</div>` : `<section style="${card(6, 20)}"><span style="font-weight: 600">No goals yet.</span><span style="font-size: 14px; color: #6B655D">Pick an idea below or set your own.</span></section>`}

  <form id="addgoal" style="background: #FFFFFF; border: 1px solid #E8E3DC; border-radius: 18px; padding: 24px; display: flex; flex-direction: column; gap: 16px">
    <h2 style="font-size: 20px; font-weight: 600">Set a new goal</h2>
    <div style="display: flex; flex-direction: column; gap: 8px">
      <span style="font-size: 14px; font-weight: 600">Ideas to start from</span>
      <div style="display: flex; flex-wrap: wrap; gap: 8px">${ideas.map(([k, t, n, d]) => `<button type="button" data-act="goalidea" data-k="${k}" data-t="${esc(t)}" data-n="${n}" data-d="${d}" style="min-height: 40px; padding: 0 14px; border-radius: 999px; border: 1px solid #E0C3A6; background: #FBEEE2; color: #5A3410; font-size: 14px">${esc(t)}</button>`).join('')}</div>
    </div>
    <label for="gTitle" style="display: flex; flex-direction: column; gap: 6px; font-weight: 600">My goal<input id="gTitle" type="text" required placeholder="e.g. Learn 12 memory verses by the end of March" style="${inp}"></label>
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap: 12px">
      <label for="gType" style="display: flex; flex-direction: column; gap: 6px; font-weight: 600">Kind of goal<select id="gType" style="${inp}">${Object.keys(GOAL_KINDS).map((k) => `<option>${k}</option>`).join('')}</select></label>
      <label for="gTarget" style="display: flex; flex-direction: column; gap: 6px; font-weight: 600">Target<input id="gTarget" type="number" value="12" min="1" style="${inp}"></label>
      <label for="gBy" style="display: flex; flex-direction: column; gap: 6px; font-weight: 600">By<input id="gBy" type="date" value="${iso(def)}" style="${inp}"></label>
    </div>
    <label for="gWhy" style="display: flex; flex-direction: column; gap: 6px; font-weight: 600">Why this matters to me (optional)<input id="gWhy" type="text" placeholder="e.g. I want God's Word ready in my mind at work" style="${inp}"></label>
    <button type="submit" style="align-self: flex-start; min-height: 44px; padding: 0 20px; border-radius: 10px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 14px">Add goal</button>
  </form>

  ${reached.length ? `<section style="display: flex; flex-direction: column; gap: 10px">
    <h2 style="font-size: 18px; font-weight: 600">Goals reached</h2>
    <div style="display: flex; flex-wrap: wrap; gap: 10px">${reached.map((g) => `<span style="display: inline-flex; align-items: center; gap: 8px; padding: 10px 14px; border-radius: 12px; background: #E3EFE6; color: #2F5F3E; font-weight: 600; font-size: 14px">✓ ${esc(g.title)} · ${dm(parseIso(g.reached))}</span>`).join('')}</div>
  </section>` : ''}
</main>`);
}
function celebrateGoal(g) {
  const colors = ['#F0B878', '#E07B5F', '#8FB59A', '#7FA3C9', '#D8C46A', '#F7F5F2'];
  const pieces = Array.from({ length: 40 }, (_, i) => { const wd = 6 + (i % 3) * 3, ht = i % 2 ? wd : wd * 1.8; return `<span class="confetti-piece" style="position:absolute;top:0;left:${(i * 37 + 11) % 100}%;width:${wd}px;height:${ht}px;border-radius:${i % 4 === 0 ? '50%' : '2px'};background:${colors[i % 6]};animation:fall ${2.6 + ((i * 29) % 18) / 10}s ${((i * 53) % 25) / 10}s ease-in 2 both"></span>`; }).join('');
  const o = document.createElement('div'); o.id = 'celebrate';
  o.setAttribute('style', 'position: fixed; inset: 0; z-index: 50; background: #24211D; overflow: auto');
  o.innerHTML = `<div aria-hidden="true" style="position: fixed; inset: 0; pointer-events: none; z-index: 1; overflow: hidden">${pieces}</div>
  <div role="dialog" aria-modal="true" aria-labelledby="goalTitle" style="position: relative; z-index: 2; min-height: 100%; max-width: 440px; margin: 0 auto; box-sizing: border-box; padding: 72px 24px 28px; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 16px; font-family: Inter, system-ui, sans-serif; color: #F7F5F2">
    <div class="pop" style="width: 112px; height: 112px; border-radius: 50%; background: #F0B878; display: grid; place-items: center; box-shadow: 0 0 0 10px rgba(240,184,120,.18), 0 0 0 22px rgba(240,184,120,.08)"><svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="#3B2A1E" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I.goals}</svg></div>
    <span style="font-size: 12px; text-transform: uppercase; letter-spacing: .14em; color: #F0B878; font-weight: 600">Goal reached</span>
    <h1 id="goalTitle" style="font-size: 30px; font-weight: 700; line-height: 1.15">${esc(g.title)}</h1>
    <p style="margin: 0; font-size: 16px; color: #E6DED3; max-width: 320px">Well done${S.profile.name ? ', ' + esc(S.profile.name) : ''}. ${g.why ? esc(g.why) : 'Faithful in little things.'}</p>
    <p style="margin: 0; font-family: Literata, Georgia, serif; font-style: italic; font-size: 15px; color: #E6DED3">“Let us not grow weary in doing good, for in due season we will reap.” <span style="font-style: normal; font-family: Inter, sans-serif; font-size: 12px; color: #CFC8BE">Galatians 6:9</span></p>
    <div style="margin-top: auto; width: 100%; display: flex; flex-direction: column; gap: 10px">
      <a href="#goals" data-act="closecelebrate" style="display: flex; align-items: center; justify-content: center; min-height: 52px; border-radius: 14px; background: #F0B878; color: #2A1E14; text-decoration: none; font-weight: 700; font-size: 16px">Next: set another goal →</a>
      <button type="button" data-act="closecelebrate" style="min-height: 44px; border-radius: 12px; border: 1px solid #5A524A; background: transparent; color: #F7F5F2; font-size: 14px">Close</button>
    </div>
  </div>`;
  document.body.appendChild(o);
}

/* ---------- Journey map ---------- */
const mapState = { sel: null };
const HERE = { 'w-john-1': 'Cana', 'w-john-2': 'Jerusalem', 'w-john-3': 'Jerusalem', 'y-1': 'Eden?', 'y-2': 'Mountains of Ararat', 'y-3': 'Haran', 'y-4': 'Bethel', 'y-5': 'Hebron', 'y-6': 'Hebron' };
const GOD = ['God came close. The Word became flesh and lived among us, full of grace and truth (John 1:14).', 'God makes everything good, and even after judgement He keeps a promise to the whole earth (Genesis 8:22).', 'God keeps His promises across generations, and provides what He asks for (Genesis 22:14).'];
const AB = { OT: 'Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal'.split(' '), NT: 'Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Th 2Th 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1Jn 2Jn 3Jn Jude Rev'.split(' ') };
function msStatus(i) {
  const days = milestoneDays(MAP_E[i].t), cur = milestoneIndex(DAYS[curN() - 1].week.milestone);
  if (days.length && days.every((x) => isDone(x.n)) && i !== cur) return 'done';
  if (days.length && days.every((x) => isDone(x.n)) && i === cur && DAYS.length > days[days.length - 1].n) return 'done';
  return i === cur ? 'now' : '';
}
function msWhen(i) {
  const days = milestoneDays(MAP_E[i].t);
  const a = days.length ? dateOf(days[0].n) : addDays(start(), Math.round(i * TOTAL() / 15));
  const b = days.length ? dateOf(days[days.length - 1].n) : addDays(start(), Math.round((i + 1) * TOTAL() / 15) - 1);
  const m = (d) => fmt(d, { month: 'short' });
  return m(a) === m(b) ? m(a) : m(a) + '–' + m(b);
}
function viewMap() {
  const cur = milestoneIndex(DAYS[curN() - 1].week.milestone);
  const sel = mapState.sel != null ? mapState.sel : cur;
  const e = MAP_E[sel], st = msStatus(sel), isDoneM = st === 'done', isNow = st === 'now';
  const col = { read: ['#7A2E1A', 3, ''], next: ['#B5651D', 3, '8 6'], future: ['#8A6A44', 2.5, '6 6'], possible: ['#6B5A42', 2.5, '1 6'] };
  const pct = (v, t) => (v / t * 100).toFixed(2) + '%';
  const routes = e.routes.map((r) => { const k = r.k === 'possible' ? 'possible' : isDoneM ? 'read' : isNow ? 'next' : 'future'; return { d: r.d, c: col[k][0], w: col[k][1], da: col[k][2] }; });
  e.places.forEach((p) => { if (Math.abs(p.lx - p.x) > 40) routes.push({ d: 'M' + p.x + ' ' + p.y + 'L' + (p.a === 'end' ? p.lx + 4 : p.lx - 4) + ' ' + (p.ly + 6), c: '#6B5A42', w: 1, da: '' }); });
  const hereName = isNow ? HERE[DAYS[curN() - 1].week.id] : null;
  const places = e.places.map((p) => { const here = hereName === p.n;
    return `${here ? `<span class="here" style="position:absolute;left:${pct(p.x, 900)};top:${pct(p.y, 640)};width:44px;height:44px;border-radius:50%;border:2px solid #7A2E1A;transform:translate(-50%,-50%)"></span>` : ''}<span style="position:absolute;left:${pct(p.x, 900)};top:${pct(p.y, 640)};width:11px;height:11px;border-radius:50%;background:${here ? '#7A2E1A' : '#3E2F1C'};border:2px solid #E9DCC0;transform:translate(-50%,-50%)"></span><span style="position:absolute;left:${pct(p.lx, 900)};top:${pct(p.ly, 640)};max-width:210px;${p.a === 'end' ? 'transform:translateX(-100%);text-align:right' : ''}"><span style="display: block; font-family: 'IM Fell English', Georgia, serif; font-size: ${isPhone() ? 11 : 16}px; line-height: 1.1; color: #3E2F1C">${esc(p.n)}</span><span style="display: ${isPhone() ? 'none' : 'block'}; font-family: 'IM Fell English', Georgia, serif; font-style: italic; font-size: 12px; line-height: 1.2; color: #6B5A42">${esc(p.m)}</span></span>`; }).join('');
  const mDays = milestoneDays(e.t), mDone = mDays.filter((x) => isDone(x.n)).length;
  const mWeeks = [...new Set(mDays.map((x) => x.wi))], curWi = weekOfN(curN());
  const reachedList = MAP_E.map((m, i) => i).filter((i) => msStatus(i) === 'done');
  const read = {}; DAYS.filter((d) => isDone(d.n)).forEach((d) => parseRef(d.day.ref).forEach((s) => { for (let c = s.c1; c <= s.c2; c++) (read[s.b] = read[s.b] || new Set()).add(c); }));
  const bk = (ab, b) => { const n = read[b] ? read[b].size : 0, p = Math.round(n / CHAPTERS[b] * 100); const s2 = n >= CHAPTERS[b] ? 'background:#4F8A63;color:#FFFFFF' : n ? `background:linear-gradient(90deg,#C9650F ${p}%,#F6E3CC ${p}%);color:#3A2A1C` : 'background:#F1EEE9;color:#8A8178';
    return `<span title="${BOOKS[b][0]}${n ? ' · ' + n + ' of ' + CHAPTERS[b] + ' chapters' : ''}" style="display:inline-grid;place-items:center;min-width:46px;height:30px;padding:0 6px;border-radius:6px;font-size:11px;font-weight:600;box-sizing:border-box;${s2}">${ab}</span>`; };
  const fin = Object.keys(read).filter((b) => read[b].size >= CHAPTERS[b]).length, prog = Object.keys(read).length - fin;
  const line = 'flex:1;height:3px;';
  const eras = MAP_E.map((x, i) => { const s2 = msStatus(i), done = s2 === 'done', now = s2 === 'now', on = i === sel;
    return `<button type="button" data-act="pickms" data-i="${i}" aria-pressed="${on}" style="border:0;padding:10px 8px;border-radius:14px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;cursor:pointer;font-family:inherit;color:#1F1D1A;background:${on ? '#F4ECE0' : 'transparent'}">
            <span style="display: flex; align-items: center; width: 100%"><span style="${line}${i === 0 ? 'background:transparent' : (done || now) ? 'background:#4F8A63' : 'background:#E8E3DC'}"></span><span style="flex:0 0 auto;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-size:14px;font-weight:700;box-sizing:border-box;${done ? 'background:#4F8A63;color:#FFFFFF' : now ? 'background:#FFFFFF;border:3px solid #B85C0E;color:#B85C0E' : 'background:#F1EEE9;color:#6B655D;border:2px solid #E1DBD2'}${on ? ';box-shadow:0 0 0 4px #E9C9A6' : ''}">${done ? '✓' : i + 1}</span><span style="${line}${i === MAP_E.length - 1 ? 'background:transparent' : done ? 'background:#4F8A63' : 'background:#E8E3DC'}"></span></span>
            <span style="font-size:13px;line-height:1.3;${on ? 'font-weight:700;color:#8A440A' : done ? 'font-weight:600' : 'font-weight:500;color:#4A453F'}">${esc(x.t)}</span>
            <span style="font-size: 11px; color: #6B655D">${esc(x.refs)}</span>
            <span style="font-size: 11px; color: #8A8178">${msWhen(i)}</span>
          </button>`; }).join('');
  const reachedCard = reachedList.length ? reachedList.map((i) => { const md = milestoneDays(MAP_E[i].t), last = md[md.length - 1]; const ch = new Set(); md.forEach((x) => parseRef(x.day.ref).forEach((s) => { for (let c = s.c1; c <= s.c2; c++) ch.add(s.b + ':' + c); }));
    const wks = [...new Set(md.map((x) => x.week))], vl = wks.filter((w) => S.learned[w.id]).length; const a = iso(dateOf(md[0].n)), b = iso(dateOf(last.n)); const fk = pastFastDates().filter((k) => k >= a && k <= b && fastKept(k)).length;
    const fd = S.days[last.n] && S.days[last.n].doneAt ? parseIso(S.days[last.n].doneAt) : dateOf(last.n);
    return `<div style="display: flex; gap: 14px; align-items: center">
          <span aria-hidden="true" style="flex: 0 0 52px; height: 52px; border-radius: 50%; background: #E3EFE6; color: #2F5F3E; display: grid; place-items: center"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
          <div style="display: flex; flex-direction: column; min-width: 0"><span style="font-weight: 600">${esc(MAP_E[i].t)}</span><span style="font-size: 13px; color: #6B655D">${esc(MAP_E[i].refs)} · finished ${dm(fd)}</span><span style="font-size: 13px; color: #6B655D">${ch.size} ${ch.size === 1 ? 'chapter' : 'chapters'} · ${vl} memory ${vl === 1 ? 'verse' : 'verses'} · ${fk} ${fk === 1 ? 'fast' : 'fasts'}</span></div></div>`; }).join('')
    : `<span style="font-size: 14px; color: #6B655D">Your first milestone is ${esc(MAP_E[cur].t)}. Finish its readings and it will appear here.</span>`;
  const god = isDoneM || isNow ? GOD[sel] : null;
  return page(`<header style="background: #FFFFFF; border-bottom: 1px solid #E8E3DC">
  <div style="max-width: 1320px; margin: 0 auto; box-sizing: border-box; padding: 14px clamp(16px, 3vw, 40px); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px">
    <a href="#home" style="display: inline-flex; align-items: center; gap: 8px; min-height: 44px; text-decoration: none; color: #1F1D1A; font-weight: 500">${BACK_SVG}Back to today</a>
    ${progressTabs('map')}
  </div>
</header>
<main style="max-width: 1320px; margin: 0 auto; box-sizing: border-box; padding: 28px clamp(16px, 3vw, 40px) 56px; display: flex; flex-direction: column; gap: 24px">
  <div style="display: flex; flex-direction: column; gap: 4px">
    <span style="font-size: 13px; color: #6B655D; text-transform: uppercase; letter-spacing: .08em">Milestones</span>
    <h1 style="font-size: 36px; font-weight: 600">Your journey through the story</h1>
  </div>

  <div style="display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start">
    <section style="flex: 2 1 640px; min-width: 0; background: #E9DCC0; border: 1px solid #CDBB98; border-radius: 18px; overflow: hidden; display: flex; flex-direction: column">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px; padding: 14px 18px; background: #E2D3B3; border-bottom: 1px solid #CDBB98">
        <span style="font-family: 'IM Fell English', Georgia, serif; font-size: 20px; color: #3E2F1C">${esc(e.map)}</span>
        <div style="display: flex; flex-wrap: wrap; gap: 14px; font-size: 12px; color: #4A3B28">
          <span style="display: inline-flex; align-items: center; gap: 6px"><svg width="26" height="8" aria-hidden="true"><path d="M1 4h24" stroke="#7A2E1A" stroke-width="3"/></svg>Read</span>
          <span style="display: inline-flex; align-items: center; gap: 6px"><svg width="26" height="8" aria-hidden="true"><path d="M1 4h24" stroke="#B5651D" stroke-width="3" stroke-dasharray="6 4"/></svg>Coming up</span>
          <span style="display: inline-flex; align-items: center; gap: 6px"><svg width="26" height="8" aria-hidden="true"><path d="M1 4h24" stroke="#6B5A42" stroke-width="2" stroke-dasharray="1 4" stroke-linecap="round"/></svg>Possible route</span>
        </div>
      </div>
      <div class="keep-colour" style="position: relative; width: 100%; aspect-ratio: 900 / 640; max-width: 100%">
        ${MAP_SVG}
        ${routes.map((r) => `<svg viewBox="0 0 900 640" aria-hidden="true" style="position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none"><path d="${r.d}" fill="none" stroke="${r.c}" stroke-width="${r.w}" stroke-dasharray="${r.da}" stroke-linecap="round"></path></svg>`).join('')}
        ${places}
      </div>
      <div style="padding: 12px 18px; background: #E2D3B3; border-top: 1px solid #CDBB98; font-size: 13px; color: #4A3B28">${e.places.length === 0 || sel === 13 ? 'This part of the story reaches west of this map. The map will zoom out to follow it.' : 'Places carry their modern names underneath. Debated locations are marked as such.'}</div>
    </section>

    <aside style="flex: 1 1 320px; min-width: 0; display: flex; flex-direction: column; gap: 20px">
      <section style="${card(12, 22)}">
        <span style="font-size:12px;text-transform:uppercase;letter-spacing:.1em;font-weight:600;color:${isDoneM ? '#2F5F3E' : isNow ? '#A9530C' : '#6B655D'}">${isDoneM ? 'Milestone reached' : isNow ? 'Current milestone' : 'Coming up'}</span>
        <h2 style="font-size: 24px; font-weight: 600; line-height: 1.2">${esc(e.t)}</h2>
        <span style="font-size: 14px; color: #6B655D">${esc(e.refs)} · ${msWhen(sel)}</span>
        <p style="margin: 0; color: #3A3530">${esc(e.blurb)}</p>
        ${god ? `<div style="display: flex; flex-direction: column; gap: 4px; padding: 14px 16px; border-radius: 12px; background: #FBEEE2"><span style="font-size: 12px; font-weight: 600; color: #8A440A">${isDoneM ? 'What it showed you about God' : 'What it’s showing you about God so far'}</span><span style="font-size: 15px; color: #3A2A1C">${esc(god)}</span></div>` : ''}
        ${isNow && mDays.length ? `<div style="display: flex; flex-direction: column; gap: 6px"><div style="height: 8px; border-radius: 4px; background: #F1EEE9; overflow: hidden"><div style="width: ${Math.round(mDone / mDays.length * 100)}%; height: 100%; background: #C9650F"></div></div><span style="font-size: 13px; color: #6B655D">Week ${Math.max(1, mWeeks.indexOf(curWi) + 1)} of ${mWeeks.length} · ${mDays.length - mDone} ${mDays.length - mDone === 1 ? 'day' : 'days'} to go</span></div>` : ''}
        ${isDoneM ? `<a href="#journal" style="font-size: 14px; font-weight: 500">See what you wrote in this milestone</a>` : ''}
      </section>
      <section style="${card(12, 22)}">
        <h3 style="font-size: 16px; font-weight: 600">Milestones reached</h3>
        ${reachedCard}
      </section>
    </aside>
  </div>

  <section style="${card(14, 22)}">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 8px">
      <h2 style="font-size: 20px; font-weight: 600">The 66 books</h2>
      <span style="font-size: 13px; color: #6B655D">${fin} finished · ${prog} in progress · each fills in as you finish it</span>
    </div>
    <div style="display: flex; flex-direction: column; gap: 6px"><span style="font-size: 12px; font-weight: 600; color: #6B655D; text-transform: uppercase; letter-spacing: .08em">Old Testament</span><div style="display: flex; flex-wrap: wrap; gap: 4px">${AB.OT.map((a, b) => bk(a, b)).join('')}</div></div>
    <div style="display: flex; flex-direction: column; gap: 6px"><span style="font-size: 12px; font-weight: 600; color: #6B655D; text-transform: uppercase; letter-spacing: .08em">New Testament</span><div style="display: flex; flex-wrap: wrap; gap: 4px">${AB.NT.map((a, b) => bk(a, b + 39)).join('')}</div></div>
    <div style="display: flex; flex-wrap: wrap; gap: 14px; font-size: 12px; color: #4A453F">
      <span style="display: inline-flex; align-items: center; gap: 6px"><span style="width: 12px; height: 12px; border-radius: 3px; background: #4F8A63"></span>Finished</span>
      <span style="display: inline-flex; align-items: center; gap: 6px"><span style="width: 12px; height: 12px; border-radius: 3px; background: linear-gradient(90deg, #C9650F 60%, #F6E3CC 60%)"></span>In progress</span>
      <span style="display: inline-flex; align-items: center; gap: 6px"><span style="width: 12px; height: 12px; border-radius: 3px; background: #F1EEE9"></span>Still to come</span>
    </div>
  </section>

  <section style="background: #FFFFFF; border: 1px solid #E8E3DC; border-radius: 18px; padding: 22px 22px 16px; display: flex; flex-direction: column; gap: 14px">
    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 8px">
      <h2 style="font-size: 20px; font-weight: 600">The whole story, milestone by milestone</h2>
      <span style="font-size: 13px; color: #6B655D">${reachedList.length} reached · ${15 - reachedList.length} to go · pick one to see it on the map</span>
    </div>
    <div style="overflow-x: auto; padding-bottom: 6px"><div style="display: grid; grid-template-columns: repeat(15, 132px)">${eras}</div></div>
  </section>
</main>`);
}

/* ---------- Games ---------- */
const BADGE_BOTH = 'font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;background:#E3EFE6;color:#2F5F3E';
const BADGE_ONLINE = 'font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;background:#E4ECF4;color:#2C4A66';
const gameInfo = (gid) => { for (const [, list] of GAMES) for (const g of list) if (g[0] === gid) return g; return gid === 'missed' ? ['missed', 'Questions to try again', '', false] : null; };
const qhash = (t) => { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return h.toString(36); };
const gstore = () => (S.games = S.games || { best: {}, missed: [], seen: [] });
const tName = (t) => (t < 60 ? t + ' sec' : t % 60 ? Math.floor(t / 60) + ' min ' + (t % 60) + ' sec' : t / 60 + ' min');
const mmss = (t) => Math.floor(t / 60) + ':' + String(Math.max(0, t) % 60).padStart(2, '0');
const qid = (q) => GQ.indexOf(q);
const LEVELS = ['Beginner', 'Mature', 'Scholar'];
function viewGames() {
  const st = gstore(), missed = st.missed.length;
  const bestText = (gid) => { const b = st.best[gid]; return b ? 'Best ' + b.right + '/' + b.total : ''; };
  const fr = net.friends, tdy = iso(today()), cwk = WEEKS[weekOfN(curN())], nfd = S.fasting.often !== 'off' ? nextFastFrom(today()) : null;
  const ch = fr.length ? [['Read together', (fr.filter((f) => f.readOn === tdy).length + (isDone(todayN()) ? 1 : 0)) + ' of ' + (fr.length + 1) + ' have read today'], ['Memory verse challenge', (fr.filter((f) => (f.learned || []).includes(cwk.id)).length + (S.learned[cwk.id] ? 1 : 0)) + ' of ' + (fr.length + 1) + ' can say ' + pretty(cwk.verse)], ['Fast together', nfd ? fmt(nfd, { weekday: 'long', day: 'numeric', month: 'short' }) + ' · ' + fr.filter((f) => f.nextFast === iso(nfd)).length + ' friends joining' : 'Turn on fasting in Settings'], ['Prayer partners', 'Pray for each other · coming soon'], ['Pass it on', 'Share a study each day for 7 days · coming soon'], ['Bonus season', 'Proverbs in 31 days · coming later', true]]
    : [['Read together', 'Starts when friends join'], ['Memory verse challenge', 'Starts when friends join'], ['Fast together', 'Starts when friends join'], ['Prayer partners', 'Starts when friends join'], ['Pass it on', 'Starts when friends join'], ['Bonus season', 'Proverbs in 31 days · coming later', true]];
  const tabs = GAMES.map(([t]) => t.replace(/ \(.*\)/, ''));
  gs.tab = Math.min(gs.tab || 0, GAMES.length - 1);
  const list = GAMES[gs.tab][1];
  const hbtn = 'display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 16px; border-radius: 12px; border: 1px solid rgba(255,246,230,.22); background: rgba(255,246,230,.08); color: #FFF6E6; font-size: 14px; cursor: pointer; font-family: inherit';
  return page(`<section style="background: #131010; color: #FFF6E6; border-radius: 0 0 30px 30px; overflow: hidden; position: relative">
  <div style="max-width: 1240px; margin: 0 auto; box-sizing: border-box; padding: 14px clamp(16px, 3vw, 40px); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px">
    <a href="#home" style="display: inline-flex; align-items: center; gap: 8px; min-height: 44px; text-decoration: none; color: #FFF6E6; font-weight: 500">${BACK_SVG}Back to today</a>
    <div style="display: flex; flex-wrap: wrap; gap: 8px">
      <button type="button" data-act="invite" style="${hbtn}; background: #B85C0E; border-color: #B85C0E; font-weight: 600">${isPhone() ? '+ Invite' : '+ Invite friends to play'}</button>
      <button type="button" data-act="friends" style="${hbtn}">Friends · ${net.friends.length}</button>
      <button type="button" data-act="invites" style="${hbtn}">Invites · ${net.games.filter(isInvitePending).length}</button>
    </div>
  </div>
  <div style="text-align: center; padding: 4px 16px 0; display: flex; flex-direction: column; align-items: center; gap: 4px">
    <span style="font-size: 12px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: #E9A25C">Every answer is a tap</span>
    <h1 style="font-family: Outfit, Inter, sans-serif; font-size: ${isPhone() ? 32 : 'clamp(38px, 7vw, 64px)'}${isPhone() ? 'px' : ''}; line-height: 1.04; font-weight: 700; color: #FFF6E6; letter-spacing: -.01em">Fun Games<br><span style="color: #F2B05E">Learn the </span><span style="color: #E4741A">Word</span></h1>
  </div>
  <div role="tablist" aria-label="Game types" style="display: flex; justify-content: center; flex-wrap: wrap; scrollbar-width: none; gap: 8px; padding: 14px 16px 0">${tabs.map((t, i) => `<button type="button" role="tab" aria-selected="${i === gs.tab}" data-act="gtab" data-i="${i}" style="flex: 0 0 auto; min-height: 40px; padding: 0 16px; border-radius: 999px; border: 1px solid ${i === gs.tab ? '#F2B05E' : 'rgba(255,246,230,.22)'}; background: ${i === gs.tab ? '#F2B05E' : 'transparent'}; color: ${i === gs.tab ? '#2A1606' : '#FFF6E6'}; font-size: 14px; font-weight: 600; cursor: pointer; font-family: inherit">${t}</button>`).join('')}</div>
  <div class="gstage" style="position: relative; height: 372px; overflow: hidden; margin-top: 10px">
    <div class="gglow" aria-hidden="true" style="position: absolute; left: 50%; top: 58%; width: min(780px, 130%); height: 420px; transform: translate(-50%, -50%); background: radial-gradient(closest-side, rgba(184,92,14,.5), rgba(184,92,14,.16) 60%, transparent 78%); pointer-events: none"></div>
    <div class="gcar" role="list" style="position: absolute; inset: 0; display: flex; align-items: flex-end; gap: 0; overflow-x: auto; overflow-y: hidden; scroll-snap-type: x mandatory; padding: 28px calc(50% - 124px) 0; scrollbar-width: none; -webkit-overflow-scrolling: touch; overscroll-behavior-x: contain">
      ${list.map(([gid, name, desc, on], i) => { const art = gameArt(gid, i + gs.tab * 2); const bt = bestText(gid).replace('Best ', ''); return `<a role="listitem" class="gcard" data-gcard data-desc="${esc(desc)}" data-name="${esc(name)}" href="#game/${gid}" aria-label="${esc(name)}. ${esc(desc)}" style="flex: 0 0 ${GCOVER.includes(gid) ? 196 : 248}px; margin: 0 ${GCOVER.includes(gid) ? -16 : -22}px; height: 336px; position: relative; scroll-snap-align: center; border-radius: 28px 28px 0 0; overflow: hidden; text-decoration: none; color: #FFF6E6; transform-origin: 50% 100%; will-change: transform; backface-visibility: hidden; contain: layout paint; box-shadow: 0 -6px 18px rgba(0,0,0,.3); background: ${GCOVER.includes(gid) ? `#12204A url(img/games/${gid}.jpg) center top / cover no-repeat` : art.pal.deep}">
        <span data-shade="1" aria-hidden="true" style="position: absolute; inset: 0; background: #1A0E05; opacity: 0; z-index: 3; pointer-events: none; will-change: opacity"></span>
        ${GCOVER.includes(gid) ? '' : `<svg viewBox="0 0 200 280" preserveAspectRatio="xMidYMax meet" aria-hidden="true" style="position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: 238px; overflow: visible">${art.svg}</svg>`}
        <span style="position: absolute; left: 18px; right: 74px; top: 18px; display: ${GCOVER.includes(gid) ? 'none' : 'flex'}; flex-direction: column; gap: 2px"><span style="font-family: Outfit, Inter, sans-serif; font-weight: 700; font-size: 26px; line-height: 1.05; text-shadow: 0 2px 10px rgba(0,0,0,.25)">${name}</span><span style="font-size: 12px; color: rgba(255,246,230,.85)">${on ? 'Online · discuss' : MATURE.includes(gid) ? 'Mature game' : 'Quick game'}</span></span>
        <span style="position: absolute; top: 16px; right: 14px; display: inline-flex; align-items: center; gap: 5px; min-height: 28px; padding: 0 9px 0 4px; justify-content: center; line-height: 1; border-radius: 999px; background: rgba(20,14,8,.5); font-size: 12px; font-weight: 700"><span aria-hidden="true" style="flex: 0 0 20px; width: 20px; height: 20px; border-radius: 50%; background: #F2B05E; color: #2A1606; display: inline-flex; align-items: center; justify-content: center; line-height: 1; font-size: 11px; padding-bottom: 1px; box-sizing: border-box">★</span><span style="line-height: 1">${bt || 'New'}</span></span>
      </a>`; }).join('')}
    </div>
  </div>
  <div style="text-align: center; padding: 6px 20px 26px; display: flex; flex-direction: column; align-items: center; gap: 12px">
    <p id="gcap" aria-live="polite" style="margin: 0; max-width: 460px; font-size: 15px; color: rgba(255,246,230,.8)"></p>
    <a id="gplay" href="#games" style="display: inline-flex; align-items: center; justify-content: center; min-height: 48px; padding: 0 34px; border-radius: 999px; background: #B85C0E; color: #FFF6E6; font-weight: 700; font-size: 16px; text-decoration: none">Play</a>
  </div>
</section>
<main style="max-width: 1240px; margin: 0 auto; box-sizing: border-box; padding: 28px clamp(16px, 3vw, 40px) 56px; display: flex; flex-direction: column; gap: 24px">
  ${gameBanners()}
  <div style="display: flex; flex-direction: column; gap: 28px">
    <div style="min-width: 0; display: flex; flex-wrap: wrap; gap: 14px; font-size: 13px; color: #4A453F">
      <span style="display: inline-flex; align-items: center; gap: 6px"><span style="${BADGE_BOTH}">Offline + online</span>alone offline, friends online</span>
      <span style="display: inline-flex; align-items: center; gap: 6px"><span style="${BADGE_ONLINE}">Online only</span>needs the internet</span>
    </div>

    <aside style="min-width: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 20px; align-items: start">
      <section style="${flat(12)}">
        <h3 style="font-size: 16px; font-weight: 600">Questions to try again</h3>
        <span style="font-size: 14px; color: #4A453F">${missed ? `${missed} ${missed === 1 ? 'question' : 'questions'} you missed will come back in your next games until you've got them.` : 'Questions you miss will come back in your next games until you’ve got them.'}</span>
        ${missed ? '<a href="#game/missed" style="display: inline-flex; align-items: center; justify-content: center; min-height: 44px; border-radius: 10px; background: #B85C0E; color: #FFFFFF; text-decoration: none; font-weight: 600; font-size: 14px">Practise missed questions</a>' : ''}
      </section>
      <section style="${flat(10)}">
        <h3 style="font-size: 16px; font-weight: 600">Head to head</h3>
        ${net.friends.filter((f) => h2hWith(f.uid).some((x) => x)).map((f) => { const [w, l] = h2hWith(f.uid); return `<div style="display: flex; justify-content: space-between; font-size: 14px; padding-top: 8px; border-top: 1px solid #F1EEE9"><span>You vs ${esc(f.name)}</span><span><strong>${w}</strong> – ${l}</span></div>`; }).join('') || '<span style="font-size: 14px; color: #4A453F; padding-top: 8px; border-top: 1px solid #F1EEE9">Play a friend and your record together will show here.</span>'}
        <span style="font-size: 12px; color: #6B655D">Wins and losses across all games with each friend</span>
      </section>
      <section style="${flat(10)}">
        <h3 style="font-size: 16px; font-weight: 600">Group challenges</h3>
        ${ch.map(([n, s2, both]) => `<div style="display: flex; justify-content: space-between; gap: 10px; align-items: center; padding-top: 8px; border-top: 1px solid #F1EEE9"><span style="display: flex; flex-direction: column; min-width: 0"><span style="font-weight: 600; font-size: 14px">${n}</span><span style="font-size: 12px; color: #6B655D">${s2}</span></span><span style="${both ? BADGE_BOTH : BADGE_ONLINE}">${both ? 'Both' : 'Online'}</span></div>`).join('')}
      </section>
    </aside>
  </div>
</main>`);
}
const gs = { gid: null, scope: 1, who: 0, qi: 1, tsec: 60, tno: false, lvl: 1, tab: 0, fmode: 0 };
const FVN = [1, 2, 3, 5], HUNN = [1, 2, 3];
const isFill = (gid) => gid === 'fillverse' || gid === 'wordhunt';
const fillTotal = (qs) => qs.reduce((n, r) => n + (r.hid ? r.hid.length : r.words ? r.words.length : 0), 0);
const BGA = [0.32, 0.46, 0.26, 0.06, 0.05, 0.05, 0.22, 0.06, 0.22, 0.12, 0.09, 0.5, 0.39, 0.19, 0.05, 0.05, 0.16, 0.31, 0.6, 0.05]; // dark tint per picture: brighter pictures get more, so the white text stays readable
const BGN = 20; let gbg = Math.floor(Math.random() * BGN) + 1, prevRoute = '';
const hashN = (x) => { let h = 7; for (const c of String(x)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
// One picture per game: chosen when a game is opened, kept through play and results. Friend games use the game id, so everyone sees the same one.
function newGameBg() { let n; do { n = Math.floor(Math.random() * BGN) + 1; } while (n === gbg); gbg = n; }
function gameBgNow() {
  const h = location.hash.slice(1).split('/');
  if (['lobby', 'wait', 'mpresults'].includes(h[0]) && h[1]) return hashN(h[1]) % BGN + 1;
  if (game && game.mp) return hashN(game.mp) % BGN + 1;
  return gbg;
}
function phoneCol(inner) {
  const h0 = location.hash.slice(1).split('/')[0], playing = h0 === 'play', inGame = playing || h0 === 'results' || h0 === 'wait';
  const stg = h0 === 'game' && STG_GAMES.includes(gs.gid) && !gs.sfree, stageMap = (h0 === 'game' && ((gs.gid === 'wordhunt' && !gs.hfree) || gs.gid === 'wordwheel')) || stg, bookPick = stageMap && !stg && gs.hbook == null;
  const bgd = stageMap ? `<div aria-hidden="true" style="position: fixed; inset: 0; background: ${stg ? stgBg(gs.gid) : bookPick ? 'radial-gradient(circle at 50% 30%, #3A2C20 0%, #14100C 80%)' : huntMapBg()}; pointer-events: none"></div>` : inGame ? `<div aria-hidden="true" style="position: fixed; inset: 0; background: ${playing ? `linear-gradient(180deg, rgba(16,13,10,${BGA[gameBgNow() - 1]}), rgba(16,13,10,${Math.min(.7, BGA[gameBgNow() - 1] + .25)}))` : 'linear-gradient(180deg, rgba(247,245,242,.82), rgba(247,245,242,.92))'}, url(img/bg/b${gameBgNow()}.jpg) center / cover; pointer-events: none"></div>` : '';
  return `<div style="position: relative; min-height: 100vh; background: #F7F5F2; display: flex; justify-content: center">${bgd}<div style="position: relative; width: min(100%, 480px); min-height: 100vh; box-sizing: border-box; padding: 20px 16px 24px; display: flex; flex-direction: column; gap: 16px; font-family: Inter, system-ui, sans-serif; color: #1F1D1A; font-size: 14px; line-height: 1.5"${inGame ? ' class="pcg"' : ''}>${inner}</div></div>`;
}
function viewGameSetup(gid) {
  const info = gameInfo(gid); if (!info) return viewGames();
  if (gs.gid !== gid) Object.assign(gs, { gid, scope: 1, who: info[3] ? 1 : 0, qi: 1, tsec: isFill(gid) ? 90 : 60, tno: false, lvl: isFill(gid) ? 1 : MATURE.includes(gid) ? 1 : 0, fmode: 0 });
  if ((gid === 'wordhunt' && !gs.hfree) || gid === 'wordwheel') return viewHuntHome();
  if (STG_GAMES.includes(gid) && !gs.sfree) return viewStageMap(gid);
  const counts = [5, 10, 15, 20], fv = gid === 'fillverse', wh = gid === 'wordhunt';
  if (gs.who !== 0) gs.tno = false;
  const row = (on) => 'display:flex;align-items:center;gap:12px;text-align:left;width:100%;padding:10px 0;border:0;border-bottom:1px solid #EDE8E1;background:transparent;cursor:pointer;color:#1F1D1A;font-size:15px;font-family:inherit';
  const dot = (on) => `<span aria-hidden="true" style="flex:0 0 18px;height:18px;border-radius:50%;box-sizing:border-box;border:2px solid ${on ? '#B85C0E' : '#C9C1B6'};display:grid;place-items:center">${on ? '<span style="width:8px;height:8px;border-radius:50%;background:#B85C0E"></span>' : ''}</span>`;
  const chip = (on) => 'min-height:36px;padding:0 18px;border-radius:999px;font-size:14px;cursor:pointer;font-family:inherit;' + (on ? 'border:0;background:#2B2723;color:#FFFFFF;font-weight:600' : 'border:1px solid #D9D2C8;background:transparent;color:#4A453F');
  const seg = (on) => 'min-height:32px;border:0;border-radius:8px;font-size:13px;cursor:pointer;font-family:inherit;' + (on ? 'background:#FFFFFF;color:#1F1D1A;font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.08)' : 'background:transparent;color:#6B655D');
  const segWrap = (n) => `display:grid;grid-template-columns:repeat(${n},minmax(0,1fr));gap:3px;padding:3px;border-radius:10px;background:#EDE8E1`;
  const lab = (t) => `<span style="font-weight: 600">${t}</span>`;
  const cw = WEEKS[weekOfN(curN())];
  const scopes = [['This week', shortTitle(cw)], ['This week + earlier weeks', 'Everything you’ve read so far · ' + Math.max(1, Math.min(todayN(), DAYS.length)) + ' days'], ['The whole Bible', 'Includes parts you haven’t read yet']];
  const whos = [['Alone', 'Works offline'], ['With friends, live', 'Online · invite friends in the app'], ['With friends, in your own time', 'Online · results when everyone’s done']];
  const group = (label, key, cur, list, from = 0) => `<div style="display: flex; flex-direction: column; gap: 2px">${lab(label)}<div role="radiogroup" aria-label="${label}" style="display: flex; flex-direction: column">${list.map((x, i) => i < from ? '' : `<button type="button" role="radio" aria-checked="${i === cur}" data-act="gset" data-k="${key}" data-v="${i}" style="${row(i === cur)}">${dot(i === cur)}<span style="display:flex;flex-direction:column;min-width:0"><span style="font-weight:${i === cur ? 600 : 500}">${x[0]}</span><span style="font-size: 12px; color: #6B655D">${x[1]}</span></span></button>`).join('')}</div></div>`;
  const segs = (label, key, cur, list) => `<div style="display: flex; flex-direction: column; gap: 8px"><span style="font-weight: 600">${label}</span><div role="radiogroup" aria-label="${label}" style="${segWrap(list.length)}">${list.map((x, i) => `<button type="button" role="radio" aria-checked="${i === cur}" data-act="gset" data-k="${key}" data-v="${i}" style="${seg(i === cur)}">${x}</button>`).join('')}</div></div>`;
  const tLabel = gs.tno ? 'No timer' : tName(gs.tsec), friends = gs.who > 0;
  const summary = wh ? HUNN[Math.min(gs.qi, 2)] + (gs.qi === 0 ? ' puzzle · ' : ' puzzles · ') + (tLabel === 'No timer' ? 'take as long as you like' : '<span id="tsum">' + tLabel + '</span> for the whole game') + '. The Bible words are hidden: drag a finger in a straight line across touching letters to find them, and every block is part of a word, and found words vanish until the board is clear. You get 3 hints for the whole game. Most words found wins; with friends, everyone agrees the time first.' : fv ? FVN[gs.qi] + (FVN[gs.qi] === 1 ? ' verse · ' : ' verses · ') + (tLabel === 'No timer' ? 'take as long as you like' : '<span id="tsum">' + tLabel + '</span> for the whole game') + '. Type the missing ' + (gs.fmode ? 'letters' : 'words') + '. Right ones turn green and stay. Wrong ones shake and clear. Most correct wins; with friends, everyone agrees the time first.' : counts[gs.qi] + ' questions · ' + (tLabel === 'No timer' ? 'take as long as you like' : '<span id="tsum">' + tLabel + '</span> for the whole game, one countdown') + '. Tap an answer and the next question appears. Your score and all the answers, with explanations and where they’re found, show at the end.';
  return phoneCol(`<div style="display: flex; align-items: center; gap: 12px">
    <a href="#games" aria-label="Back to games" style="width: 44px; height: 44px; border-radius: 12px; border: 1px solid #E8E3DC; background: #FFFFFF; display: grid; place-items: center; color: #1F1D1A; flex: 0 0 auto"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></a>
    <div style="display: flex; flex-direction: column"><span style="font-size: 12px; color: #6B655D">${gid === 'missed' ? 'Practice' : MATURE.includes(gid) ? 'Mature game' : 'Quick game'}</span><h1 style="font-size: 21px; font-weight: 600">${esc(info[1])}</h1></div>
  </div>
  ${gid === 'missed' || wh ? '' : group(fv ? 'Verses from' : 'Questions from', 'scope', gs.scope, scopes)}
  ${group('Play', 'who', gs.who, whos, info[3] ? 1 : 0)}
  ${wh ? segs('Puzzles in this game', 'qi', Math.min(gs.qi, 2), HUNN.map(String)) : fv ? segs('Fill in', 'fmode', gs.fmode, ['Words', 'Letters']) + `<span style="margin-top: -8px; font-size: 13px; color: #6B655D">${FV_DESC[gs.fmode][1]}</span>` + segs('Verses in this game', 'qi', gs.qi, FVN.map(String)) : segs('Number of questions', 'qi', gs.qi, counts.map(String))}
  <div style="display: flex; flex-direction: column; gap: 8px"><div style="display: flex; align-items: baseline; justify-content: space-between"><span style="font-weight: 600">Time for the whole game</span><span id="tread" style="font-family: Outfit, sans-serif; font-weight: 700; font-size: 20px; color: #B85C0E; font-variant-numeric: tabular-nums">${gs.tno ? 'No timer' : tName(gs.tsec)}</span></div>
    <div style="display: flex; flex-direction: column; gap: 4px; ${gs.tno ? 'opacity: .45' : ''}"><input id="tslide" type="range" min="10" max="600" step="5" value="${gs.tsec}" ${gs.tno ? 'disabled' : ''} aria-label="Time for the whole game, in seconds" style="width: 100%; height: 36px; accent-color: #B85C0E"><div style="display: flex; justify-content: space-between; font-size: 12px; color: #6B655D"><span>10 sec</span><span>5 min</span><span>10 min</span></div></div>
    ${gs.who === 0 ? `<button type="button" role="switch" aria-checked="${gs.tno}" data-act="tno" style="min-height: 44px; border-radius: 12px; font-size: 14px; font-family: inherit; cursor: pointer; ${gs.tno ? 'border: 2px solid #B85C0E; background: #FFFBF6; font-weight: 600' : 'border: 1px solid #E1DBD2; background: #FFFFFF'}; color: #1F1D1A">No timer, take as long as you like</button>` : ''}</div>
  ${segs('Difficulty', 'lvl', gs.lvl, fv || wh ? FV_LEVELS : LEVELS)}${wh ? `<span style="margin-top: -8px; font-size: 13px; color: #6B655D">${['A small board, about 5 words.', 'A medium board, about 8 words.', 'A big board, about 11 words.'][gs.lvl]}</span>` : fv ? `<span style="margin-top: -8px; font-size: 13px; color: #6B655D">${['About a quarter', 'About half', 'About two thirds'][gs.lvl]} of the ${gs.fmode ? 'letters' : 'words'} are hidden. Never all of them.</span>` : ''}
  <div style="padding: 12px 14px; border-radius: 12px; background: #FFFFFF; border: 1px solid #E8E3DC; font-size: 13px; color: #3A3530">${summary}</div>
  ${friends && !net.user ? '<div style="padding: 12px 14px; border-radius: 12px; background: #FBEEE2; font-size: 13px; color: #5A3410">Sign in to play with friends. It\u2019s free and keeps your journal synced too.</div>' : ''}
  ${info[3] && !friends ? '' : ''}
  <button type="button" data-act="${friends ? (net.user ? 'toinvite' : 'signin') : 'gstart'}" style="margin-top: auto; align-self: flex-start; display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0 28px; border-radius: 999px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 15px">${friends ? (net.user ? 'Choose friends to invite' : 'Sign in to play with friends') : 'Start game'}</button>`);
}
let game = null, gameTimer = null;
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// Endless fresh questions: built from the Bible text of the weeks in scope, so a round never has to repeat.
async function genVerseQs(weeks, gid, want) {
  const bank = [];
  for (const w of weeks) {
    for (const d of w.days || []) {
      let segs = []; try { segs = parseRef(d.ref); } catch (e) { continue; }
      let ps = []; try { ps = await getPassage(S.profile.translation, d.ref); } catch (e) { continue; }
      ps.forEach((sec, k) => sec.verses.forEach((v) => {
        const t = v.text.replace(/^[“"‘']+|[”"’']+$/g, '').trim(), n = t.split(/\s+/).length, seg = segs[Math.min(k, segs.length - 1)] || segs[0];
        if (n >= 9 && n <= 45 && seg) bank.push({ w: w.id, b: seg.b, c: v.c, v: v.v, t, n });
      }));
    }
  }
  const counts = {}; bank.forEach((x) => { counts[x.t] = (counts[x.t] || 0) + 1; });
  const uniq = shuffle(bank.filter((x) => counts[x.t] === 1));
  const out = [];
  const nm = (b) => (b === 18 ? 'Psalms' : BOOKS[b][0]);
  const SIB = [[39, 40, 41, 42], [8, 9, 10, 11, 12, 13], [44, 45, 46], [48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64], [0, 1, 2, 3, 4], [22, 23, 24, 25, 26, 27, 28, 29, 30]];
  const pickBooks = (b) => { const ot = b < 39, bad = SIB.find((g) => g.includes(b)) || [], pool = shuffle(BOOKS.map((_, i) => i).filter((i) => i !== b && (i < 39) === ot && nm(i) !== nm(b) && !bad.includes(i))); return [pool[0], pool[1]]; };
  uniq.forEach((x, i) => {
    const ref = nm(x.b) + ' ' + x.c + ':' + x.v;
    if (gid === 'context' && i % 2 === 1) {
      const nch = CHAPTERS[x.b], cs = shuffle([...Array(nch).keys()].map((k) => k + 1).filter((k) => k !== x.c)).slice(0, 2);
      if (cs.length < 2) return;
      out.push({ g: gid, w: x.w, l: 2, q: 'Which chapter of ' + nm(x.b) + ' is this verse in? “' + x.t + '”', o: [nm(x.b) + ' ' + x.c, ...cs.map((k) => nm(x.b) + ' ' + k)], a: 0, why: '“' + x.t + '” This is ' + ref + '.', ref, gen: true });
    } else if (i % 2 === 0 || gid === 'context') {
      const [p1, p2] = pickBooks(x.b);
      out.push({ g: gid, w: x.w, l: 1, q: 'Which book of the Bible is this verse from? “' + x.t + '”', o: [nm(x.b), nm(p1), nm(p2)], a: 0, why: '“' + x.t + '” This is ' + ref + '.', ref, gen: true });
    } else {
      const words = x.t.split(/\s+/), cut = Math.max(4, Math.round(words.length * 0.55)), head = words.slice(0, cut).join(' '), tail = words.slice(cut).join(' ');
      const others = shuffle(uniq.filter((y) => y !== x && y.n >= 9)).slice(0, 2).map((y) => { const ww = y.t.split(/\s+/); return ww.slice(Math.max(3, Math.round(ww.length * 0.55))).join(' '); });
      if (others.length < 2 || others.some((o) => !o || o === tail)) return;
      out.push({ g: gid, w: x.w, l: 2, q: 'Finish the verse (' + ref + '): “' + head + ' …”', o: [tail, ...others], a: 0, why: '“' + x.t + '”', ref, gen: true });
    }
  });
  return shuffle(out).slice(0, want);
}
async function buildFill() {
  const cw = weekOfN(curN()), cur = WEEKS[cw], want = gs.want || FVN[gs.qi] || 2;
  const reached = WEEKS.slice(0, cw + 1), earlier = shuffle(reached.filter((w) => w !== cur));
  let order = gs.scope === 0 ? [cur] : gs.scope === 1 ? [cur, ...earlier] : shuffle(WEEKS.slice());
  let note = '';
  if (order.length < want) { order = order.concat(earlier.filter((w) => !order.includes(w))); note = 'This week has one memory verse, so the rest come from earlier weeks.'; }
  const pick = order.slice(0, want);
  const texts = await Promise.all(pick.map((w) => verseText(w.verse)));
  const qs = pick.map((w, k) => (texts[k] ? makeRound(pretty(w.verse), texts[k], gs.fmode, gs.lvl) : null)).filter(Boolean);
  return { qs, note };
}
async function buildQuestions() {
  if (gs.gid === 'fillverse') return buildFill();
  if (gs.gid === 'wordhunt') return buildHunt();
  const counts = [5, 10, 15, 20], want = gs.want || counts[gs.qi], gid = gs.gid, lvl = gs.lvl + 1;
  const cw = weekOfN(curN()), reached = WEEKS.slice(0, cw + 1).map((w) => w.id), all = WEEKS.map((w) => w.id);
  const inScope = (q) => gs.scope === 0 ? q.w === WEEKS[cw].id : gs.scope === 1 ? reached.includes(q.w) : (q.w == null || all.includes(q.w));
  const seen = new Set(gstore().seen || []), sk = (q) => qhash(q.g + '|' + q.q), fresh = (q) => (seen.has(sk(q)) ? 1 : 0);
  const rank = (list) => shuffle(list.slice()).sort((a, b) => fresh(a) - fresh(b) || Math.abs(a.l - lvl) - Math.abs(b.l - lvl));
  let pool = [], note = '';
  if (gid === 'missed') pool = gstore().missed.map((i) => GQ[i]).filter(Boolean);
  else if (gid === 'race' || gid === 'recall') {
    const weeks = gs.scope === 0 ? [WEEKS[cw]] : gs.scope === 1 ? WEEKS.slice(0, cw + 1) : WEEKS;
    const texts = await Promise.all(weeks.map((w) => verseText(w.verse)));
    const allPhr = texts.flatMap((t) => phrases(t));
    weeks.forEach((w, k) => {
      const ph = phrases(texts[k]); if (ph.length < 2) return;
      for (let i = 1; i < ph.length; i++) {
        const wrong = shuffle(allPhr.filter((p) => p !== ph[i])).slice(0, 2);
        const shown = gid === 'race' ? '“…' + ph[i - 1] + '”' : '“' + ph.slice(0, i).join(' ') + '”';
        pool.push({ g: gid, w: w.id, l: gid === 'race' ? 1 : 2, q: (gid === 'race' ? 'What comes next? ' : 'Finish the passage: ') + shown, o: [ph[i], ...wrong], a: 0, why: '“' + texts[k] + '”', ref: pretty(w.verse), gen: true });
      }
    });
    pool = shuffle(pool).sort((a, b) => fresh(a) - fresh(b));
  } else pool = rank(GQ.filter((q) => q.g === gid && inScope(q)));
  if (gid === 'quiz' || gid === 'context') {
    const unseen = pool.filter((q) => !fresh(q));
    if (unseen.length < want) {
      const wk = gs.scope === 0 ? [WEEKS[cw]] : gs.scope === 1 ? WEEKS.slice(0, cw + 1) : shuffle(WEEKS.slice()).slice(0, 14);
      const gq = (await genVerseQs(shuffle(wk.slice()).slice(0, 14), gid, want * 3)).filter((q) => !fresh(q));
      pool = unseen.concat(gq, pool.filter((q) => fresh(q)));
    }
  }
  if (pool.length < want && gid !== 'missed') {
    const extra = rank(GQ.filter((q) => q.g !== gid && !pool.includes(q) && inScope(q) && (q.g === 'quiz' || (MATURE.includes(gid) === MATURE.includes(q.g)))));
    if (extra.length) note = 'Some questions come from other games, because this one has fewer questions on your readings so far.';
    pool = pool.concat(extra);
  }
  if (pool.length < want && gid !== 'missed' && gs.scope < 2) {
    pool = pool.concat(rank(GQ.filter((q) => !pool.includes(q) && (q.w == null || all.includes(q.w)))));
    note = 'Some questions come from parts of the Bible you haven’t reached yet.';
  }
  const dup = new Set(); pool = pool.filter((q) => (dup.has(q.q) ? false : dup.add(q.q)));
  const st = gstore(); st.seen = (st.seen || []).concat(pool.slice(0, want).map(sk)).slice(-4000); st.seenAt = Date.now(); if (gid !== 'missed') save();
  const qs = pool.slice(0, want).map((q) => { const order = shuffle([0, 1, 2]); return { ...q, opts: order.map((i) => q.o[i]), right: order.indexOf(q.a) }; });
  return { qs, note };
}

/* ---------- glossy gold icon buttons ---------- */
const CB_GLYPH = {
  play: '<path d="M-7-10L11 0-7 10Z"/>',
  next: '<path d="M-12-4H2v-6L13 0 2 10V4H-12Z"/>',
  back: '<path d="M12-4H-2v-6L-13 0-2 10V4H12Z"/>',
  pause: '<rect x="-9" y="-10" width="7" height="20" rx="2"/><rect x="2" y="-10" width="7" height="20" rx="2"/>',
  skip: '<path d="M-13-9L-2 0-13 9ZM-3-9L8 0-3 9Z"/><rect x="9" y="-9" width="4" height="18" rx="1.5"/>',
  restart: '<path d="M2-10A10 10 0 1 1-9-4" fill="none" stroke="#A8302A" stroke-width="5" stroke-linecap="round"/><path d="M-15-8L-4-10-8 0Z"/>',
  close: '<path d="M-8-8L8 8M8-8L-8 8" stroke="#A8302A" stroke-width="5.5" stroke-linecap="round"/>',
  check: '<path d="M-9 0L-3 7 9-7" fill="none" stroke="#A8302A" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>',
  home: '<path d="M0-12L13 0H9V11H3V4H-3V11H-9V0H-13Z"/>',
  shuffle: '<path d="M-13-6H-6L3 6H9M-13 6H-6L3-6H9" fill="none" stroke="#A8302A" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M8-11L14-6 8-1ZM8 1L14 6 8 11Z"/>',
  list: '<circle cx="-9" cy="-7" r="2.6"/><circle cx="-9" cy="0" r="2.6"/><circle cx="-9" cy="7" r="2.6"/><rect x="-4" y="-9" width="14" height="4" rx="2"/><rect x="-4" y="-2" width="14" height="4" rx="2"/><rect x="-4" y="5" width="14" height="4" rx="2"/>'
};
function cbtn(kind, px, act, extra) {
  const id = 'cb' + kind;
  return `<button type="button" ${act ? `data-act="${act}"` : ''} ${extra || ''} aria-label="${kind}" style="width:${px}px;height:${px}px;padding:0;border:0;background:transparent;cursor:pointer;flex:0 0 auto"><svg width="${px}" height="${px}" viewBox="0 0 64 64" aria-hidden="true" style="pointer-events:none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE15A"/><stop offset="1" stop-color="#F0A21A"/></linearGradient></defs><circle cx="32" cy="36" r="28" fill="#8E2B22"/><circle cx="32" cy="31" r="28" fill="url(#${id})" stroke="#B3402A" stroke-width="2.5"/><ellipse cx="21" cy="14" rx="11" ry="5.5" fill="#fff" opacity=".8" transform="rotate(-20 21 14)"/><g transform="translate(32 33) scale(1.15)" fill="#A8302A" stroke="#A8302A" stroke-width="1.6" stroke-linejoin="round">${CB_GLYPH[kind]}</g></svg></button>`;
}
const cbLabeled = (kind, px, act, label, extra) => `<span style="display:inline-flex;flex-direction:column;align-items:center;gap:2px">${cbtn(kind, px, act, extra)}<span style="font-size:12px;font-weight:600">${label}</span></span>`;

/* ---------- Word Hunt campaign: books and levels ---------- */
const hexA = (hex, al) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${al})`; };
function huntMapBg() { const bi = gs.hbook, th = themeFor(bi)[0]; return `linear-gradient(180deg, ${hexA(th[1], .55)}, ${hexA(th[2], .92)}), url(img/bg/b${(bi * 3 + 5) % 20 + 1}.jpg) center / cover`; }
const hkey = () => (gs.gid === 'wordwheel' ? 'wheel' : 'hunt');
const huntStars = (bi) => ((S[hkey()] || {})[HUNT_BOOKS[bi].id] || []);
const hbOpen = (i) => i === 0 || (i <= HUNT_BOOKS.length && huntStars(i - 1).reduce((x, y) => x + y, 0) >= Math.ceil(HUNT_STAGES * 3 * 0.85));
const huntOpen = (bi, s) => s === 0 || (huntStars(bi)[s - 1] || 0) >= 3;
const starSvg = (on, sz) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="${on ? '#FFC21A' : '#B9D3E6'}" stroke="${on ? '#D98E00' : '#9DBBD1'}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
const lockSvg = '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 10V7.5a4.5 4.5 0 019 0V10" fill="none" stroke="#F3F7FA" stroke-width="2.6" stroke-linecap="round"/><rect x="5" y="10" width="14" height="11" rx="3" fill="#F3F7FA"/><circle cx="12" cy="15" r="1.7" fill="#7E8E9C"/><path d="M12 15.5v2.5" stroke="#7E8E9C" stroke-width="1.6" stroke-linecap="round"/></svg>';
function viewHuntHome() {
  if (gs.hbook == null) {
    const cleared = (i) => huntStars(i).filter((x) => x >= 3).length, bookOpen = (i) => i === 0 || huntStars(i - 1).reduce((x, y) => x + y, 0) >= Math.ceil(HUNT_STAGES * 3 * 0.85);
    const cur = HUNT_BOOKS.findIndex((b, i) => bookOpen(i) && cleared(i) < HUNT_STAGES), curIx = cur < 0 ? 0 : cur;
    const total = HUNT_BOOKS.reduce((n, b, i) => n + huntStars(i).reduce((x, y) => x + y, 0), 0);
    const panel = (b, i) => {
      const open = bookOpen(i), got = huntStars(i).reduce((x, y) => x + y, 0), n = cleared(i), img = (i * 3 + 5) % 20 + 1;
      return `<div class="hbk ${open ? '' : 'lk'}" ${i === curIx ? 'data-cur="1"' : ''} style="background: linear-gradient(180deg, rgba(20,14,8,.25), rgba(20,14,8,.78)), url(img/bg/b${img}.jpg) center / cover">
        <div class="hbk-top"><span>${n}/${HUNT_STAGES} levels</span><span style="display:inline-flex;align-items:center;gap:4px">${starSvg(true, 14)}${got}/${HUNT_STAGES * 3}</span></div>
        <div class="hbk-mid">${open ? `<h2>${esc(b.name)}</h2><span class="hbk-sub">${n >= HUNT_STAGES ? 'All levels cleared' : n ? 'Level ' + (n + 1) + ' is next' : 'Start here'}</span>` : `<span class="hbk-lock">${lockSvg}</span><h2 style="opacity:.8">${esc(b.name)}</h2>`}</div>
        <div class="hbk-bot">${open ? `<button type="button" class="hbk-enter" data-act="hbook" data-i="${i}">ENTER</button>` : ''}</div></div>`;
    };
    setTimeout(() => { const c = $('#hbooks'), t = c && c.querySelector('[data-cur="1"]'); if (c && t) c.scrollLeft = t.offsetLeft - (c.clientWidth - t.clientWidth) / 2; }, 30);
    return phoneCol(`<div style="display: flex; align-items: center; gap: 12px">
    ${cbtn('back', 50, 'hhome')}
    <div style="display: flex; flex-direction: column"><span class="gw" style="font-size: 12px">Quick and fun</span><h1 class="gw" style="font-size: 22px; font-weight: 700">${gs.gid === 'wordwheel' ? 'Word Wheel' : 'Word Hunt'}</h1></div></div>
    <span class="gw" style="font-size: 14px">Pick a book. Each one has ${HUNT_STAGES} levels ${gs.gid === 'wordwheel' ? 'of crossword words from a wheel of letters, all from' : 'of hidden words from'} that book, and they get harder as you go. Win 3 stars on a level to open the next. Swipe sideways to see every book.</span>
    <div id="hbooks" class="hbks">${HUNT_BOOKS.map(panel).join('')}</div>
    <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px">
      ${gs.gid === 'wordwheel' ? '<span></span>' : '<a href="#" data-act="hfree" class="gw" style="font-size: 14px">Play with friends or a quick game</a>'}
      <span class="gw" style="display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600">Total ${starSvg(true, 16)} ${total} / ${HUNT_BOOKS.length * HUNT_STAGES * 3}</span>
    </div>`);
  }
  const bi = gs.hbook, b = HUNT_BOOKS[bi], st = huntStars(bi);
  const btn = (s) => {
    const open = huntOpen(bi, s), stars = st[s] || 0, cur = open && stars < 3;
    const face = open ? `<span class="lvb ${cur ? 'cur' : ''}">${s + 1}</span>` : `<span class="lvb lock">${lockSvg}</span>`;
    return `<button type="button" ${open ? `data-act="hstage" data-s="${s}"` : 'disabled'} aria-label="Level ${s + 1}${open ? '' : ', locked'}" style="display:flex;flex-direction:column;align-items:center;gap:3px;border:0;background:transparent;padding:0;cursor:${open ? 'pointer' : 'default'};font-family:inherit">${face}<span class="lvs">${[0, 1, 2].map((k) => starSvg(k < stars, 17)).join('')}</span></button>`;
  };
  return phoneCol(`<div style="flex: 1; display: flex; align-items: center"><div style="width: 100%; position: relative; padding: 38px 14px 18px; border-radius: 26px; background: linear-gradient(180deg, #FDE9C9, #F7D9A8); border: 5px solid #B4642A; box-shadow: 0 8px 0 #8A4A1C, 0 14px 28px rgba(0,0,0,.35)">
    <div class="lvribbon">${esc(b.name)}</div>
    <div style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 14px 6px; justify-items: center">${Array.from({ length: HUNT_STAGES }, (_, s) => btn(s)).join('')}</div>
    <div style="margin-top: 18px; text-align: center; font-size: 13px; color: #6B4A22">${st.reduce((x, y) => x + y, 0)} of ${HUNT_STAGES * 3} stars · Win 3 stars to open the next level. ${gs.gid === 'wordwheel' ? 'Levels get harder: more letters on the wheel and more words' : 'Levels get harder: bigger boards, then words that bend'}</div>
  </div></div>
  <div style="display: flex; align-items: center; justify-content: space-between">
    ${cbtn('back', 54, 'hbook', 'data-i="-1"')}
    <span class="gw" style="font-size: 13px">Words come from ${esc(b.name)}</span></div>`);
}
// ---- Levels for the other games: 10 levels each; 3 stars open the next level ----
const STG_GAMES = GAMES.slice(0, 2).flatMap(([, l]) => l.map((g) => g[0])).filter((g) => g !== 'wordhunt');
const stgStars = (gid) => (S.stg || {})[gid] || [];
const stgOpen = (gid, s) => s === 0 || (stgStars(gid)[s - 1] || 0) >= 3;
function stgBg(gid) { const i = Math.max(0, STG_GAMES.indexOf(gid)), th = themeFor(10 + i)[0]; return `linear-gradient(180deg, ${hexA(th[1], .55)}, ${hexA(th[2], .92)}), url(img/bg/b${(i * 3 + 7) % 20 + 1}.jpg) center / cover`; }
function viewStageMap(gid) {
  const info = gameInfo(gid), st = stgStars(gid);
  const btn = (s) => {
    const open = stgOpen(gid, s), stars = st[s] || 0, cur = open && stars < 3;
    const face = open ? `<span class="lvb ${cur ? 'cur' : ''}">${s + 1}</span>` : `<span class="lvb lock">${lockSvg}</span>`;
    return `<button type="button" ${open ? `data-act="sgstage" data-s="${s}"` : 'disabled'} aria-label="Level ${s + 1}${open ? '' : ', locked'}" style="display:flex;flex-direction:column;align-items:center;gap:3px;border:0;background:transparent;padding:0;cursor:${open ? 'pointer' : 'default'};font-family:inherit">${face}<span class="lvs">${[0, 1, 2].map((k) => starSvg(k < stars, 17)).join('')}</span></button>`;
  };
  return phoneCol(`<div style="display: flex; align-items: center; gap: 12px">${cbtn('back', 50, 'hhome')}
    <div style="display: flex; flex-direction: column"><span class="gw" style="font-size: 12px">${MATURE.includes(gid) ? 'Mature game' : 'Quick game'}</span><h1 class="gw" style="font-size: 22px; font-weight: 700">${esc(info[1])}</h1></div></div>
  <div style="flex: 1; display: flex; align-items: center"><div style="width: 100%; position: relative; padding: 38px 14px 18px; border-radius: 26px; background: linear-gradient(180deg, #FDE9C9, #F7D9A8); border: 5px solid #B4642A; box-shadow: 0 8px 0 #8A4A1C, 0 14px 28px rgba(0,0,0,.35)">
    <div class="lvribbon" style="font-size: 16px">Levels</div>
    <div style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 14px 6px; justify-items: center">${Array.from({ length: HUNT_STAGES }, (_, s) => btn(s)).join('')}</div>
    <div style="margin-top: 18px; text-align: center; font-size: 13px; color: #6B4A22">${st.reduce((x, y) => x + y, 0)} of ${HUNT_STAGES * 3} stars · Win 3 stars to open the next level. Each level has more questions and a shorter clock. ${esc(info[2])}.</div>
  </div></div>
  <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px"><a href="#" data-act="sfree" class="gw" style="font-size: 14px">Play with friends or a quick game</a></div>`);
}
async function startStage(gid, s) {
  const fill = gid === 'fillverse';
  const want = fill ? Math.min(6, 2 + (s >> 1)) : [5, 5, 6, 6, 7, 8, 8, 9, 10, 10][s];
  Object.assign(gs, { gid, scope: gid === 'race' || gid === 'recall' ? 1 : 2, who: 0, tno: false, qi: 1, want, stage: s, fmode: 0, lvl: s < 3 ? 0 : s < 7 ? 1 : 2, tsec: fill ? want * (40 - Math.floor(s * 2.5)) : want * (24 - s) });
  newGameBg();
  await startGame();
}
function stageEnd() {
  const g = game, st = g.stage, total = isFill(g.gid) ? g.total : g.qs.length, pct = total ? g.right / total : 0;
  g.stars = pct >= .85 ? 3 : pct >= .7 ? 2 : pct >= .5 ? 1 : 0; g.pct = pct;
  S.stg = S.stg || {}; const arr = S.stg[st.gid] = S.stg[st.gid] || Array(HUNT_STAGES).fill(0);
  g.prevStars = arr[st.s] || 0; if (g.stars > 0) arr[st.s] = Math.max(arr[st.s] || 0, g.stars);
  save(true);
  setTimeout(() => { if (game === g) showStgPopup(g); }, 450);
}
function showStgPopup(g) {
  const st = g.stage, info = gameInfo(st.gid), next = g.stars >= 3 && st.s + 1 < HUNT_STAGES, over = g.stars < 1;
  const el = document.createElement('div'); el.id = 'cpop'; el.className = 'cp-wrap';
  const star = (k, big) => `<svg class="cp-star ${big ? 'big' : ''}" style="animation-delay: ${.35 + k * .22}s" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="${k < g.stars ? '#FFC21A' : '#E3D3BC'}" stroke="${k < g.stars ? '#F08A00' : '#BBA588'}" stroke-width="1.1" stroke-linejoin="round"/></svg>`;
  const total = isFill(g.gid) ? g.total : g.qs.length, unit = isFill(g.gid) ? 'words' : 'answers';
  el.innerHTML = `<div class="cp-rays"></div>${Array.from({ length: 14 }, (_, i) => `<i class="cp-spark" style="left: ${(i * 37) % 100}%; animation-delay: ${(i % 7) * .18}s"></i>`).join('')}
  <div class="cp-card" role="dialog" aria-label="Level result">
    <div class="cp-stars">${star(0)}${star(1, true)}${star(2)}</div>
    <div class="cp-ribbon ${over ? 'over' : ''}"><span>${esc(info[1])} · Level ${st.s + 1}</span><strong>${over ? 'GAME OVER' : 'COMPLETE'}</strong></div>
    <div class="cp-body">
      <span class="cp-lab">SCORE</span><span class="cp-score">${Math.round(g.pct * 100)}%</span>
      <div class="cp-line"></div>
      <div class="cp-row"><span>${g.right} of ${total} ${unit}</span><span>${mmss(g.used)}</span></div>
      <div class="cp-need">${over ? (g.limit && g.used >= g.limit ? 'Time ran out. ' : '') + 'Get at least half right to clear the level.' : (g.stars < 3 ? 'Get 3 stars to open the next level. ' : '') + 'Stars at 50% · 70% · 85% right'}</div>
      <div class="cp-btns">${cbLabeled('restart', over ? 72 : 54, 'sgagain', over ? 'Try again' : 'Again')}${over ? cbLabeled('close', 54, 'sgexit', 'Exit') : cbLabeled(next ? 'next' : 'check', 72, next ? 'sgnext' : 'sgok', next ? 'Next level' : 'Done')}${cbLabeled('list', 54, 'sgmore', 'Answers')}</div>
    </div></div>`;
  document.body.appendChild(el);
}

/* ---------- Word Wheel: a crossword filled by swiping a wheel of letters ---------- */
const WHEEL_ALL = HUNT_BOOKS.flatMap((b) => b.words);
async function startWheelStage(bi, s) {
  const b = HUNT_BOOKS[bi], p = buildWheel(b.words, WHEEL_ALL, s);
  if (!p) { toast('Couldn’t build that level. Try again.'); return; }
  game = { gid: 'wordwheel', wheel: true, qs: [{ q: 'Level ' + (s + 1) }], note: '', i: 0, picks: [], limit: 0, left: 0, used: 0, started: Date.now(), done: false, wp: p, found: {}, bonusFound: {}, revealed: {}, hintsUsed: 0, wrongs: 0, cur: [], hunt: { b: bi, s } };
  newGameBg();
  if (location.hash === '#play') route(); else location.hash = '#play';
}
const wheelPts = (g) => Math.max(0, Object.keys(g.found).length * 100 - (g.hintsUsed || 0) * 40 - Math.min(g.wrongs || 0, 20) * 5);
const wheelTime = (g) => { const t = g.tsec || 0; return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
const wheelCapsule = (g) => `<span id="wpts" style="display:inline-flex;align-items:center;gap:8px;height:30px;padding:0 14px 0 4px;border-radius:999px;background:linear-gradient(180deg,#5A3A22,#2E1C10);border:2px solid #F2C14E;box-shadow:0 2px 0 #8A5A12,inset 0 2px 3px rgba(255,255,255,.18);color:#fff;font-family:Outfit,sans-serif;font-weight:800;font-size:16px;font-variant-numeric:tabular-nums"><svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#B07A12"/><circle cx="12" cy="11" r="10" fill="url(#wcg)"/><defs><linearGradient id="wcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE48A"/><stop offset="1" stop-color="#F2A81D"/></linearGradient></defs><path d="M12 5.5l1.9 4 4.3.5-3.2 3 .9 4.3L12 15l-3.9 2.3.9-4.3-3.2-3 4.3-.5z" fill="#fff" opacity=".9"/></svg><span id="wptn">${wheelPts(g)}</span></span>`;
const wheelCount = (g) => wheelTime(g);
const wheelRefresh = (g) => { const c = $('#wcount'); if (c) c.textContent = wheelTime(g); const n = $('#wptn'); if (n) n.textContent = wheelPts(g); };
const wheelPos = (n, i) => { const a = (-90 + i * 360 / n) * Math.PI / 180; return [120 + 78 * Math.cos(a), 120 + 78 * Math.sin(a)]; };
function wheelGridSvg(g) {
  const p = g.wp, cs = Math.max(16, Math.min(46, Math.floor(366 / p.cols), Math.floor(300 / p.rows))), gap = 4, st = cs + gap, th = themeFor(g.hunt.b)[0];
  const on = new Set(), letterAt = {}, fresh = new Set();
  p.words.forEach((w) => { w.cells.forEach((c, i) => { letterAt[c] = w.w[i]; if (g.found[w.w]) { on.add(c); if (g.lastFound === w.w) fresh.add(c); } }); });
  const W = p.cols * st - gap, H = p.rows * st - gap + 4;
  const cells = Object.keys(letterAt).map((c) => {
    const [x, y] = c.split(',').map(Number), lit = on.has(c), rv = !lit && g.revealed[c];
    return `<g class="wc ${lit ? 'wlit' : ''} ${fresh.has(c) ? 'wpop' : ''}" data-c="${c}" transform="translate(${x * st},${y * st})"><g class="wci" style="transform-box: fill-box; transform-origin: center"><rect y="3" width="${cs}" height="${cs}" rx="9" fill="${lit ? th[2] : '#3A2A20'}"/><rect width="${cs}" height="${cs}" rx="9" fill="${lit ? 'url(#wgg)' : '#5C4337'}" stroke="${lit ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.12)'}" stroke-width="1.2"/>${lit ? `<ellipse cx="${(cs * .4).toFixed(1)}" cy="${(cs * .2).toFixed(1)}" rx="${(cs * .32).toFixed(1)}" ry="${(cs * .12).toFixed(1)}" fill="rgba(255,255,255,.35)"/>` : ''}${lit || rv ? `<text x="${cs / 2}" y="${(cs * .7).toFixed(1)}" text-anchor="middle" font-size="${(cs * .62).toFixed(1)}" font-weight="800" font-family="Outfit,Inter,sans-serif" fill="${lit ? '#fff' : th[0]}" ${lit ? `stroke="rgba(30,20,10,.45)" stroke-width="${(cs * .06).toFixed(1)}" paint-order="stroke"` : 'opacity=".85"'} pointer-events="none">${letterAt[c]}</text>` : ''}</g></g>`;
  }).join('');
  return `<svg id="wgrid" viewBox="0 0 ${W} ${H}" style="width:${W}px;max-width:100%;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none"><defs><linearGradient id="wgg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${th[0]}"/><stop offset="1" stop-color="${th[1]}"/></linearGradient></defs>${cells}</svg>`;
}
function wheelSvg(g) {
  const L = g.wp.letters, n = L.length, th = themeFor(g.hunt.b)[0], sel = g.cur;
  const line = sel.length > 1 ? `<polyline points="${sel.map((i) => wheelPos(n, i).map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${th[1]}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>` : '';
  const nodes = L.map((ch, i) => { const [x, y] = wheelPos(n, i), lit = sel.includes(i); return `<g><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="27" fill="${lit ? th[1] : 'transparent'}" ${lit ? 'stroke="#fff" stroke-width="2.5"' : ''}/><text x="${x.toFixed(1)}" y="${(y + 12).toFixed(1)}" text-anchor="middle" font-size="36" font-weight="800" font-family="Outfit,Inter,sans-serif" fill="#fff" stroke="rgba(30,20,10,.4)" stroke-width="2" paint-order="stroke" pointer-events="none">${ch}</text></g>`; }).join('');
  return `<svg id="wwheel" viewBox="0 0 240 240" style="width:240px;height:240px;touch-action:none;user-select:none;-webkit-user-select:none"><circle cx="120" cy="120" r="118" fill="rgba(30,20,14,.62)" stroke="rgba(255,255,255,.25)" stroke-width="2"/>${line}${nodes}</svg>`;
}
const wheelPill = (g) => { const th = themeFor(g.hunt.b)[0], w = g.cur.map((i) => g.wp.letters[i]).join(''); return `<span id="wcur" style="display:inline-flex;align-items:center;justify-content:center;min-width:56px;min-height:42px;padding:0 18px;border-radius:999px;border:2px solid #fff;background:linear-gradient(180deg,${th[0]},${th[1]});box-shadow:0 3px 0 ${th[2]};color:#fff;font-family:Outfit,sans-serif;font-weight:800;font-size:24px;letter-spacing:.14em;text-shadow:0 2px 0 rgba(0,0,0,.35);box-sizing:border-box;${w ? '' : 'visibility:hidden'}">${w || '·'}</span>`; };
function viewWheelPlay() {
  const g = game, p = g.wp;
  return phoneCol(`<div style="display: flex; align-items: center; justify-content: space-between; gap: 8px">
    <span class="gw" style="font-size: 13px; font-weight: 600">Level ${g.hunt.s + 1} of ${HUNT_STAGES}</span>
    <span style="font-size: 12px; padding: 3px 10px; border-radius: 999px; background: #E3EFE6; color: #2F5F3E; font-weight: 600">${esc(HUNT_BOOKS[g.hunt.b].name)}</span>
    <span id="wcount" class="gw" style="font-size: 14px; font-weight: 600">${wheelTime(g)}</span>
  </div>
  <div style="display: flex; justify-content: flex-start; margin-top: -2px">${wheelCapsule(g)}</div>
  <div style="display: flex; flex-direction: column; gap: 10px; flex: 1; justify-content: center; align-items: center">
    <div id="wgridwrap" style="position: relative; display: flex; justify-content: center; width: 100%">${wheelGridSvg(g)}</div>
    <div id="wpillwrap" style="display: flex; justify-content: center; min-height: 44px">${wheelPill(g)}</div>
    <div style="display: flex; align-items: center; justify-content: center; gap: 6px">
      <div style="display: flex; flex-direction: column; gap: 14px">${cbtn('shuffle', 50, 'whshuf')}${cbtn('pause', 50, 'hpause')}</div>
      <div id="wwrap">${wheelSvg(g)}</div>
      <div style="display: flex; flex-direction: column; gap: 14px; align-items: center"><button type="button" id="whhintbtn" data-act="whhint" aria-label="Hint, ${hxMax(g) - (g.hintsUsed || 0)} left" style="position: relative; width: 52px; height: 52px; border-radius: 50%; border: 2px solid rgba(255,255,255,.85); background: rgba(20,16,12,.55); display: grid; place-items: center; cursor: pointer; padding: 0"><svg width="30" height="30" viewBox="0 0 512 512" aria-hidden="true"><g stroke="#FFFFFF" stroke-width="30" stroke-linecap="round"><path d="M256 40v40M110 100l30 30M402 100l-30 30M50 245h40M422 245h40"/></g><path d="M256 100c-70 0-128 52-128 128 0 40 22 70 48 96v40h160v-40c26-26 48-56 48-96 0-76-58-128-128-128z" fill="#FF6A00"/><path d="M200 400v14c0 22 24 40 56 40s56-18 56-40v-14" fill="none" stroke="#FFFFFF" stroke-width="28" stroke-linecap="round"/><path d="M256 160v70" stroke="#FFFFFF" stroke-width="26" stroke-linecap="round"/><circle cx="256" cy="275" r="15" fill="#FFFFFF"/></svg><span id="whbadge" style="position: absolute; top: -6px; right: -6px; min-width: 22px; height: 22px; border-radius: 50%; background: #FFD27A; color: #1F1D1A; font-size: 13px; font-weight: 700; display: grid; place-items: center; border: 2px solid #fff; box-sizing: border-box">${hxMax(g) - (g.hintsUsed || 0)}</span></button><button type="button" data-act="whbonus" aria-label="Bonus words" style="position: relative; width: 52px; height: 52px; border-radius: 50%; border: 2px solid #fff; background: linear-gradient(180deg, #FFE48A, #F2A81D); box-shadow: 0 3px 0 #8A5A12; display: grid; place-items: center; cursor: pointer; padding: 0"><svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><rect x="4" y="13" width="24" height="15" rx="3" fill="#7A4A1A"/><path d="M4 15a12 9 0 0 1 24 0z" fill="#A8672A"/><rect x="14" y="14" width="4" height="7" rx="1" fill="#FFE48A"/><path d="M16 3l1.6 3.4 3.7.4-2.8 2.5.8 3.7L16 11l-3.3 2 .8-3.7-2.8-2.5 3.7-.4z" fill="#fff"/></svg><span id="wbonus" style="position: absolute; top: -6px; right: -6px; min-width: 22px; height: 22px; border-radius: 50%; background: #5A3A22; color: #fff; font-size: 13px; font-weight: 700; display: grid; place-items: center; border: 2px solid #fff; box-sizing: border-box">${Object.keys(g.bonusFound).length}</span></button></div>
    </div>
    <span class="gw" style="font-size: 12px; text-align: center; opacity: .85">Swipe the letters to spell a word. Press and hold a found word to see where it is in the Bible.</span>
  </div>`);
}
let whDrag = false, whPress = 0;
setInterval(() => { const g = game, b = $('#whhintbtn'); if (!b || !g || !g.wheel || g.done || g.paused || g.hunt.s < 3 || (g.hintsUsed || 0) >= 3) return; const idle = Date.now() - (g.lastFindT || g.started), n = g.wobN || 0; if ((n === 0 && idle > 12000) || (n === 1 && idle > 30000)) { g.wobN = n + 1; b.classList.add('hwob'); setTimeout(() => b.classList.remove('hwob'), 3400); } }, 1000);
setInterval(() => { const g = game; if (!g || !g.wheel || g.done || g.paused || location.hash !== '#play') return; g.tsec = (g.tsec || 0) + 1; wheelRefresh(g); }, 1000);
function whAt(sv, e) { const r = sv.getBoundingClientRect(), k = 240 / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k, n = game.wp.letters.length; for (let i = 0; i < n; i++) { const [px, py] = wheelPos(n, i); if (Math.hypot(px - x, py - y) < 31) return i; } return -1; }
function whPaint() { const w = $('#wwrap'); if (w) w.innerHTML = wheelSvg(game); const p = $('#wpillwrap'); if (p) p.innerHTML = wheelPill(game); }
function whInfo(cell) {
  const g = game; if (!g || !g.wheel) return;
  const w = g.wp.words.find((x) => g.found[x.w] && x.cells.includes(cell)); if (!w) return;
  const th = themeFor(g.hunt.b)[0], o = document.createElement('div'); o.id = 'winfo'; o.className = 'wi-wrap'; o.dataset.act = 'whinfo';
  o.innerHTML = `<div class="wi-card" style="border-color: ${th[0]}; box-shadow: 0 0 24px 4px ${th[1]}, 0 10px 30px rgba(0,0,0,.5)"><strong style="color: ${th[2]}">${esc(w.w)}</strong><span>${esc(w.clue)}</span><em>Found in ${esc(w.ref)}</em><small>Tap to close</small></div>`;
  document.body.appendChild(o);
}
document.addEventListener('contextmenu', (e) => { if (e.target.closest && e.target.closest('#wgrid')) e.preventDefault(); });
document.addEventListener('pointerdown', (e) => {
  if (!game || !game.wheel || game.done || game.paused) return;
  const sv = e.target.closest && e.target.closest('#wwheel');
  if (sv) { const i = whAt(sv, e); if (i >= 0) { game.cur = [i]; whDrag = true; whPaint(); e.preventDefault(); } return; }
  const c = e.target.closest && e.target.closest('#wgrid .wc.wlit');
  if (c) { clearTimeout(whPress); whPress = setTimeout(() => whInfo(c.dataset.c), 450); }
});
document.addEventListener('pointermove', (e) => {
  if (!whDrag || !game || !game.wheel) return;
  const sv = $('#wwheel'); if (!sv) return; const i = whAt(sv, e); if (i < 0) return;
  const cur = game.cur; if (i === cur[cur.length - 2]) cur.pop(); else if (!cur.includes(i)) cur.push(i); else return;
  whPaint();
});
function whRelease() {
  clearTimeout(whPress);
  if (!whDrag) return; whDrag = false;
  const g = game; if (!g || !g.wheel || g.done) return;
  const word = g.cur.map((i) => g.wp.letters[i]).join(''); g.cur = [];
  const pill = $('#wcur'), shake = () => { if (pill) { pill.style.visibility = 'visible'; pill.classList.add('wshake'); pill.textContent = word; setTimeout(() => whPaint(), 420); } else whPaint(); };
  if (word.length < 3) { whPaint(); return; }
  if (g.found[word] || g.bonusFound[word]) {
    shake();
    const fw = g.wp.words.find((x) => x.w === word);
    if (fw) fw.cells.forEach((c) => { const el = document.querySelector('#wgrid .wc[data-c="' + c + '"] .wci'); if (el) { el.classList.remove('wwob'); void el.getBoundingClientRect(); el.classList.add('wwob'); } });
    return;
  }
  const hit = g.wp.words.find((x) => x.w === word);
  if (hit) {
    g.found[word] = true; g.lastFound = word; g.lastFindT = Date.now(); g.wobN = 0; whPaint();
    const gw = $('#wgridwrap'); if (gw) gw.innerHTML = wheelGridSvg(g);
    wheelRefresh(g);
    if (gw) { const f = document.createElement('span'); f.className = 'hxfloat'; f.textContent = word; gw.appendChild(f); setTimeout(() => f.remove(), 1100); }
    if (Object.keys(g.found).length >= g.wp.words.length) { g.done = true; setTimeout(() => wheelStageEnd(), 800); }
  } else if (g.wp.bonus.includes(word)) {
    g.bonusFound[word] = true; whPaint();
    const b = $('#wbonus'); if (b) b.textContent = Object.keys(g.bonusFound).length;
    const gw = $('#wgridwrap'); if (gw) { const f = document.createElement('span'); f.className = 'hxfloat'; f.textContent = 'Bonus: ' + word; gw.appendChild(f); setTimeout(() => f.remove(), 1100); }
  } else { g.wrongs++; shake(); wheelRefresh(g); }
}
document.addEventListener('pointerup', whRelease);
document.addEventListener('pointercancel', whRelease);
function whBonus() {
  const g = game; if (!g || !g.wheel || $('#winfo')) return;
  const w = Object.keys(g.bonusFound), th = themeFor(g.hunt.b)[0], o = document.createElement('div'); o.id = 'winfo'; o.className = 'wi-wrap'; o.dataset.act = 'whinfo';
  o.innerHTML = `<div class="wi-card" style="border-color: ${th[0]}; box-shadow: 0 0 24px 4px ${th[1]}, 0 10px 30px rgba(0,0,0,.5)"><strong style="color: ${th[2]}; font-size: 22px">Bonus words</strong>${w.length ? `<span style="font-size: 18px; font-weight: 700; letter-spacing: .06em">${w.map(esc).join(' · ')}</span>` : '<span>Swipe real words that are not on the grid to collect them here.</span>'}<small>Tap to close</small></div>`;
  document.body.appendChild(o);
}
function whShuffle() { const g = game; if (!g || !g.wheel || g.done) return; g.cur = []; shuffle(g.wp.letters); whPaint(); }
function whHint() {
  const g = game; if (!g || !g.wheel || g.done) return;
  if (g.hunt.s < 3) { toast('No hints'); return; }
  if ((g.hintsUsed || 0) >= 3) return;
  const open = g.wp.words.filter((w) => !g.found[w.w]); if (!open.length) return;
  const w = open[Math.floor(Math.random() * open.length)], c = w.cells.find((k) => !g.revealed[k]);
  if (c) g.revealed[c] = true; g.hintsUsed = (g.hintsUsed || 0) + 1;
  const gw = $('#wgridwrap'); if (gw) gw.innerHTML = wheelGridSvg(g);
  const bd = $('#whbadge'); if (bd) bd.textContent = 3 - g.hintsUsed; wheelRefresh(g);
}
function wheelStageEnd() {
  const g = game, h = g.hunt, b = HUNT_BOOKS[h.b];
  g.done = true; g.used = Math.round((Date.now() - g.started) / 1000);
  g.right = Object.keys(g.found).length; g.total = g.wp.words.length; g.cleared = true;
  // Points decide the stars: 100 per word, minus 40 per hint and 5 per wrong swipe.
  g.max = g.total * 100;
  g.score = Math.max(0, g.right * 100 - (g.hintsUsed || 0) * 40 - Math.min(g.wrongs || 0, 20) * 5);
  g.need = [Math.round(g.max * .3), Math.round(g.max * .6), Math.round(g.max * .85)];
  g.stars = 3;
  S.wheel = S.wheel || {}; const arr = S.wheel[b.id] = S.wheel[b.id] || Array(HUNT_STAGES).fill(0);
  const wasOpen = h.b + 1 < HUNT_BOOKS.length ? hbOpen(h.b + 1) : true;
  g.prevStars = arr[h.s] || 0; arr[h.s] = Math.max(arr[h.s] || 0, g.stars);
  if (!wasOpen && hbOpen(h.b + 1)) g.newBook = h.b + 1;
  save(true);
  setTimeout(() => { if (game === g) showStagePopup(g); }, 300);
  if (g.newBook != null) setTimeout(() => showBookCard(g.newBook), 2400);
}
function viewWheelResults() {
  const g = game, h = g.hunt, b = HUNT_BOOKS[h.b];
  const row = (w) => `<article style="background:#FFFFFF;border:1px solid #E8E3DC;border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:3px"><strong style="font-size:16px">${esc(w.w)}</strong><span style="font-size:14px;color:#3A3530">${esc(w.clue)}</span><span style="font-size:12px;color:#6B655D">Found in ${esc(w.ref)}</span></article>`;
  return phoneCol(`<div style="display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; padding-top: 10px">
    <span style="font-size: 12px; text-transform: uppercase; letter-spacing: .12em; color: #8A440A; font-weight: 600">${esc(b.name)} · Level ${h.s + 1}</span>
    <h1 style="font-size: 26px; font-weight: 700">Level cleared!</h1>
    <div style="display: flex; gap: 6px; margin: 6px 0">${[0, 1, 2].map((k) => starSvg(k < g.stars, 44)).join('')}</div>
    <span style="font-size: 14px; color: #3A3530">${g.score} points · ${g.right} words · ${g.hintsUsed || 0} hints · ${Object.keys(g.bonusFound).length} bonus</span>
  </div>
  <section style="display: flex; flex-direction: column; gap: 10px"><h2 style="font-size: 17px; font-weight: 600">The words</h2>${g.wp.words.map(row).join('')}</section>
  <div style="display: flex; align-items: flex-end; justify-content: center; gap: 22px; margin-top: auto">
    ${cbLabeled('restart', 54, 'hstage', 'Again', `data-s="${h.s}"`)}
    ${g.stars >= 3 && h.s + 1 < HUNT_STAGES ? cbLabeled('next', 72, 'hstage', 'Next level', `data-s="${h.s + 1}"`) : ''}
    <a href="#game/wordwheel" style="text-decoration: none; color: inherit">${cbLabeled('list', 54, '', 'Levels')}</a>
  </div>`);
}
async function startHuntStage(bi, s) {
  const b = HUNT_BOOKS[bi], cfg = STAGE(s), p = makePuzzle(cfg.R, { words: b.words, bent: cfg.bent, avoid: new Set((S.hseen || {})[b.id] || []) }) || makePuzzle(cfg.R, { words: b.words, bent: cfg.bent }) || makePuzzle(cfg.R, { words: b.words });
  // remember which words this book has shown so the next levels use different ones
  S.hseen = S.hseen || {}; const seen = (S.hseen[b.id] || []).concat(p.words.map((x) => x.w));
  S.hseen[b.id] = seen.length > b.words.length - 12 ? p.words.map((x) => x.w) : seen; save();
  if (!p) { toast('Couldn’t build that level. Try again.'); return; }
  game = { gid: 'wordhunt', qs: [{ q: 'Level ' + (s + 1), ...p }], note: '', i: 0, picks: [], limit: cfg.sec, left: cfg.sec, used: 0, started: Date.now(), done: false, flash: null, fmode: 0, flvl: 1, slips: 0, okSet: {}, found: {}, total: p.words.length, hunt: { b: bi, s } };
  newGameBg();
  if (location.hash === '#play') route(); else location.hash = '#play';
}
function huntStageEnd() {
  const g = game, h = g.hunt, b = HUNT_BOOKS[h.b];
  g.right = g.picks.reduce((x, y) => x + (y || 0), 0); g.total = g.qs[0].words.length;
  g.cleared = g.right >= g.total;
  // Points decide the stars: 100 per word, 5 per second left once every word is found, minus 40 per hint.
  const leftS = g.limit ? Math.max(0, g.limit - g.used) : 0;
  g.max = g.total * 100 + (g.limit ? Math.round((g.limit0 || g.limit) * 5 * 0.4) : 0);
  g.score = Math.max(0, g.right * 100 + (g.cleared ? leftS * 5 : 0) - (g.hintsUsed || 0) * 40);
  g.need = [Math.round(g.max * .3), Math.round(g.max * .6), Math.round(g.max * .85)];
  g.stars = g.score >= g.need[2] ? 3 : g.score >= g.need[1] ? 2 : g.score >= g.need[0] ? 1 : 0;
  if (g.cleared && g.stars < 1) g.stars = 1;
  if (g.cleared) g.stars = 3;
  S.hunt = S.hunt || {}; const arr = S.hunt[b.id] = S.hunt[b.id] || Array(HUNT_STAGES).fill(0);
  const wasOpen = h.b + 1 < HUNT_BOOKS.length ? hbOpen(h.b + 1) : true;
  g.prevStars = arr[h.s] || 0; if (g.cleared) arr[h.s] = Math.max(arr[h.s] || 0, g.stars);
  if (!wasOpen && hbOpen(h.b + 1)) g.newBook = h.b + 1;
  save(true);
  setTimeout(() => { if (game === g) showStagePopup(g); }, g.cleared ? 650 : 250);
  if (g.newBook != null) setTimeout(() => showBookCard(g.newBook), 2600);
}
function showBookCard(bi) {
  const b = HUNT_BOOKS[bi]; if (!b || $('#bkcard')) return;
  const th = themeFor(bi), img = 'img/bg/b' + ((bi * 3 + 5) % 20 + 1) + '.jpg';
  const el = document.createElement('div'); el.id = 'bkcard'; el.className = 'bkc-wrap'; el.style.setProperty('--g1', th[0][0]); el.style.setProperty('--g2', th[0][1]); el.style.setProperty('--g3', th[0][2]);
  const lockSvg = `<svg class="bkc-lock" viewBox="0 0 80 100" width="120" height="150" aria-hidden="true"><path class="bkc-shackle" d="M22 48V30a18 18 0 0 1 36 0v18" fill="none" stroke="#D8DEE6" stroke-width="9" stroke-linecap="round"/><rect x="10" y="46" width="60" height="46" rx="10" fill="url(#bkl)" stroke="#fff" stroke-width="3"/><defs><linearGradient id="bkl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD36B"/><stop offset="1" stop-color="#E0911A"/></linearGradient></defs><circle cx="40" cy="64" r="6" fill="#6B2A12"/><rect x="37" y="66" width="6" height="14" rx="3" fill="#6B2A12"/></svg>`;
  el.innerHTML = `<div class="bkc-lockwrap">${lockSvg}<span class="bkc-ring"></span></div><div class="bkc-glow"></div>${Array.from({ length: 16 }, (_, i) => `<i class="cp-spark" style="left: ${(i * 53) % 100}%; animation-delay: ${(i % 8) * .15}s"></i>`).join('')}
  <div class="bkc-card" role="dialog" aria-label="New book unlocked">
    <div class="bkc-tag">NEW BOOK UNLOCKED</div>
    <div class="bkc-art" style="background-image: linear-gradient(180deg, rgba(0,0,0,.05) 30%, rgba(0,0,0,.85)), url(${img})"></div>
    <div class="bkc-txt"><em>Book ${bi + 1} of ${HUNT_BOOKS.length}</em><strong>${esc(b.name)}</strong><span>${esc(BOOK_INFO[b.id] || '')}</span></div>
  </div><div class="bkc-tap">Tap to continue</div>`;
  el.addEventListener('click', () => { if (!el.classList.contains('open')) return; el.classList.add('out'); setTimeout(() => el.remove(), 260); });
  document.body.appendChild(el);
  setTimeout(() => el.classList.add('open'), 2450); // the padlock unlocks first, then the card pops
}
function showStagePopup(g) {
  const h = g.hunt, b = HUNT_BOOKS[h.b], next = g.stars >= 3 && h.s + 1 < HUNT_STAGES, over = !g.cleared;
  const el = document.createElement('div'); el.id = 'cpop'; el.className = 'cp-wrap';
  const star = (k, big) => `<svg class="cp-star ${big ? 'big' : ''}" style="animation-delay: ${.35 + k * .22}s" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="${k < g.stars ? '#FFC21A' : '#E3D3BC'}" stroke="${k < g.stars ? '#F08A00' : '#BBA588'}" stroke-width="1.1" stroke-linejoin="round"/></svg>`;
  el.innerHTML = `<div class="cp-rays"></div>${Array.from({ length: 14 }, (_, i) => `<i class="cp-spark" style="left: ${(i * 37) % 100}%; animation-delay: ${(i % 7) * .18}s"></i>`).join('')}
  <div class="cp-card" role="dialog" aria-label="Level complete">
    <div class="cp-stars">${star(0)}${star(1, true)}${star(2)}</div>
    <div class="cp-ribbon ${over ? 'over' : ''}"><span>${esc(b.name)} · Level ${h.s + 1}</span><strong>${over ? 'GAME OVER' : 'COMPLETE'}</strong></div>
    <div class="cp-body">
      <span class="cp-lab">SCORE</span><span class="cp-score">${g.score}</span>
      <div class="cp-line"></div>
      <div class="cp-row"><span>${g.right} of ${g.total} words</span><span>${mmss(g.used)}</span><span>${g.hintsUsed || 0} ${g.hintsUsed === 1 ? 'hint' : 'hints'}</span></div>
      <div class="cp-need">${over ? (g.used >= g.limit ? 'Time ran out. ' : '') + 'Find every word to clear the level.' : (g.hintsUsed ? 'Cleared with ' + g.hintsUsed + (g.hintsUsed === 1 ? ' hint' : ' hints') : '★ No hints used!')}</div><div class="cp-btns">${cbLabeled('restart', over ? 72 : 54, 'cpagain', over ? 'Try again' : 'Again')}${over ? cbLabeled('close', 54, 'cpexit', 'Exit') : cbLabeled(next ? 'next' : 'check', 72, next ? 'cpnext' : 'cpok', next ? 'Next level' : 'Done')}${cbLabeled('list', 54, 'cpmore', 'The words')}</div>
    </div></div>`;
  document.body.appendChild(el);
}
function viewHuntResults() {
  const g = game, h = g.hunt, b = HUNT_BOOKS[h.b], pill = 'display: inline-flex; align-items: center; justify-content: center; min-height: 40px; padding: 0 20px; border-radius: 999px; font-weight: 600; font-size: 15px; text-decoration: none; font-family: inherit; cursor: pointer;';
  return phoneCol(`<div style="display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; padding-top: 10px">
    <span style="font-size: 12px; text-transform: uppercase; letter-spacing: .12em; color: #8A440A; font-weight: 600">${esc(b.name)} · Level ${h.s + 1}</span>
    <h1 style="font-size: 26px; font-weight: 700">${g.cleared ? 'Level cleared!' : (g.left <= 0 || g.used >= g.limit ? 'Time’s up' : 'Level ended')}</h1>
    <div style="display: flex; gap: 6px; margin: 6px 0">${[0, 1, 2].map((k) => starSvg(k < g.stars, 44)).join('')}</div>
    <span style="font-size: 14px; color: #3A3530">${g.score} points · ${g.right} of ${g.total} words · ${mmss(g.used)}</span>
    <span style="font-size: 12px; color: #6B655D">Points decide the stars: 100 per word, 5 per second left when every word is found, minus 40 per hint. Stars at ${g.need[0]}, ${g.need[1]} and ${g.need[2]} points.</span>
  </div>
  <section style="display: flex; flex-direction: column; gap: 10px"><h2 style="font-size: 17px; font-weight: 600">The words</h2>${fillDetail(g, g.picks, 'found')}</section>
  <div style="display: flex; align-items: flex-end; justify-content: center; gap: 22px; margin-top: auto">
    ${cbLabeled('restart', 54, 'hstage', g.cleared ? 'Again' : 'Try again', `data-s="${h.s}"`)}
    ${g.cleared && h.s + 1 < HUNT_STAGES ? cbLabeled('next', 72, 'hstage', 'Next level', `data-s="${h.s + 1}"`) : ''}
    <a href="#game/wordhunt" style="text-decoration: none; color: inherit">${cbLabeled('list', 54, '', 'Levels')}</a>
  </div>`);
}
async function startGame() {
  const { qs, note } = await buildQuestions();
  if (!qs.length) { toast('No questions here yet. Try The whole Bible.'); return; }
  const counts = [5, 10, 15, 20];
  const limit = gs.tno ? 0 : gs.tsec;
  game = { gid: gs.gid, qs, note, i: 0, picks: [], limit, left: limit, used: 0, started: Date.now(), done: false, flash: null };
  if (isFill(gs.gid)) Object.assign(game, { fmode: gs.fmode, flvl: gs.lvl, slips: 0, okSet: {}, found: {}, total: fillTotal(qs) });
  if (gs.stage != null) game.stage = { gid: gs.gid, s: gs.stage };
  location.hash = '#play';
}
function viewPlay() {
  if (!game) return viewGames();
  if (game.gid === 'fillverse') return viewFillPlay();
  if (game.gid === 'wordhunt') return viewHuntPlay();
  if (game.gid === 'wordwheel') return viewWheelPlay();
  const g = game, info = gameInfo(g.gid), q = g.qs[Math.min(g.i, g.qs.length - 1)];
  const low = g.limit && g.left <= 20;
  return phoneCol(`<div style="display: flex; align-items: center; justify-content: space-between; gap: 8px">
    <span class="gw" style="font-size: 13px; font-weight: 600">Question ${g.i + 1} of ${g.qs.length}</span>
    <span style="font-size: 12px; padding: 3px 10px; border-radius: 999px; background: ${g.mp ? '#E4ECF4' : '#E3EFE6'}; color: ${g.mp ? '#2C4A66' : '#2F5F3E'}; font-weight: 600">${g.mp ? ((gameById(g.mp) || {}).mode === 'live' ? 'Live' : 'Own time') + ' · ' + LEVELS[(gameById(g.mp) || gs).lvl] : 'Solo · ' + (isFill(gs.gid) ? FV_LEVELS : LEVELS)[gs.lvl]}</span>
    <span id="clock" class="gw" style="display:inline-flex;align-items:center;gap:6px;font-family:Outfit,sans-serif;font-weight:700;font-size:17px;font-variant-numeric:tabular-nums;color:${low ? '#C2410C' : '#1F1D1A'}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/></svg><span id="clockt">${g.limit ? mmss(g.left) : mmss(g.used)}</span></span>
  </div>
  <div style="height: 6px; border-radius: 3px; background: #EDE8E1; overflow: hidden"><div id="timebar" style="height:100%;transition:width 1s linear;width:${g.limit ? g.left / g.limit * 100 : g.i / g.qs.length * 100}%;background:${low ? '#C2410C' : '#C9650F'}"></div></div>
  <div style="display: flex; flex-direction: column; gap: 14px; flex: 1">
    <div style="display: flex; gap: 6px">${g.qs.map((_, k) => `<span style="flex:1;height:6px;border-radius:3px;background:${k < g.i ? '#2B2723' : k === g.i ? '#C9650F' : '#E1DBD2'}"></span>`).join('')}</div>
    <section style="background: #FFFFFF; border: 1px solid #E8E3DC; border-radius: 18px; padding: 18px; display: flex; flex-direction: column; gap: 6px">
      <span style="font-size: 12px; font-weight: 600; color: #A9530C">${esc(g.gid === 'missed' ? (gameInfo(q.g) || info)[1] : info[1])}</span>
      <h1 style="font-size: 20px; font-weight: 600; line-height: 1.35">${esc(q.q)}</h1>
    </section>
    <div style="display: flex; flex-direction: column; gap: 8px">${q.opts.map((t, k) => `<button type="button" data-act="gpick" data-k="${k}" style="display:flex;align-items:center;gap:12px;min-height:60px;padding:10px 14px;border-radius:14px;font-size:15px;color:#1F1D1A;cursor:pointer;font-family:inherit;transition:background .15s;${g.flash === k ? 'border:2px solid #B85C0E;background:#FBEEE2' : 'border:1px solid #E1DBD2;background:#FFFFFF'}"><span style="flex: 0 0 32px; height: 32px; border-radius: 9px; display: grid; place-items: center; font-weight: 700; background: #F1EEE9; color: #4A453F">${'ABC'[k]}</span><span style="flex: 1; text-align: left">${esc(t)}</span></button>`).join('')}</div>
    <span class="gw" style="margin-top: auto; text-align: center; font-size: 12px; color: #6B655D">Answers and scores are shown when the game ends</span>
    <button type="button" data-act="gquit" class="gw" style="align-self: center; min-height: 36px; border: 0; background: transparent; font-size: 13px; color: #6B655D; text-decoration: underline">End game</button>
  </div>`);
}
const fvRight = (g) => (g.picks || []).reduce((n, x) => n + (x || 0), 0);
function viewFillPlay() {
  const g = game, r = g.qs[Math.min(g.i, g.qs.length - 1)], low = g.limit && g.left <= 20, left = r.hid.length - Object.keys(g.okSet || {}).length;
  const modeTxt = g.mp ? ((gameById(g.mp) || {}).mode === 'live' ? 'Live' : 'Own time') : 'Solo';
  return phoneCol(`<div style="display: flex; align-items: center; justify-content: space-between; gap: 8px">
    <span class="gw" style="font-size: 13px; font-weight: 600">Verse ${g.i + 1} of ${g.qs.length}</span>
    <span style="font-size: 12px; padding: 3px 10px; border-radius: 999px; background: ${g.mp ? '#E4ECF4' : '#E3EFE6'}; color: ${g.mp ? '#2C4A66' : '#2F5F3E'}; font-weight: 600">${modeTxt} · ${FV_LEVELS[g.flvl]} · ${g.fmode ? 'Letters' : 'Words'}</span>
    <span id="clock" class="gw" style="display:inline-flex;align-items:center;gap:6px;font-family:Outfit,sans-serif;font-weight:700;font-size:17px;font-variant-numeric:tabular-nums;color:${low ? '#C2410C' : '#1F1D1A'}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/></svg><span id="clockt">${g.limit ? mmss(g.left) : mmss(g.used)}</span></span>
  </div>
  <div style="height: 6px; border-radius: 3px; background: #EDE8E1; overflow: hidden"><div id="timebar" style="height:100%;transition:width 1s linear;width:${g.limit ? g.left / g.limit * 100 : g.i / g.qs.length * 100}%;background:${low ? '#C2410C' : '#C9650F'}"></div></div>
  <div style="display: flex; flex-direction: column; gap: 14px; flex: 1">
    <div style="display: flex; gap: 6px">${g.qs.map((_, k) => `<span style="flex:1;height:6px;border-radius:3px;background:${k < g.i ? '#2B2723' : k === g.i ? '#C9650F' : '#E1DBD2'}"></span>`).join('')}</div>
    <span class="gw" style="font-size: 13px; font-weight: 600">${esc(r.ref)}</span>
    <p id="fvbody" class="gw" style="margin: 0; font-family: Inter, system-ui, sans-serif; font-size: 21px; line-height: 1.9; word-break: normal">${roundHtml(r, g.okSet)}</p>
    <span id="fvnote" class="gw" role="status" style="font-size: 13px; color: #6B655D">${g.fmode ? 'Type each missing letter.' : 'Type each missing word.'} <span id="fvleft">${left}</span> to go in this verse.</span>
    <div style="margin-top: auto; display: flex; align-items: center; justify-content: space-between">
      <button type="button" data-act="fvskip" style="min-height: 36px; padding: 0 16px; border-radius: 999px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; color: #1F1D1A">${g.i + 1 >= g.qs.length ? 'Finish' : 'Skip this verse'}</button>
      <button type="button" data-act="gquit" class="gw" style="min-height: 36px; border: 0; background: transparent; font-size: 13px; color: #6B655D; text-decoration: underline">End game</button>
    </div>
  </div>`);
}
function fillDetail(g, picks, verb) {
  return g.qs.map((r, i) => r.words
    ? `<article style="padding: 12px 0; border-top: 1px solid #E8E3DC; display: flex; flex-direction: column; gap: 4px"><span style="font-size: 12px; font-weight: 600; color: #6B655D">${esc(r.q)} · ${verb} ${picks[i] || 0} of ${r.words.length}</span>${r.words.map((w) => `<span style="font-size: 14px"><strong>${esc(w.w)}</strong> · ${esc(w.clue)} <span style="color: #6B655D">(${esc(w.ref)})</span></span>`).join('')}</article>`
    : `<article style="padding: 12px 0; border-top: 1px solid #E8E3DC; display: flex; flex-direction: column; gap: 4px"><span style="font-size: 12px; font-weight: 600; color: #6B655D">${esc(r.ref)} · ${verb} ${picks[i] || 0} of ${r.hid.length}</span><span style="font-size: 15px; line-height: 1.55">${esc(r.text)}</span></article>`).join('');
}
async function buildHunt() {
  const n = HUNN[Math.min(gs.qi, 2)], R = [2, 3, 4][gs.lvl], qs = [];
  for (let i = 0; i < n; i++) { const p = makePuzzle(R); if (p) qs.push({ q: 'Puzzle ' + (i + 1), ...p }); }
  return { qs, note: '' };
}
// Live tiles for the current puzzle: found words vanish and loose letters fall into the gaps. Letters of hidden words stay put.
function hxTiles(r) {
  if (game.tilesI !== game.i || !game.tiles) {
    const inWord = new Map(); r.words.forEach((w, wi) => (w.path || []).forEach((k) => inWord.set(k, wi)));
    game.tiles = r.cells.map((c, id) => { const [q, rr, l] = c.split(','), wi = inWord.has(q + ',' + rr) ? inWord.get(q + ',' + rr) : -1; return { id, q: +q, r: +rr, l, wi, k: wi < 0 ? -1 : r.words[wi].path.indexOf(q + ',' + rr) }; });
    game.tilesI = game.i;
  }
  return game.tiles;
}
const huntCells = (r) => new Map(hxTiles(r).map((t) => [t.q + ',' + t.r, t.l]));
function hxFall(r) {
  const R = r.R, inB = (q, rr) => Math.abs(q) <= R && Math.abs(rr) <= R && Math.abs(q + rr) <= R;
  const T = game.tiles, occ = () => new Set(T.map((t) => t.q + ',' + t.r));
  for (let guard = 0; guard < 60; guard++) {
    let moved = false; const o = occ();
    T.filter((t) => t.wi < 0).sort((x, y) => y.r - x.r).forEach((t) => {
      for (const [dq, dr] of [[-1, 2], [-1, 1], [0, 1]]) { const nq = t.q + dq, nr = t.r + dr; if (inB(nq, nr) && !o.has(nq + ',' + nr)) { o.delete(t.q + ',' + t.r); t.q = nq; t.r = nr; o.add(nq + ',' + nr); moved = true; break; } }
    });
    if (!moved) break;
  }
}
function viewHuntPlay() {
  if (game && !game.lastFind) game.lastFind = Date.now();
  const g = game, r = g.qs[Math.min(g.i, g.qs.length - 1)], low = g.limit && g.left <= 20, lvl = g.flvl;
  const modeTxt = g.mp ? ((gameById(g.mp) || {}).mode === 'live' ? 'Live' : 'Own time') : 'Solo';
  return phoneCol(`<div style="display: flex; align-items: center; justify-content: space-between; gap: 8px">
    <span class="gw" style="font-size: 13px; font-weight: 600">${g.hunt ? 'Level ' + (g.hunt.s + 1) + ' of ' + HUNT_STAGES : 'Puzzle ' + (g.i + 1) + ' of ' + g.qs.length}</span>
    <span style="font-size: 12px; padding: 3px 10px; border-radius: 999px; background: ${g.mp ? '#E4ECF4' : '#E3EFE6'}; color: ${g.mp ? '#2C4A66' : '#2F5F3E'}; font-weight: 600">${g.hunt ? esc(HUNT_BOOKS[g.hunt.b].name) : modeTxt + ' · ' + FV_LEVELS[lvl]}</span>
    <span id="clock" class="gw" style="display:inline-flex;align-items:center;gap:6px;font-family:Outfit,sans-serif;font-weight:700;font-size:17px;font-variant-numeric:tabular-nums"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg><span id="clockt">${g.limit ? mmss(Math.max(0, g.left)) : 'No timer'}</span></span>
  </div>
  <div style="height: 6px; border-radius: 3px; background: rgba(255,255,255,.35); overflow: hidden"><div id="timebar" style="height:100%;transition:width 1s linear;width:${g.limit ? g.left / g.limit * 100 : g.i / g.qs.length * 100}%;background:${low ? '#C2410C' : '#C96A18'}"></div></div>
  ${g.hunt ? `<div style="display: flex; justify-content: flex-start; margin-top: -2px">${wheelCapsule(g)}</div>` : ''}
  <div style="display: flex; flex-direction: column; gap: 10px; flex: 1; justify-content: center">
    <div style="display: flex; align-items: baseline; justify-content: space-between"><span id="hxcur" class="gw" style="font-family: Outfit, sans-serif; font-weight: 700; font-size: 20px; letter-spacing: .12em; min-height: 28px"></span><span id="hxcount" class="gw" style="font-size: 14px; font-weight: 600">${huntCount(r, g.found)}</span></div>
    <div id="hxwrap" style="display: flex; justify-content: center; position: relative">${boardSvg(r, g.found, r.R > 3 ? 21 : 26, hxTiles(r), g.hunt ? g.hunt.b : 2)}</div>
    <div id="hxlist" class="gw" style="min-height: 44px; font-size: 14px; text-align: center">${huntHint(g, r)}</div>
  </div>
  <div style="display: flex; align-items: center; justify-content: space-between">
      ${cbtn('skip', 54, 'fvskip')}
      ${cbtn('shuffle', 54, 'hxshuf')}
      <button type="button" id="hxhintbtn" data-act="hxhint" aria-label="Hint, ${hxMax(g) - (g.hintsUsed || 0)} left" style="position: relative; width: 52px; height: 52px; border-radius: 50%; border: 2px solid rgba(255,255,255,.85); background: rgba(20,16,12,.55); display: grid; place-items: center; cursor: pointer; padding: 0"><svg width="30" height="30" viewBox="0 0 512 512" aria-hidden="true"><g stroke="#FFFFFF" stroke-width="30" stroke-linecap="round"><path d="M256 40v40M110 100l30 30M402 100l-30 30M50 245h40M422 245h40"/></g><path d="M256 100c-70 0-128 52-128 128 0 40 22 70 48 96v40h160v-40c26-26 48-56 48-96 0-76-58-128-128-128z" fill="#FF6A00"/><path d="M200 400v14c0 22 24 40 56 40s56-18 56-40v-14" fill="none" stroke="#FFFFFF" stroke-width="28" stroke-linecap="round"/><path d="M256 160v70" stroke="#FFFFFF" stroke-width="26" stroke-linecap="round"/><circle cx="256" cy="275" r="15" fill="#FFFFFF"/></svg><span id="hxbadge" style="position: absolute; top: -6px; right: -6px; min-width: 22px; height: 22px; border-radius: 50%; background: #FFD27A; color: #1F1D1A; font-size: 13px; font-weight: 700; display: grid; place-items: center; border: 2px solid #fff; box-sizing: border-box">${hxMax(g) - (g.hintsUsed || 0)}</span></button>
      ${cbtn('pause', 54, 'hpause')}
  </div>
  `);
}
function hxShuffle() {
  const g = game; if (!g || g.done || g.paused || g.gid !== 'wordhunt') return;
  const r = g.qs[g.i], keep = hxTiles(r), svg = $('#hxboard'), size = +(svg && svg.dataset.size || 24);
  const byWord = new Map(); keep.forEach((t) => { if (t.wi >= 0) { if (!byWord.has(t.wi)) byWord.set(t.wi, []); byWord.get(t.wi)[t.k] = t; } });
  const items = [...byWord.keys()].map((w) => ({ id: w, w: r.words[w].w })), keys = keep.map((t) => t.q + ',' + t.r);
  const res = items.length ? retile(keys, items) : null; if (!res) return;
  res.forEach((path, w) => path.forEach((k, idx) => { const t = byWord.get(w)[idx], [nq, nr] = k.split(',').map(Number); t.q = nq; t.r = nr; }));
  hxPaint([]);
  keep.forEach((t, n) => { const el = svg && svg.querySelector('[data-id="' + t.id + '"]'); if (!el) return; const [x, y] = hexXY(t.q, t.r, size); el.style.transition = 'transform .5s cubic-bezier(.3,1.35,.5,1) ' + (n * 10) + 'ms'; el.style.transform = 'translate(' + x.toFixed(1) + 'px, ' + y.toFixed(1) + 'px)'; el.dataset.q = t.q; el.dataset.r = t.r; });
  g.hintWord = null; const l = $('#hxlist'); if (l) l.innerHTML = huntHint(g, r);
}
let hxIdle = 0;
setInterval(() => { const b = $('#hxhintbtn'); if (!b || !game || game.done || game.gid !== 'wordhunt' || game.hintWord || (game.hintsUsed || 0) >= hxMax(game)) return; const idle = Date.now() - (game.lastFind || Date.now()), n = game.wobN || 0; if ((n === 0 && idle > 12000) || (n === 1 && idle > 30000)) { game.wobN = n + 1; b.classList.add('hwob'); setTimeout(() => b.classList.remove('hwob'), 3400); } }, 1000);
const huntCount = (r, found) => Object.keys(found || {}).length + ' / ' + r.words.length + ' words';
function huntHint(g, r) {
  const w = g.hintWord && r.words.find((x) => x.w === g.hintWord && !g.found[x.w]);
  return w ? `<strong>Hint:</strong> ${esc(w.clue)} <span style="opacity:.85">(${w.w.length} letters, starts with ${w.w[0]})</span>` : '<span style="opacity:.8">Find the hidden Bible words. Drag through touching letters. Use a hint if you’re stuck.</span>';
}
const GCOVER = ['quiz', 'fillverse', 'wordhunt', 'wordwheel', 'race', 'map', 'order', 'whoami', 'said', 'really', 'context', 'diff', 'xref', 'thread', 'prophecy', 'timeline', 'route', 'word', 'recall', 'case', 'hard'];
const hxMax = (g) => (g && g.hunt && g.hunt.s < 3 ? 0 : 3);
function hxHint() {
  if (!game || game.done || game.gid !== 'wordhunt' || game.adv) return;
  const r = game.qs[game.i], left = r.words.filter((x) => !game.found[x.w]);
  if (!left.length) return;
  if (hxMax(game) === 0) { toast('No hints'); return; }
  if ((game.hintsUsed || 0) >= hxMax(game)) { toast('No hints left. You’re on your own now.'); return; }
  if (game.hintWord && left.some((x) => x.w === game.hintWord)) { toast('Find that word first.'); return; }
  game.hintsUsed = (game.hintsUsed || 0) + 1; { const pn = $('#wptn'); if (pn) pn.textContent = wheelPts(game); } { const cur = ($('#hxcur') || {}).textContent || '', cand = left.slice().sort((a, b) => a.w.length - b.w.length), pick = cur.length >= 2 ? cand.find((x) => !x.w.startsWith(cur) && !x.w.includes(cur)) : null; game.hintWord = (pick || cand[0]).w; } game.lastFind = Date.now(); { const bb = $('#hxhintbtn'); if (bb) bb.classList.remove('hwob'); }
  const l = $('#hxlist'); if (l) l.innerHTML = huntHint(game, r);
  const b = $('#hxbadge'); if (b) b.textContent = hxMax(game) - game.hintsUsed;
}
let hxDrag = null;
function hxAt(x, y) { const el = document.elementFromPoint(x, y), c = el && el.closest ? el.closest('#hxboard .hx') : null; return c ? [+c.dataset.q, +c.dataset.r] : null; }
function hxPaint(path) {
  const cur = $('#hxcur'); if (cur) { const m = game && game.qs ? huntCells(game.qs[game.i]) : null; cur.textContent = m ? path.map((p) => m.get(p[0] + ',' + p[1]) || '').join('') : ''; }
  const on = new Set(path.map((p) => p[0] + ',' + p[1]));
  document.querySelectorAll('#hxboard .hx').forEach((c) => { const pl = c.querySelector('polygon.hxt'); if (!c.dataset.f) c.dataset.f = pl.getAttribute('fill'); pl.setAttribute('fill', on.has(c.dataset.q + ',' + c.dataset.r) ? '#FFD27A' : c.dataset.f); });
}
document.addEventListener('pointerdown', (e) => {
  if (!game || game.done || game.paused || game.gid !== 'wordhunt' || game.adv) return;
  const a = hxAt(e.clientX, e.clientY); if (!a) return;
  hxDrag = { path: [a] }; hxPaint(hxDrag.path); e.preventDefault();
});
// The finger can trace a straight line or bend through touching hexes; backing onto the previous hex undoes a step.
document.addEventListener('pointermove', (e) => {
  if (!hxDrag) return;
  const b = hxAt(e.clientX, e.clientY); if (!b) return;
  const path = hxDrag.path, last = path[path.length - 1], same = (x, y) => x[0] === y[0] && x[1] === y[1];
  if (same(last, b)) return;
  if (path.length >= 2 && same(path[path.length - 2], b)) path.pop();
  else if (path.some((p) => same(p, b))) return;
  else if (hexAdj(last, b)) path.push(b);
  else { const ln = linePath(last, b); if (ln.length > 2 && same(ln[ln.length - 1], b)) { const tl = hxTiles(game.qs[game.i]); const mids = ln.slice(1); if (mids.every((p) => tl.some((t) => t.q === p[0] && t.r === p[1]) && !path.some((x) => same(x, p)))) mids.forEach((p) => path.push(p)); } }
  hxPaint(path);
});
function hxRelease() {
  if (!hxDrag) return;
  const d = hxDrag; hxDrag = null;
  if (!game || game.done) return;
  const r = game.qs[game.i], map = huntCells(r), word = d.path.map((p) => map.get(p[0] + ',' + p[1]) || '').join(), w = word.replace(/,/g, ''), rev = [...w].reverse().join('');
  const tl = hxTiles(r), at = (p) => tl.find((t) => t.q === p[0] && t.r === p[1]);
  const hit = r.words.find((x) => !game.found[x.w] && (x.w === w || x.w === rev) && d.path.length === x.w.length && d.path.every((p) => at(p)));
  if (hit) {
    game.lastFind = Date.now(); game.wobN = 0;
    const svg = $('#hxboard'), size = +(svg && svg.dataset.size || 24);
    game.found[hit.w] = hit.path;
    game.picks[game.i] = (game.picks[game.i] || 0) + 1;
    hxPaint([]);
    const gone = d.path.map(at); game.tiles = tl.filter((t) => !gone.includes(t));
    // Whichever blocks were traced, hand the leftovers back to the words still hidden, letter by letter.
    { const pool = game.tiles.slice(); r.words.forEach((x, wj) => { if (game.found[x.w]) return; [...x.w].forEach((ch, k) => { const n = pool.findIndex((t) => t.l === ch); if (n >= 0) { pool[n].wi = wj; pool[n].k = k; pool.splice(n, 1); } }); }); }
    gone.forEach((t) => { const el = svg && svg.querySelector('[data-id="' + t.id + '"]'); if (!el) return; el.classList.remove('hx'); el.style.pointerEvents = 'none'; const pg = el.querySelector('polygon.hxt'); if (pg) pg.setAttribute('fill', '#FFD84A'); el.style.transition = 'transform .16s ease-out'; el.style.transform += ' scale(1.18)'; setTimeout(() => { el.style.transition = 'transform .3s ease-in, opacity .3s ease-in'; el.style.opacity = '0'; el.style.transform = el.style.transform.replace(' scale(1.18)', '') + ' scale(.2)'; }, 170); setTimeout(() => el.remove(), 520); });
    // The rest fall into the gaps. Hidden words are re-laid along touching hexes in the new shape so every one can still be found.
    const keep = game.tiles, byWord = new Map();
    keep.forEach((t) => { if (!byWord.has(t.wi)) byWord.set(t.wi, []); byWord.get(t.wi)[t.k] = t; });
    const items = [...byWord.keys()].map((w) => ({ id: w, w: r.words[w].w }));
    if (items.length) {
      const keys = keep.map((t) => t.q + ',' + t.r);
      let res = retile(settle(keys, r.R), items); if (!res) res = retile(packBottom(keys.length, r.R), items);
      if (res) res.forEach((path, w) => path.forEach((k, idx) => { const t = byWord.get(w)[idx], [nq, nr] = k.split(',').map(Number); t.q = nq; t.r = nr; }));
    }
    const order = keep.slice().sort((x, y) => y.r - x.r);
    setTimeout(() => order.forEach((t, n) => { const el = svg && svg.querySelector('[data-id="' + t.id + '"]'); if (!el) return; const [x, y] = hexXY(t.q, t.r, size); el.style.transition = 'transform .55s cubic-bezier(.3,1.35,.5,1) ' + (n * 14) + 'ms'; el.style.transform = 'translate(' + x.toFixed(1) + 'px, ' + y.toFixed(1) + 'px)'; el.dataset.q = t.q; el.dataset.r = t.r; }), 330);
    if (svg) { svg.classList.add('bump'); setTimeout(() => svg.classList.remove('bump'), 300); }
    const wrap = $('#hxwrap'); if (wrap) { const f = document.createElement('span'); f.className = 'hxfloat'; f.textContent = hit.w; wrap.appendChild(f); setTimeout(() => f.remove(), 1100); }
    const nowT = Date.now(), quick = game.lastFind && nowT - game.lastFind < 3000; game.lastFind = nowT;
    game.streak = quick ? (game.streak || 1) + 1 : 1;
    if (game.limit) { // every correct word gives +5s; quick streaks give more // time bonus only for fast streaks: 3s or less between words. The clock jumps forward and keeps counting down
      const bonus = game.streak >= 2 ? Math.min(9, 1 + game.streak * 2) : 5; game.limit0 = game.limit0 || game.limit; game.limit += bonus; game.left = Math.max(0, game.limit - Math.round((Date.now() - game.started) / 1000));
      const ck = $('#clock'), bar = $('#timebar'), ct = $('#clockt');
      if (ct) ct.textContent = mmss(game.left);
      if (bar) { bar.style.width = Math.min(100, game.left / game.limit * 100) + '%'; bar.classList.remove('tbflash'); void bar.offsetWidth; bar.classList.add('tbflash'); }
      if (ck) { const chip = document.createElement('span'); chip.className = 'tbonus'; chip.innerHTML = '+' + bonus + 's' + (game.streak >= 2 ? '<small>x' + game.streak + ' streak</small>' : ''); chip.style.fontSize = Math.min(30, 16 + game.streak * 3) + 'px'; ck.appendChild(chip); setTimeout(() => chip.remove(), 1400); ck.classList.remove('tbpop'); void ck.offsetWidth; ck.classList.add('tbpop'); }
    }
    const l = $('#hxlist'); if (l) l.innerHTML = huntHint(game, r);
    const cn = $('#hxcount'); if (cn) cn.textContent = huntCount(r, game.found); { const pn = $('#wptn'); if (pn) pn.textContent = wheelPts(game); }
    if (Object.keys(game.found).length >= r.words.length) fvNext();
  } else { const b = $('#hxboard'); hxPaint([]); if (b && d.path.length > 1) { b.classList.add('wob'); setTimeout(() => b.classList.remove('wob'), 450); } }
}
document.addEventListener('pointerup', hxRelease);
document.addEventListener('pointercancel', hxRelease);
function fvNext() {
  if (!game || game.done || game.adv) return;
  game.adv = true;
  game.picks[game.i] = game.picks[game.i] || 0;
  game.i++; game.okSet = {}; game.found = {}; game.hintWord = null; game.tiles = null; game.lastFind = Date.now();
  if (game.mp && C) C.setPlayer(game.mp, { i: game.i, picks: game.picks }).catch(() => {});
  const last = game.i >= game.qs.length;
  setTimeout(() => {
    game.adv = false;
    if (!game || game.done) return;
    if (last) { endGame(); return; }
    app().innerHTML = viewPlay(); window.scrollTo(0, 0);
    const f = document.querySelector('#fvbody input.fv'); if (f && !isPhone()) f.focus();
  }, 650);
}
function fvCheck(inp, force) {
  if (!game || game.done || game.gid !== 'fillverse' || !inp || inp.dataset.busy || game.adv) return;
  const v = vnorm(inp.value), t = vnorm(inp.dataset.a);
  if (!v) return;
  if (v === t) {
    inp.dataset.busy = '1'; game.okSet[+inp.dataset.k] = true; game.picks[game.i] = (game.picks[game.i] || 0) + 1;
    const sp = document.createElement('span'); sp.className = 'vok'; sp.textContent = inp.dataset.a; inp.replaceWith(sp);
    const nx = document.querySelector('#fvbody input.fv'), n = document.getElementById('fvleft'), nt = document.getElementById('fvnote');
    if (n) n.textContent = document.querySelectorAll('#fvbody input.fv').length;
    if (nt) nt.style.removeProperty('color');
    if (nx) nx.focus(); else { if (nt) { nt.innerHTML = '<strong style="color:#2F5F3E">Verse complete</strong>'; } fvNext(); }
  } else if (force || v.length >= t.length) {
    inp.dataset.busy = '1'; game.slips = (game.slips || 0) + 1; inp.classList.add('wob');
    const nt = document.getElementById('fvnote'); if (nt) { nt.textContent = 'Not quite. Type the correct ' + (game.fmode ? 'letter.' : 'word.'); nt.style.setProperty('color', '#FFB4A0', 'important'); }
    setTimeout(() => { inp.value = ''; inp.classList.remove('wob'); delete inp.dataset.busy; if (document.activeElement !== inp) inp.focus(); }, 520);
  }
}
document.addEventListener('input', (e) => { if (e.target.classList && e.target.classList.contains('fv')) fvCheck(e.target, false); });
document.addEventListener('keydown', (e) => { const t = e.target; if (t.classList && t.classList.contains('fv') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fvCheck(t, true); } });
function fvFinishNums(g) {
  g.right = fvRight(g); g.total = fillTotal(g.qs);
  const finished = g.i >= g.qs.length;
  g.score = fvScore(g.right, g.slips || 0, g.limit ? g.limit - g.used : 0, finished);
}
function viewFillResults() {
  const g = game, best = gstore().best.fillverse, pct = g.total ? g.right / g.total : 0;
  const title = pct === 1 ? (g.gid === 'wordhunt' ? 'Every word found!' : 'Every blank right!') : g.newBest && g.prevBest ? 'A new personal best!' : (g.gid === 'wordhunt' ? 'You found ' : 'You filled ') + g.right + ' of ' + g.total;
  const cell = (n, l) => `<div style="display: flex; flex-direction: column; align-items: center; gap: 2px"><span style="font-family: Outfit, sans-serif; font-weight: 700; font-size: 24px; font-variant-numeric: tabular-nums">${n}</span><span style="font-size: 12px; color: #CFC8BE">${l}</span></div>`;
  return phoneCol(`<section style="background: #24211D; color: #F7F5F2; border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 14px">
    <div style="display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center">
      <span style="font-size: 12px; text-transform: uppercase; letter-spacing: .12em; color: #F0B878; font-weight: 600">${esc(gameInfo(g.gid)[1])} · ${FV_LEVELS[g.flvl]}${g.gid === 'fillverse' ? ' · ' + (g.fmode ? 'Letters' : 'Words') : ''} · ${g.limit ? mmss(g.limit) : 'no timer'}</span>
      <h1 style="font-size: 26px; font-weight: 700">${title}</h1>
    </div>
    <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px">${cell(g.right + '/' + g.total, 'right')}${cell(g.slips || 0, 'slips')}${cell(mmss(g.used), 'time')}${cell(g.score, 'score')}</div>
    <span style="font-size: 13px; color: #CFC8BE; text-align: center">${g.gid === 'wordhunt' ? 'Score = 100 per word, plus a bonus for time left when you find every word' : 'Score = 100 per blank, minus 30 per slip, plus a bonus for time left when you finish every verse'}</span>
  </section>
  ${best ? `<span style="font-size: 13px; color: #6B655D; text-align: center">${g.newBest ? (g.prevBest ? 'You beat your old best of ' + g.prevBest.score + '.' : 'Your first score in this game.') : 'Personal best: ' + best.score + ' on ' + dm(parseIso(best.date)) + '.'}</span>` : ''}
  <section style="display: flex; flex-direction: column; gap: 10px">
    <h2 style="font-size: 17px; font-weight: 600">${g.gid === 'wordhunt' ? 'The words' : 'The verses'}</h2>
    ${fillDetail(g, g.picks, 'filled')}
  </section>
  <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto">
    <a href="#game/fillverse" style="display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0 22px; border-radius: 12px; background: #B85C0E; color: #FFFFFF; text-decoration: none; font-weight: 600; font-size: 15px">Play again</a>
    <a href="#games" style="display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0 18px; border-radius: 12px; border: 1px solid #D9D2C8; background: #FFFFFF; color: #1F1D1A; text-decoration: none; font-size: 15px">Back to games</a>
  </div>`);
}
function tickGame() {
  clearInterval(gameTimer);
  gameTimer = setInterval(() => {
    if (!game || game.done || location.hash !== '#play') { clearInterval(gameTimer); return; }
    if (game.paused) return;
    game.used = Math.round((Date.now() - game.started) / 1000);
    if (game.limit) {
      game.left = Math.max(0, game.limit - game.used);
      const c = $('#clockt'), b = $('#timebar'), low = game.left <= 20;
      if (c) { c.textContent = mmss(game.left); $('#clock').style.color = low ? '#C2410C' : '#1F1D1A'; }
      if (b) { b.style.width = (game.left / game.limit * 100) + '%'; b.style.background = low ? '#C2410C' : '#C9650F'; }
      if (game.left <= 0) endGame();
    } else { const c = $('#clockt'); if (c) c.textContent = mmss(game.used); }
  }, 1000);
}
function endGame() {
  if (!game || game.done) return;
  game.done = true; clearInterval(gameTimer);
  game.used = Math.min(game.limit || 1e9, Math.round((Date.now() - game.started) / 1000));
  if (game.hunt) { huntStageEnd(); return; }
  if (game.mp) { endMp(); return; }
  const st = gstore();
  if (isFill(game.gid)) {
    fvFinishNums(game);
    const b = st.best.fillverse; game.prevBest = b; game.newBest = !b || game.score > b.score;
    if (game.newBest) st.best.fillverse = { score: game.score, right: game.right, total: game.total, time: game.used, date: iso(today()) };
    save(true); if (game.stage) stageEnd(); else location.hash = '#results'; return;
  }
  game.right = game.qs.filter((q, i) => game.picks[i] === q.right).length;
  game.score = game.right * 1000 + (game.limit ? Math.max(0, game.limit - game.used) * 10 : 0);
  game.qs.forEach((q, i) => { if (q.gen) return; const id = qid(GQ.find((x) => x.q === q.q && x.g === q.g)); if (id < 0) return; if (game.picks[i] === q.right) st.missed = st.missed.filter((x) => x !== id); else if (!st.missed.includes(id)) st.missed.push(id); });
  const b = st.best[game.gid];
  game.newBest = game.gid !== 'missed' && (!b || game.score > b.score);
  game.prevBest = b;
  if (game.newBest) st.best[game.gid] = { score: game.score, right: game.right, total: game.qs.length, time: game.used, date: iso(today()) };
  save(true);
  if (game.stage) stageEnd(); else location.hash = '#results';
}
function viewResults() {
  if (!game || !game.done) return viewGames();
  if (game.wheel) return viewWheelResults();
  if (game.hunt) return viewHuntResults();
  if (isFill(game.gid)) return viewFillResults();
  const g = game, info = gameInfo(g.gid), best = gstore().best[g.gid];
  const tag = `${info[1]} · ${g.qs.length} questions · ${g.limit ? mmss(g.limit) : 'no timer'}`;
  const title = g.right === g.qs.length ? 'Perfect score!' : g.newBest && g.prevBest ? 'A new personal best!' : 'You got ' + g.right + ' of ' + g.qs.length;
  const M = ['Gold', '#E2B33C', '#9A7417', '#2A1E05'];
  const medal = g.right / g.qs.length >= .8 ? `<span aria-label="Gold medal" style="position:relative;flex:0 0 32px;height:32px;margin-top:8px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:14px;background:${M[1]};color:${M[3]};box-shadow:inset 0 0 0 3px ${M[2]}"><svg width="14" height="10" viewBox="0 0 14 10" aria-hidden="true" style="position:absolute;top:-9px;left:9px"><path d="M1 0h4l2 5 2-5h4l-4 10H5Z" fill="${M[2]}"></path></svg>1</span>` : '<span style="flex:0 0 32px;height:32px;display:grid;place-items:center;font-weight:700;color:#CFC8BE">1</span>';
  const ok = 'font-size:13px;font-weight:600;color:#2F5F3E', bad = 'font-size:13px;font-weight:600;color:#9A3412';
  const missedN = g.qs.filter((q, i) => g.picks[i] !== q.right).length;
  return phoneCol(`<section style="background: #24211D; color: #F7F5F2; border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 12px">
    <div style="display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center">
      <span style="font-size: 12px; text-transform: uppercase; letter-spacing: .12em; color: #F0B878; font-weight: 600">${esc(tag)}</span>
      <h1 style="font-size: 26px; font-weight: 700">${title}</h1>
    </div>
    <div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;font-size:15px;background:#3B352F">${medal}<span style="flex: 1">You${S.profile.name ? ' (' + esc(S.profile.name) + ')' : ''}</span><span style="font-size: 12px; color: #CFC8BE">${g.right}/${g.qs.length} · ${mmss(g.used)}</span><span style="font-weight: 700; min-width: 56px; text-align: right; font-variant-numeric: tabular-nums">${g.score.toLocaleString('en-GB')}</span></div>
    <span style="font-size: 13px; color: #CFC8BE; text-align: center">Score = correct answers, with a bonus for time left</span>
  </section>
  ${g.gid !== 'missed' ? `<section style="background: #FFFFFF; border: 1px solid #E8E3DC; border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 10px">
    <div style="display: flex; justify-content: space-between; align-items: baseline"><h2 style="font-size: 17px; font-weight: 600">Your record</h2><span style="font-size: 12px; color: #6B655D">${esc(info[1])}</span></div>
    <div style="display: flex; justify-content: space-between; font-size: 14px"><span style="font-weight: 600">Personal best</span><span style="font-variant-numeric: tabular-nums"><strong>${best.right}/${best.total}</strong> · ${mmss(best.time)} · ${best.score.toLocaleString('en-GB')}</span></div>
    <span style="font-size: 12px; color: #6B655D">${g.newBest ? (g.prevBest ? 'You beat your old best of ' + g.prevBest.right + '/' + g.prevBest.total + '!' : 'Your first score in this game.') : 'Set on ' + dm(parseIso(best.date)) + '. Play again to beat it.'}</span>
  </section>` : ''}
  ${g.note ? `<span style="font-size: 12px; color: #6B655D; text-align: center">${g.note}</span>` : ''}
  <section style="display: flex; flex-direction: column; gap: 10px">
    <div style="display: flex; justify-content: space-between; align-items: baseline"><h2 style="font-size: 18px; font-weight: 600">Your answers</h2><span style="font-size: 13px; font-weight: 600; color: #2F5F3E">${g.right} of ${g.qs.length} right</span></div>
    ${g.qs.map((q, i) => { const right = g.picks[i] === q.right, said = g.picks[i] == null ? 'No answer' : q.opts[g.picks[i]];
      return `<article style="background:#FFFFFF;border-radius:16px;padding:14px 16px;display:flex;flex-direction:column;gap:6px;${right ? 'border:1px solid #E8E3DC' : 'border:2px solid #F0C9B4'}">
        <span style="font-size: 12px; font-weight: 600; color: #6B655D">Question ${i + 1}</span>
        <span style="font-weight: 600">${esc(q.q)}</span>
        <span style="${right ? ok : bad}">${right ? '✓ You said: ' : '✗ You said: '}${esc(said)}</span>
        ${right ? '' : `<span style="font-size: 13px; font-weight: 600; color: #2F5F3E">✓ Answer: ${esc(q.opts[q.right])}</span>`}
        <span style="font-size: 14px; color: #3A3530">${esc(q.why)}</span>
        <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center"><span style="font-size: 12px; color: #6B655D">Found in</span><a href="${outsideLinks(q.ref.split(';')[0], S.profile.outside).gateway}" target="_blank" rel="noopener" style="font-size: 13px; font-weight: 600; padding: 5px 10px; border-radius: 999px; background: #F2F7F3; border: 1px solid #CFE2D4; color: #2F5F3E; text-decoration: none">${esc(pretty(q.ref))}</a></div>
      </article>`; }).join('')}
    ${missedN ? `<span style="font-size: 12px; color: #6B655D; text-align: center">The ${missedN === 1 ? 'question' : 'questions'} you missed will come back in a later game.</span>` : ''}
  </section>
  <div style="display: flex; flex-direction: column; gap: 8px">
    <button type="button" data-act="gstart" style="display: flex; align-items: center; justify-content: center; min-height: 52px; border-radius: 14px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 700; font-size: 16px">Rematch</button>
    <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
      <button type="button" data-act="gshare" style="min-height: 44px; border-radius: 12px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; color: #1F1D1A">Share results</button>
      <a href="#games" style="display: flex; align-items: center; justify-content: center; min-height: 44px; border-radius: 12px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; color: #1F1D1A; text-decoration: none">Back to games</a>
    </div>
  </div>`);
}

/* ---------- Accounts, sync and friends ---------- */
let C = null, cloudLoading = null;
const APPV = 70;
const net = { user: null, friends: [], games: [], unsub: [], pushT: null, applying: false, lastRemote: 0, seenInv: new Set(), avail: true };
const deviceId = (() => { try { let d = localStorage.getItem('remain.device'); if (!d) { d = Math.random().toString(36).slice(2, 10); localStorage.setItem('remain.device', d); } return d; } catch (e) { return 'web'; } })();
const syncOn = () => { try { return localStorage.getItem('remain.sync') !== 'off'; } catch (e) { return true; } };
const SWITCH = (id, on, label) => `<span class="swwrap"><input type="checkbox" role="switch" id="${id}" data-act="syncsw" ${on ? 'checked' : ''} aria-label="${label}"><span class="sw" aria-hidden="true"></span></span>`;
const PUSHSW = (id) => `<span class="swwrap"><input type="checkbox" role="switch" id="${id}" data-act="pushsw" ${net.push ? 'checked' : ''} aria-label="Phone notifications"><span class="sw" aria-hidden="true"></span></span>`;
async function setPush(on, box) {
  const reset = () => document.querySelectorAll('[data-act="pushsw"]').forEach((x) => { x.checked = !!net.push; });
  if (on) {
    if (!(await needSignIn('Sign in so reminders and invites can reach this device.'))) { reset(); return; }
    try { await C.enablePush((tt, bb) => toast((tt || '') + (bb ? ': ' + bb : ''))); net.push = true; try { localStorage.setItem('remain.push', 'on'); } catch (e) { /* ignore */ } pushReminderInfo(); toast('Notifications are on for this device.'); }
    catch (er) { net.push = false; if (er.code === 'denied') { openNotifHelp(); } else toast( er.code === 'unsupported' ? (oldIOS() ? 'This iPhone is on iOS ' + oldIOS() + '. App notifications need iOS 16.4 or later. Use Add to my calendar instead.' : 'This browser can\u2019t show notifications. Try Safari or Chrome, or use Add to my calendar.') : 'Couldn\u2019t turn on notifications (' + (er.code || er.message) + ').'); }
  } else {
    try { localStorage.setItem('remain.push', 'off'); } catch (e) { /* ignore */ }
    net.push = false; try { if (C) await C.disablePush(); } catch (e) { /* ignore */ }
    toast('Notifications are off for this device.');
  }
  reset(); if (!document.querySelector('#notifsheet,#profsheet')) rerender();
}
function sheetShell(id, label, inner) {
  document.querySelectorAll('#notifsheet,#profsheet').forEach((x) => x.remove());
  const o = document.createElement('div'); o.id = id;
  o.setAttribute('style', 'position: fixed; inset: 0; z-index: 45; background: rgba(36,33,29,.55); display: flex; align-items: flex-end; justify-content: center');
  o.innerHTML = `<section role="dialog" aria-modal="true" aria-label="${label}" style="width: min(100%, 520px); max-height: 92vh; overflow-y: auto; background: #FFFFFF; border-radius: 24px 24px 0 0; padding: 12px 20px calc(24px + env(safe-area-inset-bottom, 0px)); display: flex; flex-direction: column; gap: 4px; font-size: 14px; line-height: 1.5; animation: sheetUp .28s ease-out">
    <span aria-hidden="true" style="align-self: center; width: 40px; height: 5px; border-radius: 3px; background: #E1DBD2; margin-bottom: 8px"></span>${inner}</section>`;
  o.addEventListener('click', (e) => { if (e.target === o) o.remove(); });
  o.addEventListener('keydown', (e) => { if (e.key === 'Escape') o.remove(); });
  document.body.appendChild(o);
  const f = o.querySelector('button, a'); if (f) f.focus({ preventScroll: true });
}
const MROW = (icon, title, sub, attrs, right) => `<button type="button" ${attrs} style="display: flex; align-items: center; gap: 14px; width: 100%; min-height: 58px; padding: 8px 4px; border: 0; border-bottom: 1px solid #F1EEE9; background: transparent; text-align: left; font-family: inherit; color: #1F1D1A"><span style="flex: 0 0 auto; width: 40px; height: 40px; border-radius: 12px; background: #F7F5F2; display: grid; place-items: center; color: #4A453F">${icon}</span><span style="flex: 1; min-width: 0; display: flex; flex-direction: column"><span style="font-size: 15px; font-weight: 600">${title}</span>${sub ? `<span style="font-size: 13px; color: #6B655D">${sub}</span>` : ''}</span>${right || ''}</button>`;
const CHEV = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8A8178" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
function openNotifs() {
  const inv = net.user ? net.games.filter((g) => isInvitePending(g)) : [];
  const r = S.reminders, tm = (x) => fmtTime(x);
  const invHtml = inv.length ? inv.map((g) => MROW(ico('games', 20), esc((g.names && g.names[g.host]) || 'A friend') + ' invited you', esc(g.title || 'A game'), 'data-act="goto" data-to="#games"', CHEV)).join('')
    : `<p style="margin: 6px 4px 10px; color: #6B655D; font-size: 14px">${net.user ? 'You’re all caught up. Invites and game results from friends show here.' : 'Sign in to get invites and game results from friends.'}</p>`;
  sheetShell('notifsheet', 'Notifications', `<h2 style="font-size: 22px; font-weight: 600; padding: 0 4px 4px">Notifications</h2>${invHtml}
    <div style="display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 14px 4px 6px"><span style="display: flex; flex-direction: column; min-width: 0"><span style="font-size: 15px; font-weight: 600">Phone notifications</span><span style="font-size: 13px; color: #6B655D">${net.push ? 'On for this device. Reminders and invites arrive even when Remain is closed.' : 'Turn on to get reminders and invites even when Remain is closed.'}</span></span>${PUSHSW('pushSheet')}</div>
    <div style="margin-top: 8px; padding: 14px 16px; border-radius: 14px; background: #FBFAF8; border: 1px solid #F1EEE9; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 12px; font-weight: 600; color: #4A453F; text-transform: uppercase; letter-spacing: .08em">Your reminders</span><span>Morning reading · ${tm(r.morning)}</span><span>Midday check-in · ${tm(r.midday)}</span><span>Evening reflection · ${tm(r.evening)}</span></div>
    <button type="button" data-act="goto" data-to="#settings/reminders" style="margin-top: 10px; min-height: 48px; border-radius: 12px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 15px; font-weight: 600; color: #1F1D1A">Change reminder times</button>`);
}
function openProfile() {
  const nm = S.profile.name || (net.user && net.user.name) || 'Your profile';
  const sub = net.user ? esc(net.user.email || 'Signed in') : 'Not signed in';
  const out = net.user ? MROW(ico('back', 20), 'Log out', 'Your journal stays on this device', 'data-act="signout"', '') : MROW(ico('home', 20), 'Log in or create account', 'Keep one journal on all your devices', 'data-act="signin" data-mode="login"', CHEV);
  sheetShell('profsheet', 'Profile and settings', `<div style="display: flex; align-items: center; gap: 14px; padding: 4px 4px 12px"><span style="flex: 0 0 auto; width: 56px; height: 56px; border-radius: 50%; background: #2B2723; color: #F7F5F2; display: grid; place-items: center; font-weight: 600; font-size: 22px">${initial(nm)}</span><span style="display: flex; flex-direction: column; min-width: 0"><span style="font-family: Outfit, sans-serif; font-size: 20px; font-weight: 600">${esc(nm)}</span><span style="font-size: 13px; color: #6B655D; overflow-wrap: anywhere">${sub}</span></span></div>
    ${MROW(PERSON(20), 'Profile info', 'Your name, plan start and reading', 'data-act="goto" data-to="#settings/profileinfo"', CHEV)}
    ${MROW(ico('settings', 20), 'Settings', 'Fasting, reminders, appearance', 'data-act="goto" data-to="#settings"', CHEV)}
    ${MROW(ico('games', 20), 'Friends', 'Add friends and invite them', 'data-act="friends"', CHEV)}
    ${net.user ? `<div style="display: flex; align-items: center; gap: 14px; min-height: 58px; padding: 8px 4px; border-bottom: 1px solid #F1EEE9"><span style="flex: 0 0 auto; width: 40px; height: 40px; border-radius: 12px; background: #F7F5F2; display: grid; place-items: center; color: #4A453F">${ico('progress', 20)}</span><span style="flex: 1; display: flex; flex-direction: column"><span style="font-size: 15px; font-weight: 600">Sync my journal</span><span style="font-size: 13px; color: #6B655D">${syncOn() ? 'On for this device' : 'Off for this device'}</span></span>${SWITCH('syncMenu', syncOn(), 'Sync my journal')}</div>` : ''}
    ${MROW(ico('journal', 20), 'Back up journal', S.lastBackup ? 'Last backup ' + agoText(parseIso(S.lastBackup)) : 'Not backed up yet', 'data-act="backup"', '')}
    ${out}`);
}
async function startSync() {
  const remote = await C.getState();
  if (remote && remote.json) { const r = JSON.parse(remote.json); S = mergeState(S, r); net.lastRemote = remote.updatedAt; }
  if (!S.onboarded && remote) S.onboarded = true;
  save(true); await pushCloud(true);
  stopSync();
  net.stateUnsub = C.watchState((rs) => {
    if (rs.device === deviceId || rs.updatedAt <= net.lastRemote) return;
    net.lastRemote = rs.updatedAt; net.applying = true;
    try { S = mergeState(S, JSON.parse(rs.json)); save(true); } finally { net.applying = false; }
    refreshSocial(true);
  });
}

/* Privacy Policy, Terms of Service and the "notifications are blocked" help, shown as sheets above everything else */
const LEGAL_DATE = 'December 2026';
const LEGAL = {
  privacy: ['Privacy Policy', [
    ['The short version', 'Remain is free. We don’t sell your data, show ads or track you across the web. Your journal, prayers and answers stay private. Friends only see that you’ve read today.'],
    ['Without an account', 'Everything you write (journal, prayers, goals, progress and settings) is saved only on your device, in the browser’s storage. Nothing about it is sent to us. If you clear your browser data or delete the app, it is gone unless you made a backup file.'],
    ['With an account', 'When you sign in with Google or an email address, we store: your name and email, a profile (name, friend code and “studying together” choice), your friends list and game results, and, if Sync is on, a copy of your journal, prayers, answers, goals and progress so they match on all your devices. Only you can read the synced copy.'],
    ['Notifications', 'If you turn on phone notifications, we store a token for that device and your reminder times and time zone, so reminders and invites can be sent. Turning notifications off removes the token.'],
    ['Who helps us run Remain', 'Google Firebase provides sign-in, the database and notifications. GitHub hosts the website and runs the reminder schedule. Google Fonts supplies the typefaces. These services receive technical information such as your IP address when you use them, under their own policies.'],
    ['Your choices', 'You can turn Sync and notifications off at any time. You can delete your account in Settings, which removes your sign-in, synced journal, profile, friends list and notifications from our database. Games you played stay in your friends’ results. You can also clear Remain from your device.'],
    ['Children', 'Remain is meant for people 13 and older. If you are younger, please use it with a parent or guardian.'],
    ['Changes and contact', 'If this policy changes, the new version will appear here with a new date. Questions or requests: open an issue at github.com/Quojonii/Remain/issues. Last updated ' + LEGAL_DATE + '.']
  ]],
  terms: ['Terms of Service', [
    ['Using Remain', 'Remain is a free Bible study app. By using it you agree to these terms. If you don’t agree, please don’t use it.'],
    ['Your account', 'Keep your sign-in details safe. You are responsible for what happens under your account. Please be honest about who you are and kind to the friends you invite.'],
    ['Your content', 'What you write is yours. You give us permission only to store it for you and, if you turn Sync on, to copy it to your other devices. We don’t publish it.'],
    ['Be kind', 'Don’t use Remain to harass others, send spam, break the law or try to break the app or other people’s accounts. We may remove accounts that do.'],
    ['Bible text', 'Bible translations in Remain belong to their publishers and are shown under their licences. Twi and Ewe Bibles: © Biblica, Inc., CC BY-SA 4.0, from open.bible, reformatted for Remain. Ga opens on YouVersion. Remain’s own writing (plans, questions and prayers) is for your personal study.'],
    ['No guarantees', 'Remain is provided as it is, without promises that it will always work or never lose data. Please keep your own backup (Settings has a backup option). Remain is a study aid and doesn’t replace a church, a pastor, or professional help.'],
    ['Changes, ending and contact', 'We may update these terms or the app. You can stop using Remain and delete your account at any time. Questions: github.com/Quojonii/Remain/issues. Last updated ' + LEGAL_DATE + '.']
  ]]
};
function openLegal(kind) {
  const [title, secs] = LEGAL[kind] || LEGAL.privacy;
  document.querySelectorAll('#legalsheet').forEach((x) => x.remove());
  const o = document.createElement('div'); o.id = 'legalsheet';
  o.setAttribute('style', 'position: fixed; inset: 0; z-index: 70; background: rgba(36,33,29,.55); display: flex; align-items: flex-end; justify-content: center');
  o.innerHTML = `<section role="dialog" aria-modal="true" aria-label="${title}" style="width: min(100%, 560px); max-height: 92vh; overflow-y: auto; background: #FFFFFF; border-radius: 24px 24px 0 0; padding: 14px 22px calc(24px + env(safe-area-inset-bottom, 0px)); font-size: 15px; line-height: 1.6; color: #3A3530; animation: sheetUp .28s ease-out">
    <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 6px"><h2 style="margin: 0; font-family: Outfit, sans-serif; font-size: 24px; font-weight: 600; color: #1F1D1A">${title}</h2><button type="button" data-act="legalclose" aria-label="Close" style="width: 44px; height: 44px; border-radius: 50%; border: 0; background: #F1EEE9; font-size: 20px; color: #1F1D1A">×</button></div>
    ${secs.map(([h, t]) => `<h3 style="margin: 16px 0 2px; font-size: 15px; font-weight: 600; color: #1F1D1A">${h}</h3><p style="margin: 0">${esc(t)}</p>`).join('')}
    <p style="margin: 18px 0 0; font-size: 12px; color: #8A8178">This page explains how Remain works in plain words. It isn’t legal advice.</p></section>`;
  o.addEventListener('click', (e) => { if (e.target === o) o.remove(); });
  o.addEventListener('keydown', (e) => { if (e.key === 'Escape') o.remove(); });
  document.body.appendChild(o);
  const f = o.querySelector('button'); if (f) f.focus({ preventScroll: true });
}
const LEGAL_LINKS = '<a href="#" data-act="legal" data-k="privacy" style="color: inherit; text-decoration: underline">Privacy Policy</a> and <a href="#" data-act="legal" data-k="terms" style="color: inherit; text-decoration: underline">Terms of Service</a>';
function deviceKind() {
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  if (/Mac/.test(ua)) return 'mac';
  if (/Windows/.test(ua)) return 'windows';
  return 'other';
}
const HELP = {
  ios: ['iPhone or iPad', ['Open the Settings app.', 'Tap Notifications, then find Remain in the list. (If it isn’t there, open Remain from its Home Screen icon first. Safari tabs can’t send notifications.)', 'Turn on Allow Notifications.', 'Come back to Remain and tap Try again.'], null, 'iPhone can’t open its settings from a website, so these steps are by hand. It needs iOS 16.4 or later.'],
  android: ['Android', ['Press and hold the Remain icon (or Chrome), tap App info, then Notifications.', 'Turn notifications on. In Chrome you can also tap the lock icon beside the address, then Permissions or Notifications, and choose Allow.', 'Come back to Remain and tap Try again.'], 'intent:#Intent;action=android.settings.APP_NOTIFICATION_SETTINGS;S.android.provider.extra.APP_PACKAGE=com.android.chrome;end', 'The button opens Chrome’s notification settings on most phones. If nothing happens, use the steps.'],
  mac: ['Mac', ['Open System Settings, then Notifications.', 'Find your browser (Safari, Chrome) or the Remain web app and choose Allow Notifications.', 'In Safari you may also need Safari, Settings, Websites, Notifications, then set this site to Allow. In Chrome, click the lock icon beside the address and set Notifications to Allow.', 'Come back and tap Try again.'], 'x-apple.systempreferences:com.apple.preference.notifications', 'The button opens the Notifications page of System Settings.'],
  windows: ['Windows', ['Open Settings, then System, then Notifications.', 'Make sure notifications are on and your browser (Chrome or Edge) is allowed.', 'In the browser, click the lock icon beside the address and set Notifications to Allow.', 'Come back and tap Try again.'], 'ms-settings:notifications', 'The button opens the Notifications page of Windows Settings.'],
  other: ['Your browser', ['Click or tap the lock icon beside the address.', 'Open Site settings or Permissions and set Notifications to Allow.', 'Come back and tap Try again.'], null, '']
};
function openNotifHelp() {
  const mine = deviceKind(), order = [mine, ...['ios', 'android', 'mac', 'windows'].filter((k) => k !== mine)];
  const card = (k, open) => { const [name, steps, link, note] = HELP[k]; return `<details ${open ? 'open' : ''} style="border: 1px solid #F1EEE9; border-radius: 14px; padding: 12px 14px; margin-top: 8px"><summary style="font-size: 15px; font-weight: 600; cursor: pointer; min-height: 28px">${name}${k === mine ? ' (this device)' : ''}</summary><ol style="margin: 8px 0 0 18px; padding: 0; display: flex; flex-direction: column; gap: 6px">${steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>${note ? `<p style="margin: 8px 0 0; font-size: 13px; color: #6B655D">${esc(note)}</p>` : ''}${link ? `<a href="${link}" style="display: inline-flex; align-items: center; margin-top: 10px; min-height: 44px; padding: 0 18px; border-radius: 12px; background: #1F1D1A; color: #FFFFFF; font-size: 15px; font-weight: 600; text-decoration: none">Open settings</a>` : ''}</details>`; };
  document.querySelectorAll('#helpsheet').forEach((x) => x.remove());
  const o = document.createElement('div'); o.id = 'helpsheet';
  o.setAttribute('style', 'position: fixed; inset: 0; z-index: 70; background: rgba(36,33,29,.55); display: flex; align-items: flex-end; justify-content: center');
  o.innerHTML = `<section role="dialog" aria-modal="true" aria-label="Turn notifications back on" style="width: min(100%, 520px); max-height: 92vh; overflow-y: auto; background: #FFFFFF; border-radius: 24px 24px 0 0; padding: 14px 20px calc(24px + env(safe-area-inset-bottom, 0px)); font-size: 14px; line-height: 1.5; color: #3A3530; animation: sheetUp .28s ease-out">
    <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px"><h2 style="margin: 0; font-family: Outfit, sans-serif; font-size: 22px; font-weight: 600; color: #1F1D1A">Notifications are blocked</h2><button type="button" data-act="helpclose" aria-label="Close" style="width: 44px; height: 44px; border-radius: 50%; border: 0; background: #F1EEE9; font-size: 20px; color: #1F1D1A">×</button></div>
    <p style="margin: 4px 0 0">Your device is stopping Remain from sending reminders. Allow them in your device settings, then come back here.</p>
    ${order.map((k, i) => card(k, i === 0)).join('')}
    <button type="button" data-act="pushretry" style="margin-top: 14px; width: 100%; min-height: 48px; border-radius: 12px; border: 0; background: #B85C0E; color: #FFFFFF; font-size: 15px; font-weight: 600">Try again</button></section>`;
  o.addEventListener('click', (e) => { if (e.target === o) o.remove(); });
  o.addEventListener('keydown', (e) => { if (e.key === 'Escape') o.remove(); });
  document.body.appendChild(o);
}
window.__remain = { openNotifHelp, openLegal };
function closeSheets() { document.querySelectorAll('#notifsheet,#profsheet').forEach((x) => x.remove()); }
function stopSync() { if (net.stateUnsub) { try { net.stateUnsub(); } catch (e) { /* ignore */ } net.stateUnsub = null; } clearTimeout(net.pushT); }
async function setSync(on) {
  try { localStorage.setItem('remain.sync', on ? 'on' : 'off'); } catch (e) { /* ignore */ }
  document.querySelectorAll('[data-act="syncsw"]').forEach((x) => { x.checked = on; });
  if (!net.user) return;
  if (on) { try { await startSync(); toast('Sync is on. Your journal is the same on all your devices.'); } catch (e) { toast('Sync hit a problem: ' + (e.code || e.message)); } }
  else { stopSync(); toast('Sync is off. Changes on this device stay on this device.'); }
  if (!$('#signin')) { if (!S.onboarded) app().innerHTML = viewSetup(); else rerender(); }
}
function startCloud() {
  if (C) return Promise.resolve();
  if (cloudLoading) return cloudLoading;
  cloudLoading = (async () => {
    try { const m = await import('./cloud.js'); await m.load(); C = m; await C.onUser(onUserChange); }
    catch (e) { C = null; net.avail = false; }
    finally { cloudLoading = null; }
  })();
  return cloudLoading;
}
async function cloudReady() { if (!C) await startCloud(); if (!C) { siErr('Couldn\u2019t reach the sign-in service. Check your internet connection and try again.'); return false; } return true; }
function mergeState(a, b) {
  const out = JSON.parse(JSON.stringify(a));
  const filled = (r) => (r ? (r.done ? 100 : 0) + r.answers.join('').length + (r.prayer || '').length : -1);
  Object.keys(b.days || {}).forEach((n) => { if (filled(b.days[n]) > filled(out.days[n])) out.days[n] = b.days[n]; });
  const pm = new Map((out.prayers || []).map((p) => [p.id, p]));
  (b.prayers || []).forEach((p) => { const m = pm.get(p.id); if (!m) pm.set(p.id, p); else { m.prayed = [...new Set([...(m.prayed || []), ...(p.prayed || [])])]; if (!m.answered && p.answered) m.answered = p.answered; } });
  out.prayers = [...pm.values()].sort((x, y) => (y.created > x.created ? 1 : -1));
  ['learned', 'fasts', 'celebrated'].forEach((k) => { out[k] = Object.assign({}, b[k] || {}, out[k] || {}); });
  ['fastNotes', 'reviews'].forEach((k) => { out[k] = out[k] || {}; Object.keys(b[k] || {}).forEach((x) => { if (JSON.stringify(b[k][x]).length > JSON.stringify(out[k][x] || '').length) out[k][x] = b[k][x]; }); });
  mergeTracks(out, b);
  out.hv = out.hv || {}; Object.keys(b.hv || {}).forEach((k) => { if (!out.hv[k] || (b.hv[k].at || 0) > (out.hv[k].at || 0)) out.hv[k] = b.hv[k]; });
  out.god = out.god || { days: {} }; Object.keys((b.god && b.god.days) || {}).forEach((k) => { out.god.days[k] = Math.max(out.god.days[k] || 0, b.god.days[k]); });
  out.lib = out.lib || { read: {} }; out.lib.read = Object.assign({}, (b.lib && b.lib.read) || {}, out.lib.read);
  const gm = new Map((out.goals || []).map((g) => [g.id, g])); (b.goals || []).forEach((g) => { if (!gm.has(g.id)) gm.set(g.id, g); }); out.goals = [...gm.values()];
  out.games = out.games || { best: {}, missed: [] }; const bg = b.games || { best: {}, missed: [] };
  Object.keys(bg.best || {}).forEach((k) => { if (!out.games.best[k] || bg.best[k].score > out.games.best[k].score) out.games.best[k] = bg.best[k]; });
  out.games.missed = [...new Set([...(out.games.missed || []), ...(bg.missed || [])])];
  out.games.seen = [...new Set([...(bg.seen || []), ...(out.games.seen || [])])].slice(-4000);
  if ((b.savedAt || 0) > (a.savedAt || 0)) { ['profile', 'fasting', 'reminders', 'goal', 'backupEvery'].forEach((k) => { if (b[k] != null) out[k] = b[k]; }); }
  out.onboarded = a.onboarded || b.onboarded;
  return out;
}
async function onUserChange(u) {
  setKnown(!!u);
  if (net.authKnown) { net.authKnown(u); net.authKnown = null; }
  try { await onUserChange2(u); } finally { if (u && net.gateResolve) { net.gateResolve('user'); net.gateResolve = null; } }
}
async function onUserChange2(u) {
  if (net.planReady) await net.planReady;
  if (PLAN) buildPlan();
  net.unsub.forEach((f) => { try { f(); } catch (e) { /* ignore */ } }); net.unsub = []; stopSync();
  net.user = u; net.friends = []; net.games = [];
  if (!u) { if (!net.booting) { if (!isUser()) route(); else refreshSocial(); } return; }
  if (net.pendingDelete) { net.pendingDelete = false; await runDelete(net.pendingDeleteLocal); return; }
  try {
    if (!S.profile.name && u.name) S.profile.name = u.name.split(' ')[0];
    if (syncOn()) await startSync(); else save(true);
    buildPlan();
    if (!S.friendCode) { S.friendCode = await makeCode(); save(true); }
    await pushProfile();
    pushReminderInfo();
    if (localStorage.getItem('remain.push') !== 'off') C.listenPush((t, b) => toast((t || '') + (b ? ': ' + b : ''))).then((on) => { net.push = on; });
    net.unsub.push(C.watchFriends((fr) => { net.friends = fr; refreshSocial(); }));
    net.unsub.push(C.watchMyGames((gs2) => { net.games = gs2; announceInvites(); refreshSocial(); }));
    const pend = pendingFriend(); if (pend) await addFriendByCode(pend, true);
    const pj = pendingJoin(); if (pj) { await joinByLink(pj); return; }
  } catch (e) { toast('Sync hit a problem: ' + (e.code || e.message)); }
  if (net.booting) return;
  const gateUp = !!$('#gate');
  if (!S.onboarded) { app().innerHTML = viewSetup(); return; }
  if (goAfter) { const g = goAfter; goAfter = null; if (location.hash === g) route(); else location.hash = g; return; }
  if (gateUp) { route(); return; }
  refreshSocial(true);
}
async function makeCode() {
  const words = ['NOAH', 'RUTH', 'JOHN', 'MARK', 'LUKE', 'ABEL', 'SETH', 'AMOS', 'JOEL', 'PAUL', 'ESTHER', 'DAVID', 'LIGHT', 'GRACE', 'VINE', 'ARK', 'DOVE', 'STAR'];
  for (let i = 0; i < 6; i++) { const c = words[Math.floor(Math.random() * words.length)] + '-' + (10 + Math.floor(Math.random() * 90)); try { if (!(await C.findByCode(c))) return c; } catch (e) { return c; } }
  return 'REMAIN-' + Math.floor(Math.random() * 9000 + 1000);
}
function pushProfile() {
  if (!net.user) return Promise.resolve();
  const tn = todayN(), done = S.days[tn] && S.days[tn].done;
  const nf = S.fasting.often !== 'off' ? nextFastFrom(today()) : null;
  return C.putProfile({ name: S.profile.name || 'Friend', code: S.friendCode || '', readOn: done ? iso(today()) : (S.readOn || ''), learned: Object.keys(S.learned || {}), nextFast: nf ? iso(nf) : '', together: S.profile.together !== false }).catch(() => {});
}
function pushCloud(now) {
  if (!net.user || net.applying) return Promise.resolve();
  clearTimeout(net.pushT);
  if (!syncOn()) { net.pushT = setTimeout(() => { pushProfile(); pushReminderInfo(); }, 2500); return Promise.resolve(); }
  const go = () => { S.savedAt = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } return C.putState(JSON.stringify(S), deviceId).then(() => { net.lastRemote = Date.now(); net.lastSync = Date.now(); }).catch(() => {}); };
  if (now) return go();
  net.pushT = setTimeout(() => { go(); pushProfile(); pushReminderInfo(); }, 2500);
  return Promise.resolve();
}
function oldIOS() { const m = navigator.userAgent.match(/OS (\d+)_(\d+)/); if (!m || !/iPhone|iPad/.test(navigator.userAgent)) return ''; const v = +m[1] + +m[2] / 100; return v < 16.04 ? m[1] + '.' + m[2] : ''; }

/* daily rhythm: reminders through the day, with wording drawn from today's reading, prayers and goals */
function rhythmOf() {
  const r = S.reminders;
  if (!r.rhythm || !r.rhythm.steps) r.rhythm = defaultRhythm(r.morning && r.morning !== '04:45' ? r.morning : '05:30', S.fasting.start);
  RSTEPS.forEach((st) => { if (!r.rhythm.steps[st.k]) r.rhythm.steps[st.k] = { on: true, t: rhythmTimes(r.rhythm.start, S.fasting.start)[st.k] }; });
  return r.rhythm;
}
const prettyRef = (x) => String(x || '').replace(/(\d)-(\d)/g, '$1–$2');
function rAhead(set, off) {
  const flat = []; set.plans.forEach((q) => q.days.forEach((d, i) => flat.push([q, i + 1])));
  const res = rResume(set); if (!res) return null;
  const at = flat.findIndex((x) => x[0] === res.p && x[1] === res.k); const x = flat[Math.min(at + off, flat.length - 1)];
  return x ? { p: x[0], k: x[1] } : null;
}
function nudgeCtx(d) {
  if (!DAYS.length) buildPlan();
  const ctx = { name: (S.profile.name || '').trim().split(/\s+/)[0] || '' }, off = Math.max(0, diffDays(today(), d));
  const set = S.lastPlan === 'roots' ? ROOTS : S.lastPlan === 'prin' ? PRIN : null;
  const pos = set && rAhead(set, off);
  if (pos) { const day = pos.p.days[pos.k - 1]; ctx.planName = set === PRIN ? 'Biblical Principles' : 'Roots: Start Here'; ctx.planTitle = pos.p.title; ctx.ref = prettyRef(day.ref); ctx.verse = prettyRef(day.verse); ctx.apply = day.apply; ctx.href = '#rday/' + pos.p.id + '/' + pos.k; }
  else { const n = diffDays(start(), d) + 1, x = DAYS[n - 1]; if (x) { ctx.planName = 'The Whole Story'; ctx.planTitle = x.week.title; ctx.ref = prettyRef(x.day.ref); ctx.verse = prettyRef(x.week.verse); ctx.href = '#day/' + n; } }
  const open = (S.prayers || []).filter((q) => !q.answered); if (open.length) ctx.prayer = open[(diffDays(new Date(2026, 0, 1), d) + 7) % open.length].text;
  const g = (S.goals || []).find((q) => !q.reached && q.title); if (g) ctx.goal = g.title;
  if (S.fasting.often !== 'off' && isFastDay(d)) { ctx.fastOn = true; ctx.fastType = S.fasting.type; ctx.fastFocus = WEEKS[weekOfDate(d)] ? WEEKS[weekOfDate(d)].fast.focus : ''; }
  return ctx;
}
function dayNudges() { const rh = rhythmOf(), out = {}; for (let i = 0; i < 3; i++) { const d = addDays(today(), i); out[iso(d)] = buildDay(rh, nudgeCtx(d), iso(d)); } return out; }
function pushReminderInfo() {
  if (!net.user) return;
  const nf = S.fasting.often !== 'off' ? nextFastFrom(today()) : null;
  C.saveReminderSettings({ nudges: dayNudges(), fasting: { start: S.fasting.start, type: S.fasting.type }, lastPlan: S.lastPlan || 'story', paused: isPaused(), lastOpen: Date.now(), reminders: S.reminders, name: S.profile.name || '', startDate: S.profile.startDate, warmup: S.profile.warmup !== false, nextFast: nf ? iso(nf) : '', fastFocus: nf ? WEEKS[weekOfDate(nf)].fast.focus : '', app: appUrl() }).catch(() => {});
}
async function runDelete(clearLocal) {
  try {
    if (!C.signedInRecently()) { net.pendingDelete = true; net.pendingDeleteLocal = clearLocal; await C.signOutNow(); signInSheet('For your safety, sign in once more to confirm deleting your account.', 'login'); return; }
    net.unsub.forEach((f) => { try { f(); } catch (e) { /* ignore */ } }); net.unsub = [];
    clearTimeout(net.pushT); net.applying = true;
    await C.deleteAccount();
    net.applying = false; net.user = null; net.friends = []; net.games = []; net.push = false; delOpen = false;
    delete S.friendCode; save(true);
    if (clearLocal) { try { localStorage.removeItem(KEY); localStorage.removeItem('remain.pendingFriend'); } catch (e) { /* ignore */ } toast('Your account has been deleted.'); setTimeout(() => { location.hash = ''; location.reload(); }, 1200); return; }
    toast('Your account has been deleted. Your journal is still on this device.'); rerender();
  } catch (e) { net.applying = false; toast('Couldn\u2019t delete your account: ' + (e.code || e.message)); }
}
function pendingFriend() { try { const u = new URL(location.href); const c = u.searchParams.get('friend') || localStorage.getItem('remain.pendingFriend'); if (u.searchParams.get('friend')) { localStorage.setItem('remain.pendingFriend', c); history.replaceState(null, '', location.pathname + location.hash); } return c; } catch (e) { return null; } }
function pendingJoin() { try { const u = new URL(location.href); const c = u.searchParams.get('join') || localStorage.getItem('remain.pendingJoin'); if (u.searchParams.get('join')) { localStorage.setItem('remain.pendingJoin', c); history.replaceState(null, '', location.pathname + location.hash); } return c; } catch (e) { return null; } }
async function joinByLink(id) {
  try { localStorage.removeItem('remain.pendingJoin'); } catch (e) { /* ignore */ }
  try {
    const g = await C.getGame(id);
    if (!g) { toast('That game link doesn’t work any more.'); return; }
    if (g.host === myId() || (g.invited || []).includes(myId())) { location.hash = '#lobby/' + id; return; }
    if (!g.open || g.status !== 'lobby' || lockedTime(g)) { toast('That game has already started or is closed.'); return; }
    if ((g.invited || []).length + 1 >= (g.cap || 4)) { toast('That game is full.'); return; }
    await C.joinGame(id, S.profile.name || 'Friend');
    C.notify(g.host, { type: 'game', game: id, title: (S.profile.name || 'Someone') + ' joined your game', body: g.title + ': agree on the time and start.' }).catch(() => {});
    location.hash = '#lobby/' + id;
  } catch (e) { toast('Couldn’t join that game: ' + (e.code || e.message)); }
}
async function addFriendByCode(code, fromLink) {
  try {
    const p = await C.findByCode(code);
    if (!p) { toast('No one has the code ' + code.toUpperCase() + '. Check it and try again.'); return; }
    if (p.uid === net.user.uid) { if (!fromLink) toast('That’s your own code.'); return; }
    await C.addFriend(p.uid, S.profile.name || 'Friend', p.name);
    try { localStorage.removeItem('remain.pendingFriend'); } catch (e) { /* ignore */ }
    toast(p.name + ' is now your friend on Remain.');
  } catch (e) { toast('Couldn’t add that friend: ' + (e.code || e.message)); }
}
function refreshSocial(force) {
  const r = location.hash.slice(1).split('/')[0] || 'home';
  if (r === 'lobby') { const g = gameById(location.hash.split('/')[1]); if (g && g.status === 'live' && g.host !== myId() && g.players[myId()] && !g.players[myId()].done && !g.players[myId()].declined) { playMp(g); return; } }
  const live = ['games', 'progress', 'invite', 'lobby', 'wait', 'winners', 'settings', 'mpresults'];
  const typing = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  if ((live.includes(r) || force) && !typing && !$('#signin') && r !== 'play') rerender();
  const fs2 = $('#friendsheet'); if (fs2) { fs2.remove(); openFriends(); }
}
function announceInvites() {
  net.games.filter((g) => isInvitePending(g)).forEach((g) => { if (net.seenInv.has(g.id)) return; net.seenInv.add(g.id); if (!location.hash.startsWith('#games')) toast(g.names[g.host] + ' invited you to play ' + g.title); });
}
const myId = () => net.user && net.user.uid;
const isInvitePending = (g) => g.host !== myId() && g.status !== 'done' && !(g.players && g.players[myId()]);
const initial = (n) => esc((n || '?').trim().charAt(0).toUpperCase());
const EYE = (open) => open
  ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4A4540" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3" fill="#4A4540"/></svg>'
  : '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4A4540" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7c1.8 0 3.4-.5 4.8-1.3"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
function signInSheet(msg, mode) {
  const old = $('#signin'), keep = old ? { em: ($('#siEmail') || {}).value || '', fn: ($('#siFirst') || {}).value } : {};
  const wasAuto = old && old.dataset.auto; if (old) old.remove();
  mode = mode === 'login' ? 'login' : 'create'; net.siMsg = msg || ''; const create = mode === 'create';
  const first = keep.fn != null ? keep.fn : (S.profile.name || '');
  const o = document.createElement('div'); o.id = 'signin';
  o.setAttribute('style', 'position: fixed; inset: 0; z-index: 45; background: rgba(36,33,29,.55); display: flex; justify-content: center; overflow-y: auto; padding: 16px');
  const fld = 'display: block; width: 100%; min-width: 0; height: 56px; padding: 0 22px; border: 0; background: #F3F2F0; font-size: 16px; color: #1F1D1A; outline-offset: -2px';
  o.innerHTML = `<section role="dialog" aria-modal="true" aria-label="${create ? 'Create your Remain account' : 'Log in to Remain'}" style="position: relative; margin: auto 0; width: min(100%, 400px); background: #FFFFFF; border-radius: 36px; overflow: hidden; box-shadow: 0 24px 60px rgba(0,0,0,.25)">
    <div style="position: relative; height: 293px; background: #2A313B url('img/signin.jpg') center top / cover no-repeat; overflow: hidden">
      <span aria-hidden="true" style="position: absolute; inset: 0; background: linear-gradient(180deg, rgba(20,24,30,.35) 0%, rgba(20,24,30,0) 38%)"></span>
      <span style="position: absolute; left: 50%; top: 18px; transform: translateX(-50%); display: flex; flex-direction: column; align-items: center; gap: 0; filter: drop-shadow(0 3px 12px rgba(0,0,0,.5))"><svg width="52" height="71" viewBox="330 300 540 742" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" role="img" aria-label="Remain" style="display: block"><image href="img/logo-r.png" xlink:href="img/logo-r.png" x="330" y="300" width="540" height="600"/><text x="357" y="1022" textLength="479" lengthAdjust="spacing" fill="#FFFFFF" style="font-family: Outfit, Inter, sans-serif; font-size: 112px; font-weight: 600">REMAIN</text></svg></span>
      <button type="button" data-act="siclose" aria-label="Close" style="position: absolute; top: 16px; right: 16px; width: 40px; height: 40px; border-radius: 50%; border: 0; background: rgba(20,24,30,.35); display: grid; place-items: center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    </div>
    <div style="position: relative; margin-top: -36px; background: #FFFFFF; border-radius: 36px 36px 0 0; padding: 30px 22px 28px; display: flex; flex-direction: column; gap: 14px">
      ${net.siMsg ? `<p style="margin: 0; text-align: center; font-size: 14px; line-height: 1.45; color: #3A3530">${net.siMsg}</p>` : ''}
      <button type="button" data-act="sigoogle" style="display: flex; align-items: center; justify-content: center; gap: 14px; height: 56px; border-radius: 999px; border: 1px solid #D6D2CC; background: #FFFFFF; font-size: 17px; font-weight: 500; color: #1F1D1A"><svg width="24" height="24" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Sign in with Google</button>
      <span style="text-align: center; font-size: 16px; color: #6B655D">or</span>
      ${create ? `<input id="siFirst" type="text" autocomplete="name" placeholder="Name" aria-label="Name" value="${esc(first)}" style="${fld}; border-radius: 999px">` : ''}
      <input id="siEmail" type="email" autocomplete="email" inputmode="email" placeholder="Email" aria-label="Email" value="${esc(keep.em || '')}" style="${fld}; border-radius: 999px">
      <div style="display: grid; grid-template-columns: minmax(0, 1fr) 96px; gap: 4px">
        <input id="siPass" type="password" autocomplete="${create ? 'new-password' : 'current-password'}" minlength="6" placeholder="Password" aria-label="Password" style="${fld}; border-radius: 999px 0 0 999px">
        <button type="button" data-act="sieye" aria-label="Show password" aria-pressed="false" style="height: 56px; border: 0; border-radius: 0 999px 999px 0; background: #F3F2F0; display: grid; place-items: center">${EYE(true)}</button>
      </div>
      ${create ? '' : `<button type="button" data-act="sireset" style="align-self: flex-end; margin-top: -4px; border: 0; background: transparent; padding: 0; font-size: 14px; color: #1F1D1A; text-decoration: underline; text-underline-offset: 3px">Forgot password?</button>`}
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 4px 6px">
        <span style="display: flex; flex-direction: column; min-width: 0"><span style="font-size: 15px; font-weight: 600; color: #1F1D1A">Sync my journal</span><span style="font-size: 13px; line-height: 1.4; color: #6B655D">Same answers, prayers and progress on your phone and computer.</span></span>
        ${SWITCH('siSync', syncOn(), 'Sync my journal')}
      </div>
      <span id="siErr" role="alert" style="display: none; text-align: center; font-size: 14px; color: #C2410C; font-weight: 500"></span>
      <button type="button" data-act="${create ? 'sicreate' : 'siemail'}" style="height: 58px; border-radius: 999px; border: 0; background: #0E0E0E; color: #FFFFFF; font-family: Outfit, Inter, sans-serif; font-size: 17px; font-weight: 600; margin-top: 6px">${create ? 'Create account' : 'Log in'}</button>
      <p style="margin: 2px 6px 0; text-align: center; font-size: 14px; line-height: 1.55; color: #6B655D">${create ? 'By creating an account you agree to the ' + LEGAL_LINKS + '. Your answers and prayers stay private. Friends only see that you’ve read today.' : 'Your answers and prayers stay private. Friends only see that you’ve read today. See our ' + LEGAL_LINKS + '.'}</p>
      <p style="margin: 6px 0 0; text-align: center; font-size: 16px; color: #1F1D1A">${create ? 'Have an account?' : 'New to Remain?'} <button type="button" data-act="simode" data-mode="${create ? 'login' : 'create'}" style="border: 0; background: transparent; padding: 0; font-size: 16px; color: #1F1D1A; text-decoration: underline; text-underline-offset: 4px">${create ? 'Log in here' : 'Create an account'}</button></p>
    </div>
  </section>`;
  o.addEventListener('click', (e) => { if (e.target === o) closeSignIn(); });
  o.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSignIn(); });
  if (wasAuto) o.dataset.auto = '1';
  document.body.appendChild(o);
  const f = $(create ? (first ? '#siEmail' : '#siFirst') : '#siEmail'); if (f && matchMedia('(pointer: fine)').matches) f.focus();
}
const siErr = (m) => { const e = $('#siErr'); if (e) { e.textContent = m; e.style.display = 'block'; } };
const authMsg = (e) => ({ 'auth/invalid-credential': 'That email and password don’t match.', 'auth/wrong-password': 'That password isn’t right.', 'auth/user-not-found': 'No account with that email. Try Create account.', 'auth/email-already-in-use': 'That email already has an account. Try Sign in.', 'auth/weak-password': 'Use at least 6 characters for your password.', 'auth/invalid-email': 'That email address doesn’t look right.', 'auth/popup-closed-by-user': 'The Google window was closed before signing in.', 'auth/unauthorized-domain': 'This web address isn’t allowed yet. Add it under Authentication → Settings → Authorised domains.', 'auth/operation-not-allowed': 'This sign-in method isn’t turned on in Firebase yet.', 'auth/network-request-failed': 'No internet connection.' }[e.code] || ('Sign-in didn’t work (' + (e.code || e.message) + ').'));
const KNOWN = 'remain.user';
function isUser() { if (net.user) return true; try { return localStorage.getItem(KNOWN) === '1'; } catch (e) { return false; } }
function setKnown(on) { try { if (on) localStorage.setItem(KNOWN, '1'); else localStorage.removeItem(KNOWN); } catch (e) { /* ignore */ } }
function viewGate() {
  return `<div id="gate" style="min-height: 100vh; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 32px 24px; text-align: center; font-family: Inter, system-ui, sans-serif; background: #F7F5F2; color: #1F1D1A">
    <img src="img/logo-r.png" alt="" width="84" height="84" style="border-radius: 20px">
    <h1 style="margin: 0; font-family: Outfit, sans-serif; font-size: 28px; font-weight: 600">Sign in to continue</h1>
    <p style="margin: 0; max-width: 340px; color: #4A453F; font-size: 16px; line-height: 1.6">Remain is free. Sign in or create an account to open this page and keep your journal and progress safe. Articles in the Library can be read without signing in.</p>
    <button type="button" data-act="signin" data-mode="login" style="min-height: 52px; padding: 0 28px; border-radius: 14px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 16px; font-family: inherit; cursor: pointer">Sign in or create account</button>
    <a href="#library" style="display: inline-flex; align-items: center; min-height: 44px; color: #8A440A; font-weight: 600; text-decoration: none">Read the articles</a>
  </div>`;
}
async function signInGate() {
  const known = new Promise((res) => { net.authKnown = res; });
  startCloud();
  if (!navigator.onLine) return;
  await Promise.race([known, new Promise((res) => setTimeout(() => res('timeout'), 3000))]);
}
function closeSignIn() { const o = $('#signin'); if (!o) return; if (o.dataset.auto) { try { localStorage.setItem('remain.siLater', String(Date.now())); } catch (e) { /* ignore */ } } o.remove(); if (net.gateResolve) { net.gateResolve('closed'); net.gateResolve = null; } }
async function needSignIn(msg, mode) { if (net.user) return true; signInSheet(msg, mode); if (!C) startCloud(); return false; }
function openFriends() {
  if ($('#friendsheet')) return;
  const o = document.createElement('div'); o.id = 'friendsheet';
  o.setAttribute('style', 'position: fixed; inset: 0; z-index: 45; background: rgba(36,33,29,.55); display: flex; align-items: flex-end; justify-content: center');
  const t = iso(today());
  o.innerHTML = `<section role="dialog" aria-modal="true" aria-labelledby="frTitle" style="width: min(100%, 520px); max-height: 92vh; overflow-y: auto; background: #FFFFFF; border-radius: 24px 24px 0 0; padding: 12px 20px 28px; display: flex; flex-direction: column; gap: 14px; font-size: 14px; line-height: 1.5">
    <span aria-hidden="true" style="align-self: center; width: 40px; height: 5px; border-radius: 3px; background: #E1DBD2"></span>
    <div style="display: flex; justify-content: space-between; align-items: center"><h1 id="frTitle" style="font-size: 24px; font-weight: 600">Friends · ${net.friends.length}</h1><button type="button" data-act="frclose" aria-label="Close" style="width: 44px; height: 44px; border-radius: 12px; border: 1px solid #E8E3DC; background: #FFFFFF; display: grid; place-items: center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1F1D1A" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
    ${net.friends.length ? net.friends.map((f) => `<div style="display: flex; align-items: center; gap: 12px"><span aria-hidden="true" style="width: 40px; height: 40px; border-radius: 50%; background: #2B2723; color: #F7F5F2; display: grid; place-items: center; font-weight: 600">${initial(f.name)}</span><span style="flex: 1; display: flex; flex-direction: column"><span style="font-weight: 600">${esc(f.name)}</span><span style="font-size: 12px; color: #6B655D">${f.readOn === t ? 'Read today' : 'Not read yet today'}</span></span><button type="button" data-act="frremove" data-id="${f.uid}" data-name="${esc(f.name)}" style="border: 0; background: transparent; font-size: 13px; color: #6B655D; text-decoration: underline">Remove</button></div>`).join('') : '<span style="color: #6B655D">No friends yet. Share your code, or add a friend’s code below.</span>'}
    <div style="display: flex; flex-direction: column; gap: 6px; padding: 14px; border-radius: 12px; background: #FBEEE2">
      <span style="font-size: 13px; color: #6B4A2C">Your friend code</span>
      <span style="font-family: Outfit, sans-serif; font-size: 26px; font-weight: 700; letter-spacing: .05em; color: #1F1D1A">${esc(S.friendCode || '…')}</span>
      <button type="button" data-act="frshare" style="align-self: flex-start; min-height: 44px; padding: 0 16px; border-radius: 10px; border: 0; background: #1F7A4D; color: #FFFFFF; font-weight: 600; font-size: 14px">Send my invite link</button>
    </div>
    <label for="frCode" style="display: flex; flex-direction: column; gap: 6px; font-weight: 600">Add a friend by their code
      <span style="display: flex; gap: 8px"><input id="frCode" type="text" autocapitalize="characters" placeholder="e.g. NOAH-42" style="flex: 1; min-width: 0; min-height: 48px; padding: 0 14px; border: 1px solid #E1DBD2; border-radius: 12px; background: #FFFFFF; font-size: 15px; font-weight: 400; color: #1F1D1A; text-transform: uppercase"><button type="button" data-act="fradd" style="min-height: 48px; padding: 0 18px; border-radius: 12px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 15px">Add</button></span></label>
  </section>`;
  document.body.appendChild(o);
}
const inviteLink = () => appUrl() + '?friend=' + encodeURIComponent(S.friendCode || '');

/* ---------- Playing with friends ---------- */
const inv = { sel: {}, gameId: null, cap: 4 };
const joinLink = (id) => appUrl() + '?join=' + encodeURIComponent(id);
function viewInvite() {
  const info = gameInfo(gs.gid) || ['quiz', 'Weekly quiz'];
  const t = iso(today());
  const n = Object.keys(inv.sel).filter((k) => inv.sel[k]).length;
  return phoneCol(`<div style="display: flex; align-items: center; gap: 12px">
    <a href="#game/${gs.gid}" aria-label="Back to setup" style="width: 44px; height: 44px; border-radius: 12px; border: 1px solid #E8E3DC; background: #FFFFFF; display: grid; place-items: center; color: #1F1D1A; flex: 0 0 auto"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></a>
    <div style="display: flex; flex-direction: column"><span style="font-size: 12px; color: #6B655D">${esc(info[1])} · ${gs.who === 1 ? 'Live' : 'In your own time'} · ${(isFill(gs.gid) ? FV_LEVELS : LEVELS)[gs.lvl]}</span><h1 style="font-size: 21px; font-weight: 600">Invite friends to play</h1></div>
  </div>
  <div style="display: flex; flex-direction: column; gap: 14px; flex: 1">
    <div style="display: flex; flex-direction: column; gap: 6px">
      <span style="font-weight: 600">Friends</span>
      ${net.friends.length ? net.friends.map((f) => { const on = !!inv.sel[f.uid]; return `<button type="button" role="checkbox" aria-checked="${on}" data-act="invpick" data-id="${f.uid}" style="display:flex;align-items:center;gap:12px;padding:8px 12px;border-radius:12px;cursor:pointer;color:#1F1D1A;font-size:14px;font-family:inherit;${on ? 'border:2px solid #B85C0E;background:#FFFBF6' : 'border:1px solid #E1DBD2;background:#FFFFFF'}">
            <span style="width: 40px; height: 40px; border-radius: 50%; background: #2B2723; color: #F7F5F2; display: grid; place-items: center; font-weight: 600">${initial(f.name)}</span>
            <span style="flex: 1; display: flex; flex-direction: column; text-align: left"><span style="font-weight: 600">${esc(f.name)}</span><span style="font-size: 12px; color: #6B655D">${f.seen && Date.now() - f.seen < 6e5 ? 'Online now' : f.readOn === t ? 'Read today' : 'Last seen ' + (f.seen ? agoText(new Date(new Date(f.seen).setHours(0, 0, 0, 0))) : 'a while ago')}</span></span>
            <span style="width:24px;height:24px;border-radius:7px;display:grid;place-items:center;font-size:14px;font-weight:700;box-sizing:border-box;${on ? 'background:#B85C0E;color:#FFFFFF' : 'border:2px solid #D9D2C8;color:transparent'}">✓</span></button>`; }).join('') : '<span style="font-size: 14px; color: #6B655D">You haven’t added any friends yet. Share your code below, and they’ll appear here once they join.</span>'}
    </div>
    <div style="display: flex; flex-direction: column; gap: 6px; padding: 10px 0; border-top: 1px solid #E8E3DC">
      <span style="font-size: 14px; font-weight: 600">Play with someone new</span>
      <span style="font-size: 13px; color: #6B655D">Get a link and send it to anyone. They sign in free and land in this game. The link stops working once the game starts.</span>
      <div style="display: flex; align-items: center; gap: 8px; font-size: 13px; color: #3A3530">Players, including you ${[2, 3, 4].map((k) => `<button type="button" data-act="invcap" data-id="${k}" style="min-width: 32px; min-height: 30px; border-radius: 999px; font-family: inherit; font-size: 13px; cursor: pointer; ${inv.cap === k ? 'border: 0; background: #2B2723; color: #FFFFFF' : 'border: 1px solid #D9D2C8; background: transparent; color: #3A3530'}">${k}</button>`).join('')}</div>
      <div style="display: flex; align-items: center; gap: 16px"><button type="button" data-act="invlink" style="min-height: 36px; padding: 0 16px; border-radius: 999px; border: 0; background: #1F7A4D; color: #FFFFFF; font-weight: 600; font-size: 14px; font-family: inherit; cursor: pointer">Get a game link</button><a href="#" data-act="frshare" style="font-size: 13px; color: #8A440A">Share my friend code instead</a></div>
    </div>
    <button type="button" data-act="invsend" style="margin-top:auto;min-height:52px;border-radius:14px;border:0;font-weight:700;font-size:16px;font-family:inherit;${n ? 'background:#B85C0E;color:#FFFFFF;cursor:pointer' : 'background:#EDE8E1;color:#8A8178'}">${n ? 'Send invites to ' + n + (n === 1 ? ' friend' : ' friends') : 'Choose friends to invite'}</button>
  </div>`);
}
const gameById = (id) => net.games.find((g) => g.id === id);
const pchip = (st) => 'font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;' + (st === 'joined' || st === 'done' ? 'background:#E3EFE6;color:#2F5F3E' : st === 'not now' ? 'background:#F1EEE9;color:#6B655D' : 'background:#FBEEE2;color:#8A440A');
function playerRows(g, mode) {
  const ids = [g.host, ...g.invited];
  return ids.map((id) => { const p = (g.players || {})[id], name = id === myId() ? 'You' + (id === g.host ? ' (host)' : '') : g.names[id] || 'Friend';
    let st, label;
    if (mode === 'lobby') { st = !p ? 'invited' : p.declined ? 'not now' : 'joined'; label = id === g.host ? 'Ready' : !p ? 'Invited…' : p.declined ? 'Not now' : 'Joined'; }
    else { st = p && p.done ? 'done' : p && p.declined ? 'not now' : 'playing'; label = p && p.done ? 'Done' : p && p.declined ? 'Not now' : !p ? 'Invited' : (p.i || 0) + '/' + g.qs.length; }
    const sub = mode === 'lobby' ? '' : p && p.done ? 'Finished in ' + mmss(p.used || 0) : p && !p.declined ? 'On ' + (g.gid === 'wordhunt' ? 'puzzle ' : isFill(g.gid) ? 'verse ' : 'question ') + Math.min((p.i || 0) + 1, g.qs.length) + ' of ' + g.qs.length : p && p.declined ? 'Not playing this time' : 'Hasn’t joined yet';
    return `<div style="display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid #EDE8E1">
          <span style="width: 40px; height: 40px; border-radius: 50%; background: #2B2723; color: #F7F5F2; display: grid; place-items: center; font-weight: 600">${initial(id === myId() ? (S.profile.name || 'Y') : g.names[id])}</span>
          <span style="flex: 1; display: flex; flex-direction: column"><span style="font-weight: 600">${esc(name)}</span>${sub ? `<span style="font-size: 12px; color: #6B655D">${sub}</span>` : ''}</span>
          ${mode === 'lobby' && g.host === myId() && id !== myId() && p && g.status === 'lobby' ? `<a href="#" data-act="mpremove" data-g="${g.id}" data-id="${id}" style="font-size: 12px; color: #8A440A">Remove</a>` : ''}${mode !== 'lobby' && id !== myId() && !net.friends.some((f) => f.uid === id) ? `<a href="#" data-act="addfr" data-id="${id}" data-n="${esc(g.names[id] || 'Friend')}" style="font-size: 12px; color: #8A440A">Add as friend</a>` : ''}
          <span style="${pchip(st)}">${label}</span></div>`; }).join('');
}
const lob = { open: false, sec: 90 };
// The time on the table is the most recent suggestion. Everyone who has joined must have agreed to it before anyone plays.
function wantOf(g) {
  let best = null;
  activePlayers(g).forEach((u) => { const p = g.players[u]; if (p.want != null && (!best || (p.wantAt || 0) >= best.at)) best = { sec: p.want, by: u, at: p.wantAt || 0 }; });
  return best || { sec: g.limit, by: g.host, at: 0 };
}
const timeReady = (g) => { if (!g.negot) return true; const ac = activePlayers(g), pr = wantOf(g); return ac.length >= 2 && ac.every((u) => g.players[u].want === pr.sec); };
const lockedTime = (g) => g.status === 'live' || activePlayers(g).some((u) => g.players[u].started);
async function sendWant(g, sec) {
  const prev = wantOf(g);
  try { await C.setPlayer(g.id, { want: sec, wantAt: Date.now() }); } catch (e) { toast('Couldn’t send that. Check your connection.'); return; }
  if (sec !== prev.sec) {
    toast('Sent. Waiting for the others to agree.');
    activePlayers(g).filter((u) => u !== myId()).forEach((u) => C.notify(u, { type: 'game', game: g.id, title: (S.profile.name || 'A friend') + ' suggested ' + tName(sec), body: g.title + ': agree to the time or suggest another.' }).catch(() => {}));
  }
}
function timeBlock(g) {
  const pr = wantOf(g), ready = timeReady(g), locked = lockedTime(g), me = (g.players || {})[myId()] || {}, mine = me.want === pr.sec;
  const chip = (u) => { const p = g.players[u], w = p.want; const on = w === pr.sec; return `<span style="display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 14px; padding: 6px 0; border-top: 1px solid #F1EEE9"><span>${esc(u === myId() ? 'You' : g.names[u] || 'Friend')}</span><span style="font-weight: 600; color: ${on ? '#2F5F3E' : '#8A4A12'}">${on ? 'Agreed' : w == null ? 'Not yet' : 'Wants ' + tName(w)}</span></span>`; };
  const pill = 'display: inline-flex; align-items: center; justify-content: center; min-height: 36px; padding: 0 16px; border-radius: 999px; font-size: 14px; font-family: inherit; cursor: pointer;';
  return `<section style="display: flex; flex-direction: column; gap: 6px; padding: 12px 0; border-top: 1px solid #E8E3DC; border-bottom: 1px solid #E8E3DC">
    <div style="display: flex; align-items: baseline; justify-content: space-between"><span style="font-weight: 600">Time for the game</span><span style="font-family: Outfit, sans-serif; font-weight: 700; font-size: 22px">${tName(pr.sec)}</span></div>
    <span style="font-size: 13px; color: #6B655D">${locked ? 'The time is set, the game has started.' : ready ? 'Everyone has agreed.' : (pr.by === myId() ? 'You suggested this. Waiting for the others to agree.' : esc(g.names[pr.by] || 'A friend') + ' suggested this time.')}</span>
    ${activePlayers(g).map(chip).join('')}
    ${locked ? '' : `<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 14px; padding-top: 6px">
      ${mine ? '' : `<button type="button" data-act="agreetime" data-id="${g.id}" style="${pill} border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 600">Agree to ${tName(pr.sec)}</button>`}
      <button type="button" data-act="timeopen" data-id="${g.id}" style="border: 0; background: transparent; padding: 6px 0; font-size: 14px; color: #8A440A; text-decoration: underline; font-family: inherit; cursor: pointer">${lob.open ? 'Cancel' : 'Suggest another time'}</button></div>
    ${lob.open ? `<div style="display: flex; flex-direction: column; gap: 8px; padding-top: 4px"><div style="display: flex; justify-content: space-between"><span style="font-size: 13px; color: #6B655D">Your suggestion</span><strong id="cread">${tName(lob.sec)}</strong></div><input id="ctime" type="range" min="10" max="600" step="5" value="${lob.sec}" aria-label="Suggested time" style="width: 100%; accent-color: #B85C0E"><div><button type="button" data-act="sendtime" data-id="${g.id}" style="${pill} border: 0; background: #2B2723; color: #FFFFFF; font-weight: 600">Send ${'suggestion'}</button></div></div>` : ''}`}
  </section>`;
}
function viewLobby(id) {
  const g = gameById(id);
  if (!g) return phoneCol('<span style="color: #6B655D">Loading the game…</span>');
  const joined = g.invited.filter((u) => g.players && g.players[u] && !g.players[u].declined).length;
  const host = g.host === myId();
  return phoneCol(`<div style="display: flex; align-items: center; gap: 12px">
    <a href="#games" aria-label="Back to games" style="width: 44px; height: 44px; border-radius: 12px; border: 1px solid #E8E3DC; background: #FFFFFF; display: grid; place-items: center; color: #1F1D1A; flex: 0 0 auto"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg></a>
    <div style="display: flex; flex-direction: column"><span style="font-size: 12px; color: #6B655D">${esc(g.title)} · ${g.mode === 'live' ? 'Live' : 'In your own time'} · ${lvlName(g)}</span><h1 style="font-size: 21px; font-weight: 600">${host ? 'Waiting for friends' : g.mode === 'live' || !g.negot ? 'Waiting for ' + esc(g.names[g.host]) + ' to start' : 'Agree on the time'}</h1></div>
  </div>
  <div style="display: flex; flex-direction: column; gap: 12px; flex: 1">
    <span style="color: #3A3530">${host ? (g.open ? 'Share the game link with anyone you’d like to play with.' : 'Invites sent. Friends see them in the app and get a notification.') : (g.mode === 'live' || !g.negot ? 'You’ve joined. The game starts when ' + esc(g.names[g.host]) + ' is ready.' : 'You’ve joined. Agree on the time, then play whenever you like.')}</span>
    ${playerRows(g, 'lobby')}
    ${host && g.open && g.status === 'lobby' ? `<a href="#" data-act="sharejoin" data-id="${g.id}" style="font-size: 14px; color: #8A440A; align-self: flex-start">Share the game link again (${(g.invited || []).length + 1} of ${g.cap || 4} places taken)</a>` : ''}
    <span style="font-size: 13px; color: #6B655D">${joined} of ${g.invited.length} joined. ${host && g.mode === 'live' ? 'Start when everyone has agreed on the time; anyone who joins late can still play.' : ''}</span>
    ${g.negot ? timeBlock(g) : ''}
    ${g.negot && g.mode !== 'live' ? `<div style="margin-top: auto; display: flex; flex-direction: column; gap: 8px">${(timeReady(g) || lockedTime(g)) ? `<button type="button" data-act="mpplay" data-id="${g.id}" style="display: flex; align-items: center; justify-content: center; align-self: flex-start; min-height: 44px; padding: 0 26px; border-radius: 999px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 15px">Play now · ${tName(wantOf(g).sec)}</button>` : '<span style="text-align: center; font-size: 14px; color: #6B655D">You can play as soon as everyone agrees on the time.</span>'}${host ? '<a href="#invite" style="align-self: center; font-size: 14px; color: #8A440A">Invite more friends</a>' : ''}</div>` : ''}
    ${host && !(g.negot && g.mode !== 'live') ? `<div style="margin-top: auto; display: flex; flex-direction: column; gap: 8px">
      <button type="button" data-act="mpstart" data-id="${g.id}" ${g.negot && !timeReady(g) ? 'disabled' : ''} style="align-self: flex-start; display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0 26px; border-radius: 999px; border: 0; background: ${g.negot && !timeReady(g) ? '#EDE8E1' : '#B85C0E'}; color: ${g.negot && !timeReady(g) ? '#8A8178' : '#FFFFFF'}; font-weight: 600; font-size: 15px">${g.negot && !timeReady(g) ? 'Waiting for everyone to agree on the time' : 'Start game'}</button>
      <a href="#invite" style="align-self: flex-start; font-size: 14px; color: #8A440A">Invite more friends</a>
    </div>` : ''}
  </div>`);
}
function playMp(g) {
  const limit = g.negot ? wantOf(g).sec : (g.limit || 0);
  game = { gid: g.gid, mp: g.id, qs: g.qs, note: '', i: 0, picks: [], limit, left: limit, used: 0, started: Date.now(), done: false, flash: null };
  if (isFill(g.gid)) Object.assign(game, { fmode: g.fmode || 0, flvl: g.lvl, slips: 0, okSet: {}, found: {}, total: g.total || fillTotal(g.qs) });
  location.hash = '#play';
}
async function endMp() {
  if (isFill(game.gid)) {
    const g = game; fvFinishNums(g);
    try { await C.setPlayer(g.mp, { done: true, i: g.i, picks: g.picks.map((x) => x || 0), right: g.right, score: g.score, used: g.used, slips: g.slips || 0 }); } catch (e) { toast('Couldn’t send your score. Check your connection.'); }
    location.hash = '#wait/' + g.mp; return;
  }
  const g = game, right = g.qs.filter((q, i) => g.picks[i] === q.right).length;
  const score = right * 1000 + (g.limit ? Math.max(0, g.limit - g.used) * 10 : 0);
  g.right = right; g.score = score;
  try { await C.setPlayer(g.mp, { done: true, i: g.qs.length, picks: g.picks, right, score, used: g.used }); } catch (e) { toast('Couldn’t send your score. Check your connection.'); }
  location.hash = '#wait/' + g.mp;
}
const lvlName = (g) => (isFill(g.gid) ? FV_LEVELS : LEVELS)[g.lvl];
const qTot = (g) => (isFill(g.gid) ? (g.total || 0) : g.qs.length);
const activePlayers = (g) => [g.host, ...g.invited].filter((u) => g.players && g.players[u] && !g.players[u].declined);
const allDone = (g) => activePlayers(g).every((u) => g.players[u].done);
function viewWait(id) {
  const g = gameById(id); if (!g) return phoneCol('<span style="color: #6B655D">Loading…</span>');
  const me = g.players[myId()] || {};
  const waitingOn = activePlayers(g).filter((u) => !g.players[u].done && u !== myId()).map((u) => g.names[u]);
  const done = allDone(g);
  if (done && g.status !== 'done') { C.updateGame(g.id, { status: 'done' }).catch(() => {}); activePlayers(g).filter((u) => u !== myId()).forEach((u) => C.notify(u, { type: 'game', game: g.id, title: 'Results are in', body: g.title + ': everyone has finished. See who won.' }).catch(() => {})); }
  return phoneCol(`<div style="display: flex; align-items: center; justify-content: space-between; gap: 8px"><span style="font-size: 13px; font-weight: 600">Game over</span><span style="font-size: 12px; padding: 3px 10px; border-radius: 999px; background: #E4ECF4; color: #2C4A66; font-weight: 600">${g.mode === 'live' ? 'Live' : 'Own time'} · ${lvlName(g)}</span><span style="font-family: Outfit, sans-serif; font-weight: 700; font-size: 17px">${mmss(me.used || 0)}</span></div>
  <div style="display: flex; flex-direction: column; gap: 14px; flex: 1">
    <section style="background: #24211D; color: #F7F5F2; border-radius: 18px; padding: 22px; display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center">
      <span style="font-size: 12px; text-transform: uppercase; letter-spacing: .12em; color: #F0B878; font-weight: 600">${g.limit && (me.used || 0) >= g.limit ? 'Time’s up' : 'You finished in ' + mmss(me.used || 0)}</span>
      <h1 style="font-size: 24px; font-weight: 700">${done ? 'Everyone has finished!' : 'Waiting for ' + esc(waitingOn.join(', ')) + ' to finish…'}</h1>
      <span style="font-size: 14px; color: #E6DED3">${isFill(g.gid) ? (me.right || 0) + ' of ' + qTot(g) + (g.gid === 'wordhunt' ? ' words found' : ' blanks filled') : (me.picks || []).filter((x) => x != null).length + ' of ' + g.qs.length + ' answered'}. Your score and the answers appear when everyone is done.</span>
    </section>
    ${playerRows(g, 'play')}
    <a href="#winners/${g.id}" style="display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:14px;text-decoration:none;font-weight:700;font-size:16px;margin-top:auto;${done ? 'background:#B85C0E;color:#FFFFFF' : 'background:#EDE8E1;color:#8A8178;pointer-events:none'}">${done ? 'See the winners' : 'Results open when ' + esc(waitingOn[0] || 'everyone') + ' finishes'}</a>
    <a href="#games" style="display: flex; align-items: center; justify-content: center; min-height: 44px; border-radius: 12px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; color: #1F1D1A; text-decoration: none">Back to games</a>
  </div>`);
}
function ranking(g) {
  return activePlayers(g).filter((u) => g.players[u].done).map((u) => ({ uid: u, name: u === myId() ? 'You' : g.names[u], ...g.players[u] })).sort((a, b) => b.score - a.score || a.used - b.used);
}
const MEDALS = { 1: { name: 'Gold', fill: '#E2B33C', ring: '#9A7417', ink: '#2A1E05', block: '#B88A1E', h: 170, delay: .6 }, 2: { name: 'Silver', fill: '#C9CED6', ring: '#7D8590', ink: '#1F2328', block: '#8C939C', h: 125, delay: .3 }, 3: { name: 'Bronze', fill: '#C98A5A', ring: '#7E4E2A', ink: '#2A170A', block: '#94603A', h: 95, delay: 0 } };
function h2hWith(friend) {
  let w = 0, l = 0;
  net.games.forEach((g) => { const a = g.players && g.players[myId()], b = g.players && g.players[friend]; if (a && b && a.done && b.done) { if (a.score > b.score || (a.score === b.score && a.used < b.used)) w++; else if (a.score !== b.score || a.used !== b.used) l++; } });
  return [w, l];
}
let winRun = 0;
function viewWinners(id) {
  const g = gameById(id); if (!g) return phoneCol('<span style="color: #6B655D">Loading…</span>');
  const rk = ranking(g), me = rk.findIndex((r) => r.uid === myId()) + 1, first = rk[0];
  const v = winRun % 2 ? 'B' : 'A';
  const colors = ['#E2B33C', '#C9CED6', '#C98A5A', '#F7F5F2', '#8FB59A', '#7FA3C9'];
  const pieces = Array.from({ length: 44 }, (_, i) => { const w = 6 + (i % 3) * 3, h = i % 2 ? w : w * 1.8; return `<span style="position:absolute;top:0;left:${(i * 41 + 7) % 100}%;width:${w}px;height:${h}px;border-radius:${i % 4 === 0 ? '50%' : '2px'};background:${colors[i % 6]};animation:fall ${2.8 + ((i * 31) % 16) / 10}s ${((i * 47) % 22) / 10}s ease-in 2 both"></span>`; }).join('');
  const P = (r, rank) => { if (!r) return '<div></div>'; const m = MEDALS[rank], you = r.uid === myId();
    return `<div style="display: flex; flex-direction: column; align-items: center; gap: 8px">
          <div class="pop" style="position:relative;display:flex;flex-direction:column;align-items:center;animation-delay:${m.delay + .5}s">
            <span style="width:${rank === 1 ? 64 : 52}px;height:${rank === 1 ? 64 : 52}px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:${rank === 1 ? 22 : 18}px;${you ? 'background:#F0B878;color:#2A1E14' : 'background:#F7F5F2;color:#24211D'};box-shadow:0 0 0 3px ${m.fill}">${you ? 'You' : initial(r.name)}</span>
            <span style="position:relative;margin-top:-12px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:13px;background:${m.fill};color:${m.ink};box-shadow:inset 0 0 0 3px ${m.ring}"><svg width="16" height="11" viewBox="0 0 14 10" aria-hidden="true" style="position: absolute; top: -10px; left: 50%; transform: translateX(-50%)"><path d="M1 0h4l2 5 2-5h4l-4 10H5Z" fill="${m.ring}"></path></svg>${rank}</span>
          </div>
          <span style="font-weight: 700; font-size: 15px">${esc(r.name)}</span>
          <span style="font-size: 12px; color: #CFC8BE; font-variant-numeric: tabular-nums">${r.score.toLocaleString('en-GB')}</span>
          <div style="width:100%;height:${m.h}px;border-radius:12px 12px 0 0;background:${m.block};display:flex;align-items:flex-start;justify-content:center;padding-top:12px;box-sizing:border-box;transform-origin:bottom;animation:rise${v} .7s ${m.delay}s cubic-bezier(.2,.8,.3,1) both"><span style="font-family: Outfit, sans-serif; font-weight: 800; font-size: 13px; letter-spacing: .1em; text-transform: uppercase; color: ${m.ink}">${m.name}</span></div>
        </div>`; };
  const second = rk[1], third = rk[2];
  let line = '';
  if (me === 1 && second) line = second.right === first.right ? `${esc(second.name)} also got ${second.right} right, but you finished ${Math.max(1, second.used - first.used)} seconds faster.` : `You got ${first.right} right, ${first.right - second.right} more than ${esc(second.name)}.`;
  else if (me > 1) line = `You came ${['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth'][me] || me + 'th'} with ${rk[me - 1].right} of ${qTot(g)}. ${esc(first.name)} won with ${first.right}.`;
  if (first && first.uid !== myId()) { const [w, l] = h2hWith(first.uid); line += ` You’ve won ${w} and lost ${l} against ${esc(first.name)} so far.`; }
  else if (second) { const [w, l] = h2hWith(second.uid); line += w === 1 && l > 0 ? ` That’s your first win against ${esc(second.name)} in ${w + l} games.` : ` You’ve now won ${w} of ${w + l} against ${esc(second.name)}.`; }
  return `<div style="min-height: 100vh; background: #1E1B18; display: flex; justify-content: center"><div style="width: min(100%, 480px); min-height: 100vh; box-sizing: border-box; position: relative; overflow: hidden; font-family: Inter, system-ui, sans-serif; color: #F7F5F2; font-size: 14px; line-height: 1.5">
  <div aria-hidden="true" class="confetti-wrap" style="position: absolute; inset: 0; pointer-events: none; z-index: 3">${pieces}</div>
  <div style="position: relative; z-index: 2; min-height: 100vh; box-sizing: border-box; padding: 40px 20px 24px; display: flex; flex-direction: column; gap: 14px">
    <div style="display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center">
      <span style="font-size: 12px; text-transform: uppercase; letter-spacing: .14em; color: #F0B878; font-weight: 600">${esc(g.title)} · ${esc(g.scopeLabel || '')}</span>
      <h1 style="font-size: 34px; font-weight: 800; line-height: 1.1">${me === 1 ? 'You win! 🥇' : esc(first ? first.name : '') + ' wins!'}</h1>
      <span style="font-size: 15px; color: #E6DED3">${me === 1 ? `Gold with ${first.right} out of ${qTot(g)}${second && first.used <= second.used ? ', and the fastest finish: ' + mmss(first.used) : ''}` : me ? (MEDALS[me] ? MEDALS[me].name + ' for you with ' : 'You got ') + rk[me - 1].right + ' out of ' + qTot(g) : ''}</span>
    </div>
    <div style="flex: 1; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; align-items: end; padding-top: 10px">${P(second, 2)}${P(first, 1)}${P(third, 3)}</div>
    ${rk.slice(3).map((r, i) => `<div style="display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 14px; background: #2B2723"><span style="flex: 0 0 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; font-weight: 700; color: #CFC8BE; border: 1px solid #4A443D">${i + 4}</span><span style="flex: 1; font-weight: 600">${esc(r.name)}</span><span style="font-size: 13px; color: #CFC8BE">${r.right}/${qTot(g)} · ${r.score.toLocaleString('en-GB')}</span></div>`).join('')}
    <div style="padding: 14px 16px; border-radius: 14px; background: #3B2A1E; display: flex; flex-direction: column; gap: 2px">
      <span style="font-weight: 700; color: #F0B878">${me === 1 ? 'Well done' : 'Good game'}${S.profile.name ? ', ' + esc(S.profile.name) : ''}!</span>
      <span style="font-size: 14px; color: #F3E9DC">${line}</span>
    </div>
    <div style="display: flex; flex-direction: column; gap: 8px">
      <a href="#mpresults/${g.id}" style="display: flex; align-items: center; justify-content: center; min-height: 52px; border-radius: 14px; background: #F0B878; color: #2A1E14; text-decoration: none; font-weight: 800; font-size: 16px">See all answers</a>
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
        <button type="button" data-act="rematch" data-id="${g.id}" style="min-height: 44px; border-radius: 12px; border: 1px solid #5A524A; background: transparent; color: #F7F5F2; font-size: 14px">Rematch</button>
        <button type="button" data-act="celebagain" style="min-height: 44px; border-radius: 12px; border: 1px solid #5A524A; background: transparent; color: #F7F5F2; font-size: 14px">Celebrate again</button>
      </div>
    </div>
  </div></div></div>`;
}
function viewFillMpResults(g) {
  const rk = ranking(g), mine = g.players[myId()] || { picks: [] };
  return phoneCol(`<section style="background: #24211D; color: #F7F5F2; border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 12px">
    <div style="display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center"><span style="font-size: 12px; text-transform: uppercase; letter-spacing: .12em; color: #F0B878; font-weight: 600">${esc(g.title)} · ${FV_LEVELS[g.lvl]}${g.gid === 'fillverse' ? ' · ' + (g.fmode ? 'Letters' : 'Words') : ''} · ${g.limit ? mmss(wantOf(g).sec) : 'no timer'}</span><h1 style="font-size: 24px; font-weight: 700">${rk.length ? (rk[0].uid === myId() ? 'You win!' : esc(rk[0].name) + ' wins!') : 'Results'}</h1></div>
    ${rk.map((r, i) => `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;font-size:15px;${r.uid === myId() ? 'background:#3B352F' : ''}"><span style="flex: 0 0 24px; font-weight: 700">${i + 1}</span><span style="flex: 1">${esc(r.name)}</span><span style="font-size: 12px; color: #CFC8BE">${r.right}/${qTot(g)} · ${r.slips || 0} slips · ${mmss(r.used || 0)}</span><strong style="font-variant-numeric: tabular-nums">${r.score}</strong></div>`).join('')}
    <span style="font-size: 13px; color: #CFC8BE; text-align: center">${g.gid === 'wordhunt' ? 'Score = 100 per word, plus a bonus for time left if you find them all' : 'Score = 100 per blank, minus 30 per slip, plus a bonus for time left if you finish'}</span>
  </section>
  <section style="display: flex; flex-direction: column; gap: 10px"><h2 style="font-size: 17px; font-weight: 600">${g.gid === 'wordhunt' ? 'The words' : 'The verses'}</h2>
    ${fillDetail(g, mine.picks || [], 'you filled')}
  </section>
  <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto">
    <button type="button" data-act="rematch" data-id="${g.id}" style="min-height: 44px; padding: 0 22px; border-radius: 12px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 15px">Rematch</button>
    <a href="#games" style="display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0 18px; border-radius: 12px; border: 1px solid #D9D2C8; background: #FFFFFF; color: #1F1D1A; text-decoration: none; font-size: 15px">Back to games</a>
  </div>`);
}
function viewMpResults(id) {
  const g = gameById(id); if (!g) return phoneCol('<span style="color: #6B655D">Loading…</span>');
  if (isFill(g.gid)) return viewFillMpResults(g);
  const rk = ranking(g), mine = g.players[myId()] || { picks: [] };
  const medal = (r) => MEDALS[r] ? `<span aria-label="${MEDALS[r].name} medal, place ${r}" style="position:relative;flex:0 0 32px;height:32px;margin-top:8px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:14px;background:${MEDALS[r].fill};color:${MEDALS[r].ink};box-shadow:inset 0 0 0 3px ${MEDALS[r].ring}"><svg width="14" height="10" viewBox="0 0 14 10" aria-hidden="true" style="position:absolute;top:-9px;left:9px"><path d="M1 0h4l2 5 2-5h4l-4 10H5Z" fill="${MEDALS[r].ring}"></path></svg>${r}</span>` : `<span style="flex:0 0 32px;height:32px;display:grid;place-items:center;font-weight:700;color:#CFC8BE">${r}</span>`;
  const title = rk.length ? (rk[0].uid === myId() ? 'You win gold!' : esc(rk[0].name) + ' wins gold!') + (rk[1] ? ' ' + (rk[1].uid === myId() ? 'You take' : esc(rk[1].name) + ' takes') + ' silver' : '') : 'Results';
  const others = activePlayers(g).filter((u) => u !== myId());
  const ok = 'font-size:13px;font-weight:600;color:#2F5F3E', bad = 'font-size:13px;font-weight:600;color:#9A3412';
  const right = g.qs.filter((q, i) => mine.picks[i] === q.right).length;
  return phoneCol(`<section style="background: #24211D; color: #F7F5F2; border-radius: 20px; padding: 20px; display: flex; flex-direction: column; gap: 12px">
    <div style="display: flex; flex-direction: column; align-items: center; gap: 4px; text-align: center"><span style="font-size: 12px; text-transform: uppercase; letter-spacing: .12em; color: #F0B878; font-weight: 600">${esc(g.title)} · ${qTot(g)} questions · ${g.limit ? mmss(g.limit) : 'no timer'}</span><h1 style="font-size: 26px; font-weight: 700">${title}</h1></div>
    ${rk.map((r, i) => `<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;font-size:15px;${r.uid === myId() ? 'background:#3B352F' : ''}">${medal(i + 1)}<span style="flex: 1">${esc(r.name)}</span><span style="font-size: 12px; color: #CFC8BE">${r.right}/${qTot(g)} · ${mmss(r.used)}</span><span style="font-weight: 700; min-width: 56px; text-align: right; font-variant-numeric: tabular-nums">${r.score.toLocaleString('en-GB')}</span></div>`).join('')}
    <span style="font-size: 13px; color: #CFC8BE; text-align: center">Score = correct answers, with a bonus for time left</span>
  </section>
  ${others.length ? `<section style="background: #FFFFFF; border: 1px solid #E8E3DC; border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 10px">
    <div style="display: flex; justify-content: space-between; align-items: baseline"><h2 style="font-size: 17px; font-weight: 600">Head to head</h2><span style="font-size: 12px; color: #6B655D">All games together</span></div>
    ${others.map((u) => { const [w, l] = h2hWith(u); return `<div style="display: flex; flex-direction: column; gap: 4px"><div style="display: flex; justify-content: space-between; font-size: 14px"><span style="font-weight: 600">You vs ${esc(g.names[u])}</span><span style="font-variant-numeric: tabular-nums"><strong>${w}</strong> won · ${l} lost</span></div><div style="display: flex; height: 8px; border-radius: 4px; overflow: hidden; background: #E1DBD2"><span style="display:block;height:100%;background:#B85C0E;width:${w + l ? Math.round(w / (w + l) * 100) : 0}%"></span></div></div>`; }).join('')}
  </section>` : ''}
  <section style="display: flex; flex-direction: column; gap: 10px">
    <div style="display: flex; justify-content: space-between; align-items: baseline"><h2 style="font-size: 18px; font-weight: 600">Your answers</h2><span style="font-size: 13px; font-weight: 600; color: #2F5F3E">${right} of ${qTot(g)} right</span></div>
    ${g.qs.map((q, i) => { const pk = mine.picks[i], r2 = pk === q.right; return `<article style="background:#FFFFFF;border-radius:16px;padding:14px 16px;display:flex;flex-direction:column;gap:6px;${r2 ? 'border:1px solid #E8E3DC' : 'border:2px solid #F0C9B4'}">
        <span style="font-size: 12px; font-weight: 600; color: #6B655D">Question ${i + 1}</span><span style="font-weight: 600">${esc(q.q)}</span>
        <span style="${r2 ? ok : bad}">${r2 ? '✓ You said: ' : '✗ You said: '}${esc(pk == null ? 'No answer' : q.opts[pk])}</span>
        ${r2 ? '' : `<span style="font-size: 13px; font-weight: 600; color: #2F5F3E">✓ Answer: ${esc(q.opts[q.right])}</span>`}
        <span style="font-size: 14px; color: #3A3530">${esc(q.why)}</span>
        <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center"><span style="font-size: 12px; color: #6B655D">Found in</span><a href="${outsideLinks(q.ref.split(';')[0], S.profile.outside).gateway}" target="_blank" rel="noopener" style="font-size: 13px; font-weight: 600; padding: 5px 10px; border-radius: 999px; background: #F2F7F3; border: 1px solid #CFE2D4; color: #2F5F3E; text-decoration: none">${esc(pretty(q.ref))}</a></div></article>`; }).join('')}
  </section>
  <div style="display: flex; flex-direction: column; gap: 8px">
    <button type="button" data-act="rematch" data-id="${g.id}" style="display: flex; align-items: center; justify-content: center; min-height: 52px; border-radius: 14px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 700; font-size: 16px">Rematch</button>
    <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
      <button type="button" data-act="mpshare" data-id="${g.id}" style="min-height: 44px; border-radius: 12px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; color: #1F1D1A">Share results</button>
      <a href="#games" style="display: flex; align-items: center; justify-content: center; min-height: 44px; border-radius: 12px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; color: #1F1D1A; text-decoration: none">Back to games</a>
    </div>
  </div>`);
}
function gameBanners() {
  if (!net.user) return '';
  const pend = net.games.filter(isInvitePending).slice(0, 3);
  const mine = net.games.filter((g) => g.status !== 'done' && g.players && g.players[myId()] && !g.players[myId()].declined && Date.now() - g.createdAt < 3 * 864e5).slice(0, 3);
  const doneRecent = net.games.filter((g) => g.players && g.players[myId()] && g.players[myId()].done && allDone(g) && Date.now() - g.createdAt < 864e5).slice(0, 2);
  const rows = pend.map((g) => { const waiting = activePlayers(g).length;
    return `<section style="background: #24211D; color: #F7F5F2; border-radius: 18px; padding: 20px 24px; display: flex; flex-wrap: wrap; gap: 16px; align-items: center; justify-content: space-between">
    <div style="display: flex; align-items: center; gap: 14px; flex: 1 1 360px; min-width: 0">
      <span aria-hidden="true" style="flex: 0 0 48px; height: 48px; border-radius: 50%; background: #F0B878; color: #2A1E14; display: grid; place-items: center; font-weight: 700; font-size: 18px">${initial(g.names[g.host])}</span>
      <div style="display: flex; flex-direction: column; min-width: 0"><span style="font-weight: 600">${esc(g.names[g.host])} invited you to play ${esc(g.title)}</span><span style="font-size: 14px; color: #CFC8BE">${g.mode === 'live' ? 'Live' : 'In your own time'} · ${esc(g.scopeLabel || '')} · ${lvlName(g)} · ${waiting} ${waiting === 1 ? 'friend' : 'friends'} waiting</span></div>
    </div>
    <div style="display: flex; gap: 10px"><button type="button" data-act="declinegame" data-id="${g.id}" style="min-height: 44px; padding: 0 18px; border-radius: 10px; border: 1px solid #5A524A; background: transparent; color: #F7F5F2; font-size: 14px">Not now</button><button type="button" data-act="joingame" data-id="${g.id}" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 22px; border-radius: 10px; border: 0; background: #F0B878; color: #2A1E14; font-weight: 700; font-size: 14px">Join</button></div>
  </section>`; });
  const cont = mine.filter((g) => !doneRecent.includes(g)).map((g) => { const me = g.players[myId()]; const to = me.done ? '#wait/' + g.id : g.status === 'lobby' ? '#lobby/' + g.id : null;
    return `<div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; padding: 14px 18px; border-radius: 14px; background: #FFFFFF; border: 1px solid #E8E3DC"><span style="display: flex; flex-direction: column"><span style="font-weight: 600">${esc(g.title)} with ${esc([g.host, ...g.invited].filter((u) => u !== myId()).map((u) => g.names[u]).join(', '))}</span><span style="font-size: 13px; color: #6B655D">${me.done ? 'You\u2019ve finished · waiting for others' : g.status === 'lobby' ? 'Waiting to start' : 'Your turn to play'}</span></span>${to ? `<button type="button" data-act="opengame" data-to="${to}" style="min-height: 40px; padding: 0 16px; border-radius: 10px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; color: #1F1D1A">Open</button>` : `<button type="button" data-act="joingame" data-id="${g.id}" style="min-height: 40px; padding: 0 16px; border-radius: 10px; border: 0; background: #B85C0E; color: #FFFFFF; font-size: 14px; font-weight: 600">Play</button>`}</div>`; });
  const fin = doneRecent.map((g) => `<div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; padding: 14px 18px; border-radius: 14px; background: #FBEEE2"><span style="font-weight: 600">${esc(g.title)}: everyone has finished</span><button type="button" data-act="opengame" data-to="#winners/${g.id}" style="min-height: 40px; padding: 0 16px; border-radius: 10px; border: 0; background: #B85C0E; color: #FFFFFF; font-size: 14px; font-weight: 600">See the winners</button></div>`);
  const all = rows.concat(cont, fin);
  return all.length ? `<div id="banners" style="display: flex; flex-direction: column; gap: 12px">${all.join('')}</div>` : '';
}
async function sendInvites(asLink) {
  const ids = asLink ? [] : Object.keys(inv.sel).filter((k) => inv.sel[k]); if (!asLink && !ids.length) return;
  const { qs } = await buildQuestions(); if (!qs.length) { toast('No questions here yet. Try The whole Bible.'); return; }
  const counts = [5, 10, 15, 20];
  const limit = gs.tno ? 0 : gs.tsec;
  const names = { [myId()]: S.profile.name || 'Friend' }; ids.forEach((u) => { const f = net.friends.find((x) => x.uid === u); names[u] = f ? f.name : 'Friend'; });
  const cw = WEEKS[weekOfN(curN())];
  const g = { gid: gs.gid, title: gameInfo(gs.gid)[1], lvl: gs.lvl, limit, mode: gs.who === 1 ? 'live' : 'async', scopeLabel: ['This week: ' + shortTitle(cw), 'Everything read so far', 'The whole Bible'][gs.scope], invited: ids, names, qs: isFill(gs.gid) ? qs : qs.map((q) => ({ q: q.q, opts: q.opts, right: q.right, why: q.why, ref: q.ref, g: q.g })), status: 'lobby', negot: true, ...(asLink ? { open: true, cap: inv.cap } : {}), ...(isFill(gs.gid) ? { fmode: gs.fmode, total: fillTotal(qs) } : {}), players: { [myId()]: { joined: true, i: 0, picks: [], done: false, want: limit, wantAt: Date.now() } } };
  try {
    const id = await C.createGame(g); inv.gameId = id; inv.sel = {};
    if (asLink) { shareTextOut('Remain', (S.profile.name || 'A friend') + ' invited you to play ' + g.title + ' on Remain (Bible study, free). Tap to join: ' + joinLink(id)); location.hash = '#lobby/' + id; return; }
    ids.forEach((u) => C.notify(u, { type: 'game', game: id, title: (S.profile.name || 'A friend') + ' invited you to play', body: g.title + ' · ' + (g.mode === 'live' ? 'Live' : 'Play in your own time') + ' · ' + tName(limit) + ' suggested' }).catch(() => {}));
    location.hash = '#lobby/' + id;
  } catch (e) { toast('Couldn’t send invites: ' + (e.code || e.message)); }
}

/* ---------- screens for later stages ---------- */
function viewSoon(title, text, icon) {
  return page(`${topbar(1000)}
<main style="max-width: 1000px; margin: 0 auto; box-sizing: border-box; padding: 28px clamp(16px, 3vw, 40px) 56px; display: flex; flex-direction: column; gap: 22px">
  <h1 style="font-size: 36px; font-weight: 600">${title}</h1>
  <section style="${card(10)}"><span style="width: 48px; height: 48px; border-radius: 12px; background: #FBEEE2; color: #8A440A; display: grid; place-items: center">${ico(icon, 24)}</span><span style="font-weight: 600">${text}</span><span style="font-size: 14px; color: #6B655D">This screen is designed and is being built next.</span><a href="#home" style="align-self: flex-start; min-height: 44px; padding: 0 18px; border-radius: 10px; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 14px; display: inline-flex; align-items: center; text-decoration: none">Back to today</a></section>
</main>`);
}

/* ---------- celebration ---------- */
function celebrate(n) {
  const d = DAYS[n - 1], w = d.week, f = firstNOfWeek(d.wi);
  const weekDone = w.days.every((x, i) => isDone(f + i));
  if (!weekDone || S.celebrated[w.id]) return;
  S.celebrated[w.id] = iso(today()); save(true);
  const next = WEEKS[d.wi + 1];
  const lastOfMs = !next || next.milestone !== w.milestone;
  const mi = milestoneIndex(w.milestone);
  const daysIn = lastOfMs ? milestoneDays(w.milestone) : DAYS.filter((x) => x.wi === d.wi);
  const chapters = new Set(); daysIn.forEach((x) => parseRef(x.day.ref).forEach((s) => { for (let c = s.c1; c <= s.c2; c++) chapters.add(s.b + ':' + c); }));
  const colors = ['#F0B878', '#E07B5F', '#8FB59A', '#7FA3C9', '#D8C46A', '#F7F5F2'];
  const pieces = Array.from({ length: 40 }, (_, i) => { const wd = 6 + (i % 3) * 3, ht = i % 2 ? wd : wd * 1.8; return `<span class="confetti-piece" style="position:absolute;top:0;left:${(i * 37 + 11) % 100}%;width:${wd}px;height:${ht}px;border-radius:${i % 4 === 0 ? '50%' : '2px'};background:${colors[i % 6]};animation:fall ${2.6 + ((i * 29) % 18) / 10}s ${((i * 53) % 25) / 10}s ease-in 2 both"></span>`; }).join('');
  const o = document.createElement('div');
  o.id = 'celebrate';
  o.setAttribute('style', 'position: fixed; inset: 0; z-index: 50; background: #24211D; overflow: auto');
  const nextMs = MILESTONES[mi + 1];
  o.innerHTML = `<div aria-hidden="true" style="position: fixed; inset: 0; pointer-events: none; z-index: 1; overflow: hidden">${pieces}</div>
  <div role="dialog" aria-modal="true" aria-labelledby="celebTitle" style="position: relative; z-index: 2; min-height: 100%; max-width: 440px; margin: 0 auto; box-sizing: border-box; padding: 56px 24px 28px; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 16px; font-family: Inter, system-ui, sans-serif; color: #F7F5F2; font-size: 14px; line-height: 1.5">
    <div class="pop" style="width: 112px; height: 112px; border-radius: 50%; background: #F0B878; display: grid; place-items: center; box-shadow: 0 0 0 10px rgba(240,184,120,.18), 0 0 0 22px rgba(240,184,120,.08)">
      <svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="#3B2A1E" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0Z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>
    </div>
    <span style="font-size: 12px; text-transform: uppercase; letter-spacing: .14em; color: #F0B878; font-weight: 600">${lastOfMs ? 'Milestone ' + (mi + 1) + ' of ' + MILESTONES.length + ' reached' : weekLabel(d.wi) + ' complete'}</span>
    <h1 id="celebTitle" style="font-size: 34px; font-weight: 700; line-height: 1.1">${esc(lastOfMs ? w.milestone : shortTitle(w))}</h1>
    <p style="margin: 0; font-size: 16px; color: #E6DED3; max-width: 320px">Well done${S.profile.name ? ', ' + esc(S.profile.name) : ''}. You've read ${esc(lastOfMs ? MILESTONES[mi][1].split(' · ').pop() : refsSummary(w))}${lastOfMs ? '' : ' this week'}.</p>
    <div style="width: 100%; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px">
      <div style="display: flex; flex-direction: column; padding: 12px 6px; border-radius: 12px; background: #322E29"><span style="font-family: Outfit, sans-serif; font-size: 22px; font-weight: 700">${chapters.size}</span><span style="font-size: 11px; color: #CFC8BE">${chapters.size === 1 ? 'chapter' : 'chapters'}</span></div>
      <div style="display: flex; flex-direction: column; padding: 12px 6px; border-radius: 12px; background: #322E29"><span style="font-family: Outfit, sans-serif; font-size: 22px; font-weight: 700">${verseLearnedCount()}</span><span style="font-size: 11px; color: #CFC8BE">verses learned</span></div>
      <div style="display: flex; flex-direction: column; padding: 12px 6px; border-radius: 12px; background: #322E29"><span style="font-family: Outfit, sans-serif; font-size: 22px; font-weight: 700">${fastsKeptCount()}</span><span style="font-size: 11px; color: #CFC8BE">fasts kept</span></div>
    </div>
    <div style="width: 100%; box-sizing: border-box; padding: 14px 16px; border-radius: 14px; background: #3B2A1E; text-align: left; display: flex; flex-direction: column; gap: 4px">
      <span style="font-size: 12px; font-weight: 600; color: #F0B878">What it showed you about God</span>
      <span style="font-size: 14px; color: #F3E9DC">${esc(w.summary ? w.summary.text : w.question)}</span>
    </div>
    <p style="margin: 0; font-family: Literata, Georgia, serif; font-style: italic; font-size: 15px; color: #E6DED3">“He who began a good work in you will carry it on to completion.” <span style="font-style: normal; font-family: Inter, sans-serif; font-size: 12px; color: #CFC8BE">Philippians 1:6</span></p>
    <div style="margin-top: auto; width: 100%; display: flex; flex-direction: column; gap: 10px">
      ${next ? `<a href="#week/${d.wi + 1}" data-act="closecelebrate" style="display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 52px; border-radius: 14px; background: #F0B878; color: #2A1E14; text-decoration: none; font-weight: 700; font-size: 16px">Next: ${esc(lastOfMs && nextMs ? nextMs[0] : shortTitle(next))} →</a>` : ''}
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px">
        <button type="button" data-act="celebshare" data-title="${esc(lastOfMs ? w.milestone : shortTitle(w))}" style="min-height: 44px; border-radius: 12px; border: 1px solid #5A524A; background: transparent; color: #F7F5F2; font-size: 14px">Share</button>
        <button type="button" data-act="closecelebrate" style="min-height: 44px; border-radius: 12px; border: 1px solid #5A524A; background: transparent; color: #F7F5F2; font-size: 14px">Close</button>
      </div>
    </div>
  </div>`;
  document.body.appendChild(o);
}

/* ---------- router ---------- */
function route() {
  const h = location.hash.slice(1) || 'home';
  const [r, a, b] = h.split('/');
  const prevR = prevRoute; prevRoute = r;
  if (r !== 'lib' && readSt) { clearTimeout(readSt.timer); readSt = null; }
  document.body.classList.toggle('side-off', !!S.sideOff);
  applyTheme();
  clearInterval(heroTimer);
  { // hymn music plays through a game (play, stage pop-ups, results) and stops when the player leaves it
    const inGame = (r === 'play' || r === 'results') && game && !game.net;
    let mb = document.getElementById('mbtn');
    if (inGame) {
      musicStart();
      if (!mb) { mb = document.createElement('button'); mb.id = 'mbtn'; mb.type = 'button'; mb.onclick = () => { musicToggle(); mb.textContent = musicMuted() ? '♪̸' : '♪'; mb.style.opacity = musicMuted() ? '.5' : '1'; }; document.body.appendChild(mb); }
      mb.textContent = musicMuted() ? '♪̸' : '♪'; mb.style.opacity = musicMuted() ? '.5' : '1';
    } else { musicStop(); if (mb) mb.remove(); }
  }
  if (!isUser() && !(r === 'lib' && a) && r !== 'library') { goAfter = location.hash && location.hash !== '#' ? location.hash : null; app().innerHTML = viewGate(); window.scrollTo(0, 0); setTimeout(() => { if ($('#gate') && !$('#signin')) needSignIn('Sign in to continue.', 'login'); }, 300); return; }
  if (!isUser() && r === 'lib' && a) { app().innerHTML = viewArticle(a); window.scrollTo(0, 0); fillVerses(); loadLibCounts(); armJoin(a); armRead(a); return; }
  if (!isUser() && r === 'library') { app().innerHTML = viewLibrary(); window.scrollTo(0, 0); loadLibCounts(); return; }
  if (!S.onboarded) { app().innerHTML = viewSetup(); window.scrollTo(0, 0); return; }
  buildPlan();
  { const lp = r === 'rday' && rPlan(a) ? (rSet(rPlan(a)) === PRIN ? 'prin' : 'roots') : (r === 'day' || r === 'plan') ? 'story' : null; if (lp && S.lastPlan !== lp) { S.lastPlan = lp; save(true); } }
  let html, after = null;
  const fastHome = (r === 'home' || r === '') && isFastDay(today()) && todayN() >= 1;
  if (r === 'day') { const n = Math.min(Math.max(+a || curN(), 1), DAYS.length); html = viewDay(n); after = () => { fillPassage(n); updateWa(); if (b) setTimeout(() => { const t = $('#' + b); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); }; }
  else if (r === 'week') html = viewWeek(+a || 0);
  else if (r === 'plan') html = viewPlan();
  else if (r === 'journal') html = viewJournal();
  else if (r === 'prayers') html = viewPrayers(a);
  else if (r === 'myverses') html = viewMyVerses();
  else if (r === 'verse') { html = viewVerse(a == null || a === '' ? null : String(a).startsWith('my:') ? a : +a, b); after = () => { fillPractice(); mvLink(); }; }
  else if (r === 'settings') { html = viewSettings(); if (a) after = () => { const t = $('#' + a); if (t) t.scrollIntoView({ block: 'start' }); }; }
  else if (r === 'fast' || fastHome) html = viewFast();
  else if (r === 'map') html = viewMap();
  else if (r === 'progress') html = viewProgress();
  else if (r === 'goals') html = viewGoals();
  else if (r === 'plans') { html = viewPlans(); after = () => { if (C && C.joinPlan && net.user) C.joinPlan('story'); loadPlanCounts(); }; }
  else if (r === 'library') { html = viewLibrary(); after = loadLibCounts; }
  else if (r === 'lib') { html = viewArticle(a); after = () => { fillVerses(); loadLibCounts(); armJoin(a); armRead(a); }; }
  else if (r === 'roots') html = viewRoots();
  else if (r === 'prin') html = viewRoots(PRIN);
  else if (r === 'root') html = viewRoot(a);
  else if (r === 'rday') { html = viewRDay(a, +b); after = fillRDay; }
  else if (r === 'games') { html = viewGames(); after = focusCars; }
  else if (r === 'game') { if (prevR !== 'game') newGameBg(); if (prevR === 'games' || prevR === '') { gs.hfree = false; gs.sfree = false; gs.hbook = null; } html = viewGameSetup(a); }
  else if (r === 'play') { html = viewPlay(); after = () => { if (game && !game.done) tickGame(); }; }
  else if (r === 'results') html = viewResults();
  else if (r === 'invite') html = viewInvite();
  else if (r === 'lobby') html = viewLobby(a);
  else if (r === 'wait') html = viewWait(a);
  else if (r === 'winners') html = viewWinners(a);
  else if (r === 'mpresults') html = viewMpResults(a);
  else { html = (isPhone() ? viewHomePhone() : viewHome()) + welcomeSheet(); after = startHero; }
  const NAVCUR = { library: 'library', lib: 'library', plans: 'plans', roots: 'plans', prin: 'plans', root: 'plans', rday: 'plans', '': 'home', home: 'home', today: 'home', plan: 'plans', journal: 'journal', verse: 'verse', progress: 'progress', prayers: 'prayers', fast: 'fast', goals: 'goals', games: 'games', map: 'map', settings: 'settings', week: 'plans' };
  const showNav = isPhone() && r in NAVCUR && !(r === 'verse' && a != null && a !== '') && !html.includes('class="phone-nav"');
  app().innerHTML = html + (showNav ? phoneNav(NAVCUR[r]) + '<div aria-hidden="true" style="height: 92px"></div>' : '');
  if (!b || r !== 'day') window.scrollTo(0, 0);
  document.querySelectorAll('#relrow > a:not(.xp), .hrow > a, button[data-act="openweek"]').forEach((el) => el.classList.add('hcard'));
  if (after) after();
  pauseUI(r);
  fillComm();
  fillVerses(); fillMins();
  if (S.onboarded && !$('#celebrate')) checkGoals();
}
/* ---------- Roots: ten short stages in order (separate from the year plan) ---------- */
let ROOTS = null, PRIN = null;
const tk = () => (S.tracks = S.tracks || { days: {}, started: {} });
/* Strict order: Roots 1-10, then Principles 1-6. A plan opens when the one before is finished or skipped. Anything already begun stays open. */
const pOrder = () => [...(ROOTS ? ROOTS.plans : []), ...(PRIN ? PRIN.plans : [])];
const pSkipped = (id) => !!((tk().skip || {})[id]);
const pFinished = (p) => rCount(p) === p.days.length || pSkipped(p.id);
function pOpen(p) {
  const all = pOrder(), i = all.indexOf(p);
  if (i <= 0) return true;
  if (rCount(p) > 0 || pSkipped(p.id)) return true;
  if (all.slice(i + 1).some((q) => rCount(q) > 0 || pSkipped(q.id))) return true;
  return pFinished(all[i - 1]);
}
const pDayOpen = (p, k) => { const f = p.days.findIndex((_, j) => !rDone(p.id, j + 1)); return f < 0 || k <= f + 1 || rDone(p.id, k); };
const LOCK_ICO = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-2px"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
function nextStep() { const all = pOrder(); const p = all.find((q) => !pFinished(q)); return p ? { p, k: rNext(p) || 1 } : null; }
const storyOpen = () => !pOrder().length || pOrder().every(pFinished) || Object.values(S.days || {}).some((r) => r && (r.done || (r.answers || []).some((x) => (x || '').trim()))) || !!(S.profile && S.profile.storyOpen);
const pStart = (id) => (tk().start || {})[id];
const pToday = (p) => { const st = pStart(p.id); if (!st) return -1; const [y, m, d] = st.split('-').map(Number); return Math.max(0, Math.min(p.days.length - 1, diffDays(new Date(y, m - 1, d), today()))); };
const rKey = (id, k) => id + ':' + k;
const rRec = (id, k) => (tk().days[rKey(id, k)] = tk().days[rKey(id, k)] || { answers: ['', '', '', '', '', ''], prayer: '', done: false });
const rDone = (id, k) => !!(tk().days[rKey(id, k)] || {}).done;
const rCount = (p) => p.days.filter((_, i) => rDone(p.id, i + 1)).length;
const rNext = (p) => { const i = p.days.findIndex((_, j) => !rDone(p.id, j + 1)); return i < 0 ? null : i + 1; };
const rPlan = (id) => (ROOTS && ROOTS.plans.find((p) => p.id === id)) || (PRIN && PRIN.plans.find((p) => p.id === id));
const rSet = (p) => (PRIN && PRIN.plans.includes(p) ? PRIN : ROOTS);
const rBase = (set) => (set === PRIN ? '#prin' : '#roots');
function rResume(set = ROOTS) {
  for (const p of set.plans) { const k = rNext(p); if (k) return { p, k, fresh: rCount(p) === 0 }; }
  return null;
}
function rTop(back, label) {
  return `<header style="background: #FFFFFF; border-bottom: 1px solid #E8E3DC"><div style="max-width: 760px; margin: 0 auto; box-sizing: border-box; padding: 10px clamp(16px, 3vw, 28px); display: flex; align-items: center; justify-content: space-between; gap: 12px"><a href="${back}" style="display: inline-flex; align-items: center; gap: 8px; min-height: 44px; text-decoration: none; color: #1F1D1A; font-weight: 500">${BACK_SVG}${label}</a></div></header>`;
}
const rWrap = (inner) => `<main style="max-width: 760px; margin: 0 auto; box-sizing: border-box; padding: 24px clamp(16px, 3vw, 28px) 56px; display: flex; flex-direction: column; gap: 18px">${inner}</main>`;
const rBar = (a, b) => `<div role="progressbar" aria-valuemin="0" aria-valuemax="${b}" aria-valuenow="${a}" style="height: 6px; border-radius: 999px; background: #F1EEE9; overflow: hidden"><div style="height: 100%; width: ${b ? Math.round(100 * a / b) : 0}%; background: #4F8A63"></div></div>`;
const R_ART = {
  pfound: ['#2A2F4F', '#F2B35E', '<circle cx="120" cy="70" r="30" fill="#FFE9A8" opacity=".85"/><path d="M0 124h240v26H0z" fill="#2B2230"/><g fill="#6A5662"><rect x="56" y="104" width="42" height="20"/><rect x="98" y="104" width="42" height="20"/><rect x="140" y="104" width="42" height="20"/><rect x="77" y="84" width="42" height="20"/><rect x="119" y="84" width="42" height="20"/><rect x="98" y="64" width="42" height="20"/></g>'],
  pchar: ['#1E3B2E', '#C9E29A', '<path d="M0 126c60-14 120-14 240 0v24H0z" fill="#16301F"/><rect x="113" y="70" width="14" height="60" fill="#5A3B22"/><circle cx="120" cy="54" r="34" fill="#4E8A4A"/><circle cx="96" cy="68" r="22" fill="#5B9A55"/><circle cx="146" cy="66" r="24" fill="#5B9A55"/><circle cx="196" cy="34" r="14" fill="#FFE9A8"/>'],
  prel: ['#5A2E4A', '#F4B8A0', '<circle cx="92" cy="62" r="18" fill="#FFE2C8"/><circle cx="148" cy="62" r="18" fill="#FFD3B0"/><path d="M60 128a32 36 0 0 1 64 0z" fill="#E4685F"/><path d="M116 128a32 36 0 0 1 64 0z" fill="#F2B35E"/><path d="M120 54c-8-10-22-4-18 8 3 8 18 16 18 16s15-8 18-16c4-12-10-18-18-8z" fill="#FFF3EE" opacity=".95"/>'],
  pwork: ['#2E3A4F', '#F2C46B', '<path d="M0 118c60-16 120-18 240-2v34H0z" fill="#3C5A3A"/><g stroke="#2A4A28" stroke-width="3"><path d="M0 130c60-10 120-12 240-2"/><path d="M0 142c60-8 120-10 240-2"/></g><circle cx="176" cy="44" r="18" fill="#FFE9A8"/><circle cx="96" cy="86" r="20" fill="#F2C46B"/><circle cx="96" cy="86" r="14" fill="none" stroke="#B8891F" stroke-width="3"/><path d="M96 78v16M90 82c2-4 10-4 12 0s-10 6-12 10" fill="none" stroke="#B8891F" stroke-width="2.5" stroke-linecap="round"/>'],
  pwise: ['#233B4F', '#A9DDCF', '<path d="M0 132h240v18H0z" fill="#1A2D3B"/><path d="M120 132c0-30-6-44-46-70M120 132c0-30 6-44 46-70M120 132V74" fill="none" stroke="#F6E7C1" stroke-width="10" stroke-linecap="round"/><rect x="116" y="50" width="8" height="30" fill="#8A6A3C"/><path d="M124 54h30l8 6-8 6h-30z" fill="#F2B35E"/><circle cx="40" cy="30" r="16" fill="#FFE9A8" opacity=".8"/>'],
  pres: ['#14283F', '#F7D98B', '<path d="M0 132c60-10 120-10 240 0v18H0z" fill="#0E1D30"/><path d="M104 132l6-62h20l6 62z" fill="#F6EFE2"/><path d="M108 100h24M106 116h28" stroke="#B85C0E" stroke-width="6"/><path d="M110 70h20l-4-12h-12z" fill="#B85C0E"/><circle cx="120" cy="50" r="7" fill="#FFE9A8"/><path d="M120 50L10 20v60zM120 50l110-30v60z" fill="#FFE9A8" opacity=".28"/>'],
  creator: ['#1F3A5F', '#F2B35E', '<circle cx="120" cy="92" r="26" fill="#FFE9A8"/><g stroke="#FFE9A8" stroke-width="3" stroke-linecap="round"><path d="M120 50v-12M120 146v0M84 62l-9-9M156 62l9-9M70 92H56M184 92h14"/></g><circle cx="40" cy="30" r="2" fill="#fff"/><circle cx="200" cy="26" r="2.5" fill="#fff"/><circle cx="70" cy="50" r="1.5" fill="#fff"/><path d="M0 125c40-30 80-30 120-8s80 20 120-6v39H0z" fill="#2E6B4A"/><path d="M0 140c60-20 110-14 240 0v10H0z" fill="#245A3D"/>'],
  holy: ['#3B1D5A', '#E9764B', '<path d="M0 130l55-55 35 35 40-62 50 82 60-45v65H0z" fill="#2A1442"/><path d="M120 24c14 18 26 30 26 48a26 26 0 0 1-52 0c0-10 6-16 10-24 4 10 8 12 10 12-2-14 0-24 6-36z" fill="#FFC857"/><path d="M120 52c7 9 12 14 12 23a12 12 0 0 1-24 0c0-6 4-9 6-14 2 5 4 6 6 6z" fill="#FF7A3C"/>'],
  mercy: ['#6B2D3E', '#F4A8A0', '<path d="M120 124c-44-28-62-46-62-66a30 30 0 0 1 62-6 30 30 0 0 1 62 6c0 20-18 38-62 66z" fill="#FFF3EE" opacity=".95"/><path d="M120 108c-26-17-36-27-36-39a17 17 0 0 1 36-4 17 17 0 0 1 36 4c0 12-10 22-36 39z" fill="#E4685F"/><path d="M0 138c50-18 100-18 240 0v12H0z" fill="#4A1E2C"/>'],
  promises: ['#1E3B4D', '#7CC4D9', '<g fill="none" stroke-width="9" stroke-linecap="round"><path d="M40 130a80 80 0 0 1 160 0" stroke="#E4685F"/><path d="M54 130a66 66 0 0 1 132 0" stroke="#F2B35E"/><path d="M68 130a52 52 0 0 1 104 0" stroke="#7BC47F"/><path d="M82 130a38 38 0 0 1 76 0" stroke="#6FA8E8"/></g><path d="M0 134c40-10 80-10 120 0s80 10 120 0v16H0z" fill="#17303F"/>'],
  jesus: ['#40281C', '#F2B35E', '<circle cx="120" cy="82" r="40" fill="#FFD27A" opacity=".55"/><path d="M0 128c50-26 100-34 240-6v28H0z" fill="#2B1810"/><path d="M114 40h12v26h22v12h-22v50h-12V78H92V66h22z" fill="#FFF3DC"/>'],
  salvation: ['#14424A', '#F7D98B', '<path d="M60 150V60a60 60 0 0 1 120 0v90z" fill="#0E2E33"/><path d="M80 150V64a40 40 0 0 1 80 0v86z" fill="#FFE9A8"/><path d="M80 150l-40 10h160l-40-10z" fill="#FFE9A8" opacity=".35"/><circle cx="120" cy="104" r="5" fill="#14424A"/>'],
  spirit: ['#173B5E', '#9AD4F0', '<g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"><path d="M30 60c40-18 70 10 100-4s40-22 60-8"/><path d="M50 86c36-12 62 12 92 0s34-14 52-4"/><path d="M26 112c34-10 60 8 84-2"/></g><path d="M178 62c8 10 14 16 14 26a14 14 0 0 1-28 0c0-6 3-9 6-13 2 5 4 6 6 6-1-8 0-14 2-19z" fill="#FFC857"/>'],
  daily: ['#3C3A1E', '#E3C16F', '<path d="M120 138c-30-14-62-14-88-6V54c26-8 58-8 88 6z" fill="#FFF6E0"/><path d="M120 138c30-14 62-14 88-6V54c-26-8-58-8-88 6z" fill="#F4E3BC"/><path d="M120 60v78" stroke="#B8914A" stroke-width="2"/><g stroke="#FFE9A8" stroke-width="3" stroke-linecap="round"><path d="M120 38V22M92 44l-8-10M148 44l8-10"/></g>'],
  hard: ['#2B2F3A', '#8FA6C2', '<path d="M54 84a26 26 0 0 1 8-50 36 36 0 0 1 66-6 28 28 0 0 1 52 14 22 22 0 0 1-6 42z" fill="#58607A"/><g stroke="#FFE9A8" stroke-width="4" stroke-linecap="round"><path d="M96 98l-14 36M126 98v40M156 98l14 36"/></g><path d="M0 144c60-8 120-8 240 0v6H0z" fill="#1E212A"/>'],
  live: ['#2E4A2A', '#F2B35E', '<circle cx="176" cy="46" r="20" fill="#FFE9A8"/><path d="M0 110c60-24 120-30 240-10v50H0z" fill="#3D6B36"/><path d="M96 150c10-24 40-30 50-48s-14-24-4-30" fill="none" stroke="#F6E7C1" stroke-width="16" stroke-linecap="round"/><path d="M0 140c70-14 150-14 240 0v10H0z" fill="#2A4A25"/>'],
};
const rArt = (id, h = 150) => { if (R_IMG[id]) return `<div style="height: ${h}px; overflow: hidden; background: #E8E3DC">${lPic(R_IMG[id])}</div>`; const a = R_ART[id] || R_ART.creator; return `<svg viewBox="0 0 240 150" preserveAspectRatio="xMidYMid slice" width="100%" height="${h}" role="img" aria-hidden="true" style="display: block"><defs><linearGradient id="g_${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a[0]}"/><stop offset="1" stop-color="${a[1]}"/></linearGradient></defs><rect width="240" height="150" fill="url(#g_${id})"/>${a[2]}${haze('r' + id, 96, 54)}${artFx('r' + id)}</svg>`; };
const rHeroArt = '<img src="img/roots.jpg" alt="" decoding="async" style="display: block; width: 100%; height: 210px; object-fit: cover; object-position: 50% 50%">';
/* ---------- Library: illustrated articles with scripture cards ---------- */
const ARR_L = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display: block"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
const ARR_R = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display: block"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
let LIB = null, goAfter = null;
let LIBIMG = { cover: {}, sec: {} };
const NPOS = { n01: '50% 55%', n02: '60% 55%', n03: '50% 50%', n04: '40% 55%', n05: '40% 62%', n06: '50% 60%', n07: '50% 72%', n08: '60% 82%', n09: '50% 60%', n10: '50% 65%', n11: '40% 50%', n12: '35% 50%', n13: '50% 45%', n14: '60% 50%', n15: '50% 55%', n18: '45% 55%', n19: '50% 50%', n20: '50% 78%' };
const lPic = (n) => { const nn = typeof n === 'string' && /^n\d\d$/.test(n); return `<img src="img/lib/${nn ? n : String(n).padStart(2, '0')}.jpg" alt="" loading="lazy" decoding="async" style="display: block; width: 100%; height: 100%; object-fit: cover${nn ? '; object-position: ' + NPOS[n] : ''}">`; };
/* hand-made artwork for plan stages (falls back to the drawn scenes) */
const R_IMG = { creator: 'n18', jesus: 'n03', salvation: 'n12', mercy: 'n14', holy: 'n04', promises: 'n10', spirit: 'n15', daily: 'n01', hard: 'n11', live: 'n07', pfound: 'n09', pchar: 'n13', prel: 'n02', pwork: 'n06', pwise: 'n05', pres: 'n08' };
const coverPic = (id, fb) => (LIBIMG.cover[id] ? lPic(LIBIMG.cover[id]) : fb);
const secPic = (id, i, fb) => ((LIBIMG.sec[id] || [])[i] ? lPic(LIBIMG.sec[id][i]) : fb);
const lib = () => (S.lib = S.lib || { read: {} });
/* painterly finish shared by every illustration: soft vignette, grain and glow */
const artFx = (u, w = 240, h = 150) => `<defs><radialGradient id="vg_${u}" cx=".5" cy=".42" r=".78"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0B0A12" stop-opacity=".45"/></radialGradient><filter id="gn_${u}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 .96 0 0 0 0 .88 0 0 0 .55 0"/></filter></defs><rect width="${w}" height="${h}" fill="url(#vg_${u})"/><rect width="${w}" height="${h}" filter="url(#gn_${u})" opacity=".11"/>`;
const glow = (u, x, y, r, c = '#FFE2A0') => `<defs><radialGradient id="gl_${u}"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset=".35" stop-color="${c}" stop-opacity=".4"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#gl_${u})"/>`;
const hillG = (u, k, a, b) => `<linearGradient id="hl_${u}${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const haze = (u, y, h = 34, c = '#FFE9C8') => `<defs><linearGradient id="hz_${u}${y}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}" stop-opacity=".38"/></linearGradient></defs><rect y="${y}" width="240" height="${h}" fill="url(#hz_${u}${y})"/>`;
const person = (x, y, s, c, rim) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="14" cy="2" rx="22" ry="3.2" fill="#000" opacity=".28" transform="skewX(-35) translate(18 0)"/><circle cx="0" cy="-44" r="7" fill="${c}"/><path d="M-8 -36q8-4 16 0l3 22h-5l-1 28h-5l-1-18-1 18h-5l-1-28h-5z" fill="${c}"/><path d="M5 -40q4 4 3 14" stroke="${rim}" stroke-width="1.4" fill="none" opacity=".75"/><path d="M6 -44a7 7 0 0 0 1-8" stroke="${rim}" stroke-width="1.4" fill="none" opacity=".8"/></g>`;
/* editorial flat-illustration kit: geometric people, long shadows, grain */
const edFx = (u) => `<defs><filter id="gn_${u}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .35 0 0 0 0 .15 0 0 0 0 .05 0 0 0 .7 0"/></filter></defs><rect width="240" height="150" filter="url(#gn_${u})" opacity=".16"/>`;
const stand = (x, y, s, o = {}) => {
  const c = Object.assign({ shirt: '#B5301F', shirt2: '#8E2315', pants: '#3C1A14', pants2: '#2A110D', skin: '#8C4A2B', skin2: '#6A3520', hair: '#1B120D', shoe: '#F3E7CF', shadow: '#5A260C', glasses: false, flip: 1, arm: 0 }, o);
  const arm = c.arm === 1 ? `<path d="M-13 -86L-4 -66 6 -70 2 -88z" fill="${c.shirt2}"/><path d="M-4 -66l12-6" stroke="${c.skin}" stroke-width="5" stroke-linecap="round"/>`
    : c.arm === 2 ? `<path d="M-13 -86L-28 -60 -22 -56 -6 -76z" fill="${c.shirt2}"/><path d="M-26 -58l-4 -6" stroke="${c.skin}" stroke-width="5" stroke-linecap="round"/>`
    : c.arm === 3 ? `<path d="M-13 -86L-24 -70 -10 -60 2 -78z" fill="${c.shirt2}"/><circle cx="-8" cy="-62" r="3.6" fill="${c.skin}"/>`
    : `<path d="M-13 -86L-17 -54 -10 -52 -4 -72z" fill="${c.shirt2}"/><circle cx="-13" cy="-50" r="3.6" fill="${c.skin}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s * c.flip} ${s})"><path d="M-8 0L74 8 84 17 0 9z" fill="${c.shadow}" opacity=".34"/><path d="M-1 -48L9 -48 13 -3 1 -3z" fill="${c.pants2}"/><path d="M-11 -48L2 -48 -2 -3 -15 -3z" fill="${c.pants}"/><path d="M-18 -3h17v6h-19zM-1 -3h15v6h-16z" fill="${c.shoe}"/><path d="M-15 -90L7 -92 13 -46 -14 -46z" fill="${c.shirt}"/><path d="M-15 -90L-1 -70 -14 -46z" fill="${c.shirt2}"/>${arm}<rect x="-6" y="-99" width="8" height="10" fill="${c.skin2}"/><path d="M-10 -112q11-6 18 0q4 9 0 16q-9 6-18 0q-4-8 0-16z" fill="${c.skin}"/><path d="M-1 -111q10 1 9 9q-3 10-9 7z" fill="${c.skin2}" opacity=".55"/><path d="M-11 -108q1-9 11-9t10 7q-9-4-21 2z" fill="${c.hair}"/>${c.glasses ? '<circle cx="3" cy="-103" r="3.2" fill="none" stroke="#E9C46A" stroke-width="1"/>' : ''}</g>`;
};
const sun = (x, y, r, c = '#F7E4B4') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const ground = (y, c1, c2) => `<path d="M0 ${y}c60-6 120-6 240 0v${150 - y}H0z" fill="${c1}"/><path d="M0 ${y + 14}c80-6 160-6 240 0v${150 - y - 14}H0z" fill="${c2}" opacity=".6"/>`;
const L_SCENE = {
  walk: () => `${sun(172, 52, 22)}<path d="M0 100q50-26 100-8t140-6v64H0z" fill="#D78A2E"/><path d="M0 108q70-18 140-4t100-2v48H0z" fill="#C97A22"/>${ground(116, '#B5651A', '#9C5214')}${stand(106, 124, .66, { glasses: true, arm: 1 })}${stand(134, 124, .4, { shirt: '#2E5A6B', shirt2: '#1F4150', pants: '#3C1A14', arm: 1, skin: '#7A3F24', skin2: '#5C2D19' })}`,
  home: () => `<rect x="150" y="30" width="46" height="60" fill="#F6DDA8" opacity=".9"/><path d="M150 90l-60 60h72l34-60z" fill="#D9892E" opacity=".55"/><rect x="62" y="84" width="112" height="8" fill="#5A1F14"/><rect x="68" y="92" width="6" height="40" fill="#4A190F"/><rect x="162" y="92" width="6" height="40" fill="#4A190F"/><path d="M62 132h112" stroke="#4A190F" stroke-width="2"/><g><path d="M88 66l24 4 4 14-30 0z" fill="#FFF4DA"/><path d="M118 66l-4 18h28l-4-14z" fill="#F0E0BC"/><path d="M88 66l24 4v14h-30zM116 70l26-4 2 18h-28z" fill="none" stroke="#B88A4A" stroke-width="1"/></g><rect x="142" y="72" width="10" height="12" rx="2" fill="#FFF4DA"/><rect x="142" y="74" width="10" height="3" fill="#8A4A22"/><path d="M64 98h8v34h-8z" fill="#7A2E1C"/><path d="M64 98h30v6H64z" fill="#7A2E1C"/>${stand(98, 134, .78, { arm: 3, glasses: true, shirt: '#C99A2E', shirt2: '#A87B1C', pants: '#4A1D14', pants2: '#33130C' })}<path d="M40 138L170 146 200 150H30z" fill="#5A260C" opacity=".3"/>`,
  hug: () => `${sun(60, 44, 20)}<path d="M0 104q50-24 110-6t130-4v60H0z" fill="#D78A2E"/>${ground(118, '#B5651A', '#9C5214')}<path d="M184 118V86l-18 0 24-22 24 22h-18v32z" fill="#7A2E1C"/><rect x="186" y="96" width="9" height="22" fill="#F6DDA8"/>${stand(112, 128, .9, { shirt: '#2E5A6B', shirt2: '#1F4150', pants: '#3C1A14', arm: 2, glasses: false })}${stand(134, 128, .6, { shirt: '#C99A2E', shirt2: '#A87B1C', skin: '#7A3F24', skin2: '#5C2D19', arm: 2, flip: -1 })}<path d="M122 80l12 8-6 8" fill="#2E5A6B" stroke="#1F4150" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
  sign: () => `${sun(170, 46, 20)}<path d="M0 108q60-20 120-4t120-2v48H0z" fill="#D78A2E"/>${ground(118, '#B5651A', '#9C5214')}<path d="M92 150c6-14 18-22 28-30s40-8 70-12" stroke="#E9C078" stroke-width="16" stroke-linecap="round" fill="none" opacity=".7"/><path d="M120 128L196 142 208 150H120z" fill="#5A260C" opacity=".3"/><rect x="116" y="46" width="7" height="82" fill="#5A1F14"/><path d="M123 52h46l10 9-10 9h-46z" fill="#E9B04A"/><path d="M116 76H78l-10 9 10 9h38z" fill="#B5301F"/><rect x="123" y="52" width="46" height="3" fill="#FFD98A" opacity=".6"/>${stand(88, 128, .72, { arm: 3, glasses: true, shirt: '#2E5A6B', shirt2: '#1F4150' })}`,
  hands: () => `<circle cx="120" cy="70" r="46" fill="#F6E3B4"/><circle cx="120" cy="70" r="30" fill="#FFF3D2"/><g stroke="#F6E3B4" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M120 12V0M66 30L56 20M174 30l10-10M52 70H38M188 70h14"/></g>${ground(118, '#B5651A', '#9C5214')}${stand(120, 128, .84, { arm: 1, glasses: false, shirt: '#B5301F', skin: '#7A3F24', skin2: '#5C2D19' })}`,
  grow: () => `${sun(184, 42, 18)}<path d="M0 106q70-20 120-6t120-2v58H0z" fill="#D78A2E"/>${ground(118, '#B5651A', '#9C5214')}<path d="M138 128L210 140 218 150H138z" fill="#5A260C" opacity=".3"/><path d="M146 112h30l-4 20h-22z" fill="#B5301F"/><path d="M146 112h30" stroke="#8E2315" stroke-width="3"/><path d="M161 112V84" stroke="#3E7A4A" stroke-width="4" stroke-linecap="round"/><path d="M161 94c-14-2-22-10-22-22 14 0 22 8 22 22zM161 86c14-2 22-10 24-22-14 0-24 8-24 22zM161 98c-10 0-16-4-18-12 10 0 16 4 18 12z" fill="#4E9A5C"/><path d="M161 94c-8-4-14-10-18-20" stroke="#2E6A3A" stroke-width="1.2" fill="none"/><g fill="#BFE2F0"><circle cx="120" cy="82" r="2"/><circle cx="126" cy="92" r="2"/><circle cx="132" cy="102" r="2"/></g>${stand(92, 128, .78, { arm: 1, glasses: true, shirt: '#C99A2E', shirt2: '#A87B1C', pants: '#4A1D14' })}<path d="M104 56l14 6-3 8-14-6z" fill="#2E5A6B"/>`
};
const lScene = (key, th, uid, h = '100%') => `<svg viewBox="0 0 240 150" preserveAspectRatio="xMidYMid slice" width="100%" height="${h}" role="img" aria-hidden="true" style="display: block"><defs><linearGradient id="lg_${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${th[0]}"/><stop offset="1" stop-color="${th[1]}"/></linearGradient></defs><rect width="240" height="150" fill="url(#lg_${uid})"/>${(L_SCENE[key] || L_SCENE.walk)('s' + uid)}${edFx('f' + uid)}</svg>`;
const libCounts = {};
const readTxt = (n) => n.toLocaleString() + (n === 1 ? ' person has' : ' people have') + ' read this';
async function loadLibCounts() {
  if (!C || !C.planCount || !LIB) return;
  for (const a of LIB.articles) {
    const n = libCounts[a.id] != null ? libCounts[a.id] : await C.planCount('lib_' + a.id); if (n == null) continue; libCounts[a.id] = n;
    document.querySelectorAll('[data-lc="' + a.id + '"]').forEach((el) => { if (n > 0) { el.hidden = false; el.textContent = readTxt(n); } });
  }
}
function viewLibrary() {
  if (!LIB) return page(rTop('#home', 'Back to today') + rWrap('<p>Loading…</p>'));
  const groups = [...new Set(LIB.articles.map((x) => x.group))], rd = lib().read;
  const nRead = LIB.articles.filter((x) => rd[x.id]).length, shelf = 'width: 22px; height: 22px';
  const bookIco = `<svg ${shelf.replace('width: 22px; height: 22px', 'width="26" height="26"')} viewBox="0 0 24 24" fill="none" stroke="#B85C0E" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h4v16H4zM10 4h4v16h-4z"/><path d="M16 6l4 1-3 13-4-1z"/></svg>`;
  const tile = (a) => `<a href="#lib/${a.id}" style="flex: 0 0 116px; scroll-snap-align: start; display: flex; flex-direction: column; gap: 8px; text-decoration: none; color: #1F1D1A; min-width: 0">
    <span style="position: relative; display: block; aspect-ratio: 3 / 4; border-radius: 10px; overflow: hidden; background: ${a.theme[0]}; box-shadow: 0 6px 14px rgba(31,29,26,.16)">${coverPic(a.id, lScene(a.hero, a.theme, 'k' + a.id))}${rd[a.id] ? '<span aria-label="Read" style="position: absolute; right: 6px; top: 6px; width: 24px; height: 24px; border-radius: 50%; background: #4F8A63; color: #FFFFFF; display: grid; place-items: center; font-size: 14px; font-weight: 700">✓</span>' : ''}<span aria-hidden="true" style="position: absolute; inset: auto 0 0 0; height: 62%; background: linear-gradient(0deg, rgba(18,22,28,.88), rgba(18,22,28,0))"></span><span style="position: absolute; left: 9px; right: 9px; bottom: 9px; font-family: Outfit, sans-serif; font-weight: 700; font-size: 15px; line-height: 1.12; color: #FFFFFF; text-shadow: 0 1px 3px rgba(0,0,0,.5)">${esc(a.title)}</span></span></a>`;
  const arr = (id, d, l) => `<button type="button" data-act="rscroll" data-t="${id}" data-d="${d}" aria-label="${l}" class="rarrow" style="width: 40px; height: 40px; border-radius: 50%; border: 1px solid #E1DBD2; background: #FFFFFF; font-size: 17px; cursor: pointer">${d < 0 ? ARR_L : ARR_R}</button>`;
  const sections = groups.map((g, gi) => {
    const items = LIB.articles.filter((x) => x.group === g), rid = 'lr' + gi;
    return `<section style="${card(14, 18, 20)}; background: rgba(255,255,255,.9)"><div style="display: flex; align-items: center; justify-content: space-between; gap: 10px"><div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap; min-width: 0"><h2 style="margin: 0; font-family: Outfit, sans-serif; font-size: 22px; color: #6E3A0E">${esc(g)}</h2><span style="display: inline-flex; align-items: center; font-size: 13px; font-weight: 600; padding: 4px 10px; border-radius: 999px; background: #F3EEE6; color: #6B655D">${items.length} ${items.length === 1 ? 'article' : 'articles'}</span></div><div style="display: flex; gap: 6px; flex: 0 0 auto">${arr(rid, -1, 'Scroll back')}${arr(rid, 1, 'Scroll forward')}</div></div><div id="${rid}" class="hrow" tabindex="0" aria-label="${esc(g)} articles, scroll sideways" style="display: flex; gap: 14px; overflow-x: auto; scroll-snap-type: x mandatory; margin: 0 -18px; padding: 2px 18px 8px; scroll-padding-left: 18px; scrollbar-width: none; -webkit-overflow-scrolling: touch">${items.map(tile).join('')}</div></section>`;
  }).join('');
  return page(rTop(isUser() && S.onboarded ? '#plans' : '#library', isUser() && S.onboarded ? 'Back to Plans' : 'Back') + `<main style="max-width: 760px; margin: 0 auto; box-sizing: border-box; padding: 20px clamp(16px, 3vw, 28px) 56px; display: flex; flex-direction: column; gap: 16px; background: linear-gradient(180deg, #FBEEE2 0%, rgba(247,245,242,0) 260px)">
    <h1 style="margin: 12px 0 0; text-align: center; font-family: Outfit, sans-serif; font-size: 38px; font-weight: 700; color: #6E3A0E">Library</h1>
    <section style="${card(6, 18, 20)}; background: rgba(255,255,255,.92)"><div style="display: flex; align-items: center; gap: 10px">${bookIco}<span style="font-family: Outfit, sans-serif; font-size: 30px; font-weight: 700; color: #6E3A0E">${LIB.articles.length} articles</span></div><span style="font-size: 17px; color: #6B655D">${nRead} read · ${LIB.articles.length - nRead} to go</span><p style="margin: 4px 0 0; color: #4A453F; font-size: 15px">Short illustrated articles with the scriptures right in them. Read one at a time, whenever you like.</p></section>
    ${sections}</main>`);
}

/* shown near the end of an article to anyone who has not signed in yet */
function joinCard(a) {
  if (net.user) return '';
  const rel = (a.related || [])[0], rid = rel ? (rel.href.split('/')[1] || 'creator') : '';
  const btn = 'min-height: 38px; padding: 0 16px; border-radius: 999px; font-size: 14px; font-weight: 600; font-family: inherit; cursor: pointer; text-align: center';
  const art = `<div style="position: relative; height: 170px; overflow: hidden; background: #F7F0EA"><img src="img/lib/n16.jpg" alt="" decoding="async" style="display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 46%"><span aria-hidden="true" style="position: absolute; inset: auto 0 0 0; height: 46px; background: linear-gradient(0deg, #FFFFFF, rgba(255,255,255,0))"></span></div>`;
  const title = rel ? 'Walk this out for real' : 'Keep going with Christ';
  const line = rel ? 'Start the related journey, keep your place and get more like this.' : 'Sign in to keep your place and read more like this.';
  return `<section style="background: #FFFFFF; border: 1px solid #E8E3DC; border-radius: 22px; overflow: hidden; box-shadow: 0 8px 24px rgba(31,29,26,.08)">${art}<div style="padding: 4px 20px 20px; display: flex; flex-direction: column; gap: 6px; text-align: center; align-items: center"><h2 style="margin: 0; font-family: Outfit, sans-serif; font-size: 20px; line-height: 1.25">${esc(title)}</h2><p style="margin: 0 0 8px; font-size: 14px; line-height: 1.5; color: #5A544C; max-width: 30ch">${esc(line)}</p><div style="display: flex; gap: 10px; width: 100%; flex-wrap: wrap"><button type="button" data-act="joinread" data-go="#library" style="${btn}; flex: 1 1 120px; border: 1px solid #E1DBD2; background: #FFFFFF; color: #1F1D1A">Sign in</button><button type="button" data-act="joinread" data-go="${esc(rel ? rel.href : '#home')}" style="${btn}; flex: 1 1 150px; border: 0; background: #B85C0E; color: #FFFFFF">${rel ? 'Start journey' : 'Begin'}</button></div></div></section>`;
}
/* an article counts as read once the reader reaches the end after a real read (about 40% of its reading time on the page) */
let readIO = null, readSt = null;
function armRead(id) {
  if (readIO) { readIO.disconnect(); readIO = null; }
  if (!readSt || readSt.id !== id) { if (readSt) clearTimeout(readSt.timer); readSt = { id, t0: Date.now(), atEnd: false, timer: null }; }
  const st = readSt, sent = document.querySelector('[data-joinsent]');
  const art = LIB && LIB.articles.find((x) => x.id === id), need = Math.max(60, Math.round(((art && art.mins) || 10) * 60 * 0.4)) * 1000;
  if (!sent || lib().read[id] || !('IntersectionObserver' in window)) return;
  const mark = () => {
    if (location.hash !== '#lib/' + id || lib().read[id]) return;
    lib().read[id] = iso(today()); save(true); toast('Marked as read');
    if (C && C.joinPlan && net.user) C.joinPlan('lib_' + id).then(() => { delete libCounts[id]; });
    const b = document.querySelector('[data-act="libread"]');
    if (b) { b.setAttribute('aria-pressed', 'true'); b.textContent = '\u2713 Read (tap to undo)'; b.style.background = '#E3EFE6'; b.style.color = '#2F5F3E'; b.style.border = '2px solid #4F8A63'; }
  };
  if (st.atEnd) return;
  readIO = new IntersectionObserver((en) => {
    if (st.atEnd || !en.some((x) => x.isIntersecting)) return;
    st.atEnd = true; st.timer = setTimeout(mark, Math.max(1500, need - (Date.now() - st.t0)));
  });
  readIO.observe(sent);
}
/* the sign-in invitation pops up when a signed-out reader reaches the end of an article */
let joinIO = null;
function armJoin(id) {
  if (joinIO) { joinIO.disconnect(); joinIO = null; }
  const old = document.getElementById('joinpop'); if (old) old.remove();
  if (isUser()) return;
  const a = LIB && LIB.articles.find((x) => x.id === id), sent = document.querySelector('[data-joinat]') || document.querySelector('[data-joinsent]');
  if (!a || !sent || !('IntersectionObserver' in window)) return;
  try { if (sessionStorage.getItem('remain.join.' + id)) return; } catch (e) { /* ignore */ }
  joinIO = new IntersectionObserver((en) => {
    if (!en.some((x) => x.isIntersecting)) return;
    joinIO.disconnect(); joinIO = null;
    try { sessionStorage.setItem('remain.join.' + id, '1'); } catch (e) { /* ignore */ }
    const el = document.createElement('div'); el.id = 'joinpop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.setAttribute('style', 'position: fixed; inset: 0; z-index: 90; display: flex; align-items: flex-end; justify-content: center; padding: 16px; background: rgba(31,29,26,.5); opacity: 0; transition: opacity .25s ease');
    el.innerHTML = `<div style="position: relative; width: 100%; max-width: 420px; transform: translateY(24px); transition: transform .25s ease"><button type="button" data-act="joinclose" aria-label="Close" style="position: absolute; top: 10px; right: 10px; z-index: 2; width: 44px; height: 44px; border-radius: 50%; border: 0; background: rgba(255,255,255,.92); font-size: 22px; line-height: 1; cursor: pointer; color: #1F1D1A">×</button>${joinCard(a)}</div>`;
    document.body.appendChild(el);
    requestAnimationFrame(() => { el.style.opacity = '1'; el.firstElementChild.style.transform = 'none'; });
  }, { rootMargin: '0px 0px -40% 0px' });
  joinIO.observe(sent);
}
function viewArticle(id) {
  const a = LIB && LIB.articles.find((x) => x.id === id); if (!a) return viewLibrary();
  const read = !!lib().read[id], wide = !isPhone();
  const img = (sc, uid, ratio) => `<div style="border-radius: 18px; overflow: hidden; aspect-ratio: ${ratio}; width: 100%">${secPic(a.id, +uid.slice(a.id.length), lScene(sc, a.theme, uid))}</div>`;
  const body = a.sections.map((s, i) => {
    const text = `<div style="display: flex; flex-direction: column; gap: 12px; min-width: 0"><h2 style="margin: 0; font-family: Outfit, sans-serif; font-size: 22px; line-height: 1.25"><span style="color: #B85C0E">${i + 1}.</span> ${esc(s.h)}</h2>${s.p.map((x) => `<p style="margin: 0; font-size: 17px; line-height: 1.7; color: #2A2622">${esc(x)}</p>`).join('')}</div>`;
    const side = s.pos === 'left' || s.pos === 'right';
    const layout = side && wide ? `<div style="display: grid; grid-template-columns: ${s.pos === 'left' ? '220px minmax(0, 1fr)' : 'minmax(0, 1fr) 220px'}; gap: 24px; align-items: start">${s.pos === 'left' ? img(s.scene, a.id + i, '4/5') + text : text + img(s.scene, a.id + i, '4/5')}</div>`
      : s.pos === 'top' ? img(s.scene, a.id + i, wide ? '16/6' : '16/9') + text
      : s.pos === 'middle' ? `<div style="display: flex; flex-direction: column; gap: 12px">${text.replace(/<\/div>$/, '')}</div>${img(s.scene, a.id + i, wide ? '16/5' : '16/9')}</div>`.replace(/^<div[^>]*>/, '<div style="display: flex; flex-direction: column; gap: 16px">') : img(s.scene, a.id + i, '16/9') + text;
    const verses = s.verses.map((v) => `<div style="border-left: 4px solid #B85C0E; background: #FBEEE2; border-radius: 0 14px 14px 0; padding: 12px 16px; display: flex; flex-direction: column; gap: 4px"><span style="${eyebrow('#8A440A')}">${esc(pretty(v))}</span><p data-verse="${esc(v)}" style="margin: 0; font-family: Inter, system-ui, sans-serif; font-size: 17px; line-height: 1.6">…</p></div>`).join('');
    const ex = `<div style="background: #FFFFFF; border: 1px solid #E8E3DC; border-radius: 14px; padding: 14px 16px"><span style="${eyebrow('#2F5F3E')}">In daily life</span><p style="margin: 6px 0 0; font-size: 16px; line-height: 1.6">${esc(s.example)}</p></div>`;
    return `<section style="display: flex; flex-direction: column; gap: 16px; margin-top: 12px">${layout}${verses}${ex}</section>`;
  }).join('');
  const para = (x) => `<p style="margin: 0; font-size: 17px; line-height: 1.7; color: #2A2622">${esc(x)}</p>`;
  const storyHtml = a.story ? `<section style="display: flex; flex-direction: column; gap: 12px; margin-top: 8px"><h2 style="margin: 0; font-family: Outfit, sans-serif; font-size: 22px; line-height: 1.25">${esc(a.story.h)}</h2>${a.story.p.map(para).join('')}</section>` : '';
  const notHtml = a.notlike ? `<section style="${card(12, 20, 18)}; background: #FBF7F2"><h2 style="margin: 0; font-family: Outfit, sans-serif; font-size: 22px">${esc(a.notlike.h)}</h2>${a.notlike.items.map((x) => `<div style="display: flex; flex-direction: column; gap: 2px; padding-top: 10px; border-top: 1px solid #EFE7DC"><strong style="font-size: 16px">${esc(x.t)}</strong><span style="font-size: 16px; line-height: 1.6; color: #3A3530">${esc(x.d)}</span></div>`).join('')}</section>` : '';
  const throughHtml = a.through ? `<section style="${card(14, 20, 18)}"><h2 style="margin: 0; font-family: Outfit, sans-serif; font-size: 22px">${esc(a.through.h)}</h2>${a.through.items.map((x, i) => `<div style="display: grid; grid-template-columns: 34px minmax(0, 1fr); gap: 12px; align-items: start"><span aria-hidden="true" style="width: 34px; height: 34px; border-radius: 50%; background: #B85C0E; color: #FFFFFF; display: grid; place-items: center; font-weight: 700">${i + 1}</span><div style="display: flex; flex-direction: column; gap: 2px"><strong style="font-size: 16px">${esc(x.t)}</strong><span style="font-size: 16px; line-height: 1.6; color: #3A3530">${esc(x.d)}</span></div></div>`).join('')}</section>` : '';
  const shareBtn = `<button type="button" data-act="libshare" data-id="${a.id}" style="align-self: flex-start; min-height: 34px; padding: 0 14px; border-radius: 999px; border: 1px solid #D9B891; background: #FFFFFF; color: #8A440A; font-size: 13px; font-weight: 600; font-family: inherit; cursor: pointer; display: inline-flex; align-items: center; gap: 6px"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>Share this article</button>`;
  const practise = `<section style="${card(12, 20, 18)}"><h2 style="margin: 0; font-family: Outfit, sans-serif; font-size: 22px">How to practise this</h2><ol style="margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 8px; font-size: 16px; line-height: 1.6">${a.practise.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol><details><summary style="cursor: pointer; min-height: 44px; display: flex; align-items: center; font-weight: 600; color: #8A440A">A seven-day practice</summary><ol style="margin: 6px 0 0; padding-left: 0; list-style: none; display: flex; flex-direction: column; gap: 8px; font-size: 15px; line-height: 1.55">${a.practise.week.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></details></section>`;
  return page(rTop('#library', 'Library') + `<article style="max-width: 760px; margin: 0 auto; box-sizing: border-box; display: flex; flex-direction: column; gap: 22px; padding-bottom: 56px">
    <header style="position: relative; overflow: hidden; background: ${a.theme[0]}; color: #F7F5F2; min-height: ${wide ? 300 : 260}px; display: flex; flex-direction: column; justify-content: flex-end; border-radius: ${wide ? '0 0 26px 26px' : '0 0 22px 22px'}"><div style="position: absolute; inset: 0">${coverPic(a.id, lScene(a.hero, a.theme, 'h' + a.id))}</div><span aria-hidden="true" style="position: absolute; inset: 0; background: linear-gradient(0deg, rgba(18,22,28,.9) 0%, rgba(18,22,28,.4) 60%, rgba(18,22,28,0) 100%)"></span><div style="position: relative; padding: 24px clamp(16px, 3vw, 28px) 26px; display: flex; flex-direction: column; gap: 8px"><span style="${eyebrow('#F0C27A')}">${esc(a.group)} · ${a.mins} min read</span><h1 style="margin: 0; font-size: clamp(30px, 6vw, 42px); font-weight: 600; line-height: 1.1">${esc(a.title)}</h1><p style="margin: 0; font-size: 17px; color: #E6E2DC">${esc(a.sub)}</p><span data-lc="${a.id}" ${libCounts[a.id] > 0 ? '' : 'hidden'} style="font-size: 13px; color: #F0C27A; font-weight: 600">${libCounts[a.id] > 0 ? readTxt(libCounts[a.id]) : ''}</span></div></header>
    <div style="padding: 0 clamp(16px, 3vw, 28px); display: flex; flex-direction: column; gap: 22px">
    <p style="margin: 0; font-size: 18px; line-height: 1.7; color: #2A2622">${esc(a.intro)}</p>${shareBtn}${storyHtml}${body}${a.notlike ? '<div data-joinat aria-hidden="true" style="height: 1px; margin-top: -22px"></div>' : ''}${notHtml}${throughHtml}
    <section style="${card(8, 20, 18)}; background: #FBEEE2; border-color: #F0D9C3"><span style="${eyebrow('#8A440A')}">Remember this</span><p style="margin: 0; font-size: 18px; line-height: 1.6; font-weight: 600">${esc(a.remember)}</p></section>
    ${a.notlike ? '' : '<div data-joinat aria-hidden="true" style="height: 1px; margin-top: -22px"></div>'}${practise}
    <section style="${card(8, 20, 18)}"><span style="${eyebrow()}">Pray</span><p style="margin: 0; font-style: italic; line-height: 1.7">${esc(a.prayer)}</p></section>
    ${(a.related || []).length ? `<section style="display: flex; flex-direction: column; gap: 10px"><div><h2 style="margin: 0; font-size: 18px">Continue with a plan</h2><p style="margin: 2px 0 0; color: #6B655D; font-size: 14px">Tap a plan to open it.</p></div><div class="xrow xh${a.related.length > 2 ? ' many' : ''}" id="relrow" aria-label="Related plans, tap one to open it">${a.related.map((r, ri) => { const rid = (r.href.split('/')[1] || 'creator'); return `<a href="${esc(r.href)}" class="xp${ri === 0 ? ' on' : ''}" aria-label="${esc(r.label)}"><div class="xp-bg">${rArt(rid, 260)}</div><div class="xp-sh"></div><span class="xp-v">${esc(r.label)}</span><div class="xp-in"><span style="font-size: 12px; text-transform: uppercase; letter-spacing: .1em; color: #F0C27A; font-weight: 600">Related plan</span><strong style="font-family: Outfit, sans-serif; font-size: 19px; line-height: 1.2">${esc(r.label)}</strong><span style="font-size: 13px; opacity: .92">${esc(r.line)}</span></div></a>`; }).join('')}</div>${net.user || S.onboarded ? '' : '<p style="margin: 0; text-align: center; font-size: 14px; color: #6B655D">New here? <button type=\"button\" data-act=\"signin\" data-mode=\"create\" style=\"background: none; border: 0; padding: 10px 6px; min-height: 44px; font: inherit; font-weight: 600; color: #8A440A; text-decoration: underline; cursor: pointer\">Create a free account</button><br>Already have one? <button type=\"button\" data-act=\"signin\" data-mode=\"login\" style=\"background: none; border: 0; padding: 10px 6px; min-height: 44px; font: inherit; font-weight: 600; color: #8A440A; text-decoration: underline; cursor: pointer\">Sign in</button></p>'}</section>` : ''}
    <div data-joinsent aria-hidden="true" style="height: 1px"></div>
    <details class="tg"><summary>Questions to think about (optional)</summary><ul style="margin: 0; padding: 0 0 14px 20px; display: flex; flex-direction: column; gap: 8px">${a.reflect.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details>
    <button type="button" data-act="libread" data-id="${a.id}" aria-pressed="${read}" style="min-height: 40px; padding: 0 20px; font-size: 14px; border-radius: 999px; border: ${read ? '2px solid #4F8A63' : '0'}; background: ${read ? '#E3EFE6' : '#B85C0E'}; color: ${read ? '#2F5F3E' : '#FFFFFF'}; font-size: 16px; font-weight: 600; font-family: inherit; cursor: pointer">${read ? '✓ Read (tap to undo)' : 'Mark as read'}</button>
    </div></article>`);
}
document.addEventListener('click', async (e) => {
  const sh = e.target.closest('[data-act="libshare"]'); if (!sh) return;
  const a = LIB && LIB.articles.find((x) => x.id === sh.dataset.id); if (!a) return;
  const url = appUrl() + 'a/' + a.id + '.html', text = a.title + ': ' + a.sub;
  if (navigator.share) { try { await navigator.share({ title: a.title + ' · Remain', text, url }); } catch (er) { /* closed */ } return; }
  try { await navigator.clipboard.writeText(text + ' ' + url); toast('Link copied. Paste it into any app.'); } catch (er) { toast('Sharing isn\u2019t available here.'); }
});
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-act="libread"]'); if (!t) return;
  const r = lib().read; if (r[t.dataset.id]) delete r[t.dataset.id]; else { r[t.dataset.id] = iso(today()); toast('Marked as read'); if (C && C.joinPlan && net.user) C.joinPlan('lib_' + t.dataset.id).then(() => { delete libCounts[t.dataset.id]; }); }
  save(true); rerender();
});
/* ---------- Plans: the front door to every main plan ---------- */
const PLANS_HUB = [
  { id: 'roots', title: 'Roots: Start Here', line: 'Ten short stages, in order, from who God is to living with Him every day.', stages: '10 stages', days: 90, href: '#roots', art: () => '<img src="img/roots.jpg" alt="" decoding="async" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 40%">' },
  { id: 'prin', title: 'Biblical Principles', line: 'Thirty days of the Bible\'s main principles, and how to live each one.', stages: '6 stages', days: 30, href: '#prin', art: () => '<img src="img/prin.jpg" alt="" decoding="async" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 18%">' },
  { id: 'story', title: 'The Whole Story', line: 'Read the Bible from Genesis to the Gospel of John, one story at a time.', stages: '52 weeks', days: 385, href: '#plan', art: () => '<img src="img/lib/n06.jpg" alt="" decoding="async" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 58%">' },
  { id: 'library', title: 'Library', line: 'Illustrated articles with scriptures, daily examples and how to practise. Read one at a time.', stages: 'Articles', days: 0, href: '#library', art: () => '<img src="img/lib/library.jpg" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 40%">' }
];
const planCounts = {};
function nextStepLine() {
  const n = ROOTS && nextStep(); if (!n) return '';
  return `<a href="#rday/${n.p.id}/${n.k}" style="display: inline-block; margin-top: 10px; color: #B85C0E; font-weight: 600; text-decoration: underline; text-underline-offset: 3px">Your next step: ${esc(n.p.title)}, day ${n.k} →</a>`;
}
function viewPlans() {
  const rootsDid = ROOTS ? ROOTS.plans.reduce((a, p) => a + rCount(p), 0) : 0;
  const prinDid = PRIN ? PRIN.plans.reduce((a, q) => a + rCount(q), 0) : 0;
  const prog = { prin: prinDid + ' of 30 days', roots: rootsDid + ' of 90 days', story: Object.values(S.days).filter((r) => r.done).length + ' of ' + TOTAL() + ' days' };
  const cards = PLANS_HUB.map((p, pi) => {
    const soon = !p.href, n = planCounts[p.id], lb = p.id === 'library', lockedStory = p.id === 'story' && !storyOpen();
    const eb = soon ? 'Coming soon' : lockedStory ? LOCK_ICO + ' Locked · opens after Principles' : lb ? 'Library · ' + (LIB ? LIB.articles.length : 1) + (LIB && LIB.articles.length === 1 ? ' article' : ' articles') : esc(p.stages) + ' · ' + p.days + ' days';
    const inner = `<div class="xp-bg"${lockedStory ? ' style="filter: saturate(.6) brightness(.8)"' : ''}>${p.art().replace('<svg ', '<svg style="position:absolute;inset:0;width:100%;height:100%" preserveAspectRatio="xMidYMid slice" ')}</div><div class="xp-sh"></div>
      <span class="xp-n">${pi + 1}</span><span class="xp-v">${esc(p.title)}</span>
      <div class="xp-in"><span style="font-size: 12px; text-transform: uppercase; letter-spacing: .1em; color: #F0C27A; font-weight: 600">${eb}</span><strong style="font-family: Outfit, sans-serif; font-size: 24px; line-height: 1.15">${esc(p.title)}</strong><span style="font-size: 14px; opacity: .92">${esc(p.line)}</span><span style="display: flex; flex-wrap: wrap; gap: 8px">${soon ? '' : `<span style="${chipBase}background: rgba(255,255,255,.18); color: #FFFFFF">${esc(prog[p.id] || '')}</span>`}${n != null && !soon ? `<span data-pc="${p.id}" style="${chipBase}background: rgba(255,255,255,.18); color: #FFFFFF">${n.toLocaleString()} ${n === 1 ? 'person' : 'people'} on this plan</span>` : `<span data-pc="${p.id}" hidden></span>`}</span></div>`;
    return soon ? `<div class="xp${pi === 0 ? ' on' : ''}" style="opacity: .85">${inner}</div>` : `<a href="${p.href}" class="xp${pi === 0 ? ' on' : ''}" ${lockedStory ? `data-actx="lockstory"${pi === 0 ? ' data-act="lockstory"' : ''}` : ''} aria-label="${esc(p.title)}">${inner}</a>`;
  }).join('');
  const res = ROOTS && rResume(), storyDone = Object.values(S.days).filter((r) => r.done).length;
  const rrow = (t, sub, href, btn) => `<a href="${href}" style="${card(4, 16, 16)}; text-decoration: none; color: inherit"><span style="${eyebrow('#8A440A')}">${esc(t)}</span><strong style="font-size: 17px">${esc(sub)}</strong><span style="align-self: flex-start; margin-top: 6px; display: inline-flex; align-items: center; min-height: 38px; padding: 0 18px; border-radius: 999px; font-size: 14px; background: #B85C0E; color: #FFFFFF; font-weight: 600">${btn}</span></a>`;
  const wk = Math.min(Math.max(todayN(), 1), DAYS.length);
  const reading = [storyOpen() ? rrow('The Whole Story', 'Day ' + wk + ' · ' + storyDone + ' of ' + TOTAL() + ' days done', '#plan', 'Open the reading plan') + `<button type="button" data-act="climb" data-kind="story" data-n="${wk}" style="align-self: flex-start; background: none; border: 0; padding: 0; font: inherit; color: #B85C0E; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; cursor: pointer">See my climb →</button>` : `<a href="#plans" data-act="lockstory" style="${card(4, 16, 16)}; text-decoration: none; color: inherit; opacity: .75"><span style="${eyebrow('#8A440A')}">The Whole Story</span><strong style="font-size: 17px">${LOCK_ICO} Opens after the Principles</strong></a>`]
    .concat(res && rootsDid > 0 ? [rrow('Roots: Start Here', res.p.title + ', day ' + res.k, '#rday/' + res.p.id + '/' + res.k, 'Continue')] : [])
    .concat(PRIN && prinDid > 0 && rResume(PRIN) ? [rrow('Biblical Principles', rResume(PRIN).p.title + ', day ' + rResume(PRIN).k, '#rday/' + rResume(PRIN).p.id + '/' + rResume(PRIN).k, 'Continue')] : []).join('');
  return page(rTop('#home', 'Back to today') + `<main style="max-width: 760px; margin: 0 auto; box-sizing: border-box; padding: 24px clamp(16px, 3vw, 28px) 56px; display: flex; flex-direction: column; gap: 16px"><div><h1 style="margin: 0; font-size: 32px; font-weight: 600">Plans</h1><p style="margin: 4px 0 0; color: #6B655D">Pick a plan. You can switch or follow more than one.</p>${nextStepLine()}</div><h2 style="margin: 0; font-size: 18px">You're reading</h2>${reading}</main><main style="max-width: 760px; margin: 0 auto; box-sizing: border-box; padding: 0 clamp(16px, 3vw, 28px); display: flex; align-items: center; justify-content: space-between; gap: 10px"><div><h2 style="margin: 0; font-size: 18px">All plans</h2><p style="margin: 2px 0 0; color: #6B655D; font-size: 14px">Tap a plan to open it.</p></div></main><div id="prow" class="xrow" tabindex="0" aria-label="All plans, tap one to open it" style="max-width: 760px; margin: 0 auto; box-sizing: border-box; display: flex; flex-direction: column; gap: 8px; padding: 14px clamp(16px, 3vw, 28px) 56px">${cards}</div>`);
}
async function loadPlanCounts() {
  if (!C || !C.planCount) return;
  for (const id of ['roots', 'story']) {
    const n = await C.planCount(id); if (n == null) continue; planCounts[id] = n;
    const el = document.querySelector('[data-pc="' + id + '"]'); if (el && n > 0) { el.hidden = false; el.textContent = n.toLocaleString() + (n === 1 ? ' person' : ' people') + ' on this plan'; }
  }
}
function viewRoots(set = ROOTS) {
  if (!set) return page(rTop('#home', 'Back to today') + rWrap('<p>Loading…</p>'));
  const res = rResume(set), total = set.plans.reduce((a, p) => a + p.days.length, 0), did = set.plans.reduce((a, p) => a + rCount(p), 0);
  const hero = `<section style="${card(10, 0, 20)}; background: #FBEEE2; border-color: #F0D9C3; overflow: hidden"><div style="margin: 0">${set === PRIN ? '<img src="img/prin.jpg" alt="" decoding="async" style="display: block; width: 100%; height: 210px; object-fit: cover; object-position: 50% 20%">' : rHeroArt}</div><div style="padding: 4px 22px 22px; display: flex; flex-direction: column; gap: 10px">
    <span style="${eyebrow('#8A440A')}">${esc(set.group)} · ${esc(set.path.title)}</span>
    <h1 style="margin: 0; font-size: 28px; font-weight: 600; line-height: 1.15">${esc((set.path && set.path.heading) || 'Knowing God, step by step')}</h1>
    <p style="margin: 0; color: #4A453F">${esc(set.path.blurb)} Start any day you like, and go at your own pace.</p>
    ${rBar(did, total)}<span style="font-size: 13px; color: #6B655D">${did} of ${total} days done</span>
    ${res ? `<a href="#rday/${res.p.id}/${res.k}" style="align-self: flex-start; display: inline-flex; align-items: center; min-height: 38px; padding: 0 18px; border-radius: 999px; font-size: 14px; background: #B85C0E; color: #FFFFFF; text-decoration: none; font-weight: 600">${res.fresh ? 'Start here' : 'Continue'} · ${esc(res.p.title)}, day ${res.k}</a>` : `<strong>${esc(set.path.done || 'You have finished all ten stages.')}</strong>`}
  </div></section>`;
  const startI = Math.max(0, res ? set.plans.indexOf(res.p) : 0);
  const list = set.plans.map((p, pi) => {
    const c = rCount(p), nx = rNext(p), lk = !pOpen(p), st = lk ? LOCK_ICO + ' Locked' : pSkipped(p.id) && c < p.days.length ? 'Skipped' : c === p.days.length ? 'Done' : c ? 'Day ' + nx + ' next' : p.days.length + ' days';
    return `<a href="#root/${p.id}" class="xp${pi === startI ? ' on' : ''}" ${lk ? `data-actx="lockpop" data-id="${p.id}"${pi === startI ? ' data-act="lockpop"' : ''}` : ''} aria-label="${esc('Stage ' + p.n + ', ' + p.title)}">
      <div class="xp-bg" ${lk ? 'style="filter: saturate(.6) brightness(.8)"' : ''}>${rArt(p.id, 420)}</div><div class="xp-sh"></div>
      <span class="xp-n">${p.n}</span><span class="xp-v">${esc(p.title)}</span>
      <div class="xp-in"><span style="${CHIP.next}; align-self: flex-start">${st}</span><strong style="font-size: 20px; line-height: 1.2; font-family: Outfit, sans-serif">${esc(p.title)}</strong><span style="font-size: 13px; opacity: .92">${esc(p.question)}</span>${rBar(c, p.days.length)}</div></a>`;
  }).join('');
  const arrow = (d, l) => `<button type="button" data-act="rscroll" data-d="${d}" aria-label="${l}" class="rarrow" style="width: 44px; height: 44px; border-radius: 50%; border: 1px solid #E1DBD2; background: #FFFFFF; font-size: 18px; cursor: pointer">${d < 0 ? ARR_L : ARR_R}</button>`;
  return page(rTop('#plans', 'All plans') + rWrap(hero + `<div style="display: flex; align-items: center; justify-content: space-between; gap: 10px"><div>${nextStepLine()}<h2 style="margin: 0; font-size: 18px">${esc(set.path.listTitle || 'The ten stages')}</h2><p style="margin: 2px 0 0; color: #6B655D; font-size: 14px">Tap a stage to open it. Start with stage 1 or pick any.</p></div></div>`) + `<div id="rrow" class="xrow" tabindex="0" aria-label="${esc(set.path.aria || 'Ten stages, tap one to open it')}" style="max-width: 760px; margin: 0 auto; box-sizing: border-box; display: flex; flex-direction: column; gap: 8px; padding: 4px clamp(16px, 3vw, 28px) 20px">${list}</div><div style="height: 40px"></div>`);
}
function xpOn(x) { x.parentElement.querySelectorAll('.xp').forEach((y) => { y.classList.remove('on'); y.removeAttribute('data-act'); }); x.classList.add('on'); if (x.dataset.actx) x.setAttribute('data-act', x.dataset.actx); }
document.addEventListener('mouseover', (e) => { const x = e.target.closest && e.target.closest('.xp'); if (x && !x.classList.contains('on') && window.matchMedia('(hover: hover)').matches) { xpOn(x); } });
document.addEventListener('click', (e) => { const x = e.target.closest && e.target.closest('.xp'); if (!x || x.classList.contains('on')) return; e.preventDefault(); e.stopImmediatePropagation(); xpOn(x); setTimeout(() => x.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 120); }, true);
function lockPop(p) {
  const all = pOrder(), set = rSet(p), prevs = all.slice(0, all.indexOf(p)).filter((q) => !pFinished(q)), prev = prevs[0], gap = prevs.length;
  document.querySelectorAll('.lkp').forEach((x) => x.remove());
  const o = document.createElement('div'); o.className = 'lkp'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', p.title + ' is locked');
  o.style.cssText = 'position: fixed; inset: 0; z-index: 70; display: grid; place-items: center; padding: 20px; background: rgba(20,16,12,.6)';
  const lk = 'color: #B85C0E; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; background: none; border: 0; padding: 0; font: inherit; cursor: pointer';
  o.innerHTML = `<div style="width: min(100%, 360px); background: #FFFFFF; border-radius: 22px; overflow: hidden; box-shadow: 0 20px 50px rgba(0,0,0,.35)"><div style="position: relative; filter: saturate(.7) brightness(.85)">${rArt(p.id, 170)}</div><div style="position: relative; margin: -20px auto 0; width: 40px; height: 40px; border-radius: 50%; background: #FFFFFF; display: grid; place-items: center; color: #6B655D; box-shadow: 0 2px 8px rgba(0,0,0,.2)">${LOCK_ICO}</div><div style="padding: 12px 22px 22px; display: flex; flex-direction: column; align-items: stretch; text-align: center; gap: 10px"><span style="${eyebrow('#8A440A')}">${esc(set === PRIN ? 'Principles' : 'Roots')} ${p.n} · not yet</span><strong style="font-family: Outfit, sans-serif; font-size: 22px">${esc(p.title)}</strong><p style="margin: 0; color: #4A453F">${gap > 1 ? `${gap} plans come before this one. Your next step is ${esc(prev.title)}.` : `This opens when you finish ${esc(prev ? prev.title : 'the one before it')}.`}</p>${prev ? `<a href="#root/${prev.id}" data-lk="x" style="display: inline-flex; align-items: center; justify-content: center; align-self: center; min-height: 36px; padding: 0 18px; border-radius: 999px; background: #B85C0E; color: #FFFFFF; text-decoration: none; font-weight: 600; font-size: 13px; text-align: center; margin-top: 2px">Go to ${esc(prev.title)}</a>` : ''}<button type="button" data-lk="skip" style="${lk}; align-self: center; min-height: 36px">${gap > 1 ? "I've already done all of these" : "I've already done this"}</button><button type="button" data-lk="close" style="${lk}; align-self: center; min-height: 36px; color: #6B655D; font-weight: 500">Close</button></div></div>`;
  o.addEventListener('click', (e) => {
    const t = e.target.closest('[data-lk]');
    if (e.target === o || (t && t.dataset.lk !== 'skip')) { o.remove(); return; }
    if (t && prev) { tk().skip = tk().skip || {}; prevs.forEach((q) => { tk().skip[q.id] = iso(today()); }); save(true); o.remove(); toast('Skipped. The next plan is open.'); rerender(); }
  });
  document.body.appendChild(o); const f = o.querySelector('[data-lk]'); if (f) f.focus();
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-act="lockpop"]'); if (!a) return; e.preventDefault(); const p = rPlan(a.dataset.id); if (p) lockPop(p);
});
function storyLockPop() {
  const left = pOrder().filter((q) => !pFinished(q)), first = left[0];
  document.querySelectorAll('.lkp').forEach((x) => x.remove());
  const o = document.createElement('div'); o.className = 'lkp'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'The Whole Story is locked');
  o.style.cssText = 'position: fixed; inset: 0; z-index: 70; display: grid; place-items: center; padding: 20px; background: rgba(20,16,12,.6)';
  const lk = 'color: #B85C0E; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; background: none; border: 0; padding: 0; font: inherit; cursor: pointer; align-self: center; min-height: 36px';
  const st = PLANS_HUB.find((q) => q.id === 'story');
  o.innerHTML = `<div style="width: min(100%, 360px); background: #FFFFFF; border-radius: 22px; overflow: hidden; box-shadow: 0 20px 50px rgba(0,0,0,.35)"><div style="position: relative; height: 170px; filter: saturate(.7) brightness(.85)">${st ? st.art().replace('<svg ', '<svg style="position:absolute;inset:0;width:100%;height:100%" ') : ''}</div><div style="position: relative; margin: -20px auto 0; width: 40px; height: 40px; border-radius: 50%; background: #FFFFFF; display: grid; place-items: center; color: #6B655D; box-shadow: 0 2px 8px rgba(0,0,0,.2)">${LOCK_ICO}</div><div style="padding: 12px 22px 22px; display: flex; flex-direction: column; align-items: stretch; text-align: center; gap: 10px"><span style="${eyebrow('#8A440A')}">Not yet</span><strong style="font-family: Outfit, sans-serif; font-size: 22px">The Whole Story</strong><p style="margin: 0; color: #4A453F">It opens after Roots and the Principles. ${first ? `${left.length} plan${left.length === 1 ? '' : 's'} to go. Your next step is ${esc(first.title)}.` : ''}</p>${first ? `<a href="#rday/${first.id}/${rNext(first) || 1}" data-lk="x" style="display: inline-flex; align-items: center; justify-content: center; align-self: center; min-height: 36px; padding: 0 18px; border-radius: 999px; background: #B85C0E; color: #FFFFFF; text-decoration: none; font-weight: 600; font-size: 13px">Go to ${esc(first.title)}</a>` : ''}<button type="button" data-lk="skip" style="${lk}">I've already done all of these</button><button type="button" data-lk="close" style="${lk}; color: #6B655D; font-weight: 500">Close</button></div></div>`;
  o.addEventListener('click', (e) => {
    const t = e.target.closest('[data-lk]');
    if (e.target === o || (t && t.dataset.lk !== 'skip')) { o.remove(); return; }
    if (t) { tk().skip = tk().skip || {}; left.forEach((q) => { tk().skip[q.id] = iso(today()); }); S.profile.storyOpen = true; save(true); o.remove(); toast('Skipped. The Whole Story is open.'); rerender(); }
  });
  document.body.appendChild(o); const f = o.querySelector('[data-lk]'); if (f) f.focus();
}
document.addEventListener('click', (e) => { const a = e.target.closest('[data-act="lockstory"]'); if (a) { e.preventDefault(); storyLockPop(); } });
function viewLocked(p) {
  const all = pOrder(), set = rSet(p), prevs = all.slice(0, all.indexOf(p)).filter((q) => !pFinished(q)), prev = prevs[0];
  return page(rTop(rBase(set), 'All stages') + rWrap(`<section style="display: flex; flex-direction: column; gap: 12px"><span style="${eyebrow('#8A440A')}">Not yet · ${esc(set === PRIN ? 'Principles' : 'Roots')} ${p.n}</span><h1 style="margin: 0; font-size: 28px; font-weight: 600">${esc(p.title)}</h1><p style="margin: 0; color: #4A453F">This opens when you finish ${esc(prev ? prev.title : 'the one before it')}. One step at a time.</p>
    ${prev ? `<a href="#root/${prev.id}" style="color: #B85C0E; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; background: none; border: 0; padding: 0; font: inherit; cursor: pointer; align-self: flex-start">Go to ${esc(prev.title)} →</a>` : ''}
    <button type="button" data-act="rskip" data-id="${prevs.map((q) => q.id).join(',')}" style="color: #B85C0E; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; background: none; border: 0; padding: 0; font: inherit; cursor: pointer; align-self: flex-start">I've already done this</button>
    <p style="margin: 0; color: #6B655D; font-size: 13px">This marks the one before as skipped, not finished, and opens this one.</p></section>`));
}
function viewRoot(id) {
  const p = rPlan(id); if (!p) return viewRoots();
  if (!pOpen(p)) return viewLocked(p);
  const nx = rNext(p), c = rCount(p);
  const days = p.days.map((d, i) => `<a href="#rday/${p.id}/${i + 1}" style="display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 12px; border: 1px solid #E8E3DC; background: #FFFFFF; text-decoration: none; color: inherit; min-height: 44px"><span style="flex: 0 0 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; font-size: 13px; font-weight: 600; ${rDone(p.id, i + 1) ? 'background:#4F8A63;color:#FFFFFF' : 'background:#F1EEE9;color:#6B655D'}">${rDone(p.id, i + 1) ? '✓' : i + 1}</span><span style="display: flex; flex-direction: column"><strong style="font-size: 15px">${esc(pretty(d.ref))}</strong><span style="font-size: 13px; color: #6B655D">${esc(d.show)}</span></span></a>`).join('');
  const set = rSet(p), nxt = set.plans[p.n] || null;
  return page(rTop(rBase(set), 'All stages') + rWrap(`<div style="border-radius: 20px; overflow: hidden">${rArt(p.id, 190)}</div><section style="display: flex; flex-direction: column; gap: 10px"><span style="${eyebrow('#8A440A')}">Stage ${p.n} of ${set.plans.length} · ${p.days.length} days</span><h1 style="margin: 0; font-size: 30px; font-weight: 600">${esc(p.title)}</h1><p style="margin: 0; font-size: 17px; color: #4A453F"><em>${esc(p.question)}</em></p><p style="margin: 0">${esc(p.intro)}</p>${rBar(c, p.days.length)}
    ${nx ? `<a href="#rday/${p.id}/${nx}" style="align-self: flex-start; display: inline-flex; align-items: center; min-height: 38px; padding: 0 18px; border-radius: 999px; font-size: 14px; background: #B85C0E; color: #FFFFFF; text-decoration: none; font-weight: 600">${c ? 'Continue with day ' + nx : 'Start day 1'}</a>` : `<strong style="color: #2F5F3E">Stage complete.</strong>${nxt ? ` <a href="#root/${nxt.id}">Next: ${esc(nxt.title)}</a>` : ''}`}</section>
    <section style="${card(6, 16, 14)}; background: #FBFAF8"><span style="${eyebrow()}">Memory ${p.memory.length > 1 ? 'verses' : 'verse'} for this stage</span>${p.memory.map((m) => `<p data-verse="${esc(m)}" style="margin: 0; font-family: Literata, Georgia, serif">${esc(m)}</p>`).join('')}</section>
    ${c && c < p.days.length && pStart(p.id) && pToday(p) > c ? `<button type="button" data-act="ragain" data-id="${p.id}" style="align-self: flex-start; background: none; border: 0; padding: 0; font: inherit; color: #B85C0E; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; cursor: pointer">Continue from today</button>` : ''}
    <h2 style="margin: 4px 0 0; font-size: 18px">Days</h2><div style="display: flex; flex-direction: column; gap: 8px">${days}</div>
    ${nxt ? `<p style="margin: 8px 0 0; color: #6B655D; font-size: 14px">${esc(p.bridge)}</p>` : ''}`));
}
function viewRDay(id, k) {
  const p = rPlan(id); if (!p || !p.days[k - 1]) return viewRoots();
  if (!pOpen(p)) return viewLocked(p);
  if (!pDayOpen(p, k)) { location.replace('#root/' + id); return viewRoot(id); }
  const rk = k, d = p.days[k - 1], r = rRec(id, k), last = k === p.days.length, set = rSet(p), nxt = set.plans[p.n] || null;
  const RL = outsideLinks(d.ref.split(';')[0], S.profile.outside);
  if (readerState.n !== 'r' + id + k) { readerState.n = 'r' + id + k; readerState.all = false; readerState.chapter = false; }
  const nextHref = !last ? `#rday/${id}/${k + 1}` : nxt ? `#root/${nxt.id}` : rBase(set);
  const nextLabel = !last ? 'Day ' + (k + 1) + ' →' : nxt ? 'Next stage: ' + nxt.title + ' →' : 'All stages';
  const q = QUESTIONS.map((qq, i) => { const done = !!(r.answers[i] || '').trim(), k = 'r' + id + '.' + rk + '.' + i; return `<details data-qk="${k}" ${qOpen[k] ? 'open' : ''} style="border: 1px solid #E8E3DC; border-radius: 14px; background: #FFFFFF; overflow: hidden"><summary style="cursor: pointer; list-style: none; display: flex; gap: 12px; align-items: center; min-height: 52px; box-sizing: border-box; padding: 10px 14px; font-weight: 600"><span style="flex: 0 0 26px; width: 26px; height: 26px; border-radius: 8px; background: ${done ? '#E3EFE6' : '#FBEEE2'}; color: ${done ? '#2F5F3E' : '#8A440A'}; display: inline-flex; align-items: center; justify-content: center; line-height: 1; font-size: 13px">${done ? '✓' : i + 1}</span><span style="flex: 1">${esc(qq)}</span><span aria-hidden="true" style="color: #8A8178; font-size: 18px; line-height: 1">${qOpen[k] ? '−' : '+'}</span></summary><div style="padding: 0 14px 14px"><label for="ra${i}" style="${SR}">${esc(qq)}</label><textarea id="ra${i}" data-rans="${i}" placeholder="Write your answer…" style="min-height: 72px; box-sizing: border-box; width: 100%; resize: vertical; padding: 12px 14px; border: 1px solid #E1DBD2; border-radius: 12px; background: #FBFAF8; font-size: 16px; font-family: inherit">${esc(r.answers[i])}</textarea></div></details>`; }).join('');
  return page(rTop('#root/' + id, p.title) + rWrap(`<div style="border-radius: 16px; overflow: hidden">${rArt(p.id, 96)}</div><section style="display: flex; flex-direction: column; gap: 8px"><span style="${eyebrow('#8A440A')}">Stage ${p.n} · ${esc(p.title)} · Day ${k} of ${p.days.length}${last ? ' · Review day' : ''}</span><h1 style="margin: 0; font-size: 30px; font-weight: 600; line-height: 1.15">${esc(pretty(d.ref))}</h1><p style="margin: 0; color: #4A453F; font-size: 17px"><strong>Look for:</strong> ${esc(d.show)}</p></section>
    <section style="${card(8, 18, 16)}; padding: 0; overflow: hidden"><div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 18px; border-bottom: 1px solid #F1EEE9; background: #FBFAF8"><div style="display: flex; align-items: center; gap: 10px"><label for="version" style="font-size: 13px; color: #6B655D; font-weight: 500">Read in</label><select id="version" data-act="translation" style="min-height: 40px; padding: 0 12px; border: 1px solid #D9D2C8; border-radius: 10px; background: #FFFFFF; font-family: inherit; font-size: 14px; font-weight: 600; color: #1F1D1A">${VERSIONS.map(([kk, l]) => `<option value="${kk}" ${S.profile.translation === kk ? 'selected' : ''}>${l}</option>`).join('')}</select></div><div style="display: flex; align-items: center; gap: 6px"><button type="button" data-act="size-" aria-label="Smaller text" style="width: 40px; height: 40px; border-radius: 10px; border: 1px solid #E1DBD2; background: #FFFFFF; font-size: 13px; color: #1F1D1A">A−</button><button type="button" data-act="size+" aria-label="Larger text" style="width: 40px; height: 40px; border-radius: 10px; border: 1px solid #E1DBD2; background: #FFFFFF; font-size: 17px; color: #1F1D1A">A+</button><button type="button" data-act="chapter" aria-pressed="${readerState.chapter}" style="min-height: 40px; padding: 0 12px; border-radius: 10px; border: ${readerState.chapter ? '2px solid #B85C0E' : '1px solid #E1DBD2'}; background: ${readerState.chapter ? '#FFFBF6' : '#FFFFFF'}; font-size: 13px; color: #1F1D1A">${readerState.chapter ? 'Just today’s verses' : 'Whole chapter'}</button></div></div><div id="rpassage" data-ref="${esc(d.ref)}" style="padding: 18px 22px; font-family: Inter, system-ui, sans-serif; font-size: ${S.profile.textSize}px; line-height: 1.75; display: flex; flex-direction: column; gap: 10px">Loading the passage…</div><div style="display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: 14px 18px; border-top: 1px solid #F1EEE9; background: #FBFAF8"><span style="font-size: 14px; color: #4A453F; flex: 1 1 200px">Prefer another version? Opens ${esc(pretty(d.ref))} directly.</span><label for="outside" style="${SR}">Other version</label><select id="outside" data-act="outside" style="min-height: 44px; padding: 0 12px; border: 1px solid #D9D2C8; border-radius: 10px; background: #FFFFFF; font-family: inherit; font-size: 14px; font-weight: 600; color: #1F1D1A">${['NIV', 'ESV', 'NLT', 'NKJV', 'AMP'].map((v) => `<option ${S.profile.outside === v ? 'selected' : ''}>${v}</option>`).join('')}</select><a href="${RL.gateway}" target="_blank" rel="noopener" style="display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 14px; border-radius: 10px; background: #24211D; color: #F7F5F2; text-decoration: none; font-size: 14px; font-weight: 600">Bible Gateway ↗</a><a href="${RL.yv}" target="_blank" rel="noopener" style="display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 14px; border-radius: 10px; border: 1px solid #D9D2C8; color: #1F1D1A; text-decoration: none; font-size: 14px; font-weight: 600">YouVersion ↗</a></div></section>
    <section style="${card(6, 16, 14)}; background: #FBEEE2; border-color: #F0D9C3"><span style="${eyebrow('#8A440A')}">Key verse · ${esc(pretty(d.verse))}</span><p data-verse="${esc(d.verse)}" style="margin: 0; font-family: Inter, system-ui, sans-serif; font-size: 17px">…</p></section>
    <details class="tg"><summary>Go deeper (optional)</summary><p style="margin: 0; padding: 0 0 14px; color: #3A352F">${esc(d.insight)}</p></details>
    <section id="questions" style="display: flex; flex-direction: column; gap: 14px; scroll-margin-top: 16px"><h2 style="margin: 0; font-size: 18px">Questions</h2>${q}</section>
    ${commBox(rSet(p) === PRIN ? 'prin' : 'roots', id + '.' + k)}
    <section style="${card(8, 16, 14)}"><span style="${eyebrow()}">Pray</span><p style="margin: 0; font-style: italic">${esc(d.prayer)}</p></section>
    <button type="button" data-act="rdone" data-id="${id}" data-k="${k}" aria-pressed="${r.done}" style="min-height: 40px; padding: 0 20px; font-size: 14px; border-radius: 999px; border: ${r.done ? '2px solid #4F8A63' : '0'}; background: ${r.done ? '#E3EFE6' : '#B85C0E'}; color: ${r.done ? '#2F5F3E' : '#FFFFFF'}; font-size: 16px; font-weight: 600; font-family: inherit; cursor: pointer">${r.done ? '✓ Day done (tap to undo)' : 'Mark day ' + k + ' done'}</button>
    <button type="button" data-act="climb" data-kind="plan" data-id="${id}" data-k="${k}" style="min-height: 44px; background: none; border: 0; color: #B85C0E; font-weight: 600; font-size: 14px; cursor: pointer">See my climb →</button>
    <div style="display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap">${k > 1 ? `<a href="#rday/${id}/${k - 1}" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 14px; border-radius: 10px; border: 1px solid #E8E3DC; text-decoration: none; color: #1F1D1A">← Day ${k - 1}</a>` : '<span></span>'}<a href="${nextHref}" style="display: inline-flex; align-items: center; min-height: 44px; padding: 0 14px; border-radius: 10px; border: 1px solid #E8E3DC; text-decoration: none; color: #1F1D1A">${esc(nextLabel)}</a></div>`));
}
async function fillRDay() {
  const el = $('#rpassage'); if (!el) return;
  try {
    let ref = el.dataset.ref;
    if (readerState.chapter) ref = parseRef(ref).map((q) => BOOKS[q.b][0] + ' ' + q.c1 + (q.c2 > q.c1 ? '-' + q.c2 : '')).join('; ');
    const segs = await getPassage(S.profile.translation, ref);
    if (!$('#rpassage')) return;
    const sup = (v) => `<sup style="font-family: Inter, sans-serif; font-size: 11px; color: #A9530C; font-weight: 600; margin-right: 3px">${v}</sup>`;
    const sb = parseRef(ref); el.innerHTML = segs.map((s, si) => `<p style="margin: 0">${s.verses.map((v) => vsp(sb[si] ? sb[si].b : null, v.c, v.v, sup(v.v) + esc(v.text))).join(' ')}</p>`).join('') + bibleCredit();
  } catch (e) { el.innerHTML = '<p style="margin: 0">The passage will load when you are online. Reference: ' + esc(el.dataset.ref) + '</p>'; }
}
document.addEventListener('input', (e) => {
  const t = e.target; if (t.dataset.rans == null) return;
  const [, id, k] = location.hash.slice(1).split('/'); rRec(id, +k).answers[+t.dataset.rans] = t.value; save(); const tk = t.closest('details') && t.closest('details').querySelector('summary span'); if (tk) { const dn = !!t.value.trim(); tk.textContent = dn ? '✓' : (+t.dataset.rans + 1); tk.style.background = dn ? '#E3EFE6' : '#FBEEE2'; tk.style.color = dn ? '#2F5F3E' : '#8A440A'; }
});
document.addEventListener('click', (e) => {
  const sc = e.target.closest('[data-act="rscroll"]'); if (sc) { const row = $('#' + (sc.dataset.t || 'rrow')); if (row) row.scrollBy({ left: +sc.dataset.d * 270, behavior: 'smooth' }); return; }
  const t = e.target.closest('[data-act="rdone"]'); if (!t) return;
  const r = rRec(t.dataset.id, +t.dataset.k); r.done = !r.done; r.doneAt = r.done ? iso(today()) : undefined;
  if (r.done) { tk().start = tk().start || {}; tk().start[t.dataset.id] = tk().start[t.dataset.id] || iso(today()); tk().started[t.dataset.id] = tk().started[t.dataset.id] || iso(today()); if (C && C.joinPlan && net.user && ROOTS && ROOTS.plans.some((q) => q.id === t.dataset.id)) C.joinPlan('roots'); }
  save(true); rerender(); if (r.done) { toast('Day ' + t.dataset.k + ' done'); climbPlan(t.dataset.id, +t.dataset.k, true); }
});
document.addEventListener('click', (e) => {
  const sk = e.target.closest('[data-act="rskip"]'); if (sk && sk.dataset.id) { tk().skip = tk().skip || {}; sk.dataset.id.split(',').forEach((i) => { tk().skip[i] = iso(today()); }); save(true); toast('Skipped. The next plan is open.'); rerender(); return; }
  const ra = e.target.closest('[data-act="ragain"]'); if (ra) { const p = rPlan(ra.dataset.id); tk().start = tk().start || {}; tk().start[p.id] = iso(new Date(today().getTime() - 864e5 * rCount(p))); save(true); toast('Dates moved to today. Finished days are kept.'); rerender(); }
});

/* ---------- My verses: tap a verse to highlight or save it, with a note ---------- */
const HV_COL = ['#FCE9A8', '#CFE8D4', '#CFE0F3'];
const NOTE_ICO = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align: -2px"><path d="M4 4h16v12H9l-5 4z"/><path d="M8 9h8M8 12h5"/></svg>';
const noteBadge = (e) => (e && !e.del && (e.n || '').trim() ? `<span class="vn" role="img" aria-label="Has a note" title="${esc(e.n)}">${NOTE_ICO}</span>` : '');
const hvName = (b, c, v) => (b === 18 ? 'Psalm' : BOOKS[b][0]) + ' ' + c + ':' + v;
const hvList = () => Object.entries(S.hv || {}).filter(([, e]) => !e.del).sort((x, y) => (y[1].at || 0) - (x[1].at || 0));
function vsp(b, c, v, inner) {
  if (b == null) return inner;
  const k = b + ':' + c + ':' + v, e = S.hv && S.hv[k], on = e && !e.del;
  return `<span class="vs" data-vk="${k}" tabindex="0" role="button"${on ? ` style="background: ${HV_COL[e.c || 0]}; border-radius: 4px; box-decoration-break: clone; -webkit-box-decoration-break: clone; padding: 1px 2px"` : ''}>${inner}${noteBadge(e)}</span>`;
}
function paintVerse(k) {
  const e = S.hv && S.hv[k], on = e && !e.del;
  document.querySelectorAll('.vs[data-vk="' + k + '"]').forEach((el) => { el.style.background = on ? HV_COL[e.c || 0] : ''; el.style.borderRadius = on ? '4px' : ''; el.style.padding = on ? '1px 2px' : ''; el.querySelector('.vn')?.remove(); const nb = noteBadge(e); if (nb) el.insertAdjacentHTML('beforeend', nb); });
}
function verseSheet(span) {
  document.getElementById('vsheet')?.remove();
  const k = span.dataset.vk, [b, c, v] = k.split(':').map(Number), sup = span.querySelector('sup');
  const text = span.textContent.slice(sup ? sup.textContent.length : 0).trim();
  S.hv = S.hv || {};
  const o = document.createElement('div'); o.id = 'vsheet'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Save verse');
  o.style.cssText = 'position: fixed; inset: 0; z-index: 70; display: flex; align-items: flex-end; justify-content: center; background: rgba(20,16,12,.35)';
  const draw = () => {
    const e = S.hv[k], on = e && !e.del;
    o.innerHTML = `<div style="width: min(100%, 520px); box-sizing: border-box; background: #FFFFFF; border-radius: 20px 20px 0 0; padding: 18px 18px calc(18px + env(safe-area-inset-bottom, 0px)); display: flex; flex-direction: column; gap: 10px; box-shadow: 0 -10px 40px rgba(0,0,0,.25)">
      <strong style="font-family: Outfit, sans-serif; font-size: 18px">${esc(hvName(b, c, v))}</strong>
      <p style="margin: 0; font-size: 15px; color: #4A453F; max-height: 90px; overflow: auto">${esc(text)}</p>
      <div style="display: flex; align-items: center; gap: 10px">${HV_COL.map((col, i) => `<button type="button" data-hc="${i}" aria-label="Highlight ${['yellow', 'green', 'blue'][i]}" style="width: 30px; height: 30px; min-height: 30px; padding: 0; border-radius: 50%; background: ${col}; border: ${on && (e.c || 0) === i ? '3px solid #B85C0E' : '2px solid #E1DBD2'}; cursor: pointer"></button>`).join('')}<span style="font-size: 13px; color: #6B655D">${on ? 'Saved to My verses' : 'Pick a colour to save it'}</span></div>
      <textarea id="vnote" rows="2" placeholder="Add a note (optional)" style="width: 100%; box-sizing: border-box; border: 1px solid #E1DBD2; border-radius: 12px; padding: 10px 12px; font: inherit; font-size: 15px">${on ? esc(e.n || '') : ''}</textarea>
      <div style="display: flex; align-items: center; justify-content: space-between"><button type="button" data-vlearn style="background: none; border: 0; padding: 8px 0; font: inherit; font-size: 14px; font-weight: 600; color: #B85C0E">Learn this verse</button><a href="#myverses" data-vclose style="font-size: 14px; font-weight: 600">My verses${hvList().length ? ' (' + hvList().length + ')' : ''}</a><span style="display: flex; gap: 14px">${on ? '<button type="button" data-vrm style="background: none; border: 0; padding: 8px 4px; font: inherit; font-size: 14px; color: #6B655D; text-decoration: underline; cursor: pointer">Remove</button>' : ''}<button type="button" data-vclose style="background: none; border: 0; padding: 8px 4px; font: inherit; font-size: 14px; font-weight: 600; color: #B85C0E; cursor: pointer">Done</button></span></div></div>`;
  };
  draw(); document.body.appendChild(o);
  const set = (patch) => { const old = S.hv[k] && !S.hv[k].del ? S.hv[k] : { c: 0, n: '', t: text, r: hvName(b, c, v) }; S.hv[k] = Object.assign({}, old, { t: text, r: hvName(b, c, v), at: Date.now() }, patch); save(true); paintVerse(k); };
  o.addEventListener('click', (ev) => {
    const hc = ev.target.closest('[data-hc]'); if (hc) { const note = o.querySelector('#vnote').value; set({ c: +hc.dataset.hc, n: note }); draw(); return; }
    if (ev.target.closest('[data-vlearn]')) { o.remove(); learnSpans([span]); return; }
    if (ev.target.closest('[data-vrm]')) { S.hv[k] = { del: 1, at: Date.now() }; save(true); paintVerse(k); draw(); return; }
    if (ev.target.closest('[data-vclose]') || ev.target === o) { const n = o.querySelector('#vnote'); if (n && S.hv[k] && !S.hv[k].del && n.value !== (S.hv[k].n || '')) set({ n: n.value }); o.remove(); }
  });
  o.addEventListener('input', (ev) => { if (ev.target.id === 'vnote') { if (!S.hv[k] || S.hv[k].del) set({ n: ev.target.value }); else set({ n: ev.target.value }); } });
}
document.addEventListener('click', (e) => { const s = e.target.closest && e.target.closest('.vs'); if (s) verseSheet(s); });
document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('vs')) { e.preventDefault(); verseSheet(e.target); } });
const normW = (x) => x.toLowerCase().replace(/[^a-z0-9' ]/g, '').split(/\s+/).filter(Boolean);
function lcsLen(a, b) { const m = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0)); for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = a[i - 1] === b[j - 1] ? m[i - 1][j - 1] + 1 : Math.max(m[i - 1][j], m[i][j - 1]); return m[a.length][b.length]; }
async function saySay(btn) {
  const note = $('#vsayn'), set = (x) => { if (note) note.textContent = x; };
  if (!SPEECH) { markLearned(); set('Marked as learned. Well done.'); return; }
  const text = await curText(); if (!text) { set('This verse is not loaded yet.'); return; }
  const rec = new SPEECH(); rec.lang = 'en-US'; rec.interimResults = false; rec.maxAlternatives = 3; rec.continuous = false;
  btn.disabled = true; set('Listening… say the verse now.');
  rec.onresult = (ev) => {
    const want = normW(text); let best = 0;
    for (let i = 0; i < ev.results[0].length; i++) { const got = normW(ev.results[0][i].transcript); best = Math.max(best, lcsLen(want, got) / Math.max(want.length, 1)); }
    if (best >= 0.85) { set('Yes, that is it. Well done!'); markLearned(); } else set('Not quite (' + Math.round(best * 100) + '% matched). Try again, or practise once more.');
  };
  rec.onerror = (ev) => set(ev.error === 'not-allowed' ? 'Allow the microphone to use this.' : ev.error === 'no-speech' ? 'I did not hear anything. Try again.' : 'Could not listen. Try again.');
  rec.onend = () => { btn.disabled = false; };
  try { rec.start(); } catch (e) { btn.disabled = false; set('Could not start listening.'); }
}
const vsText = (sp) => { const sup = sp.querySelector('sup'); return sp.textContent.slice(sup ? sup.textContent.length : 0).replace(/\s+/g, ' ').trim(); };
function learnRef(spans) {
  const P = spans.map((sp) => sp.dataset.vk.split(':').map(Number)), f = P[0], l = P[P.length - 1];
  if (P.length === 1) return hvName(...f);
  if (f[0] === l[0] && f[1] === l[1]) return hvName(...f) + '–' + l[2];
  return hvName(...f) + ' – ' + hvName(...l);
}
function learnSpans(spans) {
  if (!spans.length) return;
  const ref = learnRef(spans), text = spans.map(vsText).join(' ');
  S.mylearn = S.mylearn || [];
  let m = S.mylearn.find((x) => x.ref === ref);
  if (!m) { m = { id: Date.now().toString(36), ref, text, at: Date.now() }; S.mylearn.push(m); save(true); toast('Added to your verses to learn.'); }
  location.hash = '#verse/my:' + m.id;
}
function saveSpans(spans) {
  S.hv = S.hv || {};
  spans.forEach((sp) => { const k = sp.dataset.vk, [b, c, v] = k.split(':').map(Number), old = S.hv[k] && !S.hv[k].del ? S.hv[k] : { c: 0, n: '' }; S.hv[k] = Object.assign({}, old, { t: vsText(sp), r: hvName(b, c, v), at: Date.now() }); paintVerse(k); });
  save(true); toast(spans.length > 1 ? spans.length + ' verses saved.' : 'Verse saved.');
}
function selSpans() {
  const s = window.getSelection(); if (!s || s.isCollapsed || !s.rangeCount) return [];
  const r = s.getRangeAt(0); return [...document.querySelectorAll('.vs')].filter((sp) => r.intersectsNode(sp));
}
let selTimer;
document.addEventListener('selectionchange', () => {
  clearTimeout(selTimer);
  selTimer = setTimeout(() => {
    const L = selSpans(); let bar = document.getElementById('selbar');
    if (!L.length) { bar?.remove(); return; }
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'selbar';
      bar.style.cssText = 'position: fixed; left: 50%; transform: translateX(-50%); bottom: calc(76px + env(safe-area-inset-bottom, 0px)); z-index: 60; display: flex; align-items: center; gap: 6px; padding: 6px; border-radius: 999px; background: #1F1D1A; box-shadow: 0 6px 24px rgba(0,0,0,.3)';
      bar.innerHTML = '<button type="button" data-sb="save" style="min-height: 36px; padding: 0 16px; border-radius: 999px; border: 0; background: #FFFFFF; color: #1F1D1A; font-weight: 600; font-size: 14px">Save</button><button type="button" data-sb="learn" style="min-height: 36px; padding: 0 16px; border-radius: 999px; border: 0; background: #C9650F; color: #FFFFFF; font-weight: 600; font-size: 14px">Learn</button>';
      bar.addEventListener('mousedown', (e) => e.preventDefault());
      bar.addEventListener('click', (e) => { const b = e.target.closest('[data-sb]'); if (!b) return; const sp = selSpans(); window.getSelection().removeAllRanges(); bar.remove(); if (b.dataset.sb === 'save') saveSpans(sp); else learnSpans(sp); });
      document.body.appendChild(bar);
    }
  }, 250);
});
function mvLink() {
  if (document.getElementById('mvl')) return; const h = document.querySelector('main h1, #app h1'); if (!h) return;
  const n = hvList().length, a = document.createElement('a'); a.id = 'mvl'; a.href = '#myverses'; a.textContent = 'My saved verses' + (n ? ' (' + n + ')' : '') + ' →';
  a.style.cssText = 'display: inline-block; margin: 6px 0 0; font-size: 14px; font-weight: 600'; h.insertAdjacentElement('afterend', a);
}
function viewMyVerses() {
  const L = hvList();
  const items = L.map(([k, e]) => `<section style="display: flex; flex-direction: column; gap: 8px; padding: 14px 0; border-top: 1px solid #E8E3DC"><div style="display: flex; align-items: center; gap: 10px"><span aria-hidden="true" style="width: 12px; height: 12px; border-radius: 50%; background: ${HV_COL[e.c || 0]}; border: 1px solid #D9D2C7"></span><strong style="font-family: Outfit, sans-serif; font-size: 17px">${esc(e.r || k)}</strong></div><p style="margin: 0; color: #4A453F">${esc(e.t || '')}</p><textarea data-hvn="${esc(k)}" rows="2" placeholder="Add a note" style="width: 100%; box-sizing: border-box; border: 1px solid #E1DBD2; border-radius: 12px; padding: 10px 12px; font: inherit; font-size: 15px">${esc(e.n || '')}</textarea><button type="button" data-hvdel="${esc(k)}" style="align-self: flex-start; background: none; border: 0; padding: 6px 0; font: inherit; font-size: 14px; color: #6B655D; text-decoration: underline; cursor: pointer">Remove</button></section>`).join('');
  return page(rTop('#verse', 'Verses') + rWrap(`<div><h1 style="margin: 0; font-size: 30px; font-weight: 600">My verses</h1><p style="margin: 4px 0 0; color: #6B655D">${L.length ? L.length + (L.length === 1 ? ' verse' : ' verses') + ' you saved while reading.' : 'Tap any verse while you read to highlight it, save it and add a note. It will show up here.'}</p></div>${items}`));
}
document.addEventListener('input', (e) => { const t = e.target; if (t.dataset && t.dataset.hvn != null && S.hv && S.hv[t.dataset.hvn]) { S.hv[t.dataset.hvn].n = t.value; S.hv[t.dataset.hvn].at = Date.now(); save(); } });
document.addEventListener('click', (e) => { const t = e.target.closest && e.target.closest('[data-hvdel]'); if (t && S.hv) { S.hv[t.dataset.hvdel] = { del: 1, at: Date.now() }; save(true); rerender(); } });

/* Starting plan chosen at setup, and pausing / resuming */
function applyPlanChoice() {
  const c = S.lastPlan || 'roots'; S.lastPlan = c; if (c === 'roots' || !ROOTS) return;
  tk().skip = tk().skip || {}; const t = iso(today());
  ROOTS.plans.forEach((p) => { tk().skip[p.id] = tk().skip[p.id] || t; });
  if (c === 'story') { (PRIN ? PRIN.plans : []).forEach((p) => { tk().skip[p.id] = tk().skip[p.id] || t; }); S.profile.storyOpen = true; }
}
const isPaused = () => !!S.profile.paused;
function pauseUI(r) {
  document.getElementById('pbar')?.remove(); document.getElementById('pbtn')?.remove();
  const root = app(); if (!root) return;
  if (isPaused() && (r === 'home' || r === 'today' || r === '' || r === 'plans' || r === 'plan')) { const d = document.createElement('div'); d.id = 'pbar'; d.innerHTML = pauseBar(); root.insertBefore(d, root.firstChild); }
  if (!isPaused() && r === 'plans') { const h = root.querySelector('main h1'); if (h) { const b = document.createElement('button'); b.id = 'pbtn'; b.type = 'button'; b.dataset.act = 'pauseplan'; b.textContent = 'Pause my plan'; b.style.cssText = 'align-self: flex-start; background: none; border: 0; padding: 6px 0; font: inherit; font-size: 14px; color: #6B655D; text-decoration: underline; cursor: pointer'; h.parentElement.appendChild(b); } }
}
function pauseBar() {
  return isPaused() ? `<div role="status" style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 16px; background: #FBEEE2; border-bottom: 1px solid #F0D9C3; font-size: 14px"><span>Your plan is paused. Reminders are off.</span><button type="button" data-act="resumeplan" style="min-height: 34px; padding: 0 16px; border-radius: 999px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 13px; cursor: pointer">Resume</button></div>` : '';
}
document.addEventListener('click', (e) => {
  const p = e.target.closest && e.target.closest('[data-act="pauseplan"]'), r = e.target.closest && e.target.closest('[data-act="resumeplan"]');
  if (p) { S.profile.paused = iso(today()); save(true); toast('Plan paused. Resume whenever you are ready.'); rerender(); }
  if (r) {
    const was = S.profile.paused, gap = was ? Math.max(0, diffDays(parseIso(was), today())) : 0;
    if (gap > 0 && S.profile.startDate) { S.profile.startDate = iso(addDays(parseIso(S.profile.startDate), gap)); } /* the calendar waits too, so no days count as missed */
    S.profile.paused = ''; save(true); toast('Welcome back. Pick up where you left off.'); rerender();
  }
});
function mergeTracks(out, b) {
  out.tracks = out.tracks || { days: {}, started: {} };
  const f = (r) => (r ? (r.done ? 100 : 0) + r.answers.join('').length + (r.prayer || '').length : -1);
  Object.keys((b.tracks && b.tracks.days) || {}).forEach((k) => { if (f(b.tracks.days[k]) > f(out.tracks.days[k])) out.tracks.days[k] = b.tracks.days[k]; });
  ['skip', 'start'].forEach((f) => { out.tracks[f] = Object.assign({}, (b.tracks && b.tracks[f]) || {}, out.tracks[f] || {}); });
  out.tracks.started = Object.assign({}, (b.tracks && b.tracks.started) || {}, out.tracks.started);
}
/* Games carousel: the card nearest the middle rises and straightens; the others tilt away, shrink and sink like a fanned hand of cards */
function focusCars() {
  document.querySelectorAll('.gcar').forEach((car) => {
    if (car.dataset.ready) return; car.dataset.ready = '1';
    const cards = [...car.querySelectorAll('.gcard')];
    let raf = 0, last = null, centers = [], half = 0;
    const measure = () => { centers = cards.map((c) => c.offsetLeft + c.offsetWidth / 2); half = car.clientWidth / 2; };
    const run = () => {
      raf = 0;
      const mid = car.scrollLeft + half;
      let best = -1, bd = 1e9;
      for (let i = 0; i < cards.length; i++) {
        const dx = centers[i] - mid, adx = Math.abs(dx);
        if (adx < bd) { bd = adx; best = i; }
        if (adx > 620) continue;
        const d = dx / 210, ad = Math.min(Math.abs(d), 2.4), c = cards[i];
        c.style.transform = 'translate3d(0,' + (ad * 16 + ad * ad * 6).toFixed(1) + 'px,0) rotate(' + (Math.max(-2.4, Math.min(2.4, d)) * 4.2).toFixed(2) + 'deg) scale(' + (1.07 - ad * .09).toFixed(3) + ')';
        const sh = c.firstElementChild; if (sh && sh.dataset.shade) sh.style.opacity = (Math.min(ad, 2) * .22).toFixed(2);
      }
      if (best >= 0 && cards[best] !== last) {
        last = cards[best];
        cards.forEach((c, i) => { c.dataset.focus = i === best ? '1' : '0'; c.style.zIndex = String(100 - Math.abs(i - best)); });
        const cap = document.getElementById('gcap'), pl = document.getElementById('gplay');
        if (cap) cap.textContent = last.dataset.desc || '';
        if (pl) { pl.setAttribute('href', last.getAttribute('href')); pl.setAttribute('aria-label', 'Play ' + last.dataset.name); }
      }
    };
    const q = () => { if (!raf) raf = requestAnimationFrame(run); };
    car.addEventListener('scroll', q, { passive: true });
    window.addEventListener('resize', () => { measure(); q(); });
    const c0 = cards[Math.min(2, Math.floor((cards.length - 1) / 2))];
    measure();
    if (c0) car.scrollLeft = c0.offsetLeft - (car.clientWidth - c0.offsetWidth) / 2;
    run(); setTimeout(() => { measure(); run(); }, 150);
  });
}
document.addEventListener('click', (e) => {
  const c = e.target.closest && e.target.closest('[data-gcard]'); if (!c || c.dataset.focus === '1') return;
  e.preventDefault(); const car = c.closest('.gcar'); car.scrollTo({ left: c.offsetLeft - (car.clientWidth - c.offsetWidth) / 2, behavior: 'smooth' });
}, true);
let lastPhone = null;
window.addEventListener('resize', () => { const p = isPhone(); if (lastPhone !== null && p !== lastPhone && S && S.onboarded && /^#?(home|plan)?$/.test(location.hash)) route(); lastPhone = p; });
async function fillVerses() {
  for (const el of document.querySelectorAll('[data-verse]')) {
    const t = await verseText(el.dataset.verse);
    el.textContent = t ? '“' + t + '”' : pretty(el.dataset.verse);
  }
}
async function fillMins() {
  const el = $('[data-mins]'); if (!el) return;
  try { const p = await getPassage(S.profile.translation, el.dataset.mins); const words = p.reduce((a, s) => a + s.verses.reduce((x, v) => x + v.text.split(/\s+/).length, 0), 0); el.textContent = 'About ' + Math.max(5, Math.round((words / 180 + 8) / 5) * 5) + ' min'; } catch (e) { el.textContent = ''; }
}
function applyTheme() {
  const t = S.profile.theme, dark = t === 'dark' || (t === 'night' && new Date().getHours() < 6);
  document.documentElement.classList.toggle('dark', !!dark);
}
/* ---------- The climb (mountain walk) ---------- */
const jn = () => (S.jn = S.jn || { n: 0, seen: {} });
function climbStory(n, just, after) {
  const d = DAYS[n - 1], w = d.week, f = firstNOfWeek(d.wi), len = w.days.length, tn = todayN();
  const done = w.days.map((x, i) => isDone(f + i)), missed = w.days.map((x, i) => !isDone(f + i) && f + i < tn);
  const ti = tn - f;
  openClimb({ title: shortTitle(w), sub: 'Whole Story', total: len, done, missed, today: ti >= 0 && ti < len ? ti : -1, just: just ? n - f : -1, mem: jn(), save: () => save() }, after);
}
function climbPlan(id, k, just, after) {
  const p = rPlan(id); if (!p) return;
  const len = p.days.length, done = p.days.map((x, i) => rDone(id, i + 1)), nx = done.indexOf(false);
  openClimb({ title: p.title, sub: (rSet(p) === PRIN ? 'Principles' : 'Roots') + ' · Plan ' + p.n, total: len, done, missed: done.map((x, i) => !x && pStart(id) && i < pToday(p)), today: nx, just: just ? k - 1 : -1, mem: jn(), save: () => save() }, after);
}
function showRidge() {
  const tn = todayN(), wk = WEEKS.map((w, wi) => { const f = firstNOfWeek(wi); const dn = w.days.filter((_, i) => isDone(f + i)).length; return { title: shortTitle(w), done: dn, total: w.days.length, today: tn >= f && tn < f + w.days.length }; });
  openRidge({ weeks: wk, onPick: (wi) => climbStory(firstNOfWeek(wi)) });
}
document.addEventListener('click', (e) => { if (e.target.closest('[data-act="ridge"]')) { e.preventDefault(); showRidge(); } });
function homeLine() {
  const n = todayN(), k = diffDays(new Date(2024, 0, 1), today());
  const back = n > 1 && n <= DAYS.length && !isDone(n) && !isDone(n - 1);
  return back ? JRETURN[k % JRETURN.length] : JGREET[k % JGREET.length];
}
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-act="climb"]'); if (!t) return;
  if (t.dataset.kind === 'story') climbStory(+t.dataset.n, false); else climbPlan(t.dataset.id, +t.dataset.k, false);
});
function toast(msg) { document.querySelectorAll('.toast').forEach((x) => x.remove()); const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }
const curDayFromHash = () => +location.hash.split('/')[1];
function updateWa() { const a = $('[data-act="wa"]'); if (a) a.href = 'https://wa.me/?text=' + encodeURIComponent(shareText(curDayFromHash())); }
const rerender = () => { const keep = window.scrollY; route(); window.scrollTo(0, keep); };

function downloadBackup() {
  const data = JSON.stringify(S, null, 1);
  try {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = 'remain-backup-' + iso(today()) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    S.lastBackup = iso(today()); save(true); toast('Backup downloaded');
  } catch (e) { toast('Download isn’t available here.'); }
}
function restoreFrom(text) {
  try { const d = JSON.parse(text); if (!d || !d.profile || !d.days) throw 0; localStorage.setItem(KEY, JSON.stringify(d)); load(); save(true); toast('Backup restored'); route(); } catch (e) { toast('That doesn’t look like a Remain backup.'); }
}
async function shareImage(n) {
  const d = DAYS[n - 1], vt = await verseText(d.week.verse);
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1080; const x = c.getContext('2d');
  x.fillStyle = '#24211D'; x.fillRect(0, 0, 1080, 1080);
  x.fillStyle = '#B85C0E'; x.fillRect(0, 0, 1080, 14);
  x.fillStyle = '#E9A25C'; x.font = '600 34px Inter, sans-serif'; x.fillText('REMAIN · DAY ' + n, 90, 150);
  x.fillStyle = '#F7F5F2'; x.font = '600 72px Outfit, Inter, sans-serif'; x.fillText(pretty(d.day.ref), 90, 250);
  const wrap = (text, y, size, color, font, lh, max) => { x.fillStyle = color; x.font = font; const words = text.split(' '); let line = ''; let lines = 0; for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > 900) { x.fillText(line, 90, y); y += lh; line = w; if (++lines >= max) return y; } else line = t; } if (line) { x.fillText(line, 90, y); y += lh; } return y; };
  let y = wrap(d.day.context, 330, 36, '#D6D0C7', '400 36px Inter, sans-serif', 52, 4);
  y = wrap('“' + vt + '”', y + 70, 44, '#F7F5F2', '400 44px Inter, system-ui, sans-serif', 64, 7);
  x.fillStyle = '#E9A25C'; x.font = '600 32px Inter, sans-serif'; x.fillText(pretty(d.week.verse), 90, y + 20);
  x.fillStyle = '#CFC8BE'; x.font = '400 30px Inter, sans-serif'; x.fillText('Remain · Rooted in the Word.', 90, 1000);
  c.toBlob(async (blob) => {
    const file = new File([blob], 'remain-day-' + n + '.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Remain · Day ' + n }); return; } catch (e) { return; } }
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); toast('Image saved'); } catch (e) { toast('Images can’t be saved here.'); }
  }, 'image/png');
}
async function shareTextOut(title, text) {
  if (navigator.share) { try { await navigator.share({ title, text }); return; } catch (e) { return; } }
  try { await navigator.clipboard.writeText(text); toast('Copied. Paste it into any app.'); } catch (e) { toast('Sharing isn’t available here.'); }
}

function appUrl() { return location.hostname.endsWith('github.io') ? location.origin + location.pathname : 'https://quojonii.github.io/Remain/'; }
function addStarterGoal() {
  const g = { daily: ['Reading days', 'Read every day for the first 90 days', 90], five: ['Reading days', 'Study 5 days a week for the first 90 days', 64], verses: ['Memory verses', 'Learn every memory verse in the first 90 days', 13] }[S.goal];
  S.goals = S.goals || [];
  S.goals.push({ id: 'm90', title: 'Reach the first 90 days', kind: 'Milestone', target: 90, by: iso(addDays(start(), 89)), why: '', created: S.profile.startDate, reached: null });
  if (g) S.goals.push({ id: 'g0', title: g[1], kind: g[0], target: g[2], by: iso(addDays(start(), 89)), why: '', created: S.profile.startDate, reached: null });
}
function remindersIcs() {
  const r = S.reminders, url = appUrl(), stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const d0 = iso(today() < start() ? start() : today()).replace(/-/g, '');
  const ev = (id, title, time, desc, rule, dur) => ['BEGIN:VEVENT', 'UID:remain-' + id + '@quojonii.github.io', 'DTSTAMP:' + stamp, 'DTSTART:' + d0 + 'T' + time.replace(':', '') + '00', 'DURATION:' + (dur || 'PT15M'), 'RRULE:' + rule, 'SUMMARY:' + title, 'DESCRIPTION:' + desc + '\\n' + url, 'URL:' + url, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + title, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'].join('\r\n');
  const rh = rhythmOf(), tdy = buildDay(rh, nudgeCtx(today()), iso(today()));
  const evs = RSTEPS.filter((st) => rh.on && rh.steps[st.k].on && st.k !== 'fast').map((st) => { const n = tdy[st.k]; return ev(st.k, 'Remain \u00b7 ' + st.label, rh.steps[st.k].t, (n ? n.b : st.hint).replace(/\n/g, ' '), 'FREQ=DAILY'); });
  (r.alarms || []).filter((a) => a.on).forEach((a) => evs.push(ev('al' + a.id, 'Remain \u00b7 ' + a.name, a.time, 'Time with God. Your goal today: ' + (r.goal || 20) + ' minutes.', a.days.length === 7 ? 'FREQ=DAILY' : 'FREQ=WEEKLY;BYDAY=' + a.days.map((d) => DAY_ICS[d]).join(','), 'PT' + (r.goal || 20) + 'M')));
  if (r.fastEve && S.fasting.often !== 'off') { const days = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA']; evs.push(ev('fasteve', 'Remain · Fast tomorrow', r.evening, 'Tomorrow is a fasting day. Prepare your heart and your meals.', 'FREQ=WEEKLY;BYDAY=' + days[(S.fasting.day + 6) % 7])); }
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Remain//Reminders//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Remain', ...evs, 'END:VCALENDAR'].join('\r\n') + '\r\n';
}
function addToCalendar() {
  try {
    const blob = new Blob([remindersIcs()], { type: 'text/calendar' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'remain-reminders.ics';
    document.body.appendChild(a); a.click(); a.remove();
    toast('Open the file to add the reminders to your calendar.');
  } catch (e) { toast('Calendar files can\u2019t be saved here.'); }
}
/* ---------- time with God: goal, alarms, timer ---------- */
const GOAL_OPTS = [10, 15, 20, 30, 45, 60];
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0], DAY_LET = ['S', 'M', 'T', 'W', 'T', 'F', 'S'], DAY_NAME = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], DAY_ICS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
let alarmDays = [0, 1, 2, 3, 4, 5, 6];
const godDays = () => ((S.god = S.god || { days: {} }).days);
const godGoal = () => (S.reminders && S.reminders.goal) || 20;
const godStart = () => { try { return +localStorage.getItem('remain.godt') || 0; } catch (e) { return 0; } };
const godLiveMs = () => { const s = godStart(); return s ? Math.max(0, Date.now() - s) : 0; };
const godMinsToday = () => (godDays()[iso(today())] || 0) + Math.floor(godLiveMs() / 60000);
function godWeek() { let tot = 0, met = 0; for (let i = 0; i < 7; i++) { const m = godDays()[iso(addDays(today(), -i))] || 0; tot += m; if (m >= godGoal()) met++; } return { tot, met }; }
const godClock = (ms) => { const t = Math.floor(ms / 1000), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), sec = t % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(sec).padStart(2, '0'); };
const RING_C = 2 * Math.PI * 26;
function godNums() {
  const live = godLiveMs(), g = godGoal(), m = godMinsToday(), frac = Math.min(1, m / g);
  return { live, g, m, off: RING_C * (1 - frac), txt: live ? godClock(live) : m + ' min' };
}
function godCard() {
  const n = godNums(), running = n.live > 0 || !!godStart(), w = godWeek();
  return `<section data-godcard style="background: #FFFFFF; border: 1px solid #E8E3DC; border-radius: 18px; padding: 18px; display: flex; flex-wrap: wrap; gap: 14px; align-items: center">
    <span style="position: relative; width: 64px; height: 64px; flex: 0 0 auto"><svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="none" stroke="#F1EEE9" stroke-width="7"/><circle data-godring cx="32" cy="32" r="26" fill="none" stroke="#B85C0E" stroke-width="7" stroke-linecap="round" stroke-dasharray="${RING_C.toFixed(1)}" stroke-dashoffset="${n.off.toFixed(1)}" transform="rotate(-90 32 32)"/></svg><span data-godtxt style="position: absolute; inset: 0; display: grid; place-items: center; font-size: 12px; font-weight: 700; color: #8A440A; line-height: 1">${n.txt}</span></span>
    <span style="display: flex; flex-direction: column; gap: 2px; flex: 1 1 160px; min-width: 0"><span style="font-weight: 600">Time with God</span><span style="font-size: 13px; color: #6B655D">Goal ${n.g} min a day${w.tot ? ' · ' + w.tot + ' min this week' : ''}${w.met ? ' · goal met ' + w.met + (w.met === 1 ? ' day' : ' days') : ''}</span><a href="#settings/timewithgod" style="font-size: 13px; color: #8A440A; font-weight: 600; text-decoration: none">Set alarms</a></span>
    <button type="button" data-act="${running ? 'godstop' : 'godstart'}" style="min-height: 44px; padding: 0 20px; border-radius: 10px; border: 0; background: ${running ? '#2B2723' : '#B85C0E'}; color: #FFFFFF; font-weight: 600; font-size: 14px; cursor: pointer; font-family: inherit">${running ? 'Stop' : 'Start'}</button>
  </section>`;
}
function godTick() {
  const cards = document.querySelectorAll('[data-godcard]'); if (!cards.length) return;
  const n = godNums();
  cards.forEach((c) => { const t = c.querySelector('[data-godtxt]'), r = c.querySelector('[data-godring]'); if (t) t.textContent = n.txt; if (r) r.setAttribute('stroke-dashoffset', n.off.toFixed(1)); });
}
setInterval(godTick, 1000);
function godStop() {
  const s = godStart(); if (!s) return;
  const ms = Date.now() - s; try { localStorage.removeItem('remain.godt'); } catch (e) { /* ignore */ }
  const mins = ms >= 30000 ? Math.max(1, Math.round(ms / 60000)) : 0;
  if (mins) { const k = iso(new Date(s)), d = godDays(); d[k] = (d[k] || 0) + mins; save(true); toast(mins + (mins === 1 ? ' minute' : ' minutes') + ' with God saved.'); } else toast('Too short to count. Try again when you are ready.');
}
const alDays = (days) => (days.length === 7 ? 'Every day' : DAY_ORDER.filter((d) => days.includes(d)).map((d) => DAY_NAME[d]).join(', '));
const dayChip = (d) => `<button type="button" role="checkbox" aria-checked="${alarmDays.includes(d)}" aria-label="${DAY_NAME[d]}" data-act="aldays" data-d="${d}" style="width: 40px; height: 40px; border-radius: 50%; padding: 0; font-family: inherit; font-size: 13px; font-weight: 600; cursor: pointer; ${alarmDays.includes(d) ? 'border: 2px solid #B85C0E; background: #FFFBF6; color: #8A440A' : 'border: 1px solid #E1DBD2; background: #FFFFFF; color: #6B655D'}">${DAY_LET[d]}</button>`;
const isAndroid = () => /Android/i.test(navigator.userAgent);
function godSettings(card, lab, inp) {
  const goal = godGoal(), als = (S.reminders.alarms || []);
  const chips = GOAL_OPTS.map((g) => `<button type="button" role="radio" aria-checked="${goal === g}" data-act="godgoal" data-v="${g}" style="min-height: 44px; padding: 0 16px; border-radius: 10px; font-size: 14px; cursor: pointer; font-family: inherit; ${goal === g ? 'border: 2px solid #B85C0E; background: #FFFBF6; font-weight: 600; color: #8A440A' : 'border: 1px solid #E1DBD2; background: #FFFFFF; color: #1F1D1A'}">${g} min</button>`).join('');
  const rows = als.map((a) => `<div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center; padding: 12px 0; border-top: 1px solid #F1EEE9; ${a.on ? '' : 'opacity: .6'}">
      <span style="display: flex; flex-direction: column; flex: 1 1 160px; min-width: 0"><span style="font-weight: 600">${esc(a.name)}</span><span style="font-size: 13px; color: #6B655D">${fmtTimeLong(a.time)} · ${alDays(a.days)}</span></span>
      <span style="display: flex; flex-wrap: wrap; gap: 8px">
        <button type="button" data-act="alarmtoggle" data-id="${a.id}" aria-pressed="${a.on}" style="min-height: 40px; padding: 0 14px; border-radius: 10px; border: 1px solid #E1DBD2; background: #FFFFFF; font-size: 13px; font-weight: 600; cursor: pointer; font-family: inherit; color: ${a.on ? '#2F5F3E' : '#6B655D'}">${a.on ? 'On' : 'Off'}</button>
        ${isAndroid() ? `<button type="button" data-act="alarmclock" data-id="${a.id}" style="min-height: 40px; padding: 0 14px; border-radius: 10px; border: 1px solid #E1DBD2; background: #FFFFFF; font-size: 13px; cursor: pointer; font-family: inherit; color: #1F1D1A">Open in Clock</button>` : ''}
        <button type="button" data-act="alarmdel" data-id="${a.id}" aria-label="Remove ${esc(a.name)}" style="min-height: 40px; padding: 0 14px; border-radius: 10px; border: 1px solid #E1DBD2; background: #FFFFFF; font-size: 13px; cursor: pointer; font-family: inherit; color: #A33B1F">Remove</button>
      </span></div>`).join('');
  return `<section id="timewithgod" style="${flat(16)}; scroll-margin-top: 16px">
    <h2 style="font-size: 20px; font-weight: 600">Time with God</h2>
    <p style="margin: 0; color: #4A453F; font-size: 14px">Choose how long you want to spend with God each day, and set alarms to call you to it.</p>
    <div style="display: flex; flex-direction: column; gap: 8px"><span id="godGoalLabel" style="font-weight: 600">Daily goal</span><div role="radiogroup" aria-labelledby="godGoalLabel" style="display: flex; flex-wrap: wrap; gap: 8px">${chips}</div></div>
    <div style="display: flex; flex-direction: column"><span style="font-weight: 600; padding-bottom: 8px">Your alarms</span>${rows || '<span style="font-size: 14px; color: #6B655D; padding-bottom: 4px">No alarms yet. Add one below.</span>'}</div>
    <div style="display: flex; flex-direction: column; gap: 12px; padding: 12px 0 0; border-top: 1px solid #EDE8E1">
      <span style="font-weight: 600">Add an alarm</span>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr)); gap: 12px">
        <label for="alName" style="${lab}">Name<input id="alName" type="text" maxlength="40" placeholder="e.g. Morning with God" style="${inp}"></label>
        <label for="alTime" style="${lab}">Time<input id="alTime" type="time" value="05:00" style="${inp}"></label>
      </div>
      <div style="display: flex; flex-direction: column; gap: 8px"><span id="alDaysLabel" style="font-weight: 600">Repeat on</span><div role="group" aria-labelledby="alDaysLabel" style="display: flex; flex-wrap: wrap; gap: 8px">${DAY_ORDER.map(dayChip).join('')}</div></div>
      <button type="button" data-act="addalarm" style="align-self: flex-start; min-height: 44px; padding: 0 20px; border-radius: 10px; border: 0; background: #B85C0E; color: #FFFFFF; font-weight: 600; font-size: 14px; cursor: pointer; font-family: inherit">Add alarm</button>
    </div>
    <div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center"><button type="button" data-act="ics" style="min-height: 44px; padding: 0 16px; border-radius: 10px; border: 1px solid #D9D2C8; background: #FFFFFF; font-size: 14px; color: #1F1D1A; cursor: pointer; font-family: inherit">Add alarms to my calendar</button></div>
    <p style="margin: 0; color: #6B655D; font-size: 13px">Alarms arrive as a notification from Remain, within about 15 minutes of the time you set. For a real alarm sound, add them to your calendar, where your phone plays its own alert. Remain cannot set the phone’s Clock alarm by itself${isAndroid() ? ', but Open in Clock fills it in for you' : ''}.</p>
  </section>

  `;
}
function godClockLink(a) {
  const [h, m] = a.time.split(':').map(Number);
  const days = a.days.length === 7 ? '' : ';' + 'S.dummy=1';
  location.href = 'intent:#Intent;action=android.intent.action.SET_ALARM;i.android.intent.extra.alarm.HOUR=' + h + ';i.android.intent.extra.alarm.MINUTES=' + m + ';S.android.intent.extra.alarm.MESSAGE=' + encodeURIComponent(a.name) + ';B.android.intent.extra.alarm.SKIP_UI=false' + days.replace(';S.dummy=1', '') + ';end';
}
/* ---------- events ---------- */
function setPath(path, value) { const parts = path.split('.'); let o = S; for (let i = 0; i < parts.length - 1; i++) { if (o[parts[i]] == null || typeof o[parts[i]] !== 'object') o[parts[i]] = {}; o = o[parts[i]]; } o[parts[parts.length - 1]] = value; save(); }
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'ctime') { lob.sec = +t.value; const r = $('#cread'); if (r) r.textContent = tName(lob.sec); return; }
  if (t.id === 'tslide') { gs.tsec = +t.value; const r = $('#tread'), u = $('#tsum'); if (r) r.textContent = tName(gs.tsec); if (u) u.textContent = tName(gs.tsec); return; }
  if (t.dataset.ans != null) {
    const n = curDayFromHash(), before = answeredCount(n); dayRec(n).answers[+t.dataset.ans] = t.value; save();
    const c = answeredCount(n), s = $('#saved'); if (s) s.textContent = c + ' of 6 answered · saved';
    if ((c === 6) !== (before === 6) || stepChanged(n)) { const id = t.id, pos = t.selectionStart; rerender(); const el = $('#' + id); if (el) { el.focus(); el.setSelectionRange(pos, pos); } }
    updateWa();
  } else if (t.dataset.act === 'myprayer') { dayRec(curDayFromHash()).prayer = t.value; save(); updateWa(); }
  else if (t.dataset.review) { S.reviews = S.reviews || {}; S.reviews[t.dataset.review] = t.value; save(); }
  else if (t.dataset.fq != null) { const k = t.dataset.key; S.fastNotes[k] = S.fastNotes[k] || ['', '', '']; S.fastNotes[k][+t.dataset.fq] = t.value; save(); }
  else if (t.id === 'jsearch') { journalState.q = t.value; const v = t.value; app().innerHTML = viewJournal(); const el = $('#jsearch'); el.focus(); el.setSelectionRange(v.length, v.length); }
  else if (t.id === 'find') { planState.q = t.value; const v = t.value; app().innerHTML = viewPlan(); const el = $('#find'); el.focus(); el.setSelectionRange(v.length, v.length); }
  else if (t.id === 'firstLetters') {
    const ch = t.value.slice(-1); t.value = ''; if (!ch) return;
    curText().then((text) => { const words = text.split(/\s+/); if (firstLetter(words[vp.typed]).toLowerCase() === ch.toLowerCase()) { vp.typed++; vp.wrong = false; } else { vp.slips++; vp.wrong = true; } fillPractice().then(() => { if (vp.typed >= words.length) markLearned(); }); });
  }
  else if (t.dataset.act === 'textsize') { S.profile.textSize = +t.value; save(); }
  else if (t.dataset.set && t.type !== 'date' && t.type !== 'time' && t.tagName !== 'SELECT') setPath(t.dataset.set, t.value);
});

/* Verse practice: type the missing words. Right = it sticks and turns green. Wrong = it wobbles, vanishes, and you try again. */
const vnorm = (x) => String(x).toLowerCase().replace(/[^a-z0-9À-ɏ]/g, '');
function vbCheck(inp, force) {
  if (!inp || inp.dataset.busy) return;
  const v = vnorm(inp.value), t = vnorm(inp.dataset.w);
  if (!v) return;
  if (v === t) {
    inp.dataset.busy = '1'; vp.ok = vp.ok || {}; vp.ok[+inp.dataset.i] = true;
    const sp = document.createElement('span'); sp.className = 'vok'; sp.textContent = inp.dataset.w; inp.replaceWith(sp);
    const nx = document.querySelector('#vbody input.vb');
    if (nx) { nx.focus(); const n2 = document.getElementById('vnote2'); if (n2) n2.textContent = ''; } else fillPractice();
  } else if (force || v.length >= t.length) {
    inp.dataset.busy = '1'; vp.slips = (vp.slips || 0) + 1; inp.classList.add('wob');
    const n2 = document.getElementById('vnote2'); if (n2) { n2.textContent = 'Not quite. Type the correct word.'; n2.style.color = '#C2410C'; }
    setTimeout(() => { inp.value = ''; inp.classList.remove('wob'); delete inp.dataset.busy; if (document.activeElement !== inp) inp.focus(); }, 520);
  }
}
document.addEventListener('input', (e) => { if (e.target.classList && e.target.classList.contains('vb')) vbCheck(e.target, false); });
document.addEventListener('keydown', (e) => { const t = e.target; if (t.classList && t.classList.contains('vb') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); vbCheck(t, true); } });
let lastSteps = '';
function stepChanged(n) { const s = stepStates(n).join(); const ch = s !== lastSteps; lastSteps = s; return ch; }
function markLearned() { const w = curW(); if (!S.learned[w.id]) { S.learned[w.id] = iso(today()); save(true); toast('Well done! ' + pretty(w.verse) + ' is in your collection as learned.'); } }
document.addEventListener('change', (e) => {
  const t = e.target, act = t.dataset.act, n = curDayFromHash();
  if (t.dataset.share) { updateWa(); return; }
  if (act === 'read') { dayRec(n).read = t.checked; save(); rerender(); }
  else if (act === 'prayed') { dayRec(n).prayed = t.checked; save(); rerender(); }
  else if (act === 'myprayer') { rerender(); }
  else if (act === 'translation') { S.profile.translation = t.value; save(); if ($('#rpassage')) rerender(); else { fillPassage(n); fillVerses(); } }
  else if (act === 'outside') { S.profile.outside = t.value; save(); rerender(); }
  else if (act === 'outsidepick') { const [site, ver] = t.value.split(':'); S.profile.outsideSite = site; S.profile.outside = ver; save(); }
  else if (act === 'warmup') { S.profile.warmup = t.checked; save(); }
  else if (act === 'fasteve') { S.reminders.fastEve = t.checked; save(); }
  else if (act === 'rhon') { rhythmOf().on = t.checked; save(true); pushReminderInfo(); rerender(); }
  else if (act === 'rhstep') { rhythmOf().steps[t.dataset.k].on = t.checked; save(true); pushReminderInfo(); }
  else if (act === 'together') { S.profile.together = t.checked; save(); }
  else if (act === 'syncsw') { setSync(t.checked); }
  else if (act === 'pushsw') { setPush(t.checked); }
  else if (act === 'catchpick') { document.querySelectorAll('#welcome label').forEach((l) => { const on = l.querySelector('input').checked; l.style.border = on ? '2px solid #B85C0E' : '1px solid #E1DBD2'; l.style.background = on ? '#FFFBF6' : ''; }); }
  else if (t.id === 'restore' && t.files[0]) { const rd = new FileReader(); rd.onload = () => restoreFrom(rd.result); rd.readAsText(t.files[0]); }
  else if (t.dataset.set) {
    setPath(t.dataset.set, t.value);
    if (t.dataset.set === 'reminders.rhythm.start') { const rh = rhythmOf(), tm = rhythmTimes(rh.start, S.fasting.start); RSTEPS.forEach((st) => { if (st.k !== 'fast') rh.steps[st.k].t = tm[st.k]; }); }
    if (t.dataset.set === 'fasting.start') rhythmOf().steps.fast.t = t.value;
    if (/^(reminders\.rhythm|fasting\.)/.test(t.dataset.set)) { save(true); pushReminderInfo(); }
    if (t.dataset.set === 'profile.translation') { Object.keys(verseCache).forEach((k) => delete verseCache[k]); }
    const structural = t.tagName === 'SELECT' || t.type === 'date' || t.type === 'time';
    if (!structural) return;
    if (!S.onboarded) app().innerHTML = viewSetup(); else rerender();
  }
});
/* opening the insight before the questions are answered: explain why, and take them to the questions */
document.addEventListener('click', (e) => {
  const sm = e.target.closest('details[data-comm] > summary'); if (!sm) return;
  const d = sm.parentElement; if (d.open) return;
  const parts = location.hash.slice(1).split('/'), story = parts[0] === 'day';
  const done = story ? answeredCount(+parts[1]) : (rRec(parts[1], +parts[2]).answers || []).filter((a) => a && a.trim()).length;
  if (done >= 6 || d.dataset.ok) return;
  e.preventDefault();
  const old = document.getElementById('insightgate'); if (old) old.remove();
  const el = document.createElement('div'); el.id = 'insightgate'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.setAttribute('style', 'position: fixed; inset: 0; z-index: 90; display: flex; align-items: flex-end; justify-content: center; padding: 16px; background: rgba(31,29,26,.5)');
  const btn = 'min-height: 38px; padding: 0 18px; border-radius: 999px; font-size: 14px; font-weight: 600; font-family: inherit; cursor: pointer';
  el.innerHTML = `<div style="width: 100%; max-width: 420px; background: #FFFFFF; border-radius: 24px; padding: 24px 22px 20px; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 12px 40px rgba(31,29,26,.25)"><span style="font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: #8A440A">${done} of 6 answered</span><h2 style="margin: 0; font-family: Outfit, sans-serif; font-size: 22px; line-height: 1.25">Answer first, then compare</h2><p style="margin: 0; font-size: 15px; line-height: 1.6; color: #3A3530">The questions are how you find what the passage says for yourself, and what you find on your own is what stays with you. Today’s insight helps most after you have tried, because then you can see what you caught and what you missed.</p><p style="margin: 0; font-size: 15px; line-height: 1.6; color: #3A3530">Answer the questions, then come back and open it.</p><div style="display: flex; flex-direction: column; gap: 8px; margin-top: 8px"><button type="button" data-act="insightgo" style="${btn}; border: 0; background: #B85C0E; color: #FFFFFF">Go to the questions</button><button type="button" data-act="insightlater" style="${btn}; border: 1px solid #E1DBD2; background: #FFFFFF; color: #1F1D1A">Not now</button><button type="button" data-act="insightshow" style="min-height: 44px; border: 0; background: transparent; font-size: 14px; font-family: inherit; color: #6B655D; text-decoration: underline; cursor: pointer">Show it anyway</button></div></div>`;
  document.body.appendChild(el);
});
/* a new visitor who taps a related plan signs in or sets up first, then lands on that plan */
document.addEventListener('click', async (e) => {
  const rc = e.target.closest('#relrow a[href]'); if (!rc || (isUser() && S.onboarded) || e.defaultPrevented) return;
  e.preventDefault();
  goAfter = rc.getAttribute('href') || '#home';
  if (isUser()) { setupStep = 1; app().innerHTML = viewSetup(); window.scrollTo(0, 0); return; }
  await needSignIn('Sign in to keep your place and start this plan.', 'login');
});
document.addEventListener('click', async (e) => {
  const t = e.target.closest('[data-act]'); if (!t) return;
  const act = t.dataset.act, n = curDayFromHash();
  if (act === 'slide') { clearInterval(heroTimer); showSlide(+t.dataset.i); }
  else if (act === 'jump') { e.preventDefault(); const el = $('#' + t.dataset.to); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  else if (act === 'done') { const r = dayRec(n); r.done = !r.done; if (r.done) { r.doneAt = iso(today()); r.read = true; } save(true); rerender(); if (r.done) { toast('Day ' + n + ' complete'); climbStory(n, true, () => celebrate(n)); } }
  else if (act === 'size+' || act === 'size-') { S.profile.textSize = Math.min(26, Math.max(14, S.profile.textSize + (act === 'size+' ? 1 : -1))); save(); const p = $('#passage') || $('#rpassage'); if (p) p.style.fontSize = S.profile.textSize + 'px'; }
  else if (act === 'chapter') { readerState.chapter = !readerState.chapter; rerender(); }
  else if (act === 'showall') { readerState.all = !readerState.all; fillPassage(n); }
  else if (act === 'wa') { updateWa(); }
  else if (act === 'copy') { try { await navigator.clipboard.writeText(shareText(n)); toast('Copied. Paste it anywhere.'); } catch (err) { toast('Copy isn’t available here.'); } }
  else if (act === 'share') { shareTextOut('Remain · Day ' + n, shareText(n)); }
  else if (act === 'image') { shareImage(n); }
  else if (act === 'fday') { fastTouched = true; S.fasting.day = +t.dataset.v; if (S.fasting.often === 'off') S.fasting.often = 'weekly'; save(); S.onboarded ? rerender() : (app().innerHTML = viewSetup()); }
  else if (act === 'foften') { fastTouched = true; S.fasting.often = t.dataset.v; save(); S.onboarded ? rerender() : (app().innerHTML = viewSetup()); }
  else if (act === 'godstart') { try { localStorage.setItem('remain.godt', String(Date.now())); } catch (e) { toast('Could not start the timer here.'); return; } rerender(); }
  else if (act === 'godstop') { godStop(); rerender(); }
  else if (act === 'godgoal') { S.reminders.goal = +t.dataset.v; save(true); pushReminderInfo(); rerender(); }
  else if (act === 'aldays') { const d = +t.dataset.d; alarmDays = alarmDays.includes(d) ? alarmDays.filter((x) => x !== d) : [...alarmDays, d]; t.outerHTML = dayChip(d); }
  else if (act === 'addalarm') { const time = ($('#alTime') || {}).value, name = (($('#alName') || {}).value || '').trim() || 'Time with God'; if (!time) { toast('Choose a time for the alarm.'); return; } if (!alarmDays.length) { toast('Choose at least one day.'); return; } (S.reminders.alarms = S.reminders.alarms || []).push({ id: Date.now().toString(36), name, time, days: [...alarmDays], on: true }); save(true); pushReminderInfo(); rerender(); toast('Alarm added.'); }
  else if (act === 'alarmtoggle') { const a = (S.reminders.alarms || []).find((x) => x.id === t.dataset.id); if (a) { a.on = !a.on; save(true); pushReminderInfo(); rerender(); } }
  else if (act === 'alarmdel') { S.reminders.alarms = (S.reminders.alarms || []).filter((x) => x.id !== t.dataset.id); save(true); pushReminderInfo(); rerender(); }
  else if (act === 'alarmclock') { const a = (S.reminders.alarms || []).find((x) => x.id === t.dataset.id); if (a) godClockLink(a); }
  else if (act === 'version') { S.profile.translation = t.dataset.v; save(); rerender(); }
  else if (act === 'theme') { S.profile.theme = t.dataset.v; save(); rerender(); }
  else if (act === 'pickstart') { S.profile.startDate = t.dataset.v; save(); app().innerHTML = viewSetup(); }
  else if (act === 'pickplan') { S.lastPlan = t.dataset.v; save(); app().innerHTML = viewSetup(); }
  else if (act === 'pickgoal') { S.goal = t.dataset.v; save(); app().innerHTML = viewSetup(); }
  else if (act === 'setupnext') { if (setupStep === 1 && !(S.profile.name || '').trim()) { const er = $('#nameErr'), inp = $('#oname'); if (er) er.style.display = 'block'; if (inp) { inp.style.borderColor = '#C2410C'; inp.focus(); } return; } if (setupStep < 6) { setupStep++; app().innerHTML = viewSetup(); window.scrollTo(0, 0); } else { applyPlanChoice(); S.onboarded = true; S.welcomed = iso(today()); addStarterGoal(); save(true); { const g = goAfter; goAfter = null; location.hash = g && g !== '#library' ? g : '#home'; } route(); } }
  else if (act === 'setupback') { setupStep = Math.max(1, setupStep - 1); app().innerHTML = viewSetup(); }
  else if (act === 'prayedfor') { const p = S.prayers.find((x) => x.id === t.dataset.id); const d = iso(today()); p.prayed = p.prayed || []; if (p.prayed.includes(d)) p.prayed = p.prayed.filter((x) => x !== d); else p.prayed.push(d); save(); rerender(); }
  else if (act === 'answerform') { answering = answering === t.dataset.id ? null : t.dataset.id; rerender(); const a = $('#an'); if (a) a.focus(); }
  else if (act === 'answercancel') { answering = null; rerender(); }
  else if (act === 'answer') { const p = S.prayers.find((x) => x.id === t.dataset.id); p.answered = { date: iso(today()), note: ($('#an').value || '').trim() || 'Answered' }; answering = null; save(true); toast('Moved to your Answered list. Praise God!'); rerender(); }
  else if (act === 'unanswer') { const p = S.prayers.find((x) => x.id === t.dataset.id); p.answered = null; save(); rerender(); }
  else if (act === 'delprayer') { S.prayers = S.prayers.filter((x) => x.id !== t.dataset.id); answering = null; save(); rerender(); }
  else if (act === 'vmode') { vp.mode = +t.dataset.i; vp.typed = 0; vp.slips = 0; vp.built = []; vp.wrong = null; vp.ok = {}; vp.level = 0; rerender(); }
  else if (act === 'vhide') { if (vp.level < 4) vp.level++; vp.ok = {}; fillPractice(); }
  else if (act === 'mydel') { const id = t.dataset.id; S.mylearn = (S.mylearn || []).filter((x) => x.id !== id); delete S.learned['my:' + id]; save(true); toast('Removed from your list.'); if (vp.my === id) location.hash = '#verse/0/list'; else rerender(); }
  else if (act === 'vsay') saySay(t);
  else if (act === 'vshow') { vp.level = 0; vp.ok = {}; fillPractice(); }
  else if (act === 'vreset' || act === 'vagain') { if (act === 'vagain' && !vp.list) e.preventDefault(); vp.level = 0; vp.typed = 0; vp.slips = 0; vp.built = []; vp.wrong = null; vp.ok = {}; if (!vp.list) fillPractice(); }
  else if (act === 'piece') {
    const text = await curText(), parts = phrases(text), i = +t.dataset.i;
    if (i === vp.built.length) { vp.built.push(i); vp.wrong = null; } else vp.wrong = i;
    await fillPractice(); if (vp.built.length === parts.length) markLearned();
  }
  else if (act === 'month') { planState.month = +t.dataset.i; planState.q = ''; rerender(); }
  else if (act === 'openweek') { const wi = +t.dataset.wi; planState.open = planState.open === wi ? -1 : wi; rerender(); }
  else if (act === 'jfilter') { journalState.filter = t.dataset.k; journalState.sel = null; rerender(); }
  else if (act === 'jsel') { journalState.sel = t.dataset.k; rerender(); if (isPhone()) { const a = $('article'); if (a) a.scrollIntoView({ behavior: 'smooth' }); } }
  else if (act === 'jshare') { const nn = +t.dataset.n; shareTextOut('Remain · Day ' + nn, shareText(nn)); }
  else if (act === 'endfast') { const k = t.dataset.key; if (S.fasts[k] === false) delete S.fasts[k]; else { S.fasts[k] = false; toast('That’s okay. Thank God for today and eat something light.'); } save(true); rerender(); }
  else if (act === 'welcomego') { const choice = ($('#welcome input:checked') || {}).value; S.welcomed = iso(today()); save(true); const w = $('#welcome'); if (w) w.remove(); if (choice === 'both') location.hash = '#day/' + t.dataset.n; else if (choice === 'reset') storyResetDo(); else toast(choice === 'spread' ? 'Your missed reading stays in this week’s list. Read it a little at a time.' : 'Carry on. Your missed reading stays in the plan.'); }
  else if (act === 'goalidea') { $('#gTitle').value = t.dataset.t; $('#gType').value = t.dataset.k; $('#gTarget').value = t.dataset.n; $('#gBy').value = +t.dataset.d ? iso(addDays(today(), +t.dataset.d)) : iso(addDays(start(), 89)); $('#gTitle').focus(); }
  else if (act === 'goaldel') { S.goals = S.goals.filter((g) => g.id !== t.dataset.id); save(true); rerender(); }
  else if (act === 'goalplus') { const g = S.goals.find((x) => x.id === t.dataset.id); g.manual = (g.manual || 0) + 1; save(true); rerender(); }
  else if (act === 'invite') { if (net.user) openFriends(); else shareTextOut('Remain', 'Join me reading the whole Bible as one story with Remain. It\u2019s free: ' + appUrl()); }
  else if (act === 'jfast') { e.preventDefault(); journalState.filter = 'all'; journalState.sel = t.dataset.k; location.hash = '#journal'; }
  else if (act === 'pickms') { mapState.sel = +t.dataset.i; rerender(); }
  else if (act === 'tno') { gs.tno = !gs.tno; rerender(); }
  else if (act === 'gset') { gs[t.dataset.k] = +t.dataset.v; rerender(); }
  else if (act === 'whshuf') { whShuffle(); }
  else if (act === 'whbonus') { whBonus(); }
  else if (act === 'whhint') { whHint(); }
  else if (act === 'whinfo') { const o = $('#winfo'); if (o) o.remove(); }
  else if (act === 'gstart') { gs.stage = null; gs.want = null; startGame(); }
  else if (act === 'sfree') { e.preventDefault(); gs.sfree = true; gs.stage = null; gs.want = null; rerender(); }
  else if (act === 'sgstage') { await startStage(gs.gid, +t.dataset.s); }
  else if (act === 'sgagain') { e.preventDefault(); const p = $('#cpop'); if (p) p.remove(); await startStage(game.stage.gid, game.stage.s); }
  else if (act === 'sgnext') { e.preventDefault(); const p = $('#cpop'); if (p) p.remove(); await startStage(game.stage.gid, game.stage.s + 1); }
  else if (act === 'sgok' || act === 'sgexit') { e.preventDefault(); const p = $('#cpop'); if (p) p.remove(); const gid = game.stage.gid; clearInterval(gameTimer); gs.sfree = false; location.hash = '#game/' + gid; }
  else if (act === 'sgmore') { e.preventDefault(); const p = $('#cpop'); if (p) p.remove(); location.hash = '#results'; }
  else if (act === 'gpick') {
    if (!game || game.done || game.flash != null) return;
    game.flash = +t.dataset.k; const keep = window.scrollY; app().innerHTML = viewPlay(); window.scrollTo(0, keep);
    setTimeout(() => { if (!game || game.done) return; game.picks[game.i] = game.flash; game.flash = null; game.i++; if (game.mp && C) C.setPlayer(game.mp, { i: game.i, picks: game.picks }).catch(() => {}); if (game.i >= game.qs.length) endGame(); else { app().innerHTML = viewPlay(); window.scrollTo(0, 0); } }, 250);
  }
  else if (act === 'gquit') { endGame(); }
  else if (act === 'fvskip') { fvNext(); }
  else if (act === 'gshare') { shareTextOut('Remain', 'I scored ' + game.right + '/' + game.qs.length + ' in ' + gameInfo(game.gid)[1] + ' on Remain. Can you beat it? ' + appUrl()); }
  else if (act === 'friendsoon' || act === 'friends') { closeSheets(); if (await needSignIn('Sign in to add friends and play together.')) openFriends(); }
  else if (act === 'invites') { if (!(await needSignIn('Sign in to see invites from friends.'))) return; const b = $('#banners'); if (b) b.scrollIntoView({ behavior: 'smooth' }); else toast('No invites right now.'); }
  else if (act === 'insightshow') { const g = document.getElementById('insightgate'); if (g) g.remove(); const d = document.querySelector('details[data-comm]'); if (d) { d.dataset.ok = '1'; d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }
  else if (act === 'insightlater') { const g = document.getElementById('insightgate'); if (g) g.remove(); }
  else if (act === 'insightgo') { const g = document.getElementById('insightgate'); if (g) g.remove(); const q = document.getElementById('questions'); if (q) q.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  else if (act === 'joinclose') { const p = document.getElementById('joinpop'); if (p) p.remove(); }
  else if (act === 'joinread') { const jp = document.getElementById('joinpop'); if (jp) jp.remove(); goAfter = t.dataset.go || '#home'; if (isUser() && S.onboarded) { location.hash = goAfter; return; } if (isUser()) { setupStep = 1; app().innerHTML = viewSetup(); window.scrollTo(0, 0); return; } await needSignIn('Sign in to keep your place and read more.', 'login'); }
  else if (act === 'signin' || act === 'sync') { closeSheets(); if (await needSignIn(undefined, t.dataset.mode)) toast('You\u2019re signed in.'); }
  else if (act === 'navmore') { setNavMore(true); }
  else if (act === 'navback') { setNavMore(false); }
  else if (act === 'signout') { closeSheets(); await C.signOutNow(); setKnown(false); toast('Signed out. Your journal stays on this device.'); route(); }
  else if (act === 'siclose') { closeSignIn(); }
  else if (act === 'sigoogle') { if (!(await cloudReady())) return; try { await C.signInGoogle(); const o = $('#signin'); if (o) o.remove(); } catch (er) { siErr(authMsg(er)); } }
  else if (act === 'siemail' || act === 'sicreate') {
    const em = $('#siEmail').value.trim(), pw = $('#siPass').value, mk = act === 'sicreate';
    const fn = mk ? $('#siFirst').value.trim() : '';
    if (mk && !fn) { siErr('Enter your name.'); $('#siFirst').focus(); return; }
    if (!em || !pw) { siErr('Enter your email and a password.'); return; }
    if (mk && !S.profile.name) { S.profile.name = fn.split(' ')[0]; save(true); }
    if (!(await cloudReady())) return;
    try { await C.signInEmail(em, pw, mk, mk ? fn : S.profile.name); const o = $('#signin'); if (o) o.remove(); toast((mk ? 'Account created.' : 'Signed in.') + (syncOn() ? ' Sync is on.' : ' Sync is off on this device.')); } catch (er) { siErr(authMsg(er)); }
  }
  else if (act === 'sieye') { const pi = $('#siPass'), show = pi.type === 'password'; pi.type = show ? 'text' : 'password'; t.setAttribute('aria-pressed', String(show)); t.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); t.innerHTML = EYE(!show); }
  else if (act === 'simode') { signInSheet(net.siMsg, t.dataset.mode); }
  else if (act === 'sireset') { const em = $('#siEmail').value.trim(); if (!em) { siErr('Type your email first, then tap Forgot password.'); return; } if (!(await cloudReady())) return; try { await C.resetPassword(em); siErr('We\u2019ve emailed you a link to reset your password.'); } catch (er) { siErr(authMsg(er)); } }
  else if (act === 'frclose') { const o = $('#friendsheet'); if (o) o.remove(); }
  else if (act === 'frshare') { e.preventDefault(); shareTextOut('Remain', 'Read the Bible with me on Remain, one connected story, free. Tap to add me as a friend: ' + inviteLink() + ' (or use my code ' + (S.friendCode || '') + ')'); }
  else if (act === 'fradd') { const c = ($('#frCode').value || '').trim(); if (c) await addFriendByCode(c); }
  else if (act === 'frremove') { await C.removeFriend(t.dataset.id); toast(t.dataset.name + ' removed from your friends.'); }
  else if (act === 'toinvite') { location.hash = '#invite'; }
  else if (act === 'invpick') { inv.sel[t.dataset.id] = !inv.sel[t.dataset.id]; rerender(); }
  else if (act === 'invsend') { await sendInvites(); }
  else if (act === 'hxhint') { hxHint(); }
  else if (act === 'hxshuf') { hxShuffle(); }
  else if (act === 'sidetoggle') { S.sideOff = !S.sideOff; save(true); document.body.classList.toggle('side-off', !!S.sideOff); document.body.classList.remove('side-peek'); }
  else if (act === 'storyreset') { storyResetDo(); }
  else if (act === 'hpause') { if (!game || game.done || game.paused) return; game.paused = true; game.pausedAt = Date.now(); const o = document.createElement('div'); o.id = 'hpause'; o.className = 'cp-wrap'; o.style.background = 'rgba(20,16,12,.97)'; o.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;gap:18px;color:#fff;font-family:Outfit,sans-serif"><span style="font-size:34px;font-weight:800;letter-spacing:.08em;text-shadow:0 3px 0 rgba(0,0,0,.4)">PAUSED</span><div style="display:flex;align-items:flex-end;gap:26px">${cbLabeled('restart', 54, 'hrestart', 'Restart')}${cbLabeled('play', 76, 'hresume', 'Resume')}${cbLabeled('close', 54, 'hend', 'End game')}</div></div>`; document.body.appendChild(o); }
  else if (act === 'hresume') { const o = $('#hpause'); if (o) o.remove(); if (game && game.paused) { game.started += Date.now() - game.pausedAt; game.paused = false; game.lastFind = Date.now(); } }
  else if (act === 'hrestart') { const o = $('#hpause'); if (o) o.remove(); if (game && game.hunt) await (game.wheel ? startWheelStage : startHuntStage)(game.hunt.b, game.hunt.s); else { game.paused = false; endGame(); } }
  else if (act === 'hend' || act === 'cpexit') { e.preventDefault(); ['#hpause', '#cpop'].forEach((s) => { const o = $(s); if (o) o.remove(); }); clearInterval(gameTimer); const hb = game && game.hunt ? game.hunt.b : null; if (game) { game.paused = false; game.done = true; } if (hb != null) { gs.hbook = hb; location.hash = game && game.wheel ? '#game/wordwheel' : '#game/wordhunt'; } else location.hash = '#games'; }
  else if (act === 'cpagain') { e.preventDefault(); const p = $('#cpop'); if (p) p.remove(); await (game.wheel ? startWheelStage : startHuntStage)(game.hunt.b, game.hunt.s); }
  else if (act === 'cpnext') { e.preventDefault(); const p = $('#cpop'); if (p) p.remove(); await (game.wheel ? startWheelStage : startHuntStage)(game.hunt.b, game.hunt.s + 1); }
  else if (act === 'cpok') { e.preventDefault(); const p = $('#cpop'); if (p) p.remove(); location.hash = game && game.wheel ? '#game/wordwheel' : '#game/wordhunt'; }
  else if (act === 'cpmore') { e.preventDefault(); const p = $('#cpop'); if (p) p.remove(); location.hash = '#results'; }
  else if (act === 'hbook') { gs.hbook = +t.dataset.i < 0 ? null : +t.dataset.i; rerender(); window.scrollTo(0, 0); }
  else if (act === 'hhome') { location.hash = '#games'; }
  else if (act === 'hfree') { e.preventDefault(); gs.hfree = true; rerender(); }
  else if (act === 'hstage') { gs.hbook = game && game.hunt ? game.hunt.b : gs.hbook; await (gs.gid === 'wordwheel' ? startWheelStage : startHuntStage)(gs.hbook, +t.dataset.s); }
  else if (act === 'invlink') { e.preventDefault(); await sendInvites(true); }
  else if (act === 'sharejoin') { e.preventDefault(); const g = gameById(t.dataset.id); shareTextOut('Remain', (S.profile.name || 'A friend') + ' invited you to play ' + g.title + ' on Remain (Bible study, free). Tap to join: ' + joinLink(g.id)); }
  else if (act === 'invcap') { inv.cap = +t.dataset.id; rerender(); }
  else if (act === 'mpremove') { e.preventDefault(); try { await C.removePlayer(t.dataset.g, t.dataset.id); } catch (er) { toast('Couldn’t remove them.'); } }
  else if (act === 'addfr') { e.preventDefault(); try { await C.addFriend(t.dataset.id, S.profile.name || 'Friend', t.dataset.n); toast(t.dataset.n + ' is now your friend.'); } catch (er) { toast('Couldn’t add them as a friend.'); } }
  else if (act === 'mpstart') { const g = gameById(t.dataset.id); if (g.negot && !timeReady(g)) { toast('Everyone needs to agree on the time first.'); return; } await C.updateGame(g.id, { status: 'live', startedAt: Date.now() }); playMp(g); }
  else if (act === 'mpplay') { const g = gameById(t.dataset.id); if (g.negot && !timeReady(g) && !lockedTime(g)) { toast('Everyone needs to agree on the time first.'); return; } await C.setPlayer(g.id, { started: true }).catch(() => {}); playMp(g); }
  else if (act === 'agreetime') { const g = gameById(t.dataset.id); await sendWant(g, wantOf(g).sec); }
  else if (act === 'timeopen') { lob.open = !lob.open; const g = gameById(t.dataset.id); lob.sec = wantOf(g).sec; rerender(); }
  else if (act === 'sendtime') { const g = gameById(t.dataset.id); lob.open = false; await sendWant(g, lob.sec); }
  else if (act === 'joingame') { const g = gameById(t.dataset.id); await C.setPlayer(g.id, { joined: true, i: 0, picks: [], done: false, ...(g.negot ? { want: null } : {}) }); if (g.status === 'live' && !g.negot) playMp(g); else location.hash = '#lobby/' + g.id; }
  else if (act === 'declinegame') { await C.setPlayer(t.dataset.id, { declined: true }); toast('No problem. Maybe next time.'); }
  else if (act === 'opengame') { location.hash = t.dataset.to; }
  else if (act === 'rematch') { const g = gameById(t.dataset.id); Object.assign(gs, { gid: g.gid, lvl: g.lvl, who: g.mode === 'live' ? 1 : 2, scope: 1, fmode: g.fmode || 0, tsec: (g.negot ? wantOf(g).sec : g.limit) || gs.tsec, qi: isFill(g.gid) ? Math.max(0, (g.gid === 'wordhunt' ? HUNN : FVN).indexOf(g.qs.length)) : gs.qi }); inv.sel = {}; [g.host, ...g.invited].filter((u) => u !== myId()).forEach((u) => { inv.sel[u] = true; }); location.hash = '#invite'; }
  else if (act === 'celebagain') { winRun++; rerender(); }
  else if (act === 'mpshare') { const g = gameById(t.dataset.id), rk = ranking(g); shareTextOut('Remain', g.title + ' on Remain: ' + rk.map((r, i) => (i + 1) + '. ' + r.name + ' ' + r.right + '/' + g.qs.length).join(', ') + '. ' + appUrl()); }
  else if (act === 'delopen') { delOpen = true; rerender(); const b = $('#delbox'); if (b) b.scrollIntoView({ block: 'center' }); }
  else if (act === 'delcancel') { delOpen = false; rerender(); }
  else if (act === 'delconfirm') { const loc = !!($('#delLocal') && $('#delLocal').checked); t.disabled = true; t.textContent = 'Deleting…'; await runDelete(loc); }
  else if (act === 'ics') addToCalendar();
  else if (act === 'notifs') { openNotifs(); }
  else if (act === 'profmenu') { openProfile(); }
  else if (act === 'gtab') { gs.tab = +t.dataset.i; route(); }
  else if (act === 'goto') { closeSheets(); location.hash = t.dataset.to; }
  else if (act === 'legal') { e.preventDefault(); openLegal(t.dataset.k); }
  else if (act === 'legalclose') { const x = document.getElementById('legalsheet'); if (x) x.remove(); }
  else if (act === 'helpclose') { const x = document.getElementById('helpsheet'); if (x) x.remove(); }
  else if (act === 'pushretry') { const x = document.getElementById('helpsheet'); if (x) x.remove(); setPush(true); }
  else if (act === 'pushon') {
    if (!(await needSignIn('Sign in so reminders and invites can reach this device.'))) return;
    try { await C.enablePush((tt, bb) => toast((tt || '') + (bb ? ': ' + bb : ''))); net.push = true; pushReminderInfo(); toast('Notifications are on.'); rerender(); }
    catch (er) { if (er.code === 'denied') openNotifHelp(); else toast(er.code === 'unsupported' ? (oldIOS() ? 'This iPhone is on iOS ' + oldIOS() + '. App notifications need iOS 16.4 or later, so use Add to my calendar for your reminders.' : /iPhone|iPad/.test(navigator.userAgent) ? 'On iPhone, add Remain to your Home Screen, open it from there, then try again.' : 'This browser can\u2019t show notifications.') : 'Couldn\u2019t turn on notifications (' + (er.code || er.message) + ').'); }
  }
  else if (act === 'backup') { closeSheets(); downloadBackup(); }
  else if (act === 'sync') toast('Sync comes with accounts in a later update. Use backup for now.');
  else if (act === 'closecelebrate') { const o = $('#celebrate'); if (o) o.remove(); }
  else if (act === 'celebshare') { shareTextOut('Remain', 'I just finished ' + t.dataset.title + ' in Remain, reading the whole Bible as one story. Rooted in the Word.'); }
});
document.addEventListener('submit', (e) => {
  if (e.target.id === 'addgoal') {
    e.preventDefault();
    const title = $('#gTitle').value.trim(); if (!title) return;
    S.goals = S.goals || [];
    S.goals.push({ id: Date.now().toString(36), title, kind: $('#gType').value, target: Math.max(1, +$('#gTarget').value || 1), by: $('#gBy').value, why: $('#gWhy').value.trim(), created: iso(today()), reached: null });
    save(true); toast('Goal added'); route(); return;
  }
  if (e.target.id !== 'addprayer') return;
  e.preventDefault();
  const text = $('#pr').value.trim(); if (!text) return;
  S.prayers.unshift({ id: Date.now().toString(36), text, for: $('#pfor').value, verse: $('#pverse').value.trim(), created: iso(today()), prayed: [], answered: null });
  save(true); toast('Added to your prayer list'); route();
});
window.addEventListener('hashchange', route);

/* ---------- opening screen ---------- */
function splash() {
  return new Promise((resolve) => {
    const desk = window.innerWidth >= 700;
    const el = document.createElement('div');
    el.setAttribute('style', `position: fixed; inset: 0; z-index: 100; overflow: auto; transition: opacity .35s ease; background: #F7F5F2; font-family: Inter, system-ui, sans-serif; color: #1F1D1A; display: flex; flex-direction: column; align-items: center; ${desk ? 'justify-content: center; gap: 56px; padding: 96px clamp(16px, 4vw, 64px) 48px' : 'gap: 40px; padding: 120px 20px 36px'}; box-sizing: border-box`);
    const tileStyle = (on) => desk
      ? 'width:100%;aspect-ratio:1;max-width:120px;border-radius:24px;display:grid;place-items:center;font-family:Outfit,sans-serif;font-weight:700;font-size:48px;transition:background .35s ease,color .35s ease,transform .35s ease,box-shadow .35s ease;' + (on ? 'background:#B85C0E;color:#FFFFFF;transform:translateY(-4px);box-shadow:0 10px 24px rgba(184,92,14,.25)' : 'background:#EDE8E1;color:#B3AAA0')
      : 'width:100%;aspect-ratio:1;max-width:100%;box-sizing:border-box;border-radius:14px;display:grid;place-items:center;font-family:Outfit,sans-serif;font-weight:700;font-size:26px;transition:background .35s ease,color .35s ease,transform .35s ease,box-shadow .35s ease;' + (on ? 'background:#B85C0E;color:#FFFFFF;transform:translateY(-2px);box-shadow:0 6px 14px rgba(184,92,14,.25)' : 'background:#EDE8E1;color:#B3AAA0');
    const wordStyle = (on) => desk ? 'font-family:Outfit,sans-serif;font-size:17px;font-weight:600;transition:color .35s ease;color:' + (on ? '#1F1D1A' : '#B3AAA0') : 'font-family:Outfit,sans-serif;font-size:11px;font-weight:600;line-height:1.2;text-align:center;transition:color .35s ease;color:' + (on ? '#1F1D1A' : '#B3AAA0');
    const logo = desk
      ? `<div style="display: flex; align-items: center; gap: 24px"><span style="width: 120px; height: 120px; border-radius: 30px; background: #B85C0E; display: grid; place-items: center; flex: 0 0 auto">${LOGO(72)}</span><div style="display: flex; flex-direction: column; gap: 4px"><h1 style="font-size: 64px; font-weight: 700; letter-spacing: -.02em; line-height: 1">Remain</h1><span style="font-size: 20px; line-height: 1.3; color: #6B655D">Rooted in the Word.</span></div></div>`
      : `<div style="display: flex; flex-direction: column; align-items: center; gap: 16px"><span style="width: 92px; height: 92px; border-radius: 23px; background: #B85C0E; display: grid; place-items: center">${LOGO(56)}</span><div style="display: flex; flex-direction: column; align-items: center; gap: 2px; text-align: center"><h1 style="font-size: 36px; font-weight: 700; letter-spacing: -.01em; line-height: 1.05">Remain</h1><span style="font-size: 15px; line-height: 1.3; color: #6B655D">Rooted in the Word.</span><span style="font-size: 15px; line-height: 1.4; color: #1F1D1A; max-width: 300px; margin-top: 10px">Always know where to start. One clear step with God each day.</span></div></div>`;
    el.innerHTML = `${logo}
    <div style="width: 100%; ${desk ? 'max-width: 900px; gap: 32px' : 'gap: 22px'}; display: flex; flex-direction: column; align-items: center">
      <div role="progressbar" aria-label="Opening Remain" aria-valuemin="0" aria-valuemax="6" aria-valuenow="0" style="width: 100%; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: ${desk ? 16 : 6}px">
        ${STEPS.map(([l, w]) => `<div style="display: flex; flex-direction: column; align-items: center; gap: ${desk ? 12 : 8}px; min-width: 0"><span data-tile style="${tileStyle(false)}">${l}</span><span data-word style="${wordStyle(false)}">${w}</span></div>`).join('')}
      </div>
      <div style="min-height: ${desk ? 40 : 28}px; display: flex; align-items: center; justify-content: center; text-align: center"><span data-desc style="font-family: Outfit, sans-serif; font-size: ${desk ? 24 : 18}px; font-weight: 500; color: #4A453F">&nbsp;</span></div>
    </div>`;
    document.body.appendChild(el);
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tiles = el.querySelectorAll('[data-tile]'), words = el.querySelectorAll('[data-word]'), desc = el.querySelector('[data-desc]'), bar = el.querySelector('[role=progressbar]');
    let i = 0;
    const step = () => {
      if (i < 6) { tiles[i].setAttribute('style', tileStyle(true)); words[i].setAttribute('style', wordStyle(true)); desc.textContent = STEP_TEXT[i]; i++; bar.setAttribute('aria-valuenow', String(i)); setTimeout(step, reduce ? 0 : 650); }
      else { desc.textContent = 'Opening today’s study…'; setTimeout(() => { el.style.opacity = '0'; setTimeout(() => { el.remove(); resolve(); }, 350); }, reduce ? 200 : 650); }
    };
    setTimeout(step, 250);
  });
}

/* ---------- start ---------- */
(async function init() {
  load(); applyTheme(); lastPhone = isPhone();
  net.booting = true;
  const planP = fetch('data/plan.json').then((r) => r.json()).then((p) => { PLAN = p; return p; });
  net.planReady = planP;
  fetch('data/lib-images.json').then((r) => r.json()).catch(() => null).then((im) => { if (im) { LIBIMG = im; const ns = new Set(Object.values(im.cover || {})); Object.values(im.sec || {}).forEach((a) => a.forEach((n) => ns.add(n))); ns.add('library');  } return fetch('data/library.json'); }).then((r) => r.json()).then((j) => { LIB = j; if (/^#(library|lib)/.test(location.hash) && (!net.booting || !S.onboarded)) route(); }).catch(() => {});
  fetch('data/roots.json').then((r) => r.json()).then((j) => { ROOTS = j; if (/^#(roots|root|rday)/.test(location.hash) && !net.booting) route(); }).catch(() => {});
  fetch('data/principles.json').then((r) => r.json()).then((j) => { PRIN = j; if (/^#(prin|root|rday)/.test(location.hash) && !net.booting) route(); }).catch(() => {});
  await signInGate();
  await Promise.all([planP, (!isUser() && /^#lib\//.test(location.hash)) ? null : splash()]);
  net.booting = false;
  route();
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !location.hostname.endsWith('claude.ai') && !location.hostname.includes('claudeusercontent')) {
    try {
      const had = !!navigator.serviceWorker.controller; let reloaded = false;
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((r) => { r.update().catch(() => {}); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update().catch(() => {}); }); });
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had || reloaded) return; const typing = document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName); if (typing || $('#signin')) return; reloaded = true; location.reload(); });
    } catch (e) { /* offline support unavailable */ }
  }
})();

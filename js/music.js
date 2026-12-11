// Soft instrumental hymns (public domain), synthesised in the browser: no audio files.
// Notes are [semitones from the tonic, beats]; null = rest.
const HYMNS = [
  { name: 'Amazing Grace', bpm: 84, tonic: 55, n: [[-5,1],[0,2],[4,.5],[0,.5],[4,2],[2,1],[0,2],[-3,1],[-5,2],[-5,1],[0,2],[4,.5],[0,.5],[4,2],[7,1],[9,3],[7,3],[4,2],[7,1],[4,1.5],[0,.5],[-5,1],[-3,1.5],[0,.5],[-3,1],[-5,3],[-5,1],[0,2],[4,.5],[0,.5],[4,2],[2,1],[0,3]] },
  { name: 'Be Thou My Vision', bpm: 96, tonic: 55, n: [[-5,1],[0,1],[0,1],[0,1],[2,1],[4,1],[4,1],[2,1],[0,1],[2,2],[-5,1],[0,1],[0,1],[0,1],[2,1],[4,1],[7,2],[4,2],[4,1],[7,1],[9,1],[7,1],[4,1],[2,1],[0,2],[2,1],[0,3]] },
  { name: 'It Is Well', bpm: 80, tonic: 53, n: [[7,1.5],[4,.5],[7,1],[9,2],[7,1],[4,1.5],[0,.5],[2,2],[7,1.5],[4,.5],[7,1],[9,2],[7,1],[4,1.5],[2,.5],[0,3],[4,1.5],[2,.5],[0,1],[2,2],[4,1],[7,3],[4,1.5],[2,.5],[0,1],[-3,2],[0,1],[-5,3]] },
  { name: 'Holy, Holy, Holy', bpm: 88, tonic: 55, n: [[0,1],[4,1],[4,1],[7,2],[7,1],[4,1],[0,1],[2,1],[4,2],[4,1],[0,1],[0,1],[2,1],[4,1],[2,1],[0,2],[2,2],[4,1],[7,1],[9,1],[7,1],[4,2],[2,1],[0,1],[2,1],[4,1],[0,3]] },
  { name: 'Abide With Me', bpm: 72, tonic: 55, n: [[0,2],[0,1],[4,2],[7,1],[7,2],[9,1],[7,3],[7,2],[9,1],[12,2],[9,1],[7,2],[4,1],[4,3],[7,2],[4,1],[2,2],[0,1],[-3,2],[0,1],[-5,3]] },
];
let ctx = null, master = null, cur = null, timer = 0, muted = false, last = -1;
try { muted = localStorage.getItem('remain.mute') === '1'; } catch (e) {}
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
function tone(t, m, dur, vol, type) {
  // a soft struck-string voice: a few partials that fade at different speeds, longer ring than the note
  const f = hz(m), ring = Math.min(dur * 1.8, dur + 1.6);
  [[1, 1, 1], [2, 0.38, 0.6], [3, 0.16, 0.4], [4, 0.07, 0.3]].forEach(([k, a, d]) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type === 'sine' ? 'sine' : 'sine'; o.frequency.value = f * k;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * a, t + 0.012);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * a * 0.35), t + 0.25 * d + 0.1);
    g.gain.exponentialRampToValueAtTime(0.0001, t + ring * d + 0.2);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + ring * d + 0.3);
  });
}
function reverb() {
  const len = ctx.sampleRate * 2.2, buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
  const cv = ctx.createConvolver(); cv.buffer = buf; return cv;
}
function schedule() {
  if (!cur) return;
  const h = cur.h, spb = 60 / h.bpm;
  while (cur.t < ctx.currentTime + 1.5) {
    const [s, b] = h.n[cur.i], d = b * spb;
    if (s != null) { const m = h.tonic + 12 + s; tone(cur.t, m, d * 1.02, 0.5, 'triangle'); tone(cur.t, m + 12, d * 1.02, 0.12, 'sine'); }
    if (cur.i === 0 || cur.beat >= 3) { tone(cur.t, h.tonic - 12, spb * 3, 0.22, 'sine'); cur.beat = 0; }
    cur.beat += b; cur.t += d; cur.i = (cur.i + 1) % h.n.length;
    if (cur.i === 0) cur.t += spb;
  }
  timer = setTimeout(schedule, 400);
}
export function musicStart() {
  if (cur || muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    master = ctx.createGain(); master.gain.value = 0.2; const rv = reverb(), wet = ctx.createGain(); wet.gain.value = 0.55; master.connect(ctx.destination); master.connect(rv); rv.connect(wet); wet.connect(ctx.destination);
    let i; do { i = Math.floor(Math.random() * HYMNS.length); } while (i === last && HYMNS.length > 1);
    last = i; cur = { h: HYMNS[i], i: 0, t: ctx.currentTime + 0.2, beat: 0 };
    schedule();
  } catch (e) { cur = null; }
}
export function musicStop() {
  clearTimeout(timer); cur = null;
  if (master) { try { master.gain.cancelScheduledValues(0); master.gain.setValueAtTime(master.gain.value, ctx.currentTime); master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3); const m = master; master = null; setTimeout(() => { try { m.disconnect(); } catch (e) {} }, 500); } catch (e) {} }
}
export const musicMuted = () => muted;
export function musicToggle() {
  muted = !muted; try { localStorage.setItem('remain.mute', muted ? '1' : '0'); } catch (e) {}
  if (muted) musicStop(); else musicStart();
  return muted;
}

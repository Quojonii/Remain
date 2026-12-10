/* The climb: a small mountain walk that moves one step closer to the cross each time a day is finished.
   The cross is the last day of the plan, so the man only reaches it when every day is done. */
import { MAN } from './journey-man.js';
import { WORDS, VERSES, STYLES, pick, wrap } from './journey-msgs.js';

const NS = 'http://www.w3.org/2000/svg';
/* The trail, as points on the mountain picture (735 x 976). The last point is the foot of the cross. */
const PTS = [[607, 956], [503, 848], [366, 741], [184, 725], [278, 638], [370, 536], [337, 459], [366, 399]];
const K = 2;
const ANCH = [0, 1, 2, 3, 4, 5, 7]; /* the trail points where the seven day circles sit */
const C = { done: '#4F8A63', today: '#B85C0E', missed: '#E9A25C', todo: '#F7F5F2' };

function pathD() {
  let d = 'M' + PTS[0];
  for (let i = 0; i < PTS.length - 1; i++) {
    const p0 = PTS[Math.max(0, i - 1)], p1 = PTS[i], p2 = PTS[i + 1], p3 = PTS[Math.min(PTS.length - 1, i + 2)], k = K / 6;
    d += ` C${p1[0] + (p2[0] - p0[0]) * k},${p1[1] + (p2[1] - p0[1]) * k} ${p2[0] - (p3[0] - p1[0]) * k},${p2[1] - (p3[1] - p1[1]) * k} ${p2}`;
  }
  return d;
}
const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };

/* cfg: { title, sub, total, done[], missed[], today, just, mem, save } ; just = index of the day finished a moment ago (or -1) */
export function openClimb(cfg, onClose) {
  document.getElementById('climb')?.remove();
  const N = cfg.total, reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wasDone = cfg.done.slice(); if (cfg.just >= 0) wasDone[cfg.just] = false;
  const doneNow = cfg.done, d0 = wasDone.filter(Boolean).length, d1 = doneNow.filter(Boolean).length;
  const far = (arr) => { let f = -1; arr.forEach((v, i) => { if (v) f = i; }); return f; };
  const o = document.createElement('div'); o.id = 'climb'; o.className = 'clb';
  o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Your climb: ' + cfg.title);
  o.innerHTML = `<div class="clp"><svg viewBox="0 0 735 976" aria-hidden="true">
    <defs><radialGradient id="cl-cg"><stop offset="0" stop-color="#fff2c4" stop-opacity=".95"/><stop offset="1" stop-color="#fff2c4" stop-opacity="0"/></radialGradient>
      <g id="cl-man">${MAN}</g>
      <clipPath id="cl-cU"><rect x="200" y="380" width="140" height="105"/></clipPath><clipPath id="cl-cA"><rect x="200" y="485" width="70" height="120"/></clipPath><clipPath id="cl-cB"><rect x="270" y="485" width="70" height="120"/></clipPath></defs>
    <image id="cl-bg" href="img/mountain.jpg" width="735" height="976"/>
    <rect id="cl-cool" width="735" height="976" fill="#22385f"/>
    <circle id="cl-glow" cx="366" cy="352" r="150" fill="url(#cl-cg)" opacity="0"/>
    <g id="cl-rays" stroke="#ffe6a8" stroke-width="3" stroke-linecap="round" opacity="0"><path d="M365 290v-30M300 330h-34M430 330h34M320 285l-22-22M410 285l22-22"/></g>
    <text id="cl-txt" x="367" y="225" text-anchor="middle" opacity="0"></text>
    <path id="cl-trail" fill="none"/><path id="cl-sh" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 13" transform="translate(1.5,2.5)"/>
    <path id="cl-dots" fill="none" stroke="#fff4dc" stroke-opacity=".9" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 13"/>
    <g id="cl-nodes"></g>
    <g id="cl-walker" style="pointer-events:none"><ellipse rx="22" ry="5" fill="#000" opacity=".35"/><g id="cl-fig"><g transform="scale(.36) translate(-275,-575)">
      <g id="cl-torso"><g clip-path="url(#cl-cU)"><use href="#cl-man"/></g></g><g id="cl-la"><g clip-path="url(#cl-cA)"><use href="#cl-man"/></g></g><g id="cl-lb"><g clip-path="url(#cl-cB)"><use href="#cl-man"/></g></g></g></g></g>
  </svg>
  <div class="clh"><div><b>${esc(cfg.title)}</b><span id="cl-sub">${esc(cfg.sub)}</span></div><button type="button" class="clx" aria-label="Close">✕</button></div>
  <div class="clf"><span id="cl-state"></span></div><div class="cl-sr" id="cl-live" aria-live="polite"></div></div>`;
  document.body.appendChild(o);
  const $ = (id) => o.querySelector('#cl-' + id), svg = o.querySelector('svg');
  const d = pathD(); ['trail', 'sh', 'dots'].forEach((id) => $(id).setAttribute('d', d));
  const trail = $('trail'), L = trail.getTotalLength(), pt = (t) => trail.getPointAtLength(L * Math.max(0, Math.min(1, t)));
  const anchors = ANCH.map((ai) => { let best = 0, bd = 1e9; for (let k = 0; k <= 2500; k++) { const q = trail.getPointAtLength(L * k / 2500), dx = q.x - PTS[ai][0], dy = q.y - PTS[ai][1], dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = k / 2500; } } return best; });
  anchors[anchors.length - 1] = 1;
  const tOf = (i) => { if (N <= 1) return 1; const u = i / (N - 1) * (anchors.length - 1), j = Math.min(anchors.length - 2, Math.floor(u)); return anchors[j] + (anchors[j + 1] - anchors[j]) * (u - j); };
  const tFor = (arr) => { const f = far(arr); return arr.every(Boolean) ? 1 : f < 0 ? 0 : tOf(Math.min(f, N - 2)); };
  const sky = (n) => { const p = n / N; $('bg').style.filter = `brightness(${(.6 + .5 * p).toFixed(2)}) saturate(${(.5 + .65 * p).toFixed(2)})`; $('cool').setAttribute('opacity', (.42 * (1 - p)).toFixed(2)); };
  const r = N > 9 ? 13 : 17, fs = N > 9 ? 14 : 17;
  const state = (i, arr) => arr[i] ? 'done' : (cfg.missed[i] && !(i === cfg.just) ? 'missed' : (i === cfg.today ? 'today' : 'todo'));
  function drawNodes(arr) {
    const g = $('nodes'); g.innerHTML = '';
    for (let i = 0; i < N; i++) {
      const p = pt(tOf(i)), s = state(i, arr), c = el('g', {});
      if (i === N - 1) { // the cross is the last day
        if (s === 'today' || s === 'missed') c.appendChild(el('circle', { cx: p.x, cy: p.y, r: 14, fill: 'none', stroke: '#fff4dc', 'stroke-width': 3, class: 'cl-pulse' }));
        g.appendChild(c); continue;
      }
      if (s === 'today') c.appendChild(el('circle', { cx: p.x, cy: p.y, r, fill: C[s], opacity: .5, class: 'cl-pulse' }));
      if (s === 'missed') { /* a missed day is an empty ring, still open to catch up */
        c.appendChild(el('circle', { cx: p.x, cy: p.y, r, fill: 'none', stroke: '#fff', 'stroke-width': 2, opacity: .6, class: 'cl-pulse' }));
        c.appendChild(el('circle', { cx: p.x, cy: p.y, r, fill: 'rgba(20,16,12,.5)', stroke: '#fff', 'stroke-width': 3 }));
      } else c.appendChild(el('circle', { cx: p.x, cy: p.y, r, fill: C[s], stroke: '#fffdf8', 'stroke-width': 3.5 }));
      const t = el('text', { x: p.x, y: p.y, fill: s === 'todo' ? '#3b3226' : '#fff', 'font-size': fs, class: 'cl-n' });
      t.textContent = s === 'done' ? '✓' : i + 1; c.appendChild(t); g.appendChild(c);
    }
  }
  let face = 1, curT = 0;
  function legs(a) {
    $('la').setAttribute('transform', `rotate(${a} 270 485)`); $('lb').setAttribute('transform', `rotate(${-a} 270 485)`); $('torso').setAttribute('transform', `rotate(${-Math.abs(a) / 14} 270 485)`);
  }
  function place(t, dir, ph) {
    const p = pt(t); if (dir) face = dir; legs(ph ? Math.sin(ph) * 15 : 0);
    const bob = ph ? -Math.abs(Math.sin(ph)) * 4 : 0, tilt = ph ? Math.sin(ph) * 2.5 : 0;
    $('walker').setAttribute('transform', `translate(${p.x},${p.y})`); $('fig').setAttribute('transform', `translate(0,${bob}) rotate(${tilt}) scale(${face},1)`);
  }
  let raf = 0, alive = true;
  function walk(to, done) {
    const from = curT, dist = Math.abs(to - from) * L;
    if (reduce || dist < 2) { curT = to; place(to, face, 0); done && done(); return; }
    const dur = Math.max(2200, dist / 48 * 1000), t0 = performance.now();
    const step = (now) => {
      if (!alive) return;
      let k = Math.min(1, (now - t0) / dur); k = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const t = from + (to - from) * k, a = pt(t - .004), b = pt(t + .004);
      place(t, b.x >= a.x ? 1 : -1, (now - t0) / 190); curT = t;
      if (now - t0 < dur) raf = requestAnimationFrame(step); else { curT = to; place(to, face, 0); done && done(); }
    };
    raf = requestAnimationFrame(step);
  }
  function say(lines, verse, ms) {
    const t = $('txt'); t.innerHTML = '';
    lines.forEach((l, i) => {
      const ts = document.createElementNS(NS, 'tspan'); ts.setAttribute('x', 367);
      const ref = verse && i === lines.length - 1; ts.setAttribute('dy', i ? (ref ? 46 : 40) : 0); if (ref) ts.setAttribute('class', 'cl-ref');
      ts.textContent = l; t.appendChild(ts);
    });
    t.setAttribute('y', lines.length > 3 ? 175 : lines.length > 2 ? 200 : 225); t.setAttribute('class', 'cl-say' + (verse ? ' cl-v' : ''));
    requestAnimationFrame(() => t.setAttribute('opacity', 1));
    o.querySelector('#cl-live').textContent = lines.join(' ');
    setTimeout(() => alive && t.setAttribute('opacity', 0), ms || 5600);
  }
  function words(fin) {
    const m = cfg.mem; m.n = m.n || 0;
    if (fin) { say(['You reached the cross.'], false, 8000); $('glow').setAttribute('opacity', 1); $('rays').setAttribute('opacity', .9); return; }
    const st = STYLES[m.n % STYLES.length]; m.n++;
    if (st === 'words') say(pick(m, 'w', WORDS), false);
    else if (st === 'verse') { const v = pick(m, 'v', VERSES); say(wrap(v[0], 27).concat([v[1] + ' (KJV)']), true, 6800); }
    else if (st === 'glow') { $('glow').setAttribute('opacity', .95); setTimeout(() => alive && $('glow').setAttribute('opacity', 0), 2800); }
    cfg.save && cfg.save();
  }
  const status = (n) => { $('state').textContent = n === N ? 'Plan complete' : n + ' of ' + N + ' days done'; };
  /* first frame: the state before this day was finished */
  drawNodes(wasDone); curT = tFor(wasDone); place(curT, 1, 0); sky(d0); status(d0);
  if (cfg.just >= 0) {
    setTimeout(() => {
      if (!alive) return;
      drawNodes(doneNow); sky(d1); status(d1); o.querySelector('#cl-sub').textContent = d1 === N ? 'Plan complete' : cfg.sub;
      walk(tFor(doneNow), () => setTimeout(() => alive && words(doneNow.every(Boolean)), 250));
    }, 850);
  } else { drawNodes(doneNow); curT = tFor(doneNow); place(curT, 1, 0); sky(d1); status(d1); if (doneNow.every(Boolean)) { $('glow').setAttribute('opacity', 1); $('rays').setAttribute('opacity', .9); } }
  const close = () => { alive = false; cancelAnimationFrame(raf); o.classList.add('out'); setTimeout(() => { o.remove(); onClose && onClose(); }, 220); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  o.querySelector('.clx').onclick = close;
  o.addEventListener('click', (e) => { if (e.target === o) close(); });
  setTimeout(() => o.querySelector('.clx').focus(), 50);
}
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

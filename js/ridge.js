/* The year map: the same mountain as the climb, stretched into one long trail. Each week is a stop named by its theme.
   The man walks from where you finished to your next step. Tap a stop to open that week's climb. */
import { MAN } from './journey-man.js';

const NS = 'http://www.w3.org/2000/svg';
const C = { done: '#4F8A63', today: '#B85C0E', part: '#E9A25C', todo: '#F7F5F2' };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cut = (s, m) => (s.length > m ? s.slice(0, m - 1).trimEnd() + '…' : s);

/* cfg: { weeks: [{ title, done, total, today }], onPick(i), onClose } */
export function openRidge(cfg) {
  document.getElementById('ridge')?.remove();
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const n = cfg.weeks.length, W = 735, PH = 976, SP = 118, TOPY = 520;
  const Y = (i) => TOPY + (n - 1 - i) * SP; /* week 1 at the bottom, the last week just under the cross */
  const X = (i) => { const k = n - 1 - i, amp = Math.min(215, 40 + (Y(i) - TOPY) * 0.5 + (k ? 60 : 0)); return 367 + Math.sin(k * 1.05) * Math.min(amp, 215); };
  const camp = [367, Y(0) + 90], foot = [366, 402];
  const pts = [camp, ...cfg.weeks.map((_, i) => [X(i), Y(i)]), foot];
  const H = camp[1] + 150;
  const fin = cfg.weeks.length && cfg.weeks.every((w) => w.total && w.done === w.total);
  let d = 'M' + pts[0];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)], k = 0.3 / 1;
    d += ` C${p1[0] + (p2[0] - p0[0]) * k / 1.8},${p1[1] + (p2[1] - p0[1]) * k / 1.8} ${p2[0] - (p3[0] - p1[0]) * k / 1.8},${p2[1] - (p3[1] - p1[1]) * k / 1.8} ${p2}`;
  }
  /* rock below the photo: its lower half, mirrored so the seams match */
  const rock = `<svg x="0" y="600" width="${W}" height="${H - 600}" viewBox="0 640 ${W} 200" preserveAspectRatio="none"><image href="img/mountain.jpg" width="${W}" height="${PH}"/></svg><rect y="600" width="${W}" height="${H - 600}" fill="#2a211a" opacity=".25"/>`;
  const done = cfg.weeks.filter((w) => w.total && w.done === w.total).length;
  const o = document.createElement('div'); o.id = 'ridge'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Your year on the mountain');
  o.style.cssText = 'position:fixed;inset:0;z-index:60;overflow-y:auto;background:#3a3430;color:#fff;font-family:Inter,system-ui,sans-serif';
  o.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;max-width:560px;margin:0 auto" role="group" aria-label="Year map">
    <defs><filter id="rg-bl" x="0" y="0" width="100%" height="100%"><feGaussianBlur stdDeviation="3 0"/></filter><radialGradient id="rg-cg"><stop offset="0" stop-color="#fff2c4" stop-opacity=".95"/><stop offset="1" stop-color="#fff2c4" stop-opacity="0"/></radialGradient>
      <g id="rg-man">${MAN}</g>
      
      <clipPath id="rg-cU"><rect x="200" y="380" width="140" height="105"/></clipPath><clipPath id="rg-cA"><rect x="200" y="485" width="70" height="120"/></clipPath><clipPath id="rg-cB"><rect x="270" y="485" width="70" height="120"/></clipPath></defs>
    <image href="img/mountain.jpg" width="${W}" height="610" preserveAspectRatio="xMidYMin slice"/>${rock}
    ${fin ? '<circle cx="366" cy="352" r="150" fill="url(#rg-cg)"/>' : ''}
    <path id="rg-trail" d="${d}" fill="none"/>
    <path d="${d}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 13" transform="translate(1.5,2.5)"/>
    <path d="${d}" fill="none" stroke="#fff4dc" stroke-opacity=".9" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 13"/>
    <g id="rg-nodes"></g>
    <g id="rg-walker" style="pointer-events:none"><ellipse rx="22" ry="5" fill="#000" opacity=".35"/><g id="rg-fig"><g transform="scale(.36) translate(-275,-575)">
      <g id="rg-torso"><g clip-path="url(#rg-cU)"><use href="#rg-man"/></g></g><g id="rg-la"><g clip-path="url(#rg-cA)"><use href="#rg-man"/></g></g><g id="rg-lb"><g clip-path="url(#rg-cB)"><use href="#rg-man"/></g></g></g></g></g>
  </svg>
  <div style="position:fixed;top:0;left:0;right:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;background:linear-gradient(rgba(20,16,12,.7),rgba(20,16,12,0))"><div><b style="display:block;font-family:Outfit,Inter,sans-serif;font-size:17px;font-weight:600">Your year</b><span style="font-size:12px;opacity:.9">${done} of ${n} weeks finished</span></div><button type="button" data-x aria-label="Close" style="width:34px;height:34px;min-height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.4);background:rgba(0,0,0,.4);color:#fff;font-size:14px;cursor:pointer;padding:0">✕</button></div>
  <div id="rg-next" style="position:fixed;left:0;right:0;bottom:0;z-index:2;padding:10px 16px calc(10px + env(safe-area-inset-bottom,0px));background:linear-gradient(rgba(20,16,12,0),rgba(20,16,12,.75));text-align:center;font-size:13px"></div>`;
  document.body.appendChild(o);
  const $ = (id) => o.querySelector('#rg-' + id), svg = o.querySelector('svg');
  const trail = $('trail'), L = trail.getTotalLength(), pt = (t) => trail.getPointAtLength(L * Math.max(0, Math.min(1, t)));
  const tOfPt = (p) => { let best = 0, bd = 1e9; for (let k = 0; k <= 4000; k++) { const q = trail.getPointAtLength(L * k / 4000), dd = (q.x - p[0]) ** 2 + (q.y - p[1]) ** 2; if (dd < bd) { bd = dd; best = k / 4000; } } return best; };
  const ts = cfg.weeks.map((_, i) => tOfPt(pts[i + 1]));
  /* stops */
  const g = $('nodes'), mk = (nm, a) => { const e = document.createElementNS(NS, nm); for (const k in a) e.setAttribute(k, a[k]); return e; };
  cfg.weeks.forEach((w, i) => {
    const full = w.total && w.done === w.total, part = w.done > 0 && !full, s = full ? 'done' : w.today ? 'today' : part ? 'part' : 'todo', x = pts[i + 1][0], y = pts[i + 1][1];
    const c = mk('g', { 'data-i': i, tabindex: 0, role: 'button', 'aria-label': w.title + ', ' + w.done + ' of ' + w.total + ' days done', style: 'cursor:pointer' });
    c.appendChild(mk('rect', { x: x - 30, y: y - 30, width: 60, height: 60, fill: 'transparent' }));
    if (s === 'today') c.appendChild(mk('circle', { cx: x, cy: y, r: 22, fill: C.today, opacity: .45, class: 'cl-pulse' }));
    c.appendChild(mk('circle', { cx: x, cy: y, r: 17, fill: C[s], stroke: '#fffdf8', 'stroke-width': 3.5, opacity: s === 'todo' ? .9 : 1 }));
    if (full) { const t = mk('text', { x, y, fill: '#fff', 'font-size': 17, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-weight': 700 }); t.textContent = '✓'; c.appendChild(t); }
    const left = x > 367, t = mk('text', { x: x + (left ? -28 : 28), y, 'text-anchor': left ? 'end' : 'start', 'dominant-baseline': 'central', 'font-size': 25, 'font-weight': s === 'today' ? 700 : 600, fill: '#fff', stroke: 'rgba(20,14,8,.85)', 'stroke-width': 6, 'paint-order': 'stroke', 'stroke-linejoin': 'round' });
    t.textContent = cut(w.title, 22); c.appendChild(t); g.appendChild(c);
  });
  /* the man */
  let face = 1, curT = 0, raf = 0, alive = true;
  const legs = (a) => { $('la').setAttribute('transform', `rotate(${a} 270 485)`); $('lb').setAttribute('transform', `rotate(${-a} 270 485)`); $('torso').setAttribute('transform', `rotate(${-Math.abs(a) / 14} 270 485)`); };
  const k0 = o.clientWidth ? Math.min(o.clientWidth, 560) / W : 0.53;
  const follow = (y) => { o.scrollTop = Math.max(0, y * (Math.min(o.clientWidth, 560) / W) - o.clientHeight * 0.55); };
  function place(t, dir, ph) {
    const p = pt(t); if (dir) face = dir; legs(ph ? Math.sin(ph) * 15 : 0);
    const bob = ph ? -Math.abs(Math.sin(ph)) * 4 : 0, tilt = ph ? Math.sin(ph) * 2.5 : 0;
    $('walker').setAttribute('transform', `translate(${p.x},${p.y + 26})`); $('fig').setAttribute('transform', `translate(0,${bob}) rotate(${tilt}) scale(${face},1)`); return p;
  }
  function walk(to, done) {
    const from = curT, dist = Math.abs(to - from) * L;
    if (reduce || dist < 2) { curT = to; follow(place(to, face, 0).y); done && done(); return; }
    const dur = Math.max(2400, Math.min(9000, dist / 55 * 1000)), t0 = performance.now();
    const step = (now) => {
      if (!alive) return;
      let k = Math.min(1, (now - t0) / dur); k = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const t = from + (to - from) * k, a = pt(t - .002), b = pt(t + .002), p = place(t, b.x >= a.x ? 1 : -1, (now - t0) / 190); curT = t; follow(p.y);
      if (now - t0 < dur) raf = requestAnimationFrame(step); else { curT = to; place(to, face, 0); done && done(); }
    };
    raf = requestAnimationFrame(step);
  }
  const cur = cfg.weeks.findIndex((w) => w.today), lastDone = (() => { let f = -1; cfg.weeks.forEach((w, i) => { if (w.total && w.done === w.total) f = i; }); return f; })();
  const target = fin ? 1 : cur >= 0 ? ts[cur] : ts[Math.min(n - 1, lastDone + 1)];
  const startT = fin ? ts[n - 1] : lastDone >= 0 && ts[lastDone] < target ? ts[lastDone] : 0;
  const nextIdx = cur >= 0 ? cur : Math.min(n - 1, lastDone + 1);
  const nx = $('next');
  nx.innerHTML = fin ? 'You reached the cross.' : `<a href="#" data-go style="color:#fff;text-decoration:underline;text-underline-offset:3px">Your next step: ${esc(cut(cfg.weeks[nextIdx].title, 36))} →</a>`;
  curT = startT; follow(place(curT, 1, 0).y);
  setTimeout(() => alive && walk(target), reduce ? 0 : 700);
  const close = () => { alive = false; cancelAnimationFrame(raf); o.remove(); document.removeEventListener('keydown', onKey); if (cfg.onClose) cfg.onClose(); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  const pick = (i) => { alive = false; cancelAnimationFrame(raf); o.remove(); document.removeEventListener('keydown', onKey); cfg.onPick && cfg.onPick(i); };
  o.addEventListener('click', (e) => {
    if (e.target.closest('[data-x]')) { close(); return; }
    if (e.target.closest('[data-go]')) { e.preventDefault(); pick(nextIdx); return; }
    const s = e.target.closest('[data-i]'); if (s) pick(+s.dataset.i);
  });
  o.addEventListener('keydown', (e) => { const s = e.target.closest && e.target.closest('[data-i]'); if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(+s.dataset.i); } });
  o.querySelector('[data-x]').focus({ preventScroll: true });
}

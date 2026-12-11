// Word Wheel: a crossword fed by a wheel of letters. Words come from the Bible word lists.
const cnt = (w) => { const m = {}; for (const c of w) m[c] = (m[c] || 0) + 1; return m; };
const fits = (w, rc) => { const m = cnt(w); for (const c in m) if ((rc[c] || 0) < m[c]) return false; return true; };
const shuf = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Lay words on a crossword grid by crossing them. The wheel is the union of the letters the words need and may hold at most maxL letters.
function layout(seed, order, want, maxL) {
  const grid = new Map(), dirOf = new Map(), placed = [], W = {};
  const key = (x, y) => x + ',' + y;
  const size = (m) => Object.values(m).reduce((a, b) => a + b, 0);
  const grow = (w) => { const m = { ...W }, c = cnt(w); for (const ch in c) m[ch] = Math.max(m[ch] || 0, c[ch]); return m; };
  const canPlace = (w, x0, y0, d) => {
    const dx = d === 'h' ? 1 : 0, dy = d === 'v' ? 1 : 0, px = dy, py = dx; let crosses = 0;
    if (grid.has(key(x0 - dx, y0 - dy)) || grid.has(key(x0 + dx * w.length, y0 + dy * w.length))) return false;
    for (let k = 0; k < w.length; k++) {
      const x = x0 + dx * k, y = y0 + dy * k, ex = grid.get(key(x, y));
      if (ex !== undefined) { if (ex !== w[k] || dirOf.get(key(x, y)) === d || dirOf.get(key(x, y)) === 'x') return false; crosses++; }
      else if (grid.has(key(x + px, y + py)) || grid.has(key(x - px, y - py))) return false;
    }
    return crosses > 0;
  };
  const put = (w, x0, y0, d) => {
    const dx = d === 'h' ? 1 : 0, dy = d === 'v' ? 1 : 0, cells = [];
    for (let k = 0; k < w.length; k++) { const x = x0 + dx * k, y = y0 + dy * k, kk = key(x, y); dirOf.set(kk, grid.has(kk) ? 'x' : d); grid.set(kk, w[k]); cells.push(kk); }
    Object.assign(W, grow(w)); placed.push({ w, cells, d });
  };
  put(seed, 0, 0, 'h');
  for (let pass = 0; pass < 6 && placed.length < want; pass++) {
    const cand = order.filter((w) => !placed.some((p) => p.w === w) && size(grow(w)) <= maxL).sort((a, b) => size(grow(a)) - size(grow(b)));
    for (const w of cand) {
      if (placed.length >= want) break;
      if (placed.some((p) => p.w === w) || size(grow(w)) > maxL) continue;
      const opts = [];
      for (const [kk, ch] of grid) {
        const [cx, cy] = kk.split(',').map(Number), dd = dirOf.get(kk); if (dd === 'x') continue;
        const nd = dd === 'h' ? 'v' : 'h';
        for (let i = 0; i < w.length; i++) if (w[i] === ch) { const x0 = nd === 'h' ? cx - i : cx, y0 = nd === 'v' ? cy - i : cy; if (canPlace(w, x0, y0, nd)) opts.push([x0, y0, nd]); }
      }
      if (opts.length) { const o = opts[Math.floor(Math.random() * opts.length)]; put(w, o[0], o[1], o[2]); }
    }
  }
  return { placed, W };
}

// bookWords: this book's {w,clue,ref}; all: every word we may use. cfg: { L: most letters on the wheel, want: words to cross }.
export function makeWheel(bookWords, all, cfg) {
  const info = new Map(); for (const x of all) if (!info.has(x.w)) info.set(x.w, x);
  for (const x of bookWords) info.set(x.w, x);
  const inBook = bookWords.filter((x) => x.w.length >= 3 && x.w.length <= cfg.L).map((x) => x.w), others = [...info.keys()].filter((w) => w.length >= 3 && w.length <= cfg.L && !inBook.includes(w));
  if (!inBook.length) return null;
  let best = null, extra = 0;
  for (let t = 0; t < 35; t++) {
    const seeds = shuf(inBook.slice()).sort((a, b) => Math.abs(b.length - cfg.L) - Math.abs(a.length - cfg.L)).slice(-6), seed = seeds[Math.floor(Math.random() * seeds.length)];
    const order = shuf(inBook.slice()).concat(shuf(others.slice()));
    const r = layout(seed, order, cfg.want, cfg.L);
    const pts = r.placed.flatMap((q) => q.cells.map((c) => c.split(',').map(Number))), xs = pts.map((c) => c[0]), ys = pts.map((c) => c[1]);
    r.area = -Math.min(370 / (Math.max(...xs) - Math.min(...xs) + 1), 300 / (Math.max(...ys) - Math.min(...ys) + 1));
    if (!best || r.placed.length > best.placed.length || (r.placed.length === best.placed.length && r.area < best.area)) best = r;
    if (best.placed.length >= cfg.want) { if (++extra > 25) break; }
  }
  if (!best || best.placed.length < (cfg.min || 3)) return null;
  const pl = best.placed, pts = pl.flatMap((p) => p.cells.map((c) => c.split(',').map(Number)));
  const minx = Math.min(...pts.map((c) => c[0])), miny = Math.min(...pts.map((c) => c[1])), maxx = Math.max(...pts.map((c) => c[0])), maxy = Math.max(...pts.map((c) => c[1]));
  const words = pl.map((p) => ({ ...info.get(p.w), cells: p.cells.map((c) => { const [x, y] = c.split(',').map(Number); return (x - minx) + ',' + (y - miny); }) }));
  const letters = []; for (const ch in best.W) for (let k = 0; k < best.W[ch]; k++) letters.push(ch);
  const used = new Set(pl.map((p) => p.w)), bonus = [...info.keys()].filter((w) => w.length >= 3 && !used.has(w) && fits(w, best.W));
  return { letters: shuf(letters), cols: maxx - minx + 1, rows: maxy - miny + 1, words, bonus };
}

// Stage recipe: letters on the wheel and how many words to cross.
export const WHEEL_STAGE = (n) => ({ L: [5, 5, 5, 6, 6, 7, 7, 8, 8, 9][n], want: [3, 4, 5, 6, 7, 9, 10, 12, 13, 15][n] });

export function buildWheel(bookWords, allWords, stage) {
  const c = WHEEL_STAGE(stage);
  // a bigger wheel or fewer words when this book has few words that share letters
  for (const [dl, dw] of [[0, 0], [1, 0], [2, 0], [2, 1], [3, 2], [3, 4], [3, 9]]) { const w = Math.max(3, c.want - dw); const p = makeWheel(bookWords, allWords, { L: Math.min(9, c.L + dl), want: w, min: w }); if (p) return p; }
  return null;
}

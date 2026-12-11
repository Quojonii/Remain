// Word Hunt: Bible words hidden in a honeycomb of letters. Pure helpers: word bank, puzzle maker, hex geometry.
const B = (s) => s.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const [w, clue, ref] = l.split('|'); return { w, clue, ref }; });
export const BANK = B(`
MOSES|Led Israel out of Egypt|Exodus 3
NOAH|Built the ark|Genesis 6
ABRAHAM|Father of many nations|Genesis 12
ISAAC|The son of promise|Genesis 21
JACOB|Wrestled with God and was renamed Israel|Genesis 32
JOSEPH|Sold by his brothers, then ruled in Egypt|Genesis 41
DAVID|The shepherd boy who became king|1 Samuel 16
GOLIATH|The giant struck down with a sling|1 Samuel 17
SOLOMON|Asked God for wisdom|1 Kings 3
ELIJAH|Called down fire on Mount Carmel|1 Kings 18
DANIEL|Spent a night in the lions’ den|Daniel 6
JONAH|Swallowed by a great fish|Jonah 1
RUTH|“Your people shall be my people”|Ruth 1
ESTHER|The queen who saved her people|Esther 4
SAMSON|The strong man betrayed by Delilah|Judges 16
GIDEON|Defeated Midian with 300 men|Judges 7
DEBORAH|The judge who led with Barak|Judges 4
HANNAH|Prayed for a son and gave him to the Lord|1 Samuel 1
SAMUEL|Heard God call in the night|1 Samuel 3
JOSHUA|Led Israel into the promised land|Joshua 1
ISAIAH|Saw the Lord high and lifted up|Isaiah 6
JEREMIAH|The weeping prophet|Jeremiah 1
MARY|Mother of Jesus|Luke 1
PETER|Walked on water, then denied Jesus|Matthew 14
PAUL|Met Jesus on the Damascus road|Acts 9
JOHN|The disciple Jesus loved|John 13
MATTHEW|The tax collector who became a disciple|Matthew 9
LUKE|The doctor who wrote a Gospel|Colossians 4
TIMOTHY|Paul’s young helper|1 Timothy 1
STEPHEN|The first Christian martyr|Acts 7
LYDIA|The seller of purple cloth who opened her home|Acts 16
LAZARUS|Raised from the dead after four days|John 11
EDEN|The garden where it all began|Genesis 2
BETHEL|Where Jacob dreamed of a ladder|Genesis 28
JORDAN|The river where Jesus was baptised|Matthew 3
SINAI|The mountain where the law was given|Exodus 19
CANA|Where water became wine|John 2
BETHANY|Home of Mary, Martha and Lazarus|John 11
NAZARETH|Where Jesus grew up|Luke 2
BETHLEHEM|Where Jesus was born|Matthew 2
GALILEE|The sea Jesus calmed|Mark 4
JERICHO|Its walls fell after the march|Joshua 6
EGYPT|The land of slavery|Exodus 1
BABYLON|Where Israel was exiled|Daniel 1
ZION|The hill of the Lord|Psalm 48
CALVARY|The place of the cross|Luke 23
EMMAUS|The road where the risen Jesus walked|Luke 24
DAMASCUS|The city on Paul’s road|Acts 9
ANTIOCH|Where disciples were first called Christians|Acts 11
PATMOS|The island where John saw the vision|Revelation 1
GOLGOTHA|The place of the skull|Matthew 27
CARMEL|The mountain of Elijah’s contest|1 Kings 18
GRACE|Favour we do not earn|Ephesians 2
FAITH|Being sure of what we hope for|Hebrews 11
MANNA|Bread from heaven in the wilderness|Exodus 16
COVENANT|A binding promise between God and his people|Genesis 9
PSALM|A song of praise in Scripture|Psalm 23
PROVERB|A short saying of wisdom|Proverbs 1
TEMPLE|The house of the Lord in Jerusalem|1 Kings 6
ALTAR|Where sacrifices were offered|Genesis 8
SABBATH|The day of rest|Exodus 20
PASSOVER|The feast remembering the night death passed over|Exodus 12
PRAYER|Talking with God|Matthew 6
SHEPHERD|“The Lord is my …”|Psalm 23
LAMB|“Behold the … of God”|John 1
VINE|“I am the true …”|John 15
LIGHT|“I am the … of the world”|John 8
BREAD|“I am the … of life”|John 6
ROCK|The wise builder’s foundation|Matthew 7
MERCY|God’s compassion toward us|Ephesians 2
PEACE|What Jesus leaves with us|John 14
LOVE|The greatest of these|1 Corinthians 13
HOPE|Faith, … and love|1 Corinthians 13
SPIRIT|Came at Pentecost|Acts 2
ANGEL|Told Mary she would have a son|Luke 1
MANGER|Where the baby Jesus was laid|Luke 2
STAR|Led the wise men|Matthew 2
GOSPEL|The good news|Mark 1
CROSS|Where Jesus died for us|John 19
TOMB|Empty on the third day|Luke 24
RISEN|“He is not here; He has …”|Luke 24
MIRACLE|A sign of God’s power|John 2
PARABLE|A story Jesus told to teach|Matthew 13
DISCIPLE|A follower of Jesus|Matthew 28
APOSTLE|One sent out by Jesus|Acts 1
RAINBOW|The sign of God’s promise after the flood|Genesis 9
DOVE|Brought back an olive leaf|Genesis 8
OLIVE|The leaf the dove carried|Genesis 8
SERPENT|Tempted Eve in the garden|Genesis 3
SALT|“You are the … of the earth”|Matthew 5
SOWER|“A … went out to sow”|Matthew 13
TALENT|Parable of the servants and their …|Matthew 25
PEARL|The merchant sold all for this|Matthew 13
GOD|The One who made heaven and earth|Genesis 1
ARK|Noah's boat of rescue|Genesis 6
EVE|The first woman|Genesis 3
SIN|What the cross deals with|Romans 6
LAW|Given to Moses on the mountain|Exodus 20
SON|Jesus, God's own|John 3
AMEN|So be it|Psalm 72
LAMB|Behold the ___ of God|John 1
VINE|I am the true ___|John 15
CROSS|Where Jesus gave His life|Luke 23
GRACE|Unearned favour|Ephesians 2
PRAY|Talk with God|Matthew 6
SEED|The sower scattered it|Matthew 13
BREAD|Give us this day our daily ___|Matthew 6
LIGHT|Let there be ___|Genesis 1
DOVE|It brought back an olive leaf|Genesis 8
ARMOR|Put on the full ___ of God|Ephesians 6
ZION|Hill of the Lord|Psalm 48
PAUL|Apostle who wrote many letters|Acts 9
LUKE|The beloved physician|Colossians 4
MARK|Wrote the shortest Gospel|Mark 1
ESAU|Sold his birthright|Genesis 25
RUTH|Stayed with Naomi|Ruth 1
JOB|Patient in suffering|Job 1
LOT|Abraham's nephew|Genesis 13
`);

export const HEX_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]];
const shuf = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const key = (q, r) => q + ',' + r;

// Radius R board (axial coordinates). Returns a puzzle: cells ['q,r,L'...] and the words hidden in straight lines.
const NB6 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]];
// R: board radius. opts.words: preferred word list (a book); opts.bent: share of words that bend (0 to 1).
export function makePuzzle(R, opts = {}) {
  const cells = [];
  for (let q = -R; q <= R; q++) for (let r = Math.max(-R, -q - R); r <= Math.min(R, -q + R); r++) cells.push([q, r]);
  const inB = new Set(cells.map(([q, r]) => key(q, r)));
  const maxLen = 2 * R + 1, bent = opts.bent || 0;
  for (let attempt = 0; attempt < 80; attempt++) {
    const filled = new Map(), placed = [], used = new Set();
    const fit = (x) => x.w.length <= maxLen + (bent ? 1 : 0) && x.w.length >= 3;
    const av = opts.avoid || new Set(), fresh = (x) => !av.has(x.w);
    const pool = shuf((opts.words || []).filter((x) => fit(x) && fresh(x))).concat(shuf(BANK.filter((x) => fit(x) && fresh(x) && !(opts.words || []).some((y) => y.w === x.w)))).concat(shuf((opts.words || []).filter((x) => fit(x) && !fresh(x))));
    let nodes = 0;
    // every empty pocket must still be big enough to hold a 3-letter word, or the branch is dead
    const pocketsOk = () => { const seen = new Set(); for (const [q, r] of cells) { const k0 = key(q, r); if (filled.has(k0) || seen.has(k0)) continue; let n = 0; const st = [[q, r]]; seen.add(k0); while (st.length) { const [a, b] = st.pop(); n++; for (const [dq, dr] of NB6) { const kk = key(a + dq, b + dr); if (inB.has(kk) && !filled.has(kk) && !seen.has(kk)) { seen.add(kk); st.push([a + dq, b + dr]); } } } if (n < 3) return false; } return true; };
    // a few candidate paths for a word from this start cell: straight in any direction, or a walk through touching hexes
    const pathsFor = (len, q0, r0, wantBent) => {
      const out = [];
      if (!wantBent) {
        for (const [dq, dr] of shuf(NB6.slice())) { const path = []; let good = true; for (let i = 0; i < len; i++) { const k = key(q0 + dq * i, r0 + dr * i); if (!inB.has(k) || filled.has(k)) { good = false; break; } path.push(k); } if (good) out.push(path); }
        return out;
      }
      for (let t = 0; t < 8; t++) {
        const path = [key(q0, r0)], seen = new Set(path); let q = q0, r = r0, good = true, turned = false, last = null;
        for (let i = 1; i < len; i++) {
          const opts2 = shuf(NB6.slice()).filter(([dq, dr]) => { const k = key(q + dq, r + dr); return inB.has(k) && !filled.has(k) && !seen.has(k); });
          if (!opts2.length) { good = false; break; }
          const pick = opts2[0]; if (last && (pick[0] !== last[0] || pick[1] !== last[1])) turned = true;
          last = pick; q += pick[0]; r += pick[1]; const k = key(q, r); path.push(k); seen.add(k);
        }
        if (good && turned) out.push(path);
      }
      return out;
    };
    const solve = () => {
      const next = cells.find(([q, r]) => !filled.has(key(q, r)));
      if (!next) return true;
      if (++nodes > 1500) return false;
      const [q0, r0] = next;
      const cand = pool.filter((x) => !used.has(x.w)).slice(0, 70);
      for (const item of cand) {
        const wantBent = Math.random() < bent && item.w.length >= 4;
        for (const path of pathsFor(item.w.length, q0, r0, wantBent)) {
          path.forEach((k, i) => filled.set(k, item.w[i])); placed.push({ ...item, path }); used.add(item.w);
          if (pocketsOk() && solve()) return true;
          path.forEach((k) => filled.delete(k)); placed.pop(); used.delete(item.w);
          if (nodes > 1500) return false;
        }
      }
      return false;
    };
    if (!solve()) continue;
    return { R, cells: cells.map(([q, r]) => q + ',' + r + ',' + filled.get(key(q, r))), words: placed.map(({ w, clue, ref, path }) => ({ w, clue, ref, path })) };
  }
  return null;
}
export const hexAdj = (a, b) => NB6.some(([dq, dr]) => a[0] + dq === b[0] && a[1] + dr === b[1]);

// Pixel centre of a pointy-top hex at axial (q, r), size s
export const hexXY = (q, r, s) => [s * Math.sqrt(3) * (q + r / 2), s * 1.5 * r];

// Cells on the straight line from a to b, if they line up on a hex axis; otherwise just the start cell.
export function linePath(a, b) {
  const dq = b[0] - a[0], dr = b[1] - a[1], ds = -dq - dr;
  if (dq === 0 && dr === 0) return [a];
  let step = null, n = 0;
  if (dr === 0) { step = [Math.sign(dq), 0]; n = Math.abs(dq); }
  else if (dq === 0) { step = [0, Math.sign(dr)]; n = Math.abs(dr); }
  else if (ds === 0) { step = [Math.sign(dq), Math.sign(dr)]; n = Math.abs(dq); }
  else return [a];
  return Array.from({ length: n + 1 }, (_, i) => [a[0] + step[0] * i, a[1] + step[1] * i]);
}

// Glossy tile colours: each book has a family of three related shades [top, bottom, edge].
export const TILE_THEMES = [
  [['#7EE08A', '#2FB157', '#1B7F3D'], ['#5FD6A0', '#1FA77A', '#13775A'], ['#A4E66E', '#52B52B', '#37801B']],
  [['#FFC46B', '#F08A1C', '#B85F08'], ['#FFB05A', '#E8691D', '#AC4509'], ['#FFD86B', '#EFA11E', '#B4730A']],
  [['#7FC8FF', '#2A86E6', '#1A5FB0'], ['#6FE0F2', '#1FA6CC', '#14789A'], ['#8FD0F0', '#3A8EC8', '#256A98']],
  [['#E8B27A', '#B8742E', '#7E4A16'], ['#D9A066', '#A8622E', '#6E3B14'], ['#F0C48A', '#C98A3E', '#8E5A1C']],
  [['#FF9A8A', '#E5463A', '#A92A22'], ['#FF8579', '#D93A3A', '#9A2424'], ['#FFA98A', '#EE5B3A', '#B03A1E']],
  [['#FFB0CC', '#EA5C98', '#A8326A'], ['#FFA3B8', '#E5507A', '#A5305A'], ['#FFC0D8', '#F07AAE', '#B04880']],
  [['#6EE6E0', '#16AFAA', '#0D7C79'], ['#7AF0D2', '#1FBFA0', '#13866F'], ['#8CEAF0', '#22B6CC', '#157F92']],
  [['#FFE98A', '#F2C21A', '#B58E06'], ['#FFF09A', '#E8D020', '#A9980A'], ['#FFDF70', '#F5AE1A', '#B87E08']],
  [['#C6D4E2', '#7C98B6', '#4C6A8A'], ['#B8CADA', '#6F8CA8', '#46607A'], ['#D2DCE6', '#8CA6C0', '#5A7690']],
  [['#E27A8C', '#A8304E', '#701C32'], ['#D86A7E', '#982A46', '#661A2E'], ['#EE8C98', '#B8405A', '#7E2438']]
];
function hsl2hex(h, sat, l) { sat /= 100; l /= 100; const a = sat * Math.min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); }
// Books beyond the first ten get a family of three shades built from a spread-out hue.
export function themeFor(i) {
  if (i < TILE_THEMES.length) return TILE_THEMES[i];
  const h0 = (i * 37 + 11) % 360;
  return [0, 14, -14].map((d) => { const h = (h0 + d + 360) % 360; return [hsl2hex(h, 85, 72), hsl2hex(h, 72, 50), hsl2hex(h, 70, 33)]; });
}
export function boardSvg(p, found, size = 24, tiles, themeIx = 2) {
  const pts = p.cells.map((c) => { const [q, r, l] = c.split(','); return { q: +q, r: +r, l }; });
  const xy = pts.map((c) => hexXY(c.q, c.r, size)), depth = size * 0.16;
  const minx = Math.min(...xy.map((v) => v[0])) - size, maxx = Math.max(...xy.map((v) => v[0])) + size, miny = Math.min(...xy.map((v) => v[1])) - size, maxy = Math.max(...xy.map((v) => v[1])) + size + depth;
  const hex = (x, y, rr) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 180 * (60 * i - 30); return (x + rr * Math.cos(a)).toFixed(1) + ',' + (y + rr * Math.sin(a)).toFixed(1); }).join(' ');
  const th = themeFor(Math.max(0, themeIx));
  const defs = th.map((c, i) => `<linearGradient id="hxg${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>`).join('');
  const list = tiles || pts.map((c, i) => ({ id: i, q: c.q, r: c.r, l: c.l }));
  const rr = size - 1.5, top = hex(0, 0, rr), base = hex(0, depth, rr);
  const cells = list.map((c) => { const [x, y] = hexXY(c.q, c.r, size), sh = c.id % 3;
    return `<g data-id="${c.id}" data-q="${c.q}" data-r="${c.r}" class="hx" style="transform: translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)"><polygon class="hxb" points="${base}" fill="${th[sh][2]}"/><polygon class="hxt" points="${top}" fill="url(#hxg${sh})" stroke="rgba(255,255,255,.55)" stroke-width="1.2"/><ellipse cx="${(-size * 0.12).toFixed(1)}" cy="${(-size * 0.5).toFixed(1)}" rx="${(size * 0.5).toFixed(1)}" ry="${(size * 0.2).toFixed(1)}" fill="rgba(255,255,255,.38)" transform="rotate(-12)" pointer-events="none"/><text x="0" y="${(size * 0.34).toFixed(1)}" text-anchor="middle" font-size="${(size * 0.95).toFixed(1)}" font-weight="800" font-family="Outfit,Inter,system-ui,sans-serif" fill="#FFFFFF" stroke="rgba(30,20,10,.45)" stroke-width="${(size * 0.1).toFixed(1)}" paint-order="stroke" pointer-events="none">${c.l}</text></g>`; }).join('');
  return `<svg id="hxboard" data-size="${size}" viewBox="${minx.toFixed(1)} ${miny.toFixed(1)} ${(maxx - minx).toFixed(1)} ${(maxy - miny).toFixed(1)}" style="width:100%;max-height:60vh;touch-action:none;user-select:none;-webkit-user-select:none" role="group" aria-label="Letter grid. Drag through touching letters to spell a word."><defs>${defs}</defs>${cells}</svg>`;
}

// Re-tile what is left of the board after blocks fall: every remaining word must still lie along a chain of touching hexes.
// cellKeys: the occupied cells ("q,r"); items: [{id, w}] the words still to find. Returns Map id -> path of cell keys, or null.
export function retile(cellKeys, items, tries = 12) {
  const cells = cellKeys.map((k) => k.split(',').map(Number)).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  const inB = new Set(cellKeys);
  for (let attempt = 0; attempt < tries; attempt++) {
    const bentOk = attempt >= 4, filled = new Set(), out = new Map(), used = new Set();
    let nodes = 0;
    const paths = (len, q0, r0, wantBent) => {
      const res = [];
      if (!wantBent) { for (const [dq, dr] of shuf(NB6.slice())) { const p = []; let good = true; for (let i = 0; i < len; i++) { const k = key(q0 + dq * i, r0 + dr * i); if (!inB.has(k) || filled.has(k)) { good = false; break; } p.push(k); } if (good) res.push(p); } return res; }
      for (let t = 0; t < 10; t++) {
        const p = [key(q0, r0)], seen = new Set(p); let q = q0, r = r0, good = true;
        for (let i = 1; i < len; i++) { const o = shuf(NB6.slice()).filter(([dq, dr]) => { const k = key(q + dq, r + dr); return inB.has(k) && !filled.has(k) && !seen.has(k); }); if (!o.length) { good = false; break; } q += o[0][0]; r += o[0][1]; const k = key(q, r); p.push(k); seen.add(k); }
        if (good) res.push(p);
      }
      return res;
    };
    const solve = () => {
      const next = cells.find(([q, r]) => !filled.has(key(q, r)));
      if (!next) return used.size === items.length;
      if (++nodes > 2500) return false;
      for (const it of shuf(items.filter((x) => !used.has(x.id)))) {
        for (const p of paths(it.w.length, next[0], next[1], bentOk && it.w.length >= 4 && Math.random() < 0.7)) {
          p.forEach((k) => filled.add(k)); out.set(it.id, p); used.add(it.id);
          if (solve()) return true;
          p.forEach((k) => filled.delete(k)); out.delete(it.id); used.delete(it.id);
          if (nodes > 2500) return false;
        }
      }
      return false;
    };
    if (solve()) return out;
  }
  return null;
}
// Cells after everything falls as far as it can: down the hex columns, then sliding to the lower side.
export function settle(cellKeys, R) {
  const inB = (q, r) => Math.abs(q) <= R && Math.abs(r) <= R && Math.abs(q + r) <= R;
  let cur = cellKeys.map((k) => k.split(',').map(Number));
  for (let guard = 0; guard < 80; guard++) {
    let moved = false; const o = new Set(cur.map(([q, r]) => key(q, r)));
    cur.sort((a, b) => b[1] - a[1]).forEach((t) => { for (const [dq, dr] of [[-1, 2], [-1, 1], [0, 1]]) { const nq = t[0] + dq, nr = t[1] + dr; if (inB(nq, nr) && !o.has(key(nq, nr))) { o.delete(key(t[0], t[1])); t[0] = nq; t[1] = nr; o.add(key(nq, nr)); moved = true; break; } } });
    if (!moved) break;
  }
  return cur.map(([q, r]) => key(q, r));
}
// A packed shape: fill rows from the bottom up, so there is never a gap under a block.
export function packBottom(count, R) {
  const rows = []; for (let r = R; r >= -R; r--) { const row = []; for (let q = Math.max(-R, -r - R); q <= Math.min(R, -r + R); q++) row.push(key(q, r)); rows.push(row); }
  return rows.flat().slice(0, count);
}

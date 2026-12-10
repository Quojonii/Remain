// Fill the Verse: pure helpers. A round is one verse with some words (or letters) hidden. Never everything: at least one word stays visible,
// and in letters mode the first letter of every word stays visible.
export const FV_LEVELS = ['Easy', 'Normal', 'Hard'];
export const FV_FRAC = [0.25, 0.5, 0.7];
export const FV_LETTER_FRAC = [0.25, 0.45, 0.6];
export const FV_DESC = [
  ['Words', 'Some whole words are hidden. Type them in.'],
  ['Letters', 'Words stay, but letters are hidden. Type each missing letter.'],
];
const norm = (x) => String(x).toLowerCase().replace(/[^a-z0-9À-ɏ]/g, '');
const shuf = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// mode 0 = whole words (hid = word indexes); mode 1 = letters (hid = wordIndex * 1000 + charIndex)
export function makeRound(ref, text, mode, lvl) {
  const words = String(text).trim().split(/\s+/);
  let hid = [];
  if (mode === 0) {
    const cand = words.map((w, i) => (norm(w).length >= 3 ? i : -1)).filter((i) => i >= 0);
    const n = Math.max(1, Math.min(Math.round(cand.length * FV_FRAC[lvl]), words.length - 1, cand.length));
    hid = shuf(cand.slice()).slice(0, n).sort((a, b) => a - b);
  } else {
    words.forEach((w, wi) => {
      const pos = [];
      for (let p = 1; p < w.length; p++) if (/[A-Za-zÀ-ɏ0-9]/.test(w[p])) pos.push(p);
      if (norm(w).length < 3 || !pos.length) return;
      const n = Math.min(pos.length, Math.max(Math.random() < [0.45, 1, 1][lvl] ? 1 : 0, Math.round(pos.length * FV_LETTER_FRAC[lvl])));
      if (!n) return;
      shuf(pos.slice()).slice(0, n).forEach((p) => hid.push(wi * 1000 + p));
    });
    hid.sort((a, b) => a - b);
    if (!hid.length) { const wi = words.findIndex((w) => norm(w).length >= 2); if (wi >= 0) hid.push(wi * 1000 + 1); }
  }
  return { q: ref, ref, text: words.join(' '), mode, hid };
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// HTML for one round. Each blank is an input.fv carrying its answer in data-a and its place in data-k.
export function roundHtml(r, okSet = {}) {
  const words = r.text.split(' '), hs = new Set(r.hid);
  const attrs = 'type="text" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="next"';
  if (r.mode === 0) {
    return words.map((w, i) => {
      if (!hs.has(i)) return `<span>${esc(w)}</span>`;
      if (okSet[i]) return `<span class="vok">${esc(w)}</span>`;
      const bare = w.replace(/^[^A-Za-z0-9À-ɏ]+/, '').replace(/[^A-Za-z0-9À-ɏ]+$/, '');
      const lead = w.slice(0, w.indexOf(bare)), trail = w.slice(w.indexOf(bare) + bare.length);
      const wd = Math.max(2, bare.length) * 0.62 + 0.9;
      return `<span style="white-space:nowrap">${esc(lead)}<input class="vb fv" ${attrs} data-k="${i}" data-a="${esc(bare)}" aria-label="Missing word ${i + 1}" style="width:${wd.toFixed(2)}em">${esc(trail)}</span>`;
    }).join(' ');
  }
  return words.map((w, wi) => {
    const chars = [...w];
    const out = chars.map((c, p) => {
      const k = wi * 1000 + p;
      if (!hs.has(k)) return esc(c);
      if (okSet[k]) return `<span class="vok">${esc(c)}</span>`;
      return `<input class="vb fv fl" ${attrs} maxlength="1" data-k="${k}" data-a="${esc(c)}" aria-label="Missing letter" style="width:1.25em">`;
    }).join('');
    return `<span style="white-space:nowrap">${out}</span>`;
  }).join(' ');
}

export const countBlanks = (rounds) => rounds.reduce((n, r) => n + (r.hid ? r.hid.length : 0), 0);
export const fvScore = (right, slips, left, finished) => Math.max(0, right * 100 - slips * 30 + (finished ? Math.max(0, left) * 10 : 0));

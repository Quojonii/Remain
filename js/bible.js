// Bible books, reference parsing and passage loading (BSB, KJV, ASV are public domain and ship with the app)
export const BOOKS = [
  ['Genesis', 'GEN', ['gen']], ['Exodus', 'EXO', ['exod', 'ex']], ['Leviticus', 'LEV', ['lev']], ['Numbers', 'NUM', ['num']], ['Deuteronomy', 'DEU', ['deut']],
  ['Joshua', 'JOS', ['josh']], ['Judges', 'JDG', ['judg']], ['Ruth', 'RUT', []], ['1 Samuel', '1SA', ['1 sam']], ['2 Samuel', '2SA', ['2 sam']],
  ['1 Kings', '1KI', ['1 kgs']], ['2 Kings', '2KI', ['2 kgs']], ['1 Chronicles', '1CH', ['1 chr']], ['2 Chronicles', '2CH', ['2 chr']], ['Ezra', 'EZR', []],
  ['Nehemiah', 'NEH', ['neh']], ['Esther', 'EST', ['esth']], ['Job', 'JOB', []], ['Psalms', 'PSA', ['psalm', 'ps']], ['Proverbs', 'PRO', ['prov']],
  ['Ecclesiastes', 'ECC', ['eccl']], ['Song of Songs', 'SNG', ['song of solomon', 'song']], ['Isaiah', 'ISA', ['isa']], ['Jeremiah', 'JER', ['jer']], ['Lamentations', 'LAM', ['lam']],
  ['Ezekiel', 'EZK', ['ezek']], ['Daniel', 'DAN', ['dan']], ['Hosea', 'HOS', ['hos']], ['Joel', 'JOL', []], ['Amos', 'AMO', []],
  ['Obadiah', 'OBA', ['obad']], ['Jonah', 'JON', []], ['Micah', 'MIC', ['mic']], ['Nahum', 'NAM', ['nah']], ['Habakkuk', 'HAB', ['hab']],
  ['Zephaniah', 'ZEP', ['zeph']], ['Haggai', 'HAG', ['hag']], ['Zechariah', 'ZEC', ['zech']], ['Malachi', 'MAL', ['mal']],
  ['Matthew', 'MAT', ['matt']], ['Mark', 'MRK', []], ['Luke', 'LUK', []], ['John', 'JHN', []], ['Acts', 'ACT', []], ['Romans', 'ROM', ['rom']],
  ['1 Corinthians', '1CO', ['1 cor']], ['2 Corinthians', '2CO', ['2 cor']], ['Galatians', 'GAL', ['gal']], ['Ephesians', 'EPH', ['eph']], ['Philippians', 'PHP', ['phil']],
  ['Colossians', 'COL', ['col']], ['1 Thessalonians', '1TH', ['1 thess']], ['2 Thessalonians', '2TH', ['2 thess']], ['1 Timothy', '1TI', ['1 tim']], ['2 Timothy', '2TI', ['2 tim']],
  ['Titus', 'TIT', []], ['Philemon', 'PHM', ['phlm']], ['Hebrews', 'HEB', ['heb']], ['James', 'JAS', ['jas']], ['1 Peter', '1PE', ['1 pet']],
  ['2 Peter', '2PE', ['2 pet']], ['1 John', '1JN', []], ['2 John', '2JN', []], ['3 John', '3JN', []], ['Jude', 'JUD', []], ['Revelation', 'REV', ['rev']]
];
const INDEX = {};
BOOKS.forEach(([name, , alt], i) => { INDEX[name.toLowerCase()] = i; alt.forEach((a) => { INDEX[a] = i; }); });

// "Genesis 1:1-2:3; Psalm 8" -> [{b, c1, v1, c2, v2}]  (v null = whole chapter)
export function parseRef(ref) {
  const out = [];
  let lastBook = null;
  ref.split(';').map((s) => s.trim()).filter(Boolean).forEach((part) => {
    const m = part.match(/^((?:[1-3]\s)?[A-Za-z][A-Za-z ]*?)\s*(\d.*)?$/);
    let b = lastBook, rest = part;
    if (m && m[1] && INDEX[m[1].toLowerCase().trim()] != null) { b = INDEX[m[1].toLowerCase().trim()]; rest = m[2] || ''; }
    if (b == null) return;
    lastBook = b;
    rest.split(',').map((x) => x.trim()).filter(Boolean).forEach((r) => {
      const mm = r.match(/^(\d+)(?::(\d+))?(?:\s*[-–]\s*(\d+)(?::(\d+))?)?$/);
      if (!mm) return;
      const c1 = +mm[1], v1 = mm[2] ? +mm[2] : null;
      let c2 = c1, v2 = v1;
      if (mm[3]) { if (mm[4]) { c2 = +mm[3]; v2 = +mm[4]; } else if (v1 != null) { v2 = +mm[3]; } else { c2 = +mm[3]; } }
      out.push({ b, c1, v1, c2, v2 });
    });
  });
  return out;
}

const cache = {}, whole = {};
// Each version ships as one file (bible/BSB.json, all 66 books); falls back to one file per book where those are published.
export async function loadBook(tr, b) {
  if (!whole[tr]) whole[tr] = fetch(`bible/${tr}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const all = await whole[tr];
  if (all) return all[b];
  const key = tr + b;
  if (!cache[key]) cache[key] = fetch(`bible/${tr}/${String(b + 1).padStart(2, '0')}.json`).then((r) => { if (!r.ok) throw new Error('load'); return r.json(); });
  return cache[key];
}

export async function getPassage(tr, ref) {
  const segs = parseRef(ref);
  const result = [];
  for (const s of segs) {
    const book = await loadBook(tr, s.b);
    const verses = [];
    for (let c = s.c1; c <= s.c2; c++) {
      const ch = book[c - 1] || [];
      const from = (c === s.c1 && s.v1) ? s.v1 : 1;
      const to = (c === s.c2 && s.v2) ? s.v2 : ch.length;
      for (let v = from; v <= to; v++) if (ch[v - 1]) verses.push({ c, v, text: ch[v - 1] });
    }
    result.push({ label: BOOKS[s.b][0] + ' ' + s.c1 + (s.c2 !== s.c1 ? '–' + s.c2 : ''), verses, multiChapter: s.c2 !== s.c1 });
  }
  return result;
}

export async function getVerseText(tr, ref) {
  const p = await getPassage(tr, ref);
  return p.flatMap((s) => s.verses.map((v) => v.text)).join(' ');
}

const YV = { NIV: 111, ESV: 59, NLT: 116, NKJV: 114, AMP: 1588, NEGAB: 2708 };
export function outsideLinks(ref, version) {
  const gateway = 'https://www.biblegateway.com/passage/?search=' + encodeURIComponent(ref) + '&version=' + version;
  const s = parseRef(ref)[0];
  const yv = s ? `https://www.bible.com/bible/${YV[version] || 111}/${BOOKS[s.b][1]}.${s.c1}${s.v1 ? '.' + s.v1 + (s.v2 && s.c2 === s.c1 ? '-' + s.v2 : '') : ''}.${version}` : 'https://www.bible.com';
  return { gateway, yv };
}

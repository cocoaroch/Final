// Little helpers for matching what people TYPE (typos, caps, extra words).

// "Olivia Rodrigo!!" → "olivia rodrigo"
export function norm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '') // beyoncé → beyonce
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// How many single-letter edits to turn a into b
export function lev(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

// Close enough? Allows ~1 typo per 5 letters.
export function similar(a, b) {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 4) return false;
  return lev(a, b) <= Math.floor(Math.max(a.length, b.length) / 5);
}

// Does `text` contain `phrase` as whole words?
export function hasPhrase(text, phrase) {
  return (` ${text} `).includes(` ${phrase} `);
}

// Stable number from a string (for "random" choices that stay the same)
export function hash(s) {
  let h = 2166136261;
  for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

// Tidy up a typed name for display: "  billie   eilish " → "Billie Eilish"
export function titleCase(s) {
  return String(s || '').trim().replace(/\s+/g, ' ').slice(0, 32)
    .replace(/(^|[\s-])([a-z])/g, (_, a, b) => a + b.toUpperCase());
}

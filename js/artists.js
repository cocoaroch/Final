// ─────────────────────────────────────────────────────────────
//  ARTISTS
//  Type an artist → the room picks up their colors, LED strip,
//  and a wall of 3 fan-made posters (name + motif, no photos).
//
//  Add an artist: one line in the list below.
//    [ 'Display Name', theme, motif, genre, ['nicknames', ...] ]
//  theme → a key from THEMES · motif → a shape from js/motifs.js
//  Anyone NOT in the list still gets custom posters with their name.
// ─────────────────────────────────────────────────────────────
import { norm, similar, hasPhrase, hash, titleCase } from './match.js';

// wall / bedding / pillow / LED strip, plus poster colors [bg, bg2, ink, accent]
export const THEMES = {
  purple:   { label: 'purple',          wall: '#b9a3e3', bedding: '#6b3fa0', pillow: '#e7dcff', led: '#a970ff', poster: ['#2a1250', '#7b3fd1', '#f3e8ff', '#ff8fd8'] },
  grape:    { label: 'deep purple',     wall: '#7d5ba6', bedding: '#3b1b5e', pillow: '#c9a4ff', led: '#9b30ff', poster: ['#1a0630', '#5d1a99', '#e9d6ff', '#ffd23f'] },
  lavender: { label: 'lavender',        wall: '#d6ccf2', bedding: '#8e7cc3', pillow: '#ffffff', led: '#c3a6ff', poster: ['#e9e1ff', '#b6a3ff', '#3b2a6b', '#ff6fb5'] },
  pink:     { label: 'pastel pink',     wall: '#f6c1d6', bedding: '#ff8fb8', pillow: '#fff0f6', led: '#ff5fa2', poster: ['#ff9cc5', '#ffd1e3', '#7a1f4d', '#ffffff'] },
  hotpink:  { label: 'hot pink',        wall: '#f7a8c9', bedding: '#e0287a', pillow: '#ffe0ee', led: '#ff2e93', poster: ['#e0287a', '#ff8cc6', '#ffffff', '#ffe14d'] },
  pinkblack:{ label: 'black and pink',  wall: '#3a3440', bedding: '#ff8fb8', pillow: '#1d1d22', led: '#ff5fa2', poster: ['#0d0d0f', '#2b1a24', '#ff8fb8', '#ffffff'] },
  red:      { label: 'red',             wall: '#d96b6b', bedding: '#8f1d2c', pillow: '#f5d5c8', led: '#ff2b2b', poster: ['#1a0a0a', '#b3122e', '#fff1e6', '#ff4d4d'] },
  cherry:   { label: 'cherry red',      wall: '#f2c4c4', bedding: '#c21f3a', pillow: '#ffffff', led: '#ff3355', poster: ['#fff1f1', '#ffc2c2', '#b3122e', '#2b7a3e'] },
  black:    { label: 'moody black',     wall: '#4a4a55', bedding: '#1d1d22', pillow: '#9a9aa5', led: '#ff3355', poster: ['#0d0d0f', '#2b2b33', '#f2f2f2', '#e63946'] },
  slime:    { label: 'black and slime green', wall: '#4f5446', bedding: '#1d1d22', pillow: '#c6ff4d', led: '#a6ff00', poster: ['#0d0d0f', '#1e2b14', '#c6ff4d', '#ffffff'] },
  gold:     { label: 'gold',            wall: '#f0d9a8', bedding: '#b8862f', pillow: '#fff4d6', led: '#ffbf3c', poster: ['#2a1a05', '#8a5c12', '#fff4d6', '#ffcf4a'] },
  pastel:   { label: 'pastel',          wall: '#cde7f0', bedding: '#f4c6d7', pillow: '#fffbe6', led: '#9ee0ff', poster: ['#ffd6e7', '#c9ecff', '#4a3b66', '#ffffff'] },
  blue:     { label: 'blue',            wall: '#9cc3e6', bedding: '#1f4e8c', pillow: '#e3f0ff', led: '#3da5ff', poster: ['#0a1f44', '#2f6fd6', '#eaf4ff', '#9fd8ff'] },
  navy:     { label: 'navy and gold',   wall: '#8fa3bf', bedding: '#1d2a44', pillow: '#e6d7b0', led: '#ffd27a', poster: ['#0e1729', '#26365c', '#f4e6c3', '#ffcf6e'] },
  glam:     { label: 'glam rock',       wall: '#7fb8e6', bedding: '#c8102e', pillow: '#ffd23f', led: '#ff3355', poster: ['#0a0a2a', '#c8102e', '#ffd23f', '#7fb8e6'] },
  green:    { label: 'green',           wall: '#a9cf9b', bedding: '#3f7a3a', pillow: '#eef7e4', led: '#6dff8a', poster: ['#0f2b14', '#2f8a3e', '#eaffe6', '#c6ff4d'] },
  lime:     { label: 'acid lime',       wall: '#c9f26b', bedding: '#8ace00', pillow: '#f4ffd6', led: '#a6ff00', poster: ['#8ace00', '#b5e85a', '#000000', '#000000'] },
  teal:     { label: 'ocean teal',      wall: '#9fd6cf', bedding: '#1f7a74', pillow: '#e6fffb', led: '#2ee6d6', poster: ['#06302d', '#1aa39a', '#e6fffb', '#ffcf6e'] },
  orange:   { label: 'sunset orange',   wall: '#f2b48a', bedding: '#d9622b', pillow: '#fff0e0', led: '#ff8a3d', poster: ['#3b1606', '#e0622a', '#fff3e6', '#ffd23f'] },
  sepia:    { label: 'vintage sepia',   wall: '#e2cfae', bedding: '#8a5a3c', pillow: '#f6ead6', led: '#ffb86b', poster: ['#efe2c6', '#d4b98c', '#3b2a1a', '#a4472b'] },
  country:  { label: 'warm country',    wall: '#d9b88f', bedding: '#7a4b2a', pillow: '#f5e6cf', led: '#ffb347', poster: ['#f3e3c3', '#c9955a', '#3b2414', '#b3122e'] },
  mono:     { label: 'black and white', wall: '#ececec', bedding: '#2b2b2b', pillow: '#ffffff', led: '#ffffff', poster: ['#f4f4f4', '#d9d9d9', '#111111', '#111111'] },
  neon:     { label: 'neon',            wall: '#3a2d5c', bedding: '#141032', pillow: '#ff4fd8', led: '#3de8ff', poster: ['#0b0420', '#3a0ca3', '#3de8ff', '#ff4fd8'] },
  sky:      { label: 'sky blue',        wall: '#c6e2f5', bedding: '#7fb3e6', pillow: '#ffffff', led: '#8fd3ff', poster: ['#dff1ff', '#a9d6ff', '#1d3557', '#ff8fb8'] },
};

// Poster subtitle + font per genre
export const GENRES = {
  pop:     { tag: 'THE WORLD TOUR',     font: '"Fredoka", "Trebuchet MS", sans-serif', vibe: { party: 2, creative: 1 } },
  rap:     { tag: 'LIVE · SOLD OUT',    font: '"Arial Black", Impact, sans-serif',     vibe: { party: 2, nerd: 1 } },
  rnb:     { tag: 'LIVE IN CONCERT',    font: 'Georgia, "Times New Roman", serif',     vibe: { chill: 2, cozy: 1 } },
  rock:    { tag: 'IN CONCERT',         font: 'Impact, "Arial Black", sans-serif',     vibe: { creative: 2, party: 1 } },
  indie:   { tag: 'LIVE SESSIONS',      font: 'Georgia, "Times New Roman", serif',     vibe: { creative: 2, chill: 1 } },
  country: { tag: 'LIVE & LOUD',        font: 'Georgia, "Times New Roman", serif',     vibe: { nature: 2, cozy: 1 } },
  kpop:    { tag: 'WORLD TOUR',         font: '"Fredoka", "Trebuchet MS", sans-serif', vibe: { party: 2, creative: 1 } },
  latin:   { tag: 'EN VIVO',            font: '"Arial Black", Impact, sans-serif',     vibe: { party: 3 } },
  electronic: { tag: 'ALL NIGHT LONG',  font: '"Courier New", monospace',              vibe: { party: 2, nerd: 1 } },
  classic: { tag: 'LEGENDS LIVE',       font: 'Georgia, "Times New Roman", serif',     vibe: { creative: 2, cozy: 1 } },
};

const LIST = [
  // ── pop ──
  ['Olivia Rodrigo', 'purple', 'butterfly', 'pop', ['olivia', 'livie', 'livvy']],
  ['Taylor Swift', 'lavender', 'sparkle', 'pop', ['taylor', 'tswift', 'swift', 'tay']],
  ['Sabrina Carpenter', 'pink', 'heart', 'pop', ['sabrina']],
  ['Billie Eilish', 'slime', 'moon', 'pop', ['billie']],
  ['Ariana Grande', 'lavender', 'cloud', 'pop', ['ariana', 'ari']],
  ['Justin Bieber', 'blue', 'star', 'pop', ['justin', 'bieber', 'jb', 'biebs']],
  ['Harry Styles', 'cherry', 'cherry', 'pop', ['harry']],
  ['Dua Lipa', 'neon', 'disco', 'pop', ['dua']],
  ['Lady Gaga', 'mono', 'diamond', 'pop', ['gaga']],
  ['Chappell Roan', 'hotpink', 'star', 'pop', ['chappell']],
  ['Charli XCX', 'lime', 'sparkle', 'pop', ['charli', 'charli xcx', 'brat']],
  ['Gracie Abrams', 'sky', 'star', 'pop', ['gracie']],
  ['Tate McRae', 'pinkblack', 'heart', 'pop', ['tate']],
  ['Conan Gray', 'lavender', 'heart', 'pop', ['conan']],
  ['Melanie Martinez', 'pink', 'bow', 'pop', ['melanie']],
  ['Katy Perry', 'hotpink', 'cherry', 'pop', ['katy']],
  ['Miley Cyrus', 'gold', 'daisy', 'pop', ['miley']],
  ['Selena Gomez', 'pink', 'rose', 'pop', ['selena']],
  ['Madonna', 'hotpink', 'star', 'pop', []],
  ['Michael Jackson', 'mono', 'star', 'pop', ['mj', 'michael']],
  ['Mariah Carey', 'sky', 'sparkle', 'pop', ['mariah']],
  ['Whitney Houston', 'gold', 'heart', 'pop', ['whitney']],
  ['Ed Sheeran', 'orange', 'note', 'pop', ['ed']],
  ['Shawn Mendes', 'blue', 'note', 'pop', ['shawn']],
  ['Bruno Mars', 'gold', 'note', 'pop', ['bruno']],
  ['Lizzo', 'hotpink', 'heart', 'pop', []],
  ['Benson Boone', 'navy', 'star', 'pop', ['benson']],
  ['Sombr', 'black', 'rose', 'pop', []],
  ['Lorde', 'navy', 'star', 'pop', []],
  ['Doja Cat', 'hotpink', 'planet', 'pop', ['doja']],
  // ── r&b ──
  ['Beyoncé', 'gold', 'diamond', 'rnb', ['beyonce', 'bey', 'queen b', 'queen bey']],
  ['Rihanna', 'red', 'diamond', 'rnb', ['riri']],
  ['SZA', 'teal', 'wave', 'rnb', ['sza']],
  ['The Weeknd', 'red', 'eye', 'rnb', ['weeknd', 'the weekend', 'abel']],
  ['Frank Ocean', 'orange', 'wave', 'rnb', ['frank']],
  ['Kali Uchis', 'pink', 'rose', 'rnb', ['kali']],
  ['Steve Lacy', 'orange', 'daisy', 'rnb', ['steve']],
  ['Daniel Caesar', 'sepia', 'sun', 'rnb', []],
  ['Prince', 'grape', 'rain', 'rnb', ['the artist']],
  ['Laufey', 'sky', 'note', 'rnb', []],
  // ── rap ──
  ['Drake', 'navy', 'crown', 'rap', ['drizzy']],
  ['Kendrick Lamar', 'black', 'crown', 'rap', ['kendrick', 'kdot', 'k dot']],
  ['Travis Scott', 'orange', 'flame', 'rap', ['travis']],
  ['Tyler, the Creator', 'pastel', 'daisy', 'rap', ['tyler', 'tyler the creator']],
  ['Nicki Minaj', 'hotpink', 'crown', 'rap', ['nicki']],
  ['Eminem', 'mono', 'mic', 'rap', ['slim shady', 'marshall mathers']],
  ['J. Cole', 'sepia', 'sun', 'rap', ['j cole', 'cole', 'jcole']],
  ['Mac Miller', 'pastel', 'cloud', 'rap', ['mac']],
  ['Post Malone', 'country', 'star', 'rap', ['posty', 'post']],
  ['Cardi B', 'red', 'diamond', 'rap', ['cardi']],
  ['Doechii', 'green', 'diamond', 'rap', []],
  ['Ice Spice', 'orange', 'sparkle', 'rap', ['ice']],
  // ── latin ──
  ['Bad Bunny', 'teal', 'sun', 'latin', ['benito', 'bunny']],
  ['Karol G', 'hotpink', 'heart', 'latin', ['karol', 'bichota']],
  ['Shakira', 'gold', 'flame', 'latin', []],
  ['Peso Pluma', 'black', 'star', 'latin', ['peso']],
  // ── k-pop ──
  ['BTS', 'purple', 'heart', 'kpop', ['bangtan']],
  ['BLACKPINK', 'pinkblack', 'heart', 'kpop', ['black pink', 'blink']],
  ['NewJeans', 'sky', 'cloud', 'kpop', ['new jeans']],
  ['Stray Kids', 'black', 'bolt', 'kpop', ['skz']],
  ['TWICE', 'pastel', 'heart', 'kpop', []],
  ['SEVENTEEN', 'sky', 'diamond', 'kpop', ['svt']],
  // ── indie / alt ──
  ['Lana Del Rey', 'sepia', 'rose', 'indie', ['lana', 'ldr']],
  ['Phoebe Bridgers', 'black', 'moon', 'indie', ['phoebe']],
  ['Mitski', 'red', 'moon', 'indie', []],
  ['Clairo', 'green', 'daisy', 'indie', []],
  ['Hozier', 'green', 'leaf', 'indie', []],
  ['Noah Kahan', 'green', 'leaf', 'indie', ['noah']],
  ['Tame Impala', 'orange', 'sun', 'indie', ['tame']],
  ['Mac DeMarco', 'teal', 'wave', 'indie', []],
  ['Djo', 'neon', 'star', 'indie', ['joe keery']],
  ['Cage the Elephant', 'orange', 'bolt', 'indie', []],
  ['The Neighbourhood', 'mono', 'moon', 'indie', ['the neighborhood', 'neighbourhood', 'neighborhood', 'the nbhd', 'nbhd']],
  ['Radiohead', 'blue', 'eye', 'indie', []],
  ['The Smiths', 'sepia', 'rose', 'indie', ['smiths']],
  ['Gorillaz', 'neon', 'note', 'indie', []],
  // ── rock ──
  ['David Bowie', 'glam', 'star', 'rock', ['bowie', 'ziggy', 'ziggy stardust']],
  ['Arctic Monkeys', 'black', 'wave', 'rock', ['arctic', 'am']],
  ['The Beatles', 'sepia', 'daisy', 'rock', ['beatles']],
  ['Queen', 'gold', 'crown', 'rock', ['freddie mercury', 'freddie']],
  ['Nirvana', 'black', 'bolt', 'rock', ['kurt cobain']],
  ['Fleetwood Mac', 'sepia', 'moon', 'rock', ['fleetwood', 'stevie nicks']],
  ['Pink Floyd', 'black', 'planet', 'rock', []],
  ['Led Zeppelin', 'sepia', 'flame', 'rock', ['zeppelin']],
  ['Elvis Presley', 'gold', 'note', 'rock', ['elvis']],
  ['Paramore', 'orange', 'star', 'rock', ['hayley williams']],
  ['My Chemical Romance', 'black', 'rose', 'rock', ['mcr']],
  ['Green Day', 'green', 'bolt', 'rock', []],
  ['Linkin Park', 'mono', 'wave', 'rock', []],
  ['Twenty One Pilots', 'black', 'flame', 'rock', ['top', '21 pilots', 'twenty one pilots']],
  ['Imagine Dragons', 'blue', 'flame', 'rock', []],
  ['Coldplay', 'neon', 'sparkle', 'rock', []],
  ['The Rolling Stones', 'red', 'star', 'rock', ['rolling stones', 'stones']],
  ['Guns N’ Roses', 'red', 'rose', 'rock', ['guns n roses', 'gnr', 'guns and roses']],
  ['Måneskin', 'red', 'flame', 'rock', ['maneskin']],
  // ── country ──
  ['Zach Bryan', 'country', 'sun', 'country', ['zach']],
  ['Morgan Wallen', 'country', 'star', 'country', ['morgan']],
  ['Dolly Parton', 'pink', 'butterfly', 'country', ['dolly']],
  ['Kacey Musgraves', 'pastel', 'star', 'country', ['kacey']],
  ['Luke Combs', 'country', 'note', 'country', ['luke']],
  ['Shaboozey', 'country', 'star', 'country', []],
  // ── electronic ──
  ['Daft Punk', 'neon', 'diamond', 'electronic', []],
  ['Calvin Harris', 'blue', 'disco', 'electronic', []],
  ['Fred again..', 'mono', 'note', 'electronic', ['fred again', 'fred']],
  ['Marshmello', 'mono', 'cloud', 'electronic', ['mello']],
  ['Avicii', 'sky', 'sun', 'electronic', []],
  ['Skrillex', 'neon', 'bolt', 'electronic', []],
];

export const ARTISTS = LIST.map(([name, theme, motif, genre, aliases]) => {
  const keys = new Set([norm(name), norm(name).replace(/^the /, ''), ...aliases.map(norm)]);
  return { name, theme: THEMES[theme], themeKey: theme, motif, genre, keys: [...keys].filter(Boolean) };
});

// Best match for what someone typed, or null
export function findArtist(input) {
  const q = norm(input).replace(/^(i love|i like|probably|definitely|def|prob|uh|um|hmm)\s+/, '');
  if (q.length < 2) return null;
  // 1. exact name / nickname
  for (const a of ARTISTS) if (a.keys.includes(q)) return a;
  // 2. full name mentioned inside a longer answer ("prob olivia rodrigo tbh")
  for (const a of ARTISTS) if (a.keys.some((k) => k.length >= 5 && k.includes(' ') && hasPhrase(q, k))) return a;
  // 3. small typos ("olivia rodrigues", "billy eilish")
  let best = null, bestD = Infinity;
  for (const a of ARTISTS) for (const k of a.keys) {
    if (k.length >= 5 && similar(q, k)) {
      const d = Math.abs(q.length - k.length);
      if (d < bestD) { best = a; bestD = d; }
    }
  }
  return best;
}

const MOTIFS = ['star', 'heart', 'moon', 'sparkle', 'flame', 'wave', 'daisy', 'bolt', 'diamond', 'planet', 'note', 'cloud', 'butterfly', 'rose', 'sun', 'eye', 'vinyl'];
const THEME_KEYS = Object.keys(THEMES);

// Always returns something: a known artist, or a custom one built from the name
export function getArtist(name) {
  const found = findArtist(name);
  if (found) return found;
  const display = titleCase(name) || 'Mystery Band';
  const h = hash(norm(display));
  const themeKey = THEME_KEYS[h % THEME_KEYS.length];
  return {
    name: display, custom: true, themeKey,
    theme: THEMES[themeKey],
    motif: MOTIFS[(h >>> 8) % MOTIFS.length],
    genre: Object.keys(GENRES)[(h >>> 16) % Object.keys(GENRES).length],
  };
}

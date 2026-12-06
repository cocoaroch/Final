// ─────────────────────────────────────────────────────────────
//  AESTHETICS
//  "Describe your aesthetic" → we look for keywords and add a whole
//  room "pack" (up to 2 packs if you type something like "artsy + cozy").
//  rugStyle → sunset | hearts | checker | checkerPink | persian | stripes
// ─────────────────────────────────────────────────────────────
import { norm, similar, hasPhrase, hash } from './match.js';

export const AESTHETICS = {
  artsy: {
    label: 'artsy', emoji: '🎨', vibe: { creative: 3 },
    words: ['art', 'artsy', 'arty', 'artist', 'artistic', 'creative', 'aesthetic', 'paint', 'painting', 'painter', 'draw', 'drawing', 'sketch', 'photo', 'photography', 'photographer', 'film', 'film camera', 'indie', 'vintage', 'thrift', 'thrifty', 'thrifting', 'retro', '70s', 'seventies', 'sunset', 'warm'],
    set: { decor: ['photoWall', 'vintageShelf', 'heartNeon', 'sunsetLamp'], rugStyle: 'sunset' },
    note: '📸 Photo wall taped up, vintage shelf, sunset lamp, an LED heart, and an orange gradient rug.',
  },
  cozy: {
    label: 'cozy', emoji: '🧸', vibe: { cozy: 3 },
    words: ['cozy', 'cosy', 'comfy', 'comfortable', 'warm and fuzzy', 'soft', 'hygge', 'homebody', 'snug', 'snuggly', 'calm', 'relaxed', 'sleepy', 'fluffy'],
    set: { decor: ['fairyLights', 'beanbag', 'candles'] },
    note: '🕯️ Fairy lights, candles, and a beanbag you will never leave.',
  },
  coquette: {
    label: 'coquette', emoji: '🎀', vibe: { cozy: 1, creative: 2 },
    words: ['coquette', 'girly', 'girlie', 'pink', 'bows', 'bow', 'soft girl', 'princess', 'cute', 'feminine', 'pretty', 'dainty', 'romantic', 'lovecore', 'hearts', 'balletcore', 'ballet'],
    set: { decor: ['bows', 'heartNeon'], rugStyle: 'hearts' },
    note: '🎀 Bows on the headboard, a heart pillow, a heart rug and a glowing LED heart.',
  },
  grunge: {
    label: 'grunge', emoji: '🖤', vibe: { creative: 2, party: 1 },
    words: ['grunge', 'grungy', 'edgy', 'emo', 'punk', 'alt', 'alternative', 'rock', 'rocker', 'skater', 'skate', 'messy', 'chaotic', 'chaos', 'goth', 'gothic', 'dark', 'moody'],
    set: { decor: ['guitar', 'fairyLights', 'speakers'], rugStyle: 'checker' },
    note: '🖤 Checkered rug, a guitar, speakers, and string lights. Very garage band.',
  },
  cottagecore: {
    label: 'cottagecore', emoji: '🍄', vibe: { nature: 3 },
    words: ['cottagecore', 'cottage', 'fairy', 'fairycore', 'garden', 'plants', 'plant', 'nature', 'natural', 'earthy', 'boho', 'bohemian', 'flowers', 'floral', 'forest', 'mushroom', 'mushrooms', 'green', 'outdoorsy', 'granola', 'goblincore'],
    set: { decor: ['plants', 'fairyLights', 'candles'] },
    note: '🌿 Plants everywhere, twinkle lights and candles. A cottage, but make it a bedroom.',
  },
  y2k: {
    label: 'Y2K', emoji: '🦋', vibe: { party: 3 },
    words: ['y2k', '2000s', '00s', 'glitter', 'sparkly', 'sparkle', 'bratz', 'butterfly', 'butterflies', 'bubbly', 'colorful', 'colourful', 'funky', 'maximalist', 'maximalism', 'dopamine', 'kitsch', 'barbie'],
    set: { decor: ['butterflies', 'lavaLamp', 'discoBall'], rugStyle: 'checkerPink' },
    note: '🦋 Butterflies on the walls, a lava lamp, a disco ball and a pink checker rug.',
  },
  minimal: {
    label: 'minimalist', emoji: '🤍', vibe: { chill: 2, nerd: 1 },
    words: ['minimal', 'minimalist', 'minimalism', 'clean', 'simple', 'neutral', 'clean girl', 'tidy', 'organized', 'organised', 'scandi', 'modern', 'that girl', 'beige', 'calm and clean', 'japandi'],
    set: { decor: ['plants'] },
    note: '🤍 Clean, calm, one very intentional plant.',
  },
  academia: {
    label: 'dark academia', emoji: '📚', vibe: { nerd: 3 },
    words: ['academia', 'dark academia', 'light academia', 'books', 'book', 'bookworm', 'reader', 'reading', 'scholar', 'smart', 'nerd', 'nerdy', 'classic', 'classical', 'poetry', 'poet', 'literature', 'study', 'studious', 'writer', 'library'],
    set: { decor: ['books', 'candles'], rugStyle: 'persian' },
    note: '📚 A bookshelf, candlelight, and a fancy patterned rug. Very "I write poetry".',
  },
  gamer: {
    label: 'gamer', emoji: '🎮', vibe: { nerd: 2, party: 1 },
    words: ['gamer', 'gaming', 'games', 'video games', 'tech', 'techy', 'rgb', 'esports', 'streamer', 'computer', 'pc', 'nintendo', 'minecraft'],
    set: { decor: ['gaming'] },
    note: '🎮 RGB gaming setup installed.',
  },
  sporty: {
    label: 'sporty', emoji: '🏀', vibe: { party: 1, nature: 1 },
    words: ['sporty', 'sports', 'sport', 'athletic', 'athlete', 'basketball', 'soccer', 'football', 'gym', 'fitness', 'active', 'volleyball', 'tennis', 'baseball', 'softball', 'hockey', 'running', 'runner'],
    set: { decor: ['sportsGear'] },
    note: '🏀 Mini hoop on the wall and balls on the floor. Don\'t break the lamp.',
  },
  beachy: {
    label: 'beachy', emoji: '🏄', vibe: { chill: 2, nature: 1 },
    words: ['beach', 'beachy', 'ocean', 'surf', 'surfer', 'surfing', 'summer', 'coastal', 'tropical', 'island', 'sea', 'salty', 'mermaid', 'coconut girl', 'hawaii'],
    set: { decor: ['surfboard', 'plants'], rugStyle: 'stripes' },
    note: '🏄 Surfboard on the wall, striped rug, and a plant that thinks it\'s a palm.',
  },
  witchy: {
    label: 'witchy', emoji: '🔮', vibe: { creative: 1, nerd: 1, chill: 1 },
    words: ['witchy', 'witch', 'whimsigoth', 'spooky', 'mystical', 'mystic', 'moon', 'celestial', 'crystals', 'crystal', 'tarot', 'astrology', 'mysterious', 'magic', 'magical', 'stars', 'cosmic'],
    set: { decor: ['candles', 'telescope', 'fairyLights'] },
    note: '🔮 Candles, a telescope for checking your horoscope at the source, and twinkly lights.',
  },
  party: {
    label: 'party', emoji: '🪩', vibe: { party: 3 },
    words: ['party', 'fun', 'loud', 'extra', 'social', 'outgoing', 'dramatic', 'extrovert', 'extroverted', 'bold', 'wild'],
    set: { decor: ['discoBall', 'speakers'] },
    note: '🪩 Disco ball + speakers. The room is now a venue.',
  },
  musical: {
    label: 'musical', emoji: '🎸', vibe: { creative: 2, chill: 1 },
    words: ['musical', 'musician', 'music', 'singer', 'band', 'guitar', 'vinyl', 'records', 'songwriter'],
    set: { decor: ['guitar', 'turntable'] },
    note: '🎸 Guitar on the wall and a record player spinning.',
  },
};

const ENTRIES = Object.entries(AESTHETICS);

// Returns up to 2 matching packs, in the order you typed them
export function matchAesthetics(input) {
  const q = norm(input);
  if (!q) return [];
  const hits = [];
  for (const [key, pack] of ENTRIES) {
    let pos = Infinity, word = '';
    for (const w of pack.words) {
      if (hasPhrase(q, w)) {
        const at = q.indexOf(w);
        if (at < pos || (at === pos && w.length > word.length)) { pos = at; word = w; }
      }
    }
    if (pos === Infinity) {
      // typo-friendly ("asthetic", "cottegecore")
      let at = 0;
      for (const piece of q.split(' ')) {
        const w = pack.words.find((x) => !x.includes(' ') && x.length >= 5 && similar(piece, x));
        if (w && at < pos) { pos = at; word = piece; }
        at += piece.length + 1;
      }
    }
    if (pos !== Infinity) hits.push({ key, pack, pos, word });
  }
  // "dark academia" shouldn't ALSO count as "dark" (grunge)
  const kept = hits.filter((h) => !hits.some((o) => o !== h && o.word.length > h.word.length && o.pos <= h.pos && h.pos + h.word.length <= o.pos + o.word.length));
  hits.length = 0; hits.push(...kept);
  hits.sort((a, b) => a.pos - b.pos);
  return hits.slice(0, 2).map((h) => ({ key: h.key, ...h.pack }));
}

// Couldn't understand it? Pick one that stays the same for the same answer.
export function fallbackAesthetic(input) {
  const keys = ['cozy', 'artsy', 'y2k', 'cottagecore', 'witchy'];
  const key = keys[hash(norm(input)) % keys.length];
  return { key, ...AESTHETICS[key] };
}

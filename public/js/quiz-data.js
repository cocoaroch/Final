// ─────────────────────────────────────────────────────────────
//  QUIZ DATA
//
//  Two kinds of questions:
//
//  1. Multiple choice (the default)
//     answers: [{ text, note, vibe, set }]
//
//  2. Type-your-own (type: 'text')
//     placeholder, chips (quick picks), preview(text) → live hint while typing,
//     resolve(text) → { set, vibe, note, summary }
//
//  `set` changes the room. Keys match the room state:
//     wall, floor, bedding, pillow, rug  → hex colors
//     lighting → neutral | bright | cozy | neon | moody | soft
//     sky      → day | sunset | night | storm
//     posterA  → band | pop | lofi | gamer | chaos | abstract | space | hype
//     decor    → array of things to add (see js/decor.js)
//     artist   → name → poster wall (js/artists.js)
//     led      → LED strip color
//     rugStyle → sunset | hearts | checker | checkerPink | persian | stripes
//     pets     → [{ kind, color, name }] (js/pets.js)
// ─────────────────────────────────────────────────────────────
import { findArtist, getArtist, GENRES } from './artists.js';
import { matchAesthetics, fallbackAesthetic } from './aesthetics.js';
import { parsePets, petInfo, petLabel, describePet } from './pets.js';

export const VIBES = {
  party:    { label: 'Party',     emoji: '🪩', adj: 'Glitter-Powered',  noun: 'Dance Floor Goblin', blurb: 'Your room is basically a venue. The neighbors have opinions.' },
  cozy:     { label: 'Cozy',      emoji: '🧸', adj: 'Extra-Snuggly',    noun: 'Blanket Burrito',    blurb: 'Soft light, softer bedding. People come over and simply never leave.' },
  creative: { label: 'Creative',  emoji: '🎨', adj: 'Paint-Splattered', noun: 'Daydream Architect', blurb: 'Half studio, half bedroom, fully a vibe. Something is always "in progress."' },
  nerd:     { label: 'Brainy',    emoji: '🧠', adj: 'Galaxy-Brained',   noun: 'Midnight Researcher', blurb: 'You have browser tabs open from 2019 and you WILL read them.' },
  nature:   { label: 'Outdoorsy', emoji: '🌿', adj: 'Slightly Mossy',   noun: 'Houseplant Whisperer', blurb: 'Your plants have names, birthdays, and a better skincare routine than most people.' },
  chill:    { label: 'Chill',     emoji: '😌', adj: 'Horizontal',       noun: 'Nap Champion',       blurb: 'Unbothered. Moisturized. Happy. In your lane. Probably lying down.' },
};

// Merge several `set`s (decor lists add up, everything else: last one wins)
function mergeSets(...sets) {
  const out = { decor: [] };
  for (const s of sets) for (const [k, v] of Object.entries(s || {})) {
    if (k === 'decor') v.forEach((d) => out.decor.includes(d) || out.decor.push(d));
    else if (out[k] === undefined) out[k] = v; // first pack picks the rug
  }
  return out;
}
function addVibes(...vs) {
  const out = {};
  vs.forEach((v) => Object.entries(v || {}).forEach(([k, n]) => (out[k] = (out[k] || 0) + n)));
  return out;
}

export const QUESTIONS = [
  {
    q: "What's your ideal afternoon?",
    answers: [
      { text: 'Thrifting, then an iced coffee',      note: '🎶 You thrifted a record player. It works!',       vibe: { creative: 1, chill: 1 }, set: { decor: ['turntable'] } },
      { text: 'Reading in a cozy café corner',        note: '📚 A bookshelf appeared, fully stocked.',           vibe: { nerd: 1, cozy: 1 },     set: { decor: ['books'] } },
      { text: 'Painting or drawing something',        note: '🎨 An easel with a… mysterious masterpiece.',       vibe: { creative: 2 },          set: { decor: ['easel'] } },
      { text: 'Gaming marathon with friends',         note: '🎮 Gaming setup: unlocked.',                        vibe: { nerd: 1, party: 1 },    set: { decor: ['gaming'] } },
      { text: 'A hike, or literally anything outside', note: '🌿 Plants have entered the chat.',                  vibe: { nature: 2 },            set: { decor: ['plants'] } },
      { text: 'A nap. A long, glorious nap.',         note: '🛋️ A beanbag for maximum horizontal time.',         vibe: { chill: 2 },             set: { decor: ['beanbag'] } },
    ],
  },
  {
    q: "If your mood were weather, it'd be…",
    answers: [
      { text: 'Sunny, zero clouds',       note: '☀️ Bright blue skies out the window.',    vibe: { party: 1, nature: 1 },  set: { sky: 'day' } },
      { text: 'Golden hour, permanently', note: '🌅 Your window is stuck at sunset. Nice.', vibe: { creative: 1, chill: 1 }, set: { sky: 'sunset' } },
      { text: 'A dramatic thunderstorm',  note: '⛈️ Storm outside. Watch for lightning.',   vibe: { creative: 1, nerd: 1 }, set: { sky: 'storm' } },
      { text: 'A quiet snowy midnight',   note: '🌙 Night sky, full of stars.',            vibe: { cozy: 1, chill: 1 },    set: { sky: 'night' } },
    ],
  },
  {
    id: 'artist',
    type: 'text',
    q: "Who's your favorite musical artist?",
    placeholder: 'e.g. Olivia Rodrigo, Prince, Bad Bunny…',
    chips: ['Olivia Rodrigo', 'Prince', 'David Bowie', 'Justin Bieber', 'SZA', 'Taylor Swift'],
    preview(text) {
      const a = findArtist(text);
      if (a) return `🎤 ${a.name}. Great taste, printing posters…`;
      return text.trim().length > 1 ? "✨ Don't know them yet, so I'll design custom posters." : '';
    },
    resolve(text) {
      const a = getArtist(text);
      const t = a.theme;
      const g = GENRES[a.genre] || GENRES.pop;
      return {
        set: { artist: a.name, wall: t.wall, bedding: t.bedding, pillow: t.pillow, led: t.led },
        vibe: g.vibe,
        note: a.custom
          ? `🎤 Never heard of ${a.name}, which means you're cooler than me. Custom posters printed, room went ${t.label}.`
          : `🎤 ${a.name} posters are up, the room went ${t.label}, and the LED strip matches.`,
        summary: { icon: '🎤', label: 'Soundtrack', value: a.name },
      };
    },
  },
  {
    q: 'Your ideal Friday night?',
    answers: [
      { text: 'Going out dancing',       note: '💜 The lights just went full neon.',            vibe: { party: 2 },              set: { lighting: 'neon' } },
      { text: 'Movie night in',          note: '🛋️ Warm movie-night lighting. Snacks not included.', vibe: { cozy: 2 },         set: { lighting: 'cozy' } },
      { text: 'Concert with friends',    note: '🔊 Speakers installed. Sorry, neighbors.',      vibe: { party: 1, creative: 1 }, set: { lighting: 'moody', decor: ['speakers'] } },
      { text: 'Stargazing on a rooftop', note: '✨ Fairy lights strung along the walls.',        vibe: { chill: 1, nature: 1 },   set: { lighting: 'soft', decor: ['fairyLights'] } },
    ],
  },
  {
    id: 'aesthetic',
    type: 'text',
    q: 'Describe your aesthetic in a few words.',
    placeholder: 'e.g. artsy and a little cozy',
    chips: ['artsy', 'cozy', 'coquette', 'grunge', 'cottagecore', 'Y2K', 'dark academia', 'beachy', 'sporty', 'witchy'],
    preview(text) {
      const packs = matchAesthetics(text);
      if (packs.length) return packs.map((p) => `${p.emoji} ${p.label}`).join(' + ');
      return text.trim().length > 1 ? "🤔 Interesting… I'll interpret that creatively." : '';
    },
    resolve(text) {
      let packs = matchAesthetics(text);
      let guessed = false;
      if (!packs.length) { packs = [fallbackAesthetic(text)]; guessed = true; }
      return {
        set: mergeSets(...packs.map((p) => p.set)),
        vibe: addVibes(...packs.map((p) => p.vibe)),
        note: (guessed ? `🤔 I'm reading "${text.trim().slice(0, 30)}" as ${packs[0].label}. ` : '') + packs.map((p) => p.note).join(' '),
        summary: { icon: packs[0].emoji, label: 'Aesthetic', value: packs.map((p) => p.label).join(' + ') },
      };
    },
  },
  {
    id: 'pet',
    type: 'text',
    q: 'What animal would you want as a pet? (Give it a name too!)',
    placeholder: 'e.g. a black cat named Luna',
    chips: ['cat', 'golden retriever', 'bunny', 'frog', 'axolotl', 'hamster', 'parrot', 'dragon'],
    preview(text) {
      const pets = parsePets(text);
      if (!pets.length) return '';
      if (pets[0].kind === 'plush') return `🧸 I can't build that one yet, so you get a ${pets[0].wish} plushie.`;
      return pets.map(describePet).join(' + ');
    },
    resolve(text) {
      const pets = parsePets(text).map(({ kind, color, name, words, wish }) => ({ kind, color, name, words, wish }));
      const plush = pets[0]?.kind === 'plush';
      const hi = pets.map((p) => (p.name ? `${p.name} the ${petLabel(p)}` : `your new ${petLabel(p)}`)).join(' and ');
      return {
        set: { pets },
        vibe: addVibes(...pets.map((p) => petInfo(p).vibe)),
        note: plush
          ? `🧸 I don't have a 3D ${pets[0].wish.toLowerCase()} yet, so here's a plushie version${pets[0].name ? ` named ${pets[0].name}` : ''}.`
          : `${petInfo(pets[0]).emoji} Say hi to ${hi}!${pets.some((p) => p.name) ? ' Name on the food bowl and everything.' : ''}`,
        summary: { icon: petInfo(pets[0]).emoji, label: 'Roommate', value: pets.map((p) => describePet(p).replace(/^\S+\s/, '')).join(' and ') },
      };
    },
  },
  {
    q: "What's your role in the group chat?",
    answers: [
      { text: 'The meme dealer',                         note: '🤪 Chaotic poster + dark wood floors.',                vibe: { party: 1, creative: 1 }, set: { posterA: 'chaos', floor: '#5e4636' } },
      { text: 'The planner with a color-coded calendar', note: '📐 Tidy geometric art + light oak floors.',            vibe: { nerd: 1, cozy: 1 },      set: { posterA: 'abstract', floor: '#d8c19f' } },
      { text: 'Replies three business days later',      note: "🪐 A space poster (you're in orbit) + painted floors.", vibe: { chill: 2 },             set: { posterA: 'space', floor: '#8e9fa6' } },
      { text: 'The hype person',                         note: "📣 A YOU'VE GOT THIS poster + warm wood floors.",      vibe: { party: 1, cozy: 1 },     set: { posterA: 'hype', floor: '#a8794f' } },
    ],
  },
  {
    q: "It's 2am. What are you doing?",
    answers: [
      { text: 'Asleep, like a responsible adult', note: '😴 A fluffy lavender rug appeared.',             vibe: { chill: 2 },          set: { rug: '#d9c9ee' } },
      { text: 'Gaming. "One more match."',        note: '🕹️ Gaming setup + a midnight-blue rug.',         vibe: { nerd: 1, party: 1 }, set: { decor: ['gaming'], rug: '#2b2d42' } },
      { text: 'Writing songs about my feelings',  note: '🎸 A guitar is leaning on the wall, looking moody.', vibe: { creative: 2 },     set: { decor: ['guitar'], rug: '#f2b544' } },
      { text: 'Deep in a Wikipedia rabbit hole',  note: '🔭 A telescope + a teal thinking rug.',            vibe: { nerd: 2 },           set: { decor: ['telescope'], rug: '#6f9c9a' } },
    ],
  },
];

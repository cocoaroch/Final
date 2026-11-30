// ─────────────────────────────────────────────────────────────
//  QUIZ DATA
//  Each answer has:
//    text  – what the button says
//    note  – the little message shown after you pick it
//    vibe  – personality points (used for the result title)
//    set   – what changes in the room. Keys match the room state:
//            wall, floor, bedding, pillow, rug  → hex colors
//            lighting → neutral | bright | cozy | neon | moody | soft
//            sky      → day | sunset | night | storm
//            posterA, posterB → band | pop | lofi | gamer | chaos | abstract | space | hype
//            decor    → array of objects to add (see js/decor.js)
//
//  Want a new question? Copy one block and change it. That's it.
// ─────────────────────────────────────────────────────────────

export const VIBES = {
  party:    { label: 'Party',     emoji: '🪩', adj: 'Glitter-Powered',  noun: 'Dance Floor Goblin', blurb: 'Your room is basically a venue. The neighbors have opinions.' },
  cozy:     { label: 'Cozy',      emoji: '🧸', adj: 'Extra-Snuggly',    noun: 'Blanket Burrito',    blurb: 'Soft light, softer bedding. People come over and simply never leave.' },
  creative: { label: 'Creative',  emoji: '🎨', adj: 'Paint-Splattered', noun: 'Daydream Architect', blurb: 'Half studio, half bedroom, fully a vibe. Something is always "in progress."' },
  nerd:     { label: 'Brainy',    emoji: '🧠', adj: 'Galaxy-Brained',   noun: 'Midnight Researcher', blurb: 'You have browser tabs open from 2019 and you WILL read them.' },
  nature:   { label: 'Outdoorsy', emoji: '🌿', adj: 'Slightly Mossy',   noun: 'Houseplant Whisperer', blurb: 'Your plants have names, birthdays, and a better skincare routine than most people.' },
  chill:    { label: 'Chill',     emoji: '😌', adj: 'Horizontal',       noun: 'Nap Champion',       blurb: 'Unbothered. Moisturized. Happy. In your lane. Probably lying down.' },
};

export const QUESTIONS = [
  {
    q: "You find a secret door in your house. What's behind it?",
    answers: [
      { text: 'A tiny underground disco',                     note: '🪩 A disco ball just descended from the ceiling.', vibe: { party: 2 },           set: { decor: ['discoBall'] } },
      { text: 'A cozy library with a crackling fireplace',    note: '📚 A bookshelf appeared, fully stocked.',          vibe: { cozy: 1, nerd: 1 },   set: { decor: ['books'] } },
      { text: "A jungle that definitely shouldn't fit in there", note: '🌿 Plants have entered the chat.',              vibe: { nature: 2 },          set: { decor: ['plants'] } },
      { text: "A launch pad. You're going to space.",          note: '🔭 You now own a telescope. Science!',            vibe: { nerd: 2 },            set: { decor: ['telescope'] } },
    ],
  },
  {
    q: 'Your ideal Friday night?',
    answers: [
      { text: 'Going out dancing',      note: '💜 The lights just went full neon.',               vibe: { party: 2 },            set: { lighting: 'neon' } },
      { text: 'Movie night in',         note: '🛋️ Warm lights + a beanbag. Snacks not included.', vibe: { cozy: 2 },             set: { lighting: 'cozy', decor: ['beanbag'] } },
      { text: 'Concert with friends',   note: '🔊 Speakers installed. Sorry, neighbors.',         vibe: { party: 1, creative: 1 }, set: { lighting: 'moody', decor: ['speakers'] } },
      { text: 'Stargazing on a rooftop', note: '✨ Fairy lights strung along the walls.',          vibe: { chill: 1, nature: 1 }, set: { lighting: 'soft', decor: ['fairyLights'] } },
    ],
  },
  {
    q: 'Pick ONE snack to survive the apocalypse with.',
    answers: [
      { text: 'Sour gummy worms',                          note: '🍬 Walls: bubblegum pink. Bold.',   vibe: { party: 1, creative: 1 }, set: { wall: '#f3bfd4' } },
      { text: 'A suspiciously large bar of dark chocolate', note: '🍫 Walls: rich cocoa brown.',      vibe: { cozy: 2 },               set: { wall: '#8a6a5c' } },
      { text: 'Extra-spicy chips',                         note: '🌶️ Walls: spicy terracotta.',      vibe: { party: 1, creative: 1 }, set: { wall: '#e08a63' } },
      { text: 'Cucumber slices, obviously',                note: '🥒 Walls: calm sage green.',       vibe: { nature: 1, chill: 1 },   set: { wall: '#bcd3b4' } },
    ],
  },
  {
    q: "What's playing in your headphones right now?",
    answers: [
      { text: 'Lo-fi beats to study/relax to',       note: '🎵 A record player is spinning on your desk.',          vibe: { chill: 2 },    set: { decor: ['turntable'], posterA: 'lofi' } },
      { text: 'Pop bangers at max volume',           note: '⭐ An ICONIC poster just went up.',                     vibe: { party: 2 },    set: { posterA: 'pop' } },
      { text: 'Something with a sad acoustic guitar', note: '🎸 A guitar is leaning on the wall, looking moody.',    vibe: { creative: 2 }, set: { decor: ['guitar'], posterA: 'band' } },
      { text: 'Video game soundtracks',              note: '🎮 Gaming setup: unlocked.',                           vibe: { nerd: 2 },     set: { decor: ['gaming'], posterA: 'gamer' } },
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
    q: "What's your role in the group chat?",
    answers: [
      { text: 'The meme dealer',                        note: '🤪 Chaotic poster + dark wood floors.',                vibe: { party: 1, creative: 1 }, set: { posterB: 'chaos', floor: '#5e4636' } },
      { text: 'The planner with a color-coded calendar', note: '📐 Tidy geometric art + light oak floors.',            vibe: { nerd: 1, cozy: 1 },      set: { posterB: 'abstract', floor: '#d8c19f' } },
      { text: 'Replies three business days later',      note: "🪐 A space poster (you're in orbit) + painted floors.", vibe: { chill: 2 },             set: { posterB: 'space', floor: '#8e9fa6' } },
      { text: 'The hype person',                        note: "📣 A YOU'VE GOT THIS poster + warm wood floors.",      vibe: { party: 1, cozy: 1 },     set: { posterB: 'hype', floor: '#a8794f' } },
    ],
  },
  {
    q: 'Pick an animal sidekick.',
    answers: [
      { text: 'A sleepy orange cat',         note: '🐈 A cat claimed your bed. Peach sheets, too.',   vibe: { cozy: 2 },               set: { decor: ['cat'], bedding: '#f2c9a0', pillow: '#fff3e3' } },
      { text: 'A frog wearing a tiny hat',   note: '🐸 Froggy green bedding + houseplants.',         vibe: { nature: 2 },             set: { decor: ['plants'], bedding: '#97bf86', pillow: '#eef6e4' } },
      { text: 'A wise old owl',              note: '🦉 Navy bedding and a bookshelf. Very scholarly.', vibe: { nerd: 2 },              set: { decor: ['books'], bedding: '#2f3e5c', pillow: '#d8c48f' } },
      { text: 'A small but dramatic dragon', note: '🐉 Crimson bedding + a lava lamp. Spicy.',        vibe: { party: 1, creative: 1 }, set: { decor: ['lavaLamp'], bedding: '#b8364a', pillow: '#f3c64f' } },
    ],
  },
  {
    q: "It's 2am. What are you doing?",
    answers: [
      { text: 'Asleep, like a responsible adult', note: '😴 A fluffy lavender rug appeared.',          vibe: { chill: 2 },            set: { rug: '#d9c9ee' } },
      { text: 'Gaming. "One more match."',        note: '🕹️ Gaming setup + a midnight-blue rug.',      vibe: { nerd: 1, party: 1 },   set: { decor: ['gaming'], rug: '#2b2d42' } },
      { text: 'Painting something weird',         note: '🎨 An easel with a… mysterious masterpiece.', vibe: { creative: 2 },        set: { decor: ['easel'], rug: '#f2b544' } },
      { text: 'Deep in a Wikipedia rabbit hole',  note: '🐇 A bookshelf + a teal thinking rug.',       vibe: { nerd: 2 },             set: { decor: ['books'], rug: '#6f9c9a' } },
    ],
  },
];

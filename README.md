# WHAT DOES YOUR BEDROOM LOOK LIKE?

A personality quiz that builds you a 3D bedroom. Everyone starts in the same plain room; every answer changes something (walls, bedding, lighting, posters, the view out the window, decorations).

Some questions are **type-your-own**:

- **Favorite artist** → the room takes on that artist's colors, an LED strip in their color, and a wall of 3 fan-made posters. 100+ artists are built in; anyone else gets custom posters with their name.
- **Your aesthetic** (e.g. "artsy", "coquette", "dark academia", or "artsy + cozy") → a whole room pack. *Artsy* = taped photo wall, vintage shelf, sunset lamp, LED heart, orange gradient rug.
- **Your pet** (e.g. "a black cat named Luna and a corgi") → up to 2 animals in the room, plus a food bowl with their name. 25 animals; anything else becomes a plushie. At the end you get a personality title, can look around your room, save it with a name, and browse all your saved rooms in a gallery.

Built with plain **HTML / CSS / JavaScript** + **Three.js** (loaded from a CDN, so there's no build step).

## Run it locally

ES modules don't work from `file://`, so you need a tiny local server. Pick one:

```bash
# Python (already installed on most computers)
python3 -m http.server 8000
# then open http://localhost:8000
```

```bash
# Node
npx serve .
```

Or use the **Live Server** extension in VS Code (right-click `index.html` → *Open with Live Server*).

## Put it online with GitHub Pages

1. Push this folder to a GitHub repo (`index.html` should be at the root).
2. Repo → **Settings → Pages** → Source: *Deploy from a branch* → `main` / `(root)` → Save.
3. Wait a minute, your site will be at `https://<your-username>.github.io/<repo-name>/`.

## Project layout

```
index.html        page structure (panel, quiz, results, gallery)
css/style.css     all styling
js/main.js        quiz flow, results, saving, gallery UI
js/quiz-data.js   ← the questions & what each answer changes (edit this the most!)
js/artists.js     ← the artist library (colors, motif, genre per artist)
js/aesthetics.js  ← aesthetic keywords → room packs
js/pets.js        ← the animals (built from simple 3D shapes) + pet text parsing
js/motifs.js      ← shapes drawn on posters (hearts, stars, butterflies…)
js/match.js       ← typo-friendly matching for typed answers
js/room.js        builds the 3D room and animates it toward a "state"
js/decor.js       every optional object (disco ball, cat, guitar, plants…)
js/textures.js    posters/paintings drawn with <canvas> (no image files)
js/storage.js     saves rooms to localStorage
```

## How it works

The whole room is described by one small object, the **room state**:

```js
{
  wall: '#f3bfd4', floor: '#5e4636', bedding: '#2f3e5c', pillow: '#d8c48f', rug: '#6f9c9a',
  lighting: 'neon',        // neutral | bright | cozy | neon | moody | soft
  sky: 'night',            // day | sunset | night | storm
  posterA: 'gamer',        // band | pop | lofi | gamer | chaos | abstract | space | hype
  posterB: 'space',
  decor: ['discoBall', 'books'],
  artist: 'Olivia Rodrigo', led: '#a970ff', rugStyle: 'sunset',
  pets: [{ kind: 'cat', color: '#2a2a2e', name: 'Luna' }]
}
```

Each quiz answer has a `set` that edits this state, and `room.applyState(state)` smoothly animates the room to match. Saved rooms are just this object + a name + a thumbnail, so they're tiny.

### Add a question
Copy a block in `js/quiz-data.js`, change the text, and set what it changes. Done.

### Add an artist
One line in the `LIST` in `js/artists.js`: `['Name', 'theme', 'motif', 'genre', ['nicknames']]`.

### Add an animal
Add an entry to `ANIMALS` in `js/pets.js` with the words people might type and a `build()` function.

### Add a new decoration
Add a function to `DECOR` in `js/decor.js` that returns `{ group }` (and optionally `update(time)` for animation), then use its name in an answer's `decor` list.

## Adding AI (optional, later)

Because the room is just a JSON state, an AI model can "design" the room: send it the quiz answers and ask it to reply **only** with a state object using the allowed values above. Then pass that to `room.applyState()`.

⚠️ **Never put an API key in this repo or in front-end code.** GitHub Pages is public, so anyone could copy your key. Instead, use a tiny serverless function (Cloudflare Workers, Vercel, or Netlify Functions all have free tiers) that holds the key, calls the AI, checks the reply only uses allowed values, and returns the state to your page.

## Notes

- Saved rooms live in the browser's `localStorage`, so they're per device/browser. A shared public gallery would need a backend (e.g. Supabase or Firebase).
- Drag to orbit, scroll/pinch to zoom. Press **1–4** to answer questions from the keyboard.

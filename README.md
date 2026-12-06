# What Does Your Bedroom Look Like?

A personality quiz that builds you a 3D bedroom. Everyone starts in the same plain room; every answer changes something (walls, bedding, lighting, posters, the view out the window, decorations).

Some questions are **type-your-own**:

- **Favorite artist** → the room takes on that artist's colors, an LED strip in their color, and a wall of 3 fan-made posters. 100+ artists are built in; anyone else gets custom posters with their name.
- **Your aesthetic** (e.g. "artsy", "coquette", "dark academia", or "artsy + cozy") → a whole room pack. *Artsy* = taped photo wall, vintage shelf, sunset lamp, LED heart, orange gradient rug.
- **Your pet** (e.g. "a black cat named Luna and a corgi") → up to 2 animals in the room, plus a food bowl with their name. 25 animals; anything else becomes a plushie. At the end you get a personality title, can look around your room, save it with a name, and browse all your saved rooms in a gallery.

Built with plain **HTML / CSS / JavaScript** + **Three.js** (loaded from a CDN, so there's no build step).

## How it's built

- **Front end** (`public/`): HTML, CSS and JavaScript + **Three.js** for the 3D room.
- **Back end** (`server.js`, `server/`): **Express** serves the site and a JSON API.
- **Database**: **MongoDB Atlas** stores every saved room, so the gallery is shared by everyone and rooms have share links.
- **Hosting**: **Render.com** runs the Express server.

### API routes

| Method | Route | What it does |
|---|---|---|
| GET | `/api/health` | Is the server up? Which database is it using? |
| GET | `/api/rooms` | Newest rooms for the gallery |
| POST | `/api/rooms` | Save a room (checked + cleaned first). Returns a secret `editKey` |
| GET | `/api/rooms/:id` | One full room (used by share links like `/?room=abc123`) |
| DELETE | `/api/rooms/:id` | Delete a room. Needs the `X-Edit-Key` header, so only the creator can |
| GET | `/api/stats` | Top artists, aesthetics, pets and personality types across everyone |

### Middleware

`requestLogger` (logs every request), `securityHeaders`, `express.json()` (reads request bodies), `express.static()` (serves the site), `rateLimit` (max 20 saves per 10 min per visitor), plus a JSON 404 handler and an error handler.

## Run it locally

1. Install [Node.js](https://nodejs.org) (version 18 or newer).
2. In this folder run:
   ```bash
   npm install
   npm start
   ```
3. Open http://localhost:3000

Without a database link it uses a temporary in-memory database (rooms disappear when you stop the server). To use your real database locally, copy `.env.example` to `.env` and paste in your MongoDB link. Never commit `.env`; it's already in `.gitignore`.

## Set up the database (MongoDB Atlas, free)

1. Make an account at [mongodb.com/atlas](https://www.mongodb.com/atlas) and create a **free** cluster.
2. **Database Access** → add a database user with a username + password (avoid special characters in the password, they break the link).
3. **Network Access** → add IP address → **Allow access from anywhere** (`0.0.0.0/0`). Render doesn't have one fixed IP, so this is needed.
4. **Connect** → **Drivers** → copy the connection string. It looks like
   `mongodb+srv://USERNAME:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
   Replace `<password>` with your real password. This is your `MONGODB_URI`.

## Deploy on Render.com

1. Push this whole project to GitHub.
2. On [render.com](https://render.com): **New** → **Web Service** → connect your GitHub repo.
3. Settings:
   - **Runtime:** Node
   - **Build command:** `npm install`
   - **Start command:** `npm start`
   - **Instance type:** Free
4. **Environment** → add variables:
   - `MONGODB_URI` = your Atlas link from above
   - `DB_NAME` = `bedroomquiz`
5. Click **Create Web Service**. When the logs say `✅ Connected to MongoDB`, open your `https://<name>.onrender.com` link.
6. Check `https://<name>.onrender.com/api/health`. It should say `"database":"mongodb"`.

Free Render services fall asleep when nobody's used them for a while, so the first visit after a break can take up to a minute to load. After that it's fast.

## Project layout

```
server.js         Express app: middleware, routes, starts the server
server/db.js      MongoDB connection (+ in-memory fallback for testing)
server/rooms.js   the /api routes + checking/cleaning saved rooms
server/middleware.js  logger, security headers, rate limit, error handling
package.json      dependencies (express, mongodb) + "npm start"

public/           ← everything the browser gets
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
js/storage.js     talks to the API (falls back to localStorage if the server is unreachable)
js/furniture.js   everyday stuff that's always in the room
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

⚠️ **Never put an API key in this repo or in front-end code.** Front-end code is public, so anyone could copy your key. Put the key in a Render environment variable and add an Express route (e.g. `POST /api/design-room`) that calls the AI, checks the reply only uses allowed values, and returns the state to your page.

## Notes

- Saved rooms go to MongoDB through the API, so the gallery is shared. Each browser remembers a secret key for the rooms it made, so only you can delete yours.
- Drag to orbit, scroll/pinch to zoom. Press **1–4** to answer questions from the keyboard.

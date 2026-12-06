// ─────────────────────────────────────────────────────────────
//  ROOM ROUTES
//    GET    /api/rooms          → newest rooms for the gallery
//    POST   /api/rooms          → save a room (returns a secret editKey)
//    GET    /api/rooms/:id      → one full room (for share links)
//    DELETE /api/rooms/:id      → delete YOUR room (needs the editKey)
//    GET    /api/stats          → counts for charts (top artists, pets…)
// ─────────────────────────────────────────────────────────────
import express from 'express';
import crypto from 'node:crypto';
import { rateLimit } from './middleware.js';

const LIGHTING = ['neutral', 'bright', 'cozy', 'neon', 'moody', 'soft'];
const SKY = ['day', 'sunset', 'night', 'storm'];
const POSTERS = ['band', 'pop', 'lofi', 'gamer', 'chaos', 'abstract', 'space', 'hype'];
const RUGS = ['sunset', 'hearts', 'checker', 'checkerPink', 'persian', 'stripes'];
const VIBES = ['party', 'cozy', 'creative', 'nerd', 'nature', 'chill'];
const BLOCKED = ['fuck', 'shit', 'bitch', 'cunt', 'dick', 'nigg', 'fag', 'slut', 'whore', 'porn', 'nazi', 'rape', 'retard'];

// ── Validation helpers ───────────────────────────────────────
class BadRequest extends Error { constructor(msg) { super(msg); this.status = 400; this.expose = true; } }

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, max);
const color = (v, fallback) => (/^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : fallback);
const oneOf = (v, list) => (list.includes(v) ? v : null);
const isRude = (s) => {
  const flat = s.toLowerCase().replace(/0/g, 'o').replace(/[1!|]/g, 'i').replace(/3/g, 'e').replace(/[4@]/g, 'a').replace(/[5$]/g, 's').replace(/[^a-z]/g, '');
  return BLOCKED.some((w) => flat.includes(w));
};
const hashKey = (key) => crypto.createHash('sha256').update(String(key)).digest('hex');
const newId = () => crypto.randomBytes(6).toString('base64url'); // short, link-friendly

// Only keep the parts of a room we know about, in the shape we expect
function cleanState(s = {}) {
  return {
    wall: color(s.wall, '#e7e1d9'),
    floor: color(s.floor, '#c8b9a4'),
    bedding: color(s.bedding, '#efebe4'),
    pillow: color(s.pillow, '#fbf9f5'),
    rug: color(s.rug, '#d8cfc2'),
    lighting: oneOf(s.lighting, LIGHTING) || 'neutral',
    sky: oneOf(s.sky, SKY) || 'day',
    posterA: oneOf(s.posterA, POSTERS),
    posterB: oneOf(s.posterB, POSTERS),
    decor: (Array.isArray(s.decor) ? s.decor : []).filter((d) => /^[a-zA-Z]{1,24}$/.test(d)).slice(0, 30),
    artist: s.artist ? clean(s.artist, 40) : null,
    led: s.led ? color(s.led, null) : null,
    rugStyle: oneOf(s.rugStyle, RUGS),
    pets: (Array.isArray(s.pets) ? s.pets : []).slice(0, 2).map((p) => ({
      kind: /^[a-z]{1,15}$/.test(p?.kind) ? p.kind : 'plush',
      color: color(p?.color, '#c3a6ff'),
      name: clean(p?.name, 16),
      words: clean(p?.words, 120),
      wish: clean(p?.wish, 18),
    })),
  };
}

function cleanRoom(body) {
  const name = clean(body.name, 40);
  if (!name) throw new BadRequest('Give your room a name!');
  if (isRude(name) || isRude(body.state?.artist || '') || (body.state?.pets || []).some((p) => isRude(p?.name || ''))) {
    throw new BadRequest("Let's keep it friendly, try a different name 🙂");
  }
  const thumb = typeof body.thumb === 'string' && /^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(body.thumb) && body.thumb.length < 250_000
    ? body.thumb : null;
  const state = cleanState(body.state);
  const vibes = {};
  for (const v of VIBES) vibes[v] = Math.max(0, Math.min(99, Number(body.vibes?.[v]) || 0));
  const details = (Array.isArray(body.details) ? body.details : []).slice(0, 5).map((d) => ({
    icon: clean(d?.icon, 8), label: clean(d?.label, 20), value: clean(d?.value, 80),
  }));
  const aesthetic = details.find((d) => d.label === 'Aesthetic')?.value || null;
  const top = Object.entries(vibes).sort((a, b) => b[1] - a[1])[0][0];
  return {
    name,
    title: clean(body.title, 80),
    blurb: clean(body.blurb, 200),
    details,
    vibes,
    state,
    thumb,
    // copies of a few fields at the top level → easy, fast stats
    top,
    artist: state.artist,
    aesthetic,
    petKinds: state.pets.map((p) => p.kind),
  };
}

// count values → [{ name, count }] sorted, top N
function tally(values, n = 10) {
  const counts = new Map();
  for (const v of values) if (v) counts.set(v, (counts.get(v) || 0) + 1);
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, n);
}

// Lets async route handlers send errors to the error handler
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export function roomsRouter(db) {
  const router = express.Router();

  router.get('/rooms', wrap(async (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit) || 36, 1), 100);
    const [rooms, total] = await Promise.all([db.list(limit), db.count()]);
    res.json({ rooms, total });
  }));

  router.get('/rooms/:id', wrap(async (req, res) => {
    const room = await db.get(String(req.params.id).slice(0, 20));
    if (!room) return res.status(404).json({ error: 'That room doesn’t exist (or was deleted).' });
    res.json({ room });
  }));

  router.post('/rooms', rateLimit({ max: 20 }), wrap(async (req, res) => {
    const room = cleanRoom(req.body || {});
    const editKey = crypto.randomUUID();
    const doc = { id: newId(), ...room, createdAt: Date.now(), keyHash: hashKey(editKey) };
    await db.insert(doc);
    const { keyHash, ...publicRoom } = doc;
    res.status(201).json({ room: publicRoom, editKey });
  }));

  router.delete('/rooms/:id', wrap(async (req, res) => {
    const key = req.get('X-Edit-Key');
    if (!key) return res.status(401).json({ error: 'Only the person who made this room can delete it.' });
    const ok = await db.remove(String(req.params.id), hashKey(key));
    if (!ok) return res.status(403).json({ error: 'You can only delete your own rooms.' });
    res.status(204).end();
  }));

  router.get('/stats', wrap(async (req, res) => {
    const docs = await db.statsDocs();
    const avg = {};
    for (const v of VIBES) {
      const sum = docs.reduce((s, d) => s + (d.vibes?.[v] || 0), 0);
      avg[v] = docs.length ? Math.round((sum / docs.length) * 10) / 10 : 0;
    }
    res.json({
      total: docs.length,
      topArtists: tally(docs.map((d) => d.artist)),
      aesthetics: tally(docs.flatMap((d) => (d.aesthetic || '').split(' + '))),
      pets: tally(docs.flatMap((d) => d.petKinds || [])),
      personalities: tally(docs.map((d) => d.top), 6),
      averageVibes: avg,
    });
  }));

  return router;
}

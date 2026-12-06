// ─────────────────────────────────────────────────────────────
//  SERVER
//  Express app that:
//    1. serves the website (everything in /public)
//    2. has an API for saving + loading rooms (/api/...)
//    3. stores rooms in MongoDB
//
//  Run locally:  npm install  →  npm start  →  http://localhost:3000
// ─────────────────────────────────────────────────────────────
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDB } from './server/db.js';
import { roomsRouter } from './server/rooms.js';
import { requestLogger, securityHeaders, notFound, errorHandler } from './server/middleware.js';

// Load .env when running locally (Render sets these for you instead)
try { process.loadEnvFile?.(); } catch { /* no .env file, that's fine */ }

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;

const db = await connectDB();
const app = express();

// ── Middleware (runs on every request, in this order) ────────
app.use(requestLogger);                     // prints "GET /api/rooms 200 12ms"
app.use(securityHeaders);                   // a few safe default headers
app.use(express.json({ limit: '300kb' }));  // read JSON bodies (room + thumbnail)
app.use(express.static(path.join(__dirname, 'public'))); // the website itself

// ── Routes ───────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ ok: true, database: db.kind, time: new Date().toISOString() });
});
app.use('/api', roomsRouter(db));

// ── Errors ───────────────────────────────────────────────────
app.use('/api', notFound);   // unknown /api/... route → JSON 404
app.use(errorHandler);       // anything that throws → JSON error

app.listen(PORT, () => {
  console.log(`🛏️  Bedroom quiz running at http://localhost:${PORT} (database: ${db.kind})`);
});

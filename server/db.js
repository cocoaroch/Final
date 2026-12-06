// ─────────────────────────────────────────────────────────────
//  DATABASE
//  Uses MongoDB when MONGODB_URI is set (on Render, and locally if you
//  add a .env file). Without it, falls back to an in-memory store so you
//  can still run the app — but those rooms vanish when the server stops.
//
//  Every store has the same functions, so the routes don't care which one
//  they're talking to.
// ─────────────────────────────────────────────────────────────
import { MongoClient } from 'mongodb';

const LIST_FIELDS = { _id: 0, keyHash: 0, state: 0 }; // gallery cards don't need the full room
const ONE_FIELDS = { _id: 0, keyHash: 0 };

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn('⚠️  No MONGODB_URI set: using a temporary in-memory database.');
    return memoryStore();
  }
  const client = new MongoClient(uri);
  await client.connect();
  const rooms = client.db(process.env.DB_NAME || 'bedroomquiz').collection('rooms');
  await rooms.createIndex({ id: 1 }, { unique: true });
  await rooms.createIndex({ createdAt: -1 });
  console.log('✅ Connected to MongoDB');

  return {
    kind: 'mongodb',
    async insert(doc) { await rooms.insertOne({ ...doc }); },
    list(limit) { return rooms.find({}, { projection: LIST_FIELDS }).sort({ createdAt: -1 }).limit(limit).toArray(); },
    get(id) { return rooms.findOne({ id }, { projection: ONE_FIELDS }); },
    async remove(id, keyHash) { return (await rooms.deleteOne({ id, keyHash })).deletedCount === 1; },
    count() { return rooms.countDocuments(); },
    // just the fields the stats page needs
    statsDocs() {
      return rooms.find({}, { projection: { _id: 0, vibes: 1, top: 1, artist: 1, aesthetic: 1, petKinds: 1 } })
        .sort({ createdAt: -1 }).limit(5000).toArray();
    },
  };
}

function memoryStore() {
  const rooms = [];
  const strip = (r, fields) => {
    const out = { ...r };
    for (const k of Object.keys(fields)) delete out[k];
    return out;
  };
  return {
    kind: 'memory',
    async insert(doc) { rooms.unshift({ ...doc }); },
    async list(limit) { return rooms.slice(0, limit).map((r) => strip(r, LIST_FIELDS)); },
    async get(id) { const r = rooms.find((x) => x.id === id); return r ? strip(r, ONE_FIELDS) : null; },
    async remove(id, keyHash) {
      const i = rooms.findIndex((x) => x.id === id && x.keyHash === keyHash);
      if (i === -1) return false;
      rooms.splice(i, 1);
      return true;
    },
    async count() { return rooms.length; },
    async statsDocs() { return rooms.slice(0, 5000); },
  };
}

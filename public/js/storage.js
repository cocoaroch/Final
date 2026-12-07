// ─────────────────────────────────────────────────────────────
//  STORAGE
//  Talks to our Express API (/api/rooms) so rooms are saved in the
//  database and everyone can see them in the gallery.
//
//  If the server can't be reached (e.g. you opened the site from
//  GitHub Pages), it quietly falls back to this browser's localStorage.
// ─────────────────────────────────────────────────────────────
const LOCAL_ROOMS = 'room-vibes:gallery:v1';
const EDIT_KEYS = 'room-vibes:edit-keys:v1'; // secret keys for rooms YOU made

let online = true;
export const isOnline = () => online;

// ── localStorage helpers ─────────────────────────────────────
const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const myKeys = () => read(EDIT_KEYS, {});

// ── API helper ───────────────────────────────────────────────
async function api(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}
// Network problem or no server at all → use localStorage instead
const isOffline = (err) => !err.status || err.status === 404 && err.message.startsWith('Request failed');

// ── Public functions used by main.js ─────────────────────────
export async function list() {
  try {
    const { rooms, total } = await api('/rooms?limit=60');
    online = true;
    return { rooms, total };
  } catch (err) {
    if (!isOffline(err)) throw err;
    online = false;
    const rooms = read(LOCAL_ROOMS, []);
    return { rooms, total: rooms.length };
  }
}

export async function get(id) {
  if (!online) return read(LOCAL_ROOMS, []).find((r) => r.id === id) || null;
  try {
    return (await api(`/rooms/${encodeURIComponent(id)}`)).room;
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}

// Returns the saved room (with its id). Throws with a friendly message on failure.
export async function add(entry) {
  try {
    const { room, editKey } = await api('/rooms', { method: 'POST', body: JSON.stringify(entry) });
    online = true;
    write(EDIT_KEYS, { ...myKeys(), [room.id]: editKey });
    return room;
  } catch (err) {
    if (!isOffline(err)) throw err;
    online = false;
    const room = { ...entry, id: crypto.randomUUID?.() || String(Date.now()), createdAt: Date.now() };
    if (!write(LOCAL_ROOMS, [room, ...read(LOCAL_ROOMS, [])])) throw new Error('Couldn’t save: browser storage might be full.');
    write(EDIT_KEYS, { ...myKeys(), [room.id]: 'local' });
    return room;
  }
}

export const isMine = (id) => Boolean(myKeys()[id]);

export async function remove(id) {
  const key = myKeys()[id];
  if (key === 'local' || !online) {
    write(LOCAL_ROOMS, read(LOCAL_ROOMS, []).filter((r) => r.id !== id));
  } else {
    await api(`/rooms/${encodeURIComponent(id)}`, { method: 'DELETE', headers: { 'X-Edit-Key': key || '' } });
  }
  const keys = myKeys();
  delete keys[id];
  write(EDIT_KEYS, keys);
}

// A link that opens straight to this room
export const shareLink = (id) => `${location.origin}${location.pathname}?room=${encodeURIComponent(id)}`;

// Numbers for the charts (top artists, pets, aesthetics, average vibes…)
export async function stats() {
  return api('/stats');
}

// Saved rooms live in the browser's localStorage (per device, per browser).
const KEY = 'room-vibes:gallery:v1';

export function list() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}

function write(items) {
  try { localStorage.setItem(KEY, JSON.stringify(items)); return true; } catch { return false; }
}

export function add(entry) { return write([entry, ...list()]); }
export function remove(id) { return write(list().filter((e) => e.id !== id)); }

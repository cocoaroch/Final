// Procedural textures drawn on <canvas> — no image files needed.
import * as THREE from 'three';
import { drawMotif, heartPath } from './motifs.js';
import { GENRES } from './artists.js';
import { hash } from './match.js';

const FONT = '"Fredoka", "Trebuchet MS", system-ui, sans-serif';

// Small seeded random so posters look the same every time
export function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function text(ctx, str, x, y, size, color, { weight = 700, font = FONT, maxW, shadow } = {}) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let s = size;
  do { ctx.font = `${weight} ${s}px ${font}`; s -= 2; } while (maxW && ctx.measureText(str).width > maxW && s > 8);
  if (shadow) { ctx.fillStyle = shadow; ctx.fillText(str, x + 4, y + 4); }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function star(ctx, cx, cy, spikes, outer, inner) {
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI / spikes) * i - Math.PI / 2;
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.closePath();
}

function circle(ctx, x, y, r, color) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
}

const POSTERS = {
  band(ctx, w, h) {
    ctx.fillStyle = '#151515'; ctx.fillRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w / 2, h * 0.45, 10, w / 2, h * 0.45, w * 0.6);
    g.addColorStop(0, '#ff3d7f'); g.addColorStop(1, 'rgba(255,61,127,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const r = rng(3);
    for (let i = 0; i < 14; i++) {
      const bh = 20 + r() * 90;
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(28 + i * 18, h * 0.7 - bh, 11, bh);
    }
    text(ctx, 'THE', w / 2, 62, 26, '#ffd23f');
    text(ctx, 'STATIC', w / 2, 112, 66, '#fff', { maxW: w - 30, weight: 800 });
    text(ctx, 'BUZZ', w / 2, 168, 40, '#fff', { weight: 800 });
    text(ctx, 'WORLD TOUR · LIVE', w / 2, h - 42, 18, '#fff', { weight: 600 });
  },
  pop(ctx, w, h) {
    ctx.fillStyle = '#ff5fa2'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    for (let y = 10; y < h; y += 22) for (let x = (y / 22) % 2 ? 10 : 21; x < w; x += 22) { ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); }
    star(ctx, w / 2, h * 0.4, 5, 110, 48); ctx.fillStyle = '#fff'; ctx.fill();
    star(ctx, w / 2, h * 0.4, 5, 62, 27); ctx.fillStyle = '#ffd23f'; ctx.fill();
    text(ctx, 'ICONIC', w / 2, h * 0.82, 72, '#fff', { weight: 800, maxW: w - 24, shadow: '#7a1fa2' });
  },
  lofi(ctx, w, h) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#2b2d6e'); g.addColorStop(1, '#f49ac1');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const r = rng(11);
    for (let i = 0; i < 40; i++) circle(ctx, r() * w, r() * h * 0.5, r() * 1.6 + 0.4, 'rgba(255,255,255,0.8)');
    circle(ctx, w * 0.68, h * 0.26, 42, '#fff3c4');
    circle(ctx, w * 0.6, h * 0.22, 40, '#3a3c80'); // crescent bite
    ctx.fillStyle = '#3a2f5b';
    ctx.beginPath(); ctx.moveTo(0, h * 0.7);
    ctx.quadraticCurveTo(w * 0.3, h * 0.55, w * 0.6, h * 0.68);
    ctx.quadraticCurveTo(w * 0.85, h * 0.76, w, h * 0.62);
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
    text(ctx, 'lo-fi', w / 2, h * 0.8, 54, '#fff');
    text(ctx, 'beats to nap to', w / 2, h * 0.89, 20, '#ffe3f0', { weight: 500 });
  },
  gamer(ctx, w, h) {
    ctx.fillStyle = '#0d0d2b'; ctx.fillRect(0, 0, w, h);
    const heart = ['01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000'];
    const px = 24, ox = (w - 8 * px) / 2, oy = 110;
    heart.forEach((row, y) => [...row].forEach((c, x) => {
      if (c === '1') { ctx.fillStyle = '#ff3366'; ctx.fillRect(ox + x * px, oy + y * px, px - 2, px - 2); }
    }));
    const mono = '"Courier New", monospace';
    text(ctx, '1UP', 46, 34, 20, '#7cffcb', { font: mono });
    text(ctx, '000420', w - 62, 34, 20, '#fff', { font: mono });
    text(ctx, 'PRESS', w / 2, h * 0.74, 44, '#7cffcb', { font: mono, weight: 800 });
    text(ctx, 'START', w / 2, h * 0.84, 44, '#7cffcb', { font: mono, weight: 800 });
  },
  chaos(ctx, w, h) {
    ctx.fillStyle = '#fff200'; ctx.fillRect(0, 0, w, h);
    const r = rng(42);
    const cols = ['#ff2e63', '#08d9d6', '#252a34', '#ff9a00'];
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = cols[Math.floor(r() * cols.length)];
      const x = r() * w, y = r() * h, s = 10 + r() * 30;
      if (r() < 0.5) circle(ctx, x, y, s / 2, ctx.fillStyle);
      else { ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s, y + s); ctx.lineTo(x - s, y + s); ctx.fill(); }
    }
    ctx.fillStyle = '#252a34'; ctx.fillRect(0, h * 0.34, w, h * 0.3);
    text(ctx, 'NO THOUGHTS', w / 2, h * 0.43, 44, '#fff200', { weight: 800, maxW: w - 24 });
    text(ctx, 'JUST VIBES', w / 2, h * 0.55, 44, '#fff', { weight: 800, maxW: w - 24 });
  },
  abstract(ctx, w, h) {
    ctx.fillStyle = '#f3ead8'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d0704d';
    ctx.beginPath(); ctx.arc(w / 2, h * 0.78, 110, Math.PI, 0); ctx.fill();
    circle(ctx, w * 0.32, h * 0.3, 48, '#e8b04a');
    ctx.fillStyle = '#3f7c7a'; ctx.fillRect(w * 0.55, h * 0.14, 70, 150);
    ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(30, h * 0.52); ctx.lineTo(w - 30, h * 0.52); ctx.stroke();
    text(ctx, 'form & function', w / 2, h - 32, 18, '#2b2b2b', { weight: 500 });
  },
  space(ctx, w, h) {
    ctx.fillStyle = '#0b1236'; ctx.fillRect(0, 0, w, h);
    const r = rng(99);
    for (let i = 0; i < 120; i++) circle(ctx, r() * w, r() * h, r() * 1.5 + 0.3, '#fff');
    const g = ctx.createRadialGradient(w / 2 - 25, h * 0.4 - 25, 10, w / 2, h * 0.4, 75);
    g.addColorStop(0, '#ffc59a'); g.addColorStop(1, '#e8644a');
    circle(ctx, w / 2, h * 0.4, 72, g);
    ctx.strokeStyle = '#ffe0a3'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(w / 2, h * 0.4, 125, 28, -0.3, 0, Math.PI * 2); ctx.stroke();
    text(ctx, 'BRB,', w / 2, h * 0.76, 40, '#fff', { weight: 800 });
    text(ctx, 'IN ORBIT', w / 2, h * 0.86, 40, '#fff', { weight: 800 });
  },
  hype(ctx, w, h) {
    ctx.fillStyle = '#ff7a00'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ff9a3c';
    for (let i = 0; i < 16; i += 2) {
      const a1 = (i / 16) * Math.PI * 2, a2 = ((i + 1) / 16) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(w / 2, h / 2);
      ctx.lineTo(w / 2 + Math.cos(a1) * 600, h / 2 + Math.sin(a1) * 600);
      ctx.lineTo(w / 2 + Math.cos(a2) * 600, h / 2 + Math.sin(a2) * 600); ctx.fill();
    }
    text(ctx, "YOU'VE", w / 2, h * 0.3, 66, '#fff', { weight: 800, shadow: '#7a2a00', maxW: w - 24 });
    text(ctx, 'GOT', w / 2, h * 0.5, 66, '#fff', { weight: 800, shadow: '#7a2a00' });
    text(ctx, 'THIS', w / 2, h * 0.7, 66, '#fff', { weight: 800, shadow: '#7a2a00' });
  },
};

export function makePosterTexture(kind) {
  const draw = POSTERS[kind] || POSTERS.abstract;
  return canvasTexture(300, 420, draw);
}

// A weird little painting for the easel
export function makePaintingTexture() {
  return canvasTexture(360, 280, (ctx, w, h) => {
    ctx.fillStyle = '#fbf7ef'; ctx.fillRect(0, 0, w, h);
    const r = rng(7);
    const cols = ['#ff5d8f', '#3ec1d3', '#ffd23f', '#7b5cff', '#2ec27e'];
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = cols[i % cols.length];
      ctx.globalAlpha = 0.85;
      const cx = r() * w, cy = r() * h, rad = 20 + r() * 50;
      ctx.beginPath();
      for (let k = 0; k <= 8; k++) {
        const a = (k / 8) * Math.PI * 2, rr = rad * (0.7 + r() * 0.5);
        ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // the mysterious eye
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(w / 2, h / 2, 70, 38, 0, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#222'; ctx.stroke();
    circle(ctx, w / 2 + 8, h / 2, 24, '#3ec1d3');
    circle(ctx, w / 2 + 8, h / 2, 11, '#111');
    circle(ctx, w / 2 + 14, h / 2 - 7, 4, '#fff');
  });
}

// Glowing monitor screen for the gaming setup
export function makeScreenTexture() {
  return canvasTexture(512, 288, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#2a0a4a'); g.addColorStop(1, '#0a2a6a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    circle(ctx, w / 2, h * 0.55, 70, '#ff6ec7');
    ctx.fillStyle = '#2a0a4a';
    for (let i = 0; i < 5; i++) ctx.fillRect(w / 2 - 80, h * 0.5 + i * 14, 160, 5);
    ctx.strokeStyle = '#3de8ff'; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(0, h * 0.75 + i * i * 2); ctx.lineTo(w, h * 0.75 + i * i * 2); ctx.stroke(); }
    text(ctx, 'PRESS START', w / 2, 46, 40, '#7cffcb', { font: '"Courier New", monospace', weight: 800 });
  });
}

// ─────────────────────────────────────────────────────────────
//  Personalized stuff: artist posters, photo wall, rugs, name tags
// ─────────────────────────────────────────────────────────────

// Split long names onto two lines: "MY CHEMICAL ROMANCE" → ["MY CHEMICAL", "ROMANCE"]
function splitName(name) {
  if (name.length <= 11 || !name.includes(' ')) return [name];
  const words = name.split(' ');
  let best = [name], bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
    const d = Math.abs(a.length - b.length);
    if (d < bestDiff) { best = [a, b]; bestDiff = d; }
  }
  return best;
}

function fitText(ctx, str, x, y, size, maxW, font, weight = 800) {
  let s = size;
  do { ctx.font = `${weight} ${s}px ${font}`; s -= 2; } while (ctx.measureText(str).width > maxW && s > 10);
  ctx.fillText(str, x, y);
  return s + 2;
}

// Three different fan-poster layouts for any artist object from artists.js
export function makeArtistPosterTexture(artist, variant = 0) {
  const [bg, bg2, ink, acc] = artist.theme.poster;
  const g = GENRES[artist.genre] || GENRES.pop;
  const name = artist.name.toUpperCase();
  const lines = splitName(name);
  const r = rng(hash(artist.name) + variant * 1013);
  const motif = artist.motif;

  return canvasTexture(300, 420, (ctx, w, h) => {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (variant === 0) {
      // TOUR POSTER — gradient, sprinkled motifs, one big motif, big name
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, bg); grad.addColorStop(1, bg2);
      ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 0.22;
      for (let i = 0; i < 16; i++) drawMotif(ctx, motif, r() * w, r() * h, 8 + r() * 12, acc, ink);
      ctx.globalAlpha = 1;
      drawMotif(ctx, motif, w / 2, h * 0.36, 78, acc, ink);
      ctx.fillStyle = ink;
      lines.forEach((ln, i) => fitText(ctx, ln, w / 2, h * 0.7 + (i - (lines.length - 1) / 2) * 46, 50, w - 30, g.font));
      ctx.fillStyle = acc;
      fitText(ctx, g.tag, w / 2, h * 0.9, 17, w - 40, g.font, 600);
    } else if (variant === 1) {
      // TYPE POSTER — name stacked over and over, alternating filled/outlined
      ctx.fillStyle = bg2; ctx.fillRect(0, 0, w, h);
      const word = name.length > 14 ? lines[0] : name;
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const y = 34 + i * 50;
        ctx.font = `800 ${46}px ${g.font}`;
        let s = 46;
        while (ctx.measureText(word).width > w - 20 && s > 12) { s -= 2; ctx.font = `800 ${s}px ${g.font}`; }
        if (i % 2) { ctx.strokeStyle = ink; ctx.strokeText(word, w / 2, y); }
        else { ctx.fillStyle = i === 4 ? acc : ink; ctx.fillText(word, w / 2, y); }
      }
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(w - 58, h - 62, 42, 0, Math.PI * 2); ctx.fill();
      drawMotif(ctx, motif, w - 58, h - 62, 26, acc, ink);
    } else {
      // GIG FLYER — halftone dots, border, ONE NIGHT ONLY
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = acc; ctx.globalAlpha = 0.25;
      for (let y = 8; y < h; y += 14) for (let x = 8; x < w; x += 14) {
        ctx.beginPath(); ctx.arc(x, y, 1 + (y / h) * 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = acc; ctx.lineWidth = 5; ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.fillStyle = ink;
      fitText(ctx, 'ONE NIGHT ONLY', w / 2, 46, 18, w - 60, g.font, 600);
      drawMotif(ctx, motif, w / 2, h * 0.3, 52, acc, ink);
      ctx.fillStyle = ink;
      lines.forEach((ln, i) => fitText(ctx, ln, w / 2, h * 0.58 + (i - (lines.length - 1) / 2) * 44, 46, w - 44, g.font));
      [-1, 0, 1].forEach((k) => drawMotif(ctx, motif, w / 2 + k * 60, h * 0.79, 15, acc, ink));
      ctx.fillStyle = acc; ctx.fillRect(w / 2 - 62, h - 58, 124, 26);
      ctx.fillStyle = bg;
      fitText(ctx, 'ADMIT ONE', w / 2, h - 45, 15, 110, g.font, 700);
    }
  });
}

// ── Photo wall: little "film photos" of random scenes ────────
const SCENES = ['sunset', 'mountains', 'flowers', 'city', 'beach', 'sky', 'leak', 'forest', 'moon'];

export function makePhotoTexture(seed, aspect = 1, polaroid = false) {
  const W = 220, H = Math.round(220 / aspect);
  const r = rng(seed);
  const scene = SCENES[seed % SCENES.length];
  return canvasTexture(W, H, (ctx, w, h) => {
    const pad = polaroid ? 12 : 0, bottom = polaroid ? 38 : 0;
    const x0 = pad, y0 = pad, pw = w - pad * 2, ph = h - pad - Math.max(pad, bottom);
    if (polaroid) { ctx.fillStyle = '#fbf8f1'; ctx.fillRect(0, 0, w, h); }
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, y0, pw, ph); ctx.clip();
    const sky = (a, b) => { const g = ctx.createLinearGradient(0, y0, 0, y0 + ph); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(x0, y0, pw, ph); };
    const hill = (yb, col, amp) => {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0, y0 + ph);
      for (let i = 0; i <= 10; i++) ctx.lineTo(x0 + (i / 10) * pw, y0 + ph * yb - r() * ph * amp);
      ctx.lineTo(x0 + pw, y0 + ph); ctx.fill();
    };
    if (scene === 'sunset') { sky('#ff9a6b', '#ffd27a'); circle(ctx, x0 + pw * 0.5, y0 + ph * 0.62, ph * 0.18, '#fff1c4'); ctx.fillStyle = '#3d5a80'; ctx.fillRect(x0, y0 + ph * 0.66, pw, ph); }
    if (scene === 'mountains') { sky('#a9d6ff', '#e6f4ff'); hill(0.55, '#6b7fa6', 0.35); hill(0.8, '#3d5a50', 0.2); }
    if (scene === 'flowers') { ctx.fillStyle = '#7fb36a'; ctx.fillRect(x0, y0, pw, ph); for (let i = 0; i < 14; i++) drawMotif(ctx, 'daisy', x0 + r() * pw, y0 + r() * ph, 8 + r() * 10, ['#fff', '#ffd1e3', '#ffe066'][i % 3], '#f2b544'); }
    if (scene === 'city') { sky('#1a2350', '#6b4fa0'); for (let i = 0; i < 9; i++) { const bw = pw / 9, bh = ph * (0.3 + r() * 0.5); ctx.fillStyle = '#141428'; ctx.fillRect(x0 + i * bw, y0 + ph - bh, bw - 2, bh); ctx.fillStyle = '#ffd27a'; for (let k = 0; k < 6; k++) if (r() < 0.5) ctx.fillRect(x0 + i * bw + 3 + (k % 2) * 7, y0 + ph - bh + 6 + Math.floor(k / 2) * 10, 3, 4); } }
    if (scene === 'beach') { sky('#8fd3ff', '#dff4ff'); ctx.fillStyle = '#2f9fc7'; ctx.fillRect(x0, y0 + ph * 0.5, pw, ph); ctx.fillStyle = '#f2dcae'; ctx.beginPath(); ctx.moveTo(x0, y0 + ph * 0.75); ctx.quadraticCurveTo(x0 + pw * 0.5, y0 + ph * 0.62, x0 + pw, y0 + ph * 0.8); ctx.lineTo(x0 + pw, y0 + ph); ctx.lineTo(x0, y0 + ph); ctx.fill(); }
    if (scene === 'sky') { sky('#f7b2c4', '#a8c8f0'); for (let i = 0; i < 4; i++) drawMotif(ctx, 'cloud', x0 + r() * pw, y0 + r() * ph * 0.8, 14 + r() * 12, 'rgba(255,255,255,0.85)'); }
    if (scene === 'leak') { sky('#2b1a12', '#5a2d1a'); const g = ctx.createRadialGradient(x0 + pw * 0.8, y0 + ph * 0.2, 4, x0 + pw * 0.8, y0 + ph * 0.2, pw * 0.8); g.addColorStop(0, 'rgba(255,140,60,0.95)'); g.addColorStop(1, 'rgba(255,60,90,0)'); ctx.fillStyle = g; ctx.fillRect(x0, y0, pw, ph); }
    if (scene === 'forest') { sky('#d9ecd2', '#a9cf9b'); for (let i = 0; i < 8; i++) { const tx = x0 + r() * pw, th = ph * (0.4 + r() * 0.4); ctx.fillStyle = ['#2f5d3a', '#3f7a4a'][i % 2]; ctx.beginPath(); ctx.moveTo(tx, y0 + ph - th); ctx.lineTo(tx + 16, y0 + ph); ctx.lineTo(tx - 16, y0 + ph); ctx.fill(); } }
    if (scene === 'moon') { sky('#0b1236', '#2a3a7a'); for (let i = 0; i < 30; i++) circle(ctx, x0 + r() * pw, y0 + r() * ph, r() + 0.4, '#fff'); drawMotif(ctx, 'moon', x0 + pw * 0.6, y0 + ph * 0.4, ph * 0.18, '#fff3c4'); }
    // warm film tint + grain
    ctx.fillStyle = 'rgba(255,170,90,0.12)'; ctx.fillRect(x0, y0, pw, ph);
    for (let i = 0; i < 260; i++) { ctx.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'; ctx.fillRect(x0 + r() * pw, y0 + r() * ph, 1.5, 1.5); }
    ctx.restore();
  });
}

// ── Rugs ─────────────────────────────────────────────────────
export function makeRugTexture(style) {
  return canvasTexture(512, 512, (ctx, w, h) => {
    const c = w / 2;
    if (style === 'sunset') {
      // orange gradient rings, retro 70s
      const g = ctx.createRadialGradient(c, c, 0, c, c, c);
      g.addColorStop(0, '#ffd36e'); g.addColorStop(0.45, '#f7943c'); g.addColorStop(0.8, '#e2582b'); g.addColorStop(1, '#b8401f');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,240,210,0.35)'; ctx.lineWidth = 6;
      for (const rr of [0.3, 0.55, 0.78, 0.93]) { ctx.beginPath(); ctx.arc(c, c, c * rr, 0, Math.PI * 2); ctx.stroke(); }
    } else if (style === 'hearts') {
      ctx.fillStyle = '#ffd1e3'; ctx.fillRect(0, 0, w, h);
      for (let y = 30; y < h; y += 64) for (let x = (y / 64) % 2 ? 30 : 62; x < w; x += 64) { heartPath(ctx, x, y, 14); ctx.fillStyle = '#ff7eb6'; ctx.fill(); }
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(c, c, c - 14, 0, Math.PI * 2); ctx.stroke();
    } else if (style === 'checker' || style === 'checkerPink') {
      const [a, b] = style === 'checker' ? ['#151515', '#f2f2f2'] : ['#ff8fc8', '#ffffff'];
      const n = 10, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { ctx.fillStyle = (i + j) % 2 ? a : b; ctx.fillRect(i * s, j * s, s, s); }
    } else if (style === 'persian') {
      ctx.fillStyle = '#7a1f2b'; ctx.fillRect(0, 0, w, h);
      for (const [rr, col] of [[0.95, '#1d2a44'], [0.85, '#c9a45c'], [0.8, '#7a1f2b'], [0.45, '#1d2a44'], [0.38, '#c9a45c'], [0.2, '#7a1f2b']]) circle(ctx, c, c, c * rr, col);
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; drawMotif(ctx, 'leaf', c + Math.cos(a) * c * 0.62, c + Math.sin(a) * c * 0.62, 20, '#c9a45c', '#7a1f2b'); }
      drawMotif(ctx, 'daisy', c, c, 40, '#e8d3a8', '#c9a45c');
    } else if (style === 'stripes') {
      const cols = ['#f4e9d8', '#3d8fb3', '#f4e9d8', '#ee8a63'];
      for (let i = 0; i < 16; i++) { ctx.fillStyle = cols[i % 4]; ctx.fillRect(0, i * (h / 16), w, h / 16 + 1); }
    }
  });
}

// ── Soft glow circle (sunset lamp projection, etc.) ──────────
export function makeGlowTexture(stops) {
  return canvasTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    stops.forEach(([t, c]) => g.addColorStop(t, c));
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
}

// ── Name label that wraps around a pet bowl ─────────────────
export function makeLabelTexture(label, bg = '#ff7eb6', fg = '#ffffff') {
  const tex = canvasTexture(1024, 96, (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = fg;
    const str = label.toUpperCase();
    for (let i = 0; i < 3; i++) {
      ctx.font = `700 56px ${FONT}`;
      ctx.fillText(str, w * (i + 0.5) / 3, h / 2 + 2);
      heartPath(ctx, w * (i + 1) / 3, h / 2, 12); ctx.fill();
    }
  });
  return tex;
}

// One butterfly wing (the other side is the same texture, mirrored)
export function makeWingTexture(color, accent) {
  return canvasTexture(128, 128, (ctx) => {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(70, 46, 54, 38, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(52, 94, 34, 28, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(80, 40, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(52, 96, 8, 0, Math.PI * 2); ctx.fill();
  });
}

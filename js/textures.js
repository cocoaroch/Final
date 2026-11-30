// Procedural textures drawn on <canvas> — no image files needed.
import * as THREE from 'three';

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

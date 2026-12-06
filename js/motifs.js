// Little shapes drawn on <canvas> for posters: drawMotif(ctx, 'heart', x, y, size, color, accent)
// Every motif fits roughly inside a circle of radius `s` around (x, y).

function starPath(ctx, x, y, spikes, outer, inner) {
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI / spikes) * i - Math.PI / 2;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath();
}
const dot = (ctx, x, y, r, c) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); };
const oval = (ctx, x, y, rx, ry, rot, c) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); };

export function heartPath(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.8);
  ctx.bezierCurveTo(x - s * 1.25, y - s * 0.05, x - s * 0.62, y - s * 1.0, x, y - s * 0.38);
  ctx.bezierCurveTo(x + s * 0.62, y - s * 1.0, x + s * 1.25, y - s * 0.05, x, y + s * 0.8);
  ctx.closePath();
}

function flamePath(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x + s * 0.95, y - s * 0.05, x + s * 0.55, y + s * 0.6);
  ctx.quadraticCurveTo(x, y + s * 1.05, x - s * 0.55, y + s * 0.6);
  ctx.quadraticCurveTo(x - s * 0.95, y - s * 0.05, x, y - s);
  ctx.closePath();
}

function dropPath(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.bezierCurveTo(x + s * 0.2, y - s * 0.45, x + s * 0.6, y - s * 0.05, x + s * 0.6, y + s * 0.3);
  ctx.arc(x, y + s * 0.3, s * 0.6, 0, Math.PI);
  ctx.bezierCurveTo(x - s * 0.6, y - s * 0.05, x - s * 0.2, y - s * 0.45, x, y - s);
  ctx.closePath();
}

const DRAW = {
  star(ctx, x, y, s, c) { starPath(ctx, x, y, 5, s, s * 0.45); ctx.fillStyle = c; ctx.fill(); },
  sparkle(ctx, x, y, s, c, a) {
    starPath(ctx, x, y, 4, s, s * 0.22); ctx.fillStyle = c; ctx.fill();
    starPath(ctx, x + s * 0.8, y - s * 0.7, 4, s * 0.3, s * 0.07); ctx.fillStyle = a; ctx.fill();
  },
  heart(ctx, x, y, s, c) { heartPath(ctx, x, y, s); ctx.fillStyle = c; ctx.fill(); },
  moon(ctx, x, y, s, c) {
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.clip();
    ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2);
    ctx.arc(x + s * 0.45, y - s * 0.25, s * 0.85, 0, Math.PI * 2, true); // carve the bite
    ctx.fillStyle = c; ctx.fill('evenodd');
    ctx.restore();
  },
  butterfly(ctx, x, y, s, c, a) {
    for (const side of [-1, 1]) {
      oval(ctx, x + side * s * 0.48, y - s * 0.3, s * 0.5, s * 0.36, side * 0.55, c);
      oval(ctx, x + side * s * 0.36, y + s * 0.32, s * 0.33, s * 0.27, -side * 0.45, c);
      dot(ctx, x + side * s * 0.55, y - s * 0.35, s * 0.12, a);
      dot(ctx, x + side * s * 0.36, y + s * 0.34, s * 0.07, a);
    }
    oval(ctx, x, y, s * 0.08, s * 0.55, 0, a);
    ctx.strokeStyle = a; ctx.lineWidth = Math.max(1.5, s * 0.04);
    for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, y - s * 0.45); ctx.quadraticCurveTo(x + side * s * 0.1, y - s * 0.9, x + side * s * 0.3, y - s * 0.95); ctx.stroke(); }
  },
  flame(ctx, x, y, s, c, a) {
    flamePath(ctx, x, y, s); ctx.fillStyle = c; ctx.fill();
    flamePath(ctx, x, y + s * 0.3, s * 0.55); ctx.fillStyle = a; ctx.fill();
  },
  rain(ctx, x, y, s, c) {
    ctx.fillStyle = c;
    [[0, 0, 0.55], [-0.6, -0.45, 0.35], [0.6, -0.35, 0.4], [-0.45, 0.55, 0.3], [0.55, 0.6, 0.28]]
      .forEach(([dx, dy, r]) => { dropPath(ctx, x + dx * s, y + dy * s, s * r); ctx.fill(); });
  },
  vinyl(ctx, x, y, s, c, a) {
    dot(ctx, x, y, s, '#111');
    ctx.strokeStyle = 'rgba(255,255,255,0.13)'; ctx.lineWidth = 1.2;
    for (let r = s * 0.45; r < s * 0.95; r += s * 0.08) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); }
    dot(ctx, x, y, s * 0.33, c);
    dot(ctx, x, y, s * 0.05, a);
  },
  crown(ctx, x, y, s, c, a) {
    ctx.beginPath();
    ctx.moveTo(x - s, y + s * 0.5); ctx.lineTo(x - s, y - s * 0.45); ctx.lineTo(x - s * 0.5, y + s * 0.05);
    ctx.lineTo(x, y - s * 0.65); ctx.lineTo(x + s * 0.5, y + s * 0.05); ctx.lineTo(x + s, y - s * 0.45);
    ctx.lineTo(x + s, y + s * 0.5); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    for (const [dx, dy] of [[-1, -0.45], [0, -0.65], [1, -0.45]]) dot(ctx, x + dx * s, y + dy * s, s * 0.12, a);
    for (const dx of [-0.5, 0, 0.5]) dot(ctx, x + dx * s, y + s * 0.28, s * 0.09, a);
  },
  cherry(ctx, x, y, s, c, a) {
    ctx.strokeStyle = a; ctx.lineWidth = Math.max(2, s * 0.07);
    ctx.beginPath(); ctx.moveTo(x - s * 0.45, y + s * 0.25); ctx.quadraticCurveTo(x - s * 0.2, y - s * 0.5, x + s * 0.1, y - s * 0.85); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + s * 0.45, y + s * 0.35); ctx.quadraticCurveTo(x + s * 0.35, y - s * 0.4, x + s * 0.1, y - s * 0.85); ctx.stroke();
    oval(ctx, x + s * 0.4, y - s * 0.8, s * 0.35, s * 0.15, -0.5, a);
    dot(ctx, x - s * 0.45, y + s * 0.5, s * 0.4, c);
    dot(ctx, x + s * 0.45, y + s * 0.6, s * 0.4, c);
    dot(ctx, x - s * 0.58, y + s * 0.38, s * 0.09, 'rgba(255,255,255,0.7)');
  },
  wave(ctx, x, y, s, c) {
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.16; ctx.lineCap = 'round';
    for (const dy of [-0.5, 0, 0.5]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const u = i / 24, px = x - s + u * 2 * s, py = y + dy * s + Math.sin(u * Math.PI * 3) * s * 0.15;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.stroke();
    }
  },
  daisy(ctx, x, y, s, c, a) {
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2;
      oval(ctx, x + Math.cos(ang) * s * 0.55, y + Math.sin(ang) * s * 0.55, s * 0.42, s * 0.17, ang, c);
    }
    dot(ctx, x, y, s * 0.3, a);
  },
  eye(ctx, x, y, s, c, a) {
    ctx.beginPath(); ctx.moveTo(x - s, y);
    ctx.quadraticCurveTo(x, y - s * 0.95, x + s, y); ctx.quadraticCurveTo(x, y + s * 0.95, x - s, y);
    ctx.fillStyle = c; ctx.fill();
    dot(ctx, x, y, s * 0.38, a); dot(ctx, x, y, s * 0.17, '#111'); dot(ctx, x + s * 0.1, y - s * 0.1, s * 0.06, '#fff');
  },
  note(ctx, x, y, s, c) {
    ctx.fillStyle = c;
    oval(ctx, x - s * 0.5, y + s * 0.6, s * 0.3, s * 0.22, -0.4, c);
    oval(ctx, x + s * 0.5, y + s * 0.45, s * 0.3, s * 0.22, -0.4, c);
    ctx.fillRect(x - s * 0.24, y - s * 0.75, s * 0.1, s * 1.35);
    ctx.fillRect(x + s * 0.76, y - s * 0.9, s * 0.1, s * 1.35);
    ctx.beginPath(); ctx.moveTo(x - s * 0.24, y - s * 0.75); ctx.lineTo(x + s * 0.86, y - s * 0.9);
    ctx.lineTo(x + s * 0.86, y - s * 0.62); ctx.lineTo(x - s * 0.24, y - s * 0.47); ctx.fill();
  },
  diamond(ctx, x, y, s, c, a) {
    ctx.beginPath();
    ctx.moveTo(x - s * 0.6, y - s * 0.5); ctx.lineTo(x + s * 0.6, y - s * 0.5); ctx.lineTo(x + s, y - s * 0.1);
    ctx.lineTo(x, y + s); ctx.lineTo(x - s, y - s * 0.1); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
    ctx.strokeStyle = a; ctx.lineWidth = Math.max(1.5, s * 0.05); ctx.globalAlpha *= 0.6;
    ctx.beginPath();
    ctx.moveTo(x - s, y - s * 0.1); ctx.lineTo(x + s, y - s * 0.1);
    ctx.moveTo(x - s * 0.6, y - s * 0.5); ctx.lineTo(x - s * 0.25, y - s * 0.1); ctx.lineTo(x, y + s);
    ctx.moveTo(x + s * 0.6, y - s * 0.5); ctx.lineTo(x + s * 0.25, y - s * 0.1); ctx.lineTo(x, y + s);
    ctx.moveTo(x - s * 0.25, y - s * 0.1); ctx.lineTo(x, y - s * 0.5); ctx.lineTo(x + s * 0.25, y - s * 0.1);
    ctx.stroke(); ctx.globalAlpha /= 0.6;
  },
  sun(ctx, x, y, s, c, a) {
    ctx.fillStyle = a;
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(ang - 0.13) * s * 0.62, y + Math.sin(ang - 0.13) * s * 0.62);
      ctx.lineTo(x + Math.cos(ang) * s, y + Math.sin(ang) * s);
      ctx.lineTo(x + Math.cos(ang + 0.13) * s * 0.62, y + Math.sin(ang + 0.13) * s * 0.62);
      ctx.fill();
    }
    dot(ctx, x, y, s * 0.55, c);
  },
  cloud(ctx, x, y, s, c) {
    for (const [dx, dy, r] of [[-0.55, 0.15, 0.4], [0, -0.15, 0.55], [0.55, 0.1, 0.42], [0, 0.25, 0.45]]) dot(ctx, x + dx * s, y + dy * s, r * s, c);
  },
  bolt(ctx, x, y, s, c) {
    ctx.beginPath();
    ctx.moveTo(x + s * 0.2, y - s); ctx.lineTo(x - s * 0.55, y + s * 0.1); ctx.lineTo(x - s * 0.02, y + s * 0.1);
    ctx.lineTo(x - s * 0.25, y + s); ctx.lineTo(x + s * 0.55, y - s * 0.15); ctx.lineTo(x + s * 0.02, y - s * 0.15);
    ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  },
  planet(ctx, x, y, s, c, a) {
    dot(ctx, x, y, s * 0.6, c);
    ctx.strokeStyle = a; ctx.lineWidth = s * 0.1;
    ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.25, -0.35, 0, Math.PI * 2); ctx.stroke();
  },
  mic(ctx, x, y, s, c, a) {
    ctx.fillStyle = a; ctx.fillRect(x - s * 0.1, y, s * 0.2, s);
    dot(ctx, x, y - s * 0.3, s * 0.45, c);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.5;
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x - s * 0.4, y - s * 0.3 + i * s * 0.12); ctx.lineTo(x + s * 0.4, y - s * 0.3 + i * s * 0.12); ctx.stroke(); }
  },
  leaf(ctx, x, y, s, c, a) {
    oval(ctx, x, y, s * 0.45, s, 0.5, c);
    ctx.strokeStyle = a; ctx.lineWidth = Math.max(1.5, s * 0.05);
    ctx.beginPath(); ctx.moveTo(x - s * 0.5, y + s * 0.85); ctx.lineTo(x + s * 0.45, y - s * 0.85); ctx.stroke();
  },
  bow(ctx, x, y, s, c, a) {
    ctx.fillStyle = c;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + side * s * 0.5, y - s * 0.9, x + side * s * 1.1, y - s * 0.6, x + side * s * 0.95, y);
      ctx.bezierCurveTo(x + side * s * 1.1, y + s * 0.5, x + side * s * 0.5, y + s * 0.4, x, y); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + side * s * 0.55, y + s); ctx.lineTo(x + side * s * 0.25, y + s * 0.95); ctx.closePath(); ctx.fill();
    }
    dot(ctx, x, y, s * 0.2, a);
  },
  disco(ctx, x, y, s, c, a) {
    dot(ctx, x, y, s, c);
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.clip();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.5;
    for (let i = -6; i <= 6; i++) {
      ctx.beginPath(); ctx.moveTo(x - s, y + i * s / 6); ctx.lineTo(x + s, y + i * s / 6); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x, y, Math.abs(i) * s / 6, s, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    starPath(ctx, x - s * 0.4, y - s * 0.4, 4, s * 0.35, s * 0.07); ctx.fillStyle = a; ctx.fill();
  },
  rose(ctx, x, y, s, c, a) {
    oval(ctx, x - s * 0.6, y + s * 0.75, s * 0.4, s * 0.17, 0.5, a);
    oval(ctx, x + s * 0.6, y + s * 0.75, s * 0.4, s * 0.17, -0.5, a);
    dot(ctx, x, y, s * 0.75, c);
    ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = Math.max(1.5, s * 0.06); ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(x + (i % 2 ? 1 : -1) * s * 0.06, y, s * (0.18 + i * 0.14), i * 1.7, i * 1.7 + 3.6); ctx.stroke();
    }
  },
};

export const MOTIF_NAMES = Object.keys(DRAW);

export function drawMotif(ctx, kind, x, y, s, color, accent = '#ffffff') {
  ctx.save();
  (DRAW[kind] || DRAW.star)(ctx, x, y, s, color, accent);
  ctx.restore();
}

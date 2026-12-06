// ─────────────────────────────────────────────────────────────
//  DECOR
//  Every item is a function that builds a THREE.Group and returns
//  { group, update?(time) }. The name is what you use in quiz-data.js.
//  Room layout (top view): bed in the back-left corner, desk under the
//  window on the back wall, open sides face the camera.
// ─────────────────────────────────────────────────────────────
import * as THREE from 'three';
import {
  makePaintingTexture, makeScreenTexture, rng,
  makeArtistPosterTexture, makePhotoTexture, makeGlowTexture, makeWingTexture,
} from './textures.js';
import { heartPath } from './motifs.js';

const DESK_TOP = 1.35;
const UP = new THREE.Vector3(0, 1, 0);

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt, rb, h, s = 24) => new THREE.CylinderGeometry(rt, rb, h, s);
const sph = (r, w = 20, h = 14) => new THREE.SphereGeometry(r, w, h);
const cone = (r, h, s = 12) => new THREE.ConeGeometry(r, h, s);

function m(geo, mat, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, mat);
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  return o;
}

// A cylinder stretched between two points (legs, strings, etc.)
function rod(from, to, radius, mat) {
  const dir = new THREE.Vector3().subVectors(to, from);
  const r = m(cyl(radius, radius, dir.length(), 8), mat);
  r.position.copy(from).addScaledVector(dir, 0.5);
  r.quaternion.setFromUnitVectors(UP, dir.normalize());
  return r;
}

function pottedPlant(s) {
  const p = new THREE.Group();
  p.add(m(cyl(0.28 * s, 0.21 * s, 0.5 * s), std('#c46a4a'), 0, 0.25 * s, 0));
  p.add(m(cyl(0.26 * s, 0.26 * s, 0.02, 20), std('#3b2a20'), 0, 0.5 * s, 0));
  const leaves = new THREE.Group();
  leaves.position.y = 0.5 * s;
  const greens = [std('#4f8a4b'), std('#6fae5f')];
  for (let i = 0; i < 8; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.y = (i / 8) * Math.PI * 2;
    const leaf = m(sph(0.2 * s, 10, 8), greens[i % 2], 0.17 * s, 0.32 * s, 0);
    leaf.scale.set(0.55, 1.7, 0.3);
    leaf.rotation.z = -0.65;
    pivot.add(leaf);
    leaves.add(pivot);
  }
  const center = m(sph(0.2 * s, 10, 8), greens[0], 0, 0.45 * s, 0);
  center.scale.set(0.5, 1.9, 0.5);
  leaves.add(center);
  p.add(leaves);
  p.userData.leaves = leaves;
  return p;
}

function speaker() {
  const s = new THREE.Group();
  s.add(m(box(0.5, 1.1, 0.45), std('#1f1f24'), 0, 0.55, 0));
  const woofer = m(cyl(0.17, 0.17, 0.03, 24), std('#444', { roughness: 0.5 }), 0, 0.4, 0.23);
  woofer.rotation.x = Math.PI / 2;
  const tweeter = m(cyl(0.07, 0.07, 0.03, 20), std('#555', { roughness: 0.5 }), 0, 0.82, 0.23);
  tweeter.rotation.x = Math.PI / 2;
  s.add(woofer, tweeter);
  s.userData.woofer = woofer;
  return s;
}

export const DECOR = {
  discoBall() {
    const g = new THREE.Group();
    g.position.set(0.9, 3.4, 0.7);
    const ball = m(new THREE.IcosahedronGeometry(0.42, 2),
      std('#dcdce6', { metalness: 0.75, roughness: 0.18, flatShading: true, emissive: '#2a2a3a' }));
    const string = rod(new THREE.Vector3(0, 0.4, 0), new THREE.Vector3(0, 1.6, 0), 0.012, std('#999'));
    const light = new THREE.PointLight('#ff66cc', 4, 9, 1);
    light.position.set(0, -0.7, 0);
    g.add(ball, string, light);
    return {
      group: g,
      update(t) {
        ball.rotation.y = t * 0.8;
        light.color.setHSL((t * 0.15) % 1, 0.9, 0.6);
      },
    };
  },

  plants() {
    const g = new THREE.Group();
    const big = pottedPlant(1);
    big.position.set(3.35, 0, -3.35);
    const small = pottedPlant(0.45);
    small.position.set(2.5, DESK_TOP, -3.72);
    g.add(big, small);
    return {
      group: g,
      update(t) {
        big.userData.leaves.rotation.z = Math.sin(t * 0.8) * 0.03;
        small.userData.leaves.rotation.x = Math.sin(t * 1.1) * 0.04;
      },
    };
  },

  fairyLights() {
    const g = new THREE.Group();
    const bulbs = [];
    const colors = ['#ffd27a', '#ff9ecb', '#9fe3ff', '#c6ff9e'];
    const wire = new THREE.LineBasicMaterial({ color: '#3a3a3a' });
    const sag = (u) => 4.15 - 0.3 * Math.abs(Math.sin(u * Math.PI * 4));
    const runs = [
      (u) => new THREE.Vector3(-3.9 + 7.8 * u, sag(u), -3.86), // back wall
      (u) => new THREE.Vector3(-3.86, sag(u), -3.9 + 7.8 * u), // left wall
    ];
    for (const fn of runs) {
      const pts = [];
      for (let i = 0; i <= 64; i++) pts.push(fn(i / 64));
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wire));
      pts.forEach((p, i) => {
        if (i % 3) return;
        const b = new THREE.Mesh(sph(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: colors[bulbs.length % colors.length] }));
        b.position.copy(p).y -= 0.05;
        g.add(b);
        bulbs.push(b);
      });
    }
    const glow = new THREE.PointLight('#ffcf8a', 2, 9, 1);
    glow.position.set(-3, 3.7, -3);
    g.add(glow);
    return {
      group: g,
      update(t) { bulbs.forEach((b, i) => b.scale.setScalar(0.8 + 0.35 * Math.sin(t * 3 + i))); },
    };
  },

  turntable() {
    const g = new THREE.Group();
    g.position.set(0.95, DESK_TOP, -3.35);
    g.add(m(box(0.7, 0.12, 0.55), std('#3b2f2a', { roughness: 0.5 }), 0, 0.06, 0));
    const disc = new THREE.Group();
    disc.position.set(-0.05, 0.13, 0);
    disc.add(m(cyl(0.23, 0.23, 0.02, 32), std('#111', { roughness: 0.35 })));
    disc.add(m(cyl(0.07, 0.07, 0.022, 20), std('#e4572e')));
    const arm = m(box(0.03, 0.03, 0.32), std('#c9c9c9', { metalness: 0.6, roughness: 0.3 }), 0.25, 0.16, 0.02);
    arm.rotation.y = 0.4;
    g.add(disc, arm);
    return { group: g, update(t) { disc.rotation.y = t * 3.5; } };
  },

  books() {
    const g = new THREE.Group();
    g.position.set(-3.68, 0, 2.6);
    const wood = std('#8b6b4a', { roughness: 0.7 });
    g.add(m(box(0.04, 2.2, 1.5), wood, -0.255, 1.1, 0));
    g.add(m(box(0.55, 2.2, 0.06), wood, 0, 1.1, -0.72), m(box(0.55, 2.2, 0.06), wood, 0, 1.1, 0.72));
    for (const y of [0.03, 0.75, 1.5, 2.2]) g.add(m(box(0.55, 0.05, 1.5), wood, 0, y, 0));
    const r = rng(7);
    const palette = ['#c0392b', '#2e86de', '#f1c40f', '#27ae60', '#8e44ad', '#e67e22', '#34495e', '#e84393'];
    for (const sy of [0.055, 0.775, 1.525]) {
      let z = -0.68;
      while (z < 0.55) {
        const bw = 0.06 + r() * 0.07, bh = 0.38 + r() * 0.22;
        const book = m(box(0.38, bh, bw), std(palette[Math.floor(r() * palette.length)]), 0.02, sy + bh / 2, z + bw / 2);
        g.add(book);
        z += bw + 0.006;
      }
    }
    return { group: g };
  },

  guitar() {
    const outer = new THREE.Group();
    outer.position.set(-3.6, 0, 0.45);
    outer.rotation.z = 0.17; // lean against the wall
    const g = new THREE.Group();
    g.rotation.y = Math.PI / 2; // face into the room
    outer.add(g);
    const body = std('#c8843a', { roughness: 0.45 });
    const dark = std('#2b1d14', { roughness: 0.6 });
    const lower = m(cyl(0.32, 0.32, 0.12, 32), body, 0, 0.34, 0);
    const upper = m(cyl(0.25, 0.25, 0.12, 32), body, 0, 0.76, 0);
    const hole = m(cyl(0.08, 0.08, 0.01, 20), dark, 0, 0.6, 0.062);
    [lower, upper, hole].forEach((p) => (p.rotation.x = Math.PI / 2));
    g.add(lower, upper, hole,
      m(box(0.16, 0.03, 0.02), dark, 0, 0.27, 0.065),
      m(box(0.08, 0.8, 0.05), dark, 0, 1.38, 0.02),
      m(box(0.13, 0.2, 0.05), dark, 0, 1.86, 0.02));
    return { group: outer };
  },

  gaming() {
    const g = new THREE.Group();
    g.position.set(1.6, DESK_TOP, -3.6);
    const black = std('#151518', { roughness: 0.5 });
    g.add(m(box(0.35, 0.03, 0.2), black, 0, 0.015, 0), m(box(0.08, 0.32, 0.06), black, 0, 0.17, -0.02));
    const screen = new THREE.Group();
    screen.position.y = 0.6;
    screen.add(m(box(1.15, 0.65, 0.05), black));
    const display = new THREE.Mesh(new THREE.PlaneGeometry(1.07, 0.57), new THREE.MeshBasicMaterial({ map: makeScreenTexture() }));
    display.position.z = 0.027;
    screen.add(display);
    g.add(screen);
    g.add(m(box(0.6, 0.04, 0.2), black, 0, 0.02, 0.42), m(box(0.08, 0.03, 0.12), black, 0.45, 0.015, 0.42));
    const strip = new THREE.Mesh(box(2.1, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: '#ff00ff' }));
    strip.position.set(0, -0.06, 0.66);
    const glow = new THREE.PointLight('#7b5cff', 2.5, 6, 1);
    glow.position.set(0, 0.6, 0.6);
    g.add(strip, glow);
    return {
      group: g,
      update(t) {
        strip.material.color.setHSL((t * 0.2) % 1, 1, 0.55);
        glow.color.copy(strip.material.color);
      },
    };
  },

  telescope() {
    const g = new THREE.Group();
    g.position.set(3.05, 0, -2.4);
    const metal = std('#3a3a40', { metalness: 0.5, roughness: 0.4 });
    const apex = new THREE.Vector3(0, 1.2, 0);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      g.add(rod(new THREE.Vector3(Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42), apex, 0.025, metal));
    }
    const tube = new THREE.Group();
    tube.position.copy(apex).y += 0.08;
    tube.rotation.set(-1.0, 0.35, 0);
    tube.add(m(cyl(0.09, 0.13, 1.2, 24), std('#2d3a6b', { metalness: 0.3, roughness: 0.4 })));
    tube.add(m(cyl(0.04, 0.04, 0.2, 12), metal, 0, -0.68, 0));
    g.add(tube);
    return { group: g };
  },

  beanbag() {
    const g = new THREE.Group();
    g.position.set(1.9, 0, 2.5);
    const bag = m(sph(0.75, 28, 18), std('#e07a5f', { roughness: 1 }), 0, 0.42, 0);
    bag.scale.set(1, 0.6, 1);
    const dent = m(sph(0.4, 16, 12), std('#d06c52', { roughness: 1 }), -0.1, 0.72, -0.1);
    dent.scale.set(1, 0.3, 1);
    g.add(bag, dent);
    return { group: g };
  },

  lavaLamp() {
    const g = new THREE.Group();
    g.position.set(2.35, DESK_TOP, -3.2);
    const metal = std('#c0c0c8', { metalness: 0.7, roughness: 0.3 });
    g.add(m(cyl(0.09, 0.13, 0.18, 20), metal, 0, 0.09, 0));
    const glass = m(new THREE.CapsuleGeometry(0.085, 0.3, 6, 16),
      new THREE.MeshStandardMaterial({ color: '#ff4d6d', emissive: '#ff4d6d', emissiveIntensity: 0.6, transparent: true, opacity: 0.7, roughness: 0.2 }),
      0, 0.42, 0);
    g.add(glass, m(cyl(0.05, 0.08, 0.1, 20), metal, 0, 0.66, 0));
    const blobs = [0, 1, 2].map((i) => {
      const b = new THREE.Mesh(sph(0.035 + i * 0.008, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffd166' }));
      g.add(b);
      return b;
    });
    const light = new THREE.PointLight('#ff4d6d', 1.5, 4, 1);
    light.position.y = 0.45;
    g.add(light);
    return {
      group: g,
      update(t) { blobs.forEach((b, i) => b.position.set(Math.sin(t + i) * 0.02, 0.42 + Math.sin(t * 0.7 + i * 2.1) * 0.15, 0)); },
    };
  },

  easel() {
    const g = new THREE.Group();
    g.position.set(3.0, 0, 0.9);
    g.rotation.y = 0.6;
    const wood = std('#b48a5a', { roughness: 0.7 });
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    g.add(rod(V(-0.38, 0, 0.18), V(-0.05, 1.95, 0), 0.025, wood));
    g.add(rod(V(0.38, 0, 0.18), V(0.05, 1.95, 0), 0.025, wood));
    g.add(rod(V(0, 0, -0.5), V(0, 1.85, -0.03), 0.025, wood));
    g.add(m(box(0.95, 0.04, 0.12), wood, 0, 0.93, 0.13));
    const canvas = m(box(0.9, 0.7, 0.03), std('#fafafa'), 0, 1.3, 0.1);
    canvas.rotation.x = -0.08;
    const art = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.64), new THREE.MeshStandardMaterial({ map: makePaintingTexture(), roughness: 0.9 }));
    art.position.z = 0.017;
    canvas.add(art);
    g.add(canvas);
    return { group: g };
  },

  cat() {
    const g = new THREE.Group();
    g.position.set(-2.25, 0.93, -0.95);
    g.rotation.y = 0.6;
    const fur = std('#f0a04b', { roughness: 1 });
    const body = m(sph(0.32), fur, 0, 0.18, 0);
    body.scale.set(1.25, 0.7, 0.9);
    const head = m(sph(0.19), fur, 0.36, 0.17, 0.12);
    for (const side of [-1, 1]) {
      const ear = m(new THREE.ConeGeometry(0.07, 0.14, 4), fur, -0.02, 0.17, side * 0.09);
      ear.rotation.x = side * 0.25;
      head.add(ear);
    }
    const tail = m(new THREE.TorusGeometry(0.33, 0.05, 8, 20, Math.PI * 0.9), fur, 0, 0.06, 0);
    tail.rotation.x = Math.PI / 2;
    tail.rotation.z = 0.4;
    g.add(body, head, tail);
    return {
      group: g,
      update(t) { body.scale.y = 0.7 + Math.sin(t * 2) * 0.025; }, // zzz
    };
  },

  speakers() {
    const g = new THREE.Group();
    const a = speaker();
    a.position.set(0.05, 0, -3.6);
    const b = speaker();
    b.position.set(3.45, 0, -1.2);
    b.rotation.y = -Math.PI / 2;
    g.add(a, b);
    const woofers = [a.userData.woofer, b.userData.woofer];
    return {
      group: g,
      update(t) {
        const beat = 1 + Math.max(0, Math.sin(t * 9)) * 0.08;
        woofers.forEach((w) => w.scale.set(beat, 1, beat));
      },
    };
  },

  // ── Artsy pack ────────────────────────────────────────────
  // Film photos of all different sizes, taped above the bed
  photoWall() {
    const g = new THREE.Group();
    g.position.set(-2.62, 0, -3.985);
    const r = rng(2024);
    const tape = new THREE.MeshStandardMaterial({ color: '#f3e6c4', transparent: true, opacity: 0.8, roughness: 1 });
    const cols = [-0.95, -0.32, 0.32, 0.95];
    const rows = [3.58, 2.98, 2.4];
    let seed = 1;
    rows.forEach((y, ri) => cols.forEach((x, ci) => {
      if (ri === 2 && (ci === 0 || ci === 3) && r() < 0.5) return; // leave a few gaps
      const pw = 0.3 + r() * 0.22, ph = 0.28 + r() * 0.24;
      const polaroid = r() < 0.35;
      const photo = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshStandardMaterial({ map: makePhotoTexture(seed++, pw / ph, polaroid), roughness: 0.75 }));
      photo.position.set(x + (r() - 0.5) * 0.12, y + (r() - 0.5) * 0.1, 0.004 + seed * 0.0004);
      photo.rotation.z = (r() - 0.5) * 0.18;
      photo.receiveShadow = true;
      const t1 = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.045), tape);
      t1.position.set(0, ph / 2, 0.002);
      t1.rotation.z = (r() - 0.5) * 0.5;
      photo.add(t1);
      if (r() < 0.4) { const t2 = t1.clone(); t2.position.y = -ph / 2; t2.rotation.z = (r() - 0.5) * 0.6; photo.add(t2); }
      g.add(photo);
    }));
    return { group: g };
  },

  // Mid-century style shelf with records, books, a plant and a candle
  vintageShelf() {
    const g = new THREE.Group();
    g.position.set(-3.72, 0, 2.9);
    const wood = std('#6b4426', { roughness: 0.55 });
    const W = 1.45, D = 0.5, H = 1.32;
    for (const z of [-W / 2 + 0.08, W / 2 - 0.08]) for (const x of [-0.17, 0.17]) {
      const leg = m(cyl(0.025, 0.018, 0.22, 8), wood, x, 0.11, z);
      leg.rotation.x = z > 0 ? 0.12 : -0.12;
      g.add(leg);
    }
    g.add(m(box(D, 0.04, W), wood, 0, 0.22, 0), m(box(D, 0.04, W), wood, 0, H, 0));
    g.add(m(box(D, H - 0.22, 0.04), wood, 0, (H + 0.22) / 2, -W / 2 + 0.02), m(box(D, H - 0.22, 0.04), wood, 0, (H + 0.22) / 2, W / 2 - 0.02));
    g.add(m(box(0.03, H - 0.22, W), wood, -D / 2 + 0.015, (H + 0.22) / 2, 0));
    g.add(m(box(D, 0.035, W - 0.06), wood, 0, 0.6, 0), m(box(D, 0.035, W - 0.06), wood, 0, 0.97, 0));
    const r = rng(77);
    // records (bottom shelf)
    const sleeves = ['#e85d3f', '#2f6fd6', '#f2c14e', '#1d1d22', '#6aa84f', '#c77dff', '#f4a261', '#264653'];
    for (let i = 0; i < 12; i++) g.add(m(box(0.34, 0.33, 0.012), std(sleeves[i % sleeves.length]), 0.02, 0.41, -0.6 + i * 0.03));
    const rec = m(cyl(0.16, 0.16, 0.01, 28), std('#111', { roughness: 0.3 }), 0.02, 0.4, 0.35);
    rec.rotation.x = Math.PI / 2;
    rec.rotation.z = 0.15;
    g.add(rec);
    // books (middle shelf), one leaning
    const bookCols = ['#a4472b', '#e9c46a', '#2a9d8f', '#e76f51', '#f4f1de', '#3d405b'];
    let z = -0.62;
    for (let i = 0; i < 9; i++) {
      const bw = 0.05 + r() * 0.05, bh = 0.22 + r() * 0.1;
      g.add(m(box(0.28, bh, bw), std(bookCols[i % bookCols.length]), 0, 0.62 + bh / 2, z + bw / 2));
      z += bw + 0.004;
    }
    const lean = m(box(0.28, 0.3, 0.06), std('#e07a5f'), 0, 0.77, z + 0.12);
    lean.rotation.x = -0.35;
    g.add(lean);
    const pot = m(cyl(0.09, 0.07, 0.14, 16), std('#e9d8c4'), 0, 0.69, 0.48);
    g.add(pot);
    for (let i = 0; i < 6; i++) {
      const leaf = m(sph(0.07, 8, 6), std('#5b8f4e'), Math.cos(i) * 0.05, 0.82 + (i % 2) * 0.05, 0.48 + Math.sin(i) * 0.06);
      leaf.scale.set(0.5, 1.4, 0.3); leaf.rotation.z = Math.cos(i) * 0.6; leaf.rotation.x = Math.sin(i) * 0.6;
      g.add(leaf);
    }
    // top shelf: ceramic vase + little framed photo + candle
    g.add(m(cyl(0.06, 0.09, 0.2, 16), std('#d98b5f', { roughness: 0.4 }), 0, 1.09, -0.45));
    const frame = m(box(0.04, 0.24, 0.19), std('#c9a45c', { metalness: 0.4, roughness: 0.4 }), -0.1, 1.11, -0.05);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.2), new THREE.MeshStandardMaterial({ map: makePhotoTexture(5, 0.75) }));
    pic.position.set(0.021, 0, 0); pic.rotation.y = Math.PI / 2;
    frame.add(pic); frame.rotation.z = -0.1;
    g.add(frame, m(cyl(0.045, 0.045, 0.12, 14), std('#f6ead6'), 0.05, 1.05, 0.25));
    const flame = new THREE.Mesh(cone(0.015, 0.045, 8), new THREE.MeshBasicMaterial({ color: '#ffbb55' }));
    flame.position.set(0.05, 1.135, 0.25);
    g.add(flame);
    return { group: g, update(t) { flame.scale.y = 1 + Math.sin(t * 13) * 0.15; } };
  },

  // Neon LED heart on the back wall
  heartNeon() {
    const g = new THREE.Group();
    g.position.set(3.38, 3.35, -3.94);
    const pts = [];
    for (let i = 0; i < 120; i++) {
      const t = (i / 120) * Math.PI * 2;
      pts.push(new THREE.Vector3(16 * Math.sin(t) ** 3, 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t), 0).multiplyScalar(0.02));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    const neon = new THREE.Mesh(new THREE.TubeGeometry(curve, 200, 0.022, 8, true), new THREE.MeshBasicMaterial({ color: '#ff3d8b' }));
    const glow = new THREE.Mesh(new THREE.TubeGeometry(curve, 120, 0.06, 8, true),
      new THREE.MeshBasicMaterial({ color: '#ff3d8b', transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }));
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({
      map: makeGlowTexture([[0, 'rgba(255,61,139,0.55)'], [0.5, 'rgba(255,61,139,0.15)'], [1, 'rgba(255,61,139,0)']]),
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    halo.position.z = -0.03;
    const light = new THREE.PointLight('#ff3d8b', 2.2, 4, 1.2);
    light.position.z = 0.4;
    g.add(halo, glow, neon, light);
    return { group: g, update(t) { const f = 0.9 + Math.sin(t * 2) * 0.1; light.intensity = 2.2 * f; glow.material.opacity = 0.18 * f; } };
  },

  // Sunset lamp on top of the vintage shelf, painting a glowing circle on the wall
  sunsetLamp() {
    const g = new THREE.Group();
    g.position.set(-3.62, 1.32, 3.25);
    const black = std('#1d1d22', { metalness: 0.4, roughness: 0.4 });
    g.add(m(cyl(0.08, 0.09, 0.03, 18), black, 0, 0.015, 0));
    g.add(m(cyl(0.012, 0.012, 0.4, 8), black, 0, 0.22, 0));
    const head = m(cyl(0.08, 0.08, 0.06, 20), black, 0, 0.43, 0);
    head.rotation.z = Math.PI / 2 + 0.55; // aim at the wall, up a bit
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), new THREE.MeshBasicMaterial({ color: '#ffb35c' }));
    lens.position.y = 0.031; lens.rotation.x = -Math.PI / 2;
    head.add(lens);
    g.add(head);
    const spot = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({
      map: makeGlowTexture([[0, 'rgba(255,214,120,0.95)'], [0.35, 'rgba(255,140,60,0.85)'], [0.62, 'rgba(255,80,110,0.45)'], [1, 'rgba(255,60,120,0)']]),
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    spot.position.set(-0.355, 1.35, -0.35);
    spot.rotation.y = Math.PI / 2;
    const light = new THREE.PointLight('#ff8a3d', 2.5, 4.5, 1.2);
    light.position.set(-0.1, 1.2, -0.35);
    g.add(spot, light);
    return { group: g };
  },

  // ── Coquette pack ─────────────────────────────────────────
  bows() {
    const g = new THREE.Group();
    const satin = std('#f7a8c0', { roughness: 0.35 });
    const makeBow = (x, y, z, ry, s = 1) => {
      const b = new THREE.Group();
      b.position.set(x, y, z); b.rotation.y = ry; b.scale.setScalar(s);
      for (const side of [-1, 1]) {
        const loop = m(cone(0.09, 0.2, 12), satin, side * 0.1, 0, 0);
        loop.rotation.z = side * Math.PI / 2;
        loop.scale.z = 0.4;
        const tail = m(box(0.05, 0.25, 0.015), satin, side * 0.05, -0.14, 0);
        tail.rotation.z = side * 0.3;
        b.add(loop, tail);
      }
      b.add(m(sph(0.045, 12, 10), satin));
      return b;
    };
    g.add(makeBow(-3.85, 1.55, -3.9, 0), makeBow(-1.45, 1.55, -3.9, 0), makeBow(-0.85, 1.33, -3.55, -0.3, 0.6));
    // heart-shaped pillow on the bed
    const shape = new THREE.Shape();
    shape.moveTo(0, -0.18);
    shape.bezierCurveTo(-0.28, 0.0, -0.14, 0.22, 0, 0.09);
    shape.bezierCurveTo(0.14, 0.22, 0.28, 0.0, 0, -0.18);
    const pillow = m(new THREE.ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 4, curveSegments: 16 }), std('#ff8fb8', { roughness: 1 }), -2.3, 1.12, -3.15);
    pillow.rotation.x = -0.35;
    pillow.scale.setScalar(1.3);
    g.add(pillow);
    return { group: g };
  },

  // ── Y2K pack ──────────────────────────────────────────────
  butterflies() {
    const g = new THREE.Group();
    const r = rng(9);
    const colors = [['#ff8fd8', '#ffe14d'], ['#9fd8ff', '#ff6fb5'], ['#c3a6ff', '#ffffff'], ['#ffd23f', '#ff5fa2'], ['#7cffcb', '#3a0ca3']];
    const flyers = [];
    const spots = [
      // back wall (x, y) between the bed and window, up high
      ...[[-0.3, 3.95], [0.35, 3.75], [-0.45, 2.55], [0.42, 2.75]].map(([x, y]) => ({ p: [x, y, -3.97], ry: 0 })),
      // left wall, near the front
      ...[[3.4, 3.9], [3.0, 3.55], [3.7, 3.25], [2.6, 4.05]].map(([z, y]) => ({ p: [-3.97, y, z], ry: Math.PI / 2 })),
    ];
    spots.forEach((sp, i) => {
      const [c, a] = colors[i % colors.length];
      const tex = makeWingTexture(c, a);
      const holder = new THREE.Group();
      holder.position.set(...sp.p);
      holder.rotation.set(0, sp.ry, (r() - 0.5) * 0.8);
      const s = 0.12 + r() * 0.08;
      const wings = [1, -1].map((side) => {
        const pivot = new THREE.Group();
        const wing = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, alphaTest: 0.1 }));
        wing.position.x = side * s / 2;
        wing.scale.x = side;
        pivot.add(wing);
        holder.add(pivot);
        return { pivot, side };
      });
      holder.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.008, s * 0.6, 3, 6), new THREE.MeshBasicMaterial({ color: '#2b2b2b' })));
      g.add(holder);
      flyers.push({ wings, phase: r() * 6 });
    });
    return { group: g, update(t) { flyers.forEach(({ wings, phase }) => { const a = 0.15 + Math.abs(Math.sin(t * 5 + phase)) * 0.9; wings.forEach(({ pivot, side }) => (pivot.rotation.y = side * a)); }); } };
  },

  // ── Cozy / academia / witchy ──────────────────────────────
  candles() {
    const g = new THREE.Group();
    g.position.set(0.95, 2.11, -3.86);
    const wax = std('#f6ead6', { roughness: 0.8 });
    const flames = [];
    [[-0.14, 0.14], [0, 0.22], [0.13, 0.17]].forEach(([x, h], i) => {
      g.add(m(cyl(0.04, 0.04, h, 14), wax, x, h / 2, 0));
      const f = new THREE.Mesh(cone(0.017, 0.05, 8), new THREE.MeshBasicMaterial({ color: '#ffc061' }));
      f.position.set(x, h + 0.03, 0);
      g.add(f);
      flames.push([f, i]);
    });
    const light = new THREE.PointLight('#ffa040', 1.6, 3.5, 1.3);
    light.position.set(0, 0.35, 0.2);
    g.add(light);
    return { group: g, update(t) { flames.forEach(([f, i]) => (f.scale.y = 1 + Math.sin(t * 14 + i * 2) * 0.18)); light.intensity = 1.5 + Math.sin(t * 17) * 0.15; } };
  },

  // ── Beachy ────────────────────────────────────────────────
  surfboard() {
    const g = new THREE.Group();
    g.position.set(1.6, 3.98, -3.93);
    const board = m(sph(1, 32, 16), std('#7fd1e8', { roughness: 0.35 }));
    board.scale.set(1.25, 0.24, 0.035);
    const stripe = m(box(2.0, 0.05, 0.01), std('#ff7f5c'), 0, 0, 0.035);
    const fin = m(cone(0.08, 0.14, 3), std('#ff7f5c'), -1.05, -0.04, 0.05);
    fin.rotation.x = Math.PI / 2;
    for (const x of [-0.7, 0.7]) g.add(m(box(0.06, 0.06, 0.12), std('#5a4030'), x, -0.24, 0));
    g.add(board, stripe, fin);
    return { group: g };
  },

  // ── Sporty ────────────────────────────────────────────────
  sportsGear() {
    const g = new THREE.Group();
    // mini hoop on the back wall
    const hoop = new THREE.Group();
    hoop.position.set(3.4, 2.45, -3.97);
    hoop.add(m(box(0.7, 0.48, 0.03), std('#ffffff', { roughness: 0.4 })));
    const sq = std('#e8412a');
    hoop.add(m(box(0.26, 0.025, 0.01), sq, 0, 0.0, 0.02), m(box(0.025, 0.18, 0.01), sq, -0.12, -0.08, 0.02), m(box(0.025, 0.18, 0.01), sq, 0.12, -0.08, 0.02));
    const rim = m(new THREE.TorusGeometry(0.15, 0.012, 8, 24), sq, 0, -0.2, 0.17);
    rim.rotation.x = Math.PI / 2;
    const net = new THREE.Mesh(cyl(0.15, 0.09, 0.2, 12, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true }));
    net.position.set(0, -0.3, 0.17);
    hoop.add(rim, net);
    g.add(hoop);
    // basketball
    const bball = m(sph(0.12, 24, 16), std('#e8762a', { roughness: 0.7 }), 3.0, 0.12, -1.35);
    const seam = std('#2b1a10');
    for (const rot of [[0, 0, 0], [Math.PI / 2, 0, 0], [0, 0, Math.PI / 2]]) {
      const ring = m(new THREE.TorusGeometry(0.121, 0.005, 6, 32), seam);
      ring.rotation.set(...rot);
      bball.add(ring);
    }
    // soccer ball
    const sball = m(new THREE.IcosahedronGeometry(0.11, 1), std('#ffffff', { flatShading: true, roughness: 0.6 }), 2.6, 0.11, -0.75);
    for (let i = 0; i < 6; i++) {
      const v = new THREE.Vector3(Math.cos(i * 1.7), Math.sin(i * 2.3), Math.cos(i * 0.9)).normalize().multiplyScalar(0.1);
      sball.add(m(sph(0.035, 6, 4), std('#1d1d22'), v.x, v.y, v.z));
    }
    g.add(bball, sball);
    return { group: g };
  },
};

// ── Artist poster wall: 3 fan posters on the left wall ───────
export function buildArtistWall(artist) {
  const g = new THREE.Group();
  const frameMat = std('#151515', { roughness: 0.6 });
  [[-0.55, 3.05], [0.62, 3.2], [1.79, 3.0]].forEach(([z, y], i) => {
    const p = new THREE.Group();
    p.position.set(-3.985, y, z);
    p.rotation.y = Math.PI / 2;
    p.rotation.z = (i - 1) * 0.02;
    const w = 0.92, h = 1.29;
    const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: makeArtistPosterTexture(artist, i), roughness: 0.8 }));
    art.position.z = 0.03;
    p.add(m(box(w + 0.06, h + 0.06, 0.025), frameMat, 0, 0, 0.0125), art);
    g.add(p);
  });
  return { group: g };
}

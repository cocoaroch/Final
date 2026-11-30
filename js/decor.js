// ─────────────────────────────────────────────────────────────
//  DECOR
//  Every item is a function that builds a THREE.Group and returns
//  { group, update?(time) }. The name is what you use in quiz-data.js.
//  Room layout (top view): bed in the back-left corner, desk under the
//  window on the back wall, open sides face the camera.
// ─────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { makePaintingTexture, makeScreenTexture, rng } from './textures.js';

const DESK_TOP = 1.35;
const UP = new THREE.Vector3(0, 1, 0);

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt, rb, h, s = 24) => new THREE.CylinderGeometry(rt, rb, h, s);
const sph = (r, w = 20, h = 14) => new THREE.SphereGeometry(r, w, h);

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
};

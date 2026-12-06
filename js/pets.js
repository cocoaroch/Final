// ─────────────────────────────────────────────────────────────
//  PETS
//  Type an animal (with a color and a name if you want):
//    "a black cat named Luna", "golden retriever", "axolotl and a frog"
//  → up to 2 animals appear in the room, plus a food bowl with their name.
//
//  Add an animal: add an entry to ANIMALS with a build() function.
//  Every animal is built facing +x, sitting on y = 0.
// ─────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { norm, similar, hasPhrase, titleCase } from './match.js';
import { makeLabelTexture } from './textures.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...o });
const sph = (r, w = 18, h = 12) => new THREE.SphereGeometry(r, w, h);
const cyl = (rt, rb, h, s = 16) => new THREE.CylinderGeometry(rt, rb, h, s);
const cone = (r, h, s = 12) => new THREE.ConeGeometry(r, h, s);
const UP = new THREE.Vector3(0, 1, 0);

function m(geo, mat, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, mat);
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  return o;
}
function tube(points, radius, mat, tubular = 24) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return m(new THREE.TubeGeometry(curve, tubular, radius, 8, false), mat);
}
const lighten = (hex, t) => '#' + new THREE.Color(hex).lerp(new THREE.Color('#ffffff'), t).getHexString();
const darken = (hex, t) => '#' + new THREE.Color(hex).lerp(new THREE.Color('#000000'), t).getHexString();
const EYE = std('#111111', { roughness: 0.25 });
const PINK = std('#f4a6b8');

// ── Generic furry animal (cat, dog, fox, bunny, bear, pig…) ──
function furry(o) {
  const s = o.size;
  const L = o.long || 1;
  const g = new THREE.Group();
  const fur = std(o.color);
  const headFur = std(o.headColor || o.color);
  const belly = std(o.belly || lighten(o.color, 0.45));
  const acc = std(o.accent || darken(o.color, 0.3));
  const legH = o.legs ? 0.17 * s : 0;

  const body = m(sph(0.3 * s), fur, 0, legH + 0.2 * s, 0);
  body.scale.set(1.35 * L, 0.8, 0.85);
  g.add(body);

  const head = new THREE.Group();
  head.position.set(0.42 * s * L, legH + 0.4 * s, 0);
  head.add(m(sph(0.2 * s), headFur));
  for (const z of [-1, 1]) head.add(m(sph(0.028 * s, 8, 6), EYE, 0.16 * s, 0.05 * s, z * 0.085 * s));

  if (o.snout !== undefined) {
    const sn = m(sph(0.09 * s), belly, 0.15 * s + o.snout * 0.05 * s, -0.05 * s, 0);
    sn.scale.set(1 + o.snout * 0.7, 0.75, 0.9);
    head.add(sn, m(sph(0.028 * s, 8, 6), o.noseMat || EYE, 0.22 * s + o.snout * 0.11 * s, -0.02 * s, 0));
  }
  if (o.pigNose) {
    const n = m(cyl(0.07 * s, 0.08 * s, 0.07 * s), std('#f08fa6'), 0.2 * s, -0.04 * s, 0);
    n.rotation.z = Math.PI / 2;
    head.add(n);
  }

  // ears
  for (const z of [-1, 1]) {
    if (o.ears === 'pointy') {
      const e = m(cone(0.07 * s, 0.15 * s, 4), headFur, -0.02 * s, 0.19 * s, z * 0.1 * s);
      e.rotation.x = z * 0.3;
      const inner = m(cone(0.04 * s, 0.09 * s, 4), o.earInner || PINK, 0.03 * s, 0.18 * s, z * 0.1 * s);
      inner.rotation.x = z * 0.3;
      head.add(e, inner);
    } else if (o.ears === 'floppy') {
      const e = m(sph(0.09 * s), acc, -0.02 * s, 0.0, z * 0.18 * s);
      e.scale.set(0.55, 1.35, 0.35);
      e.rotation.x = z * 0.35;
      head.add(e);
    } else if (o.ears === 'long') {
      const e = m(new THREE.CapsuleGeometry(0.045 * s, 0.26 * s, 4, 10), headFur, -0.05 * s, 0.33 * s, z * 0.07 * s);
      e.rotation.set(z * 0.18, 0, -0.2);
      e.scale.z = 0.6;
      head.add(e);
    } else if (o.ears === 'round') {
      const e = m(sph(0.065 * s), o.earColor ? std(o.earColor) : headFur, -0.02 * s, 0.17 * s, z * 0.13 * s);
      e.scale.x = 0.5;
      head.add(e);
    } else if (o.ears === 'big') {
      const e = m(sph(0.11 * s), headFur, -0.04 * s, 0.17 * s, z * 0.14 * s);
      e.scale.x = 0.25;
      head.add(e);
    }
  }
  g.add(head);

  // legs
  if (o.legs) {
    const legMat = o.legColor ? std(o.legColor) : fur;
    for (const x of [-0.24, 0.24]) for (const z of [-0.14, 0.14]) {
      g.add(m(cyl(0.055 * s, 0.05 * s, legH + 0.08 * s, 10), legMat, x * s * L, (legH + 0.08 * s) / 2, z * s));
    }
  }

  // tail
  let tail = new THREE.Group();
  tail.position.set(-0.38 * s * L, legH + 0.22 * s, 0);
  if (o.tail === 'long') tail.add(tube([[0, 0, 0], [-0.18 * s, 0.05 * s, 0.1 * s], [-0.26 * s, 0.3 * s, 0.12 * s], [-0.2 * s, 0.45 * s, 0.05 * s]], 0.035 * s, fur));
  if (o.tail === 'thin') tail.add(tube([[0, -0.05 * s, 0], [-0.25 * s, -0.12 * s, 0.1 * s], [-0.45 * s, -0.15 * s, -0.05 * s]], 0.012 * s, PINK));
  if (o.tail === 'wag') { const t = m(cyl(0.03 * s, 0.045 * s, 0.32 * s, 8), fur, -0.06 * s, 0.14 * s, 0); t.rotation.z = 0.6; tail.add(t); }
  if (o.tail === 'puff') tail.add(m(sph(0.08 * s), std('#ffffff'), 0.02 * s, 0, 0));
  if (o.tail === 'stub') tail.add(m(sph(0.05 * s), fur));
  if (o.tail === 'curl') { const t = m(new THREE.TorusGeometry(0.05 * s, 0.015 * s, 6, 16), fur, -0.03 * s, 0.03 * s, 0); t.rotation.y = Math.PI / 2; tail.add(t); }
  if (o.tail === 'fluffy' || o.tail === 'striped') {
    const n = 5;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const mat = o.tail === 'striped' ? (i % 2 ? std('#2a2a2e') : fur) : (i === n - 1 ? std('#ffffff') : fur);
      tail.add(m(sph((0.075 + Math.sin(u * Math.PI) * 0.03) * s), mat, -u * 0.35 * s, u * u * 0.2 * s, u * 0.08 * s));
    }
  }
  if (o.tail === 'tuft') {
    tail.add(tube([[0, 0, 0], [-0.25 * s, -0.1 * s, 0.08 * s], [-0.4 * s, 0.05 * s, 0.12 * s]], 0.025 * s, fur));
    tail.add(m(sph(0.06 * s), acc, -0.42 * s, 0.07 * s, 0.12 * s));
  }
  g.add(tail);

  return { group: g, body, head, tail, size: s, legH };
}

function breathe(a, amount = 0.025, speed = 2) {
  const base = a.body.scale.y;
  return (t) => { a.body.scale.y = base + Math.sin(t * speed) * amount; };
}

// ── Non-furry builders ───────────────────────────────────────
function bird(color, head, accent, size = 1) {
  const s = size;
  const g = new THREE.Group();
  const mat = std(color, { roughness: 0.7 });
  const body = m(sph(0.12 * s), mat, 0, 0.14 * s, 0);
  body.scale.set(1.3, 1, 0.9);
  body.rotation.z = 0.35;
  const h = new THREE.Group();
  h.position.set(0.11 * s, 0.27 * s, 0);
  h.add(m(sph(0.075 * s), std(head, { roughness: 0.7 })));
  for (const z of [-1, 1]) h.add(m(sph(0.014 * s, 8, 6), EYE, 0.04 * s, 0.02 * s, z * 0.05 * s));
  const beak = m(cone(0.025 * s, 0.07 * s, 8), std(accent), 0.09 * s, 0, 0);
  beak.rotation.z = -Math.PI / 2;
  h.add(beak);
  const tailF = m(new THREE.BoxGeometry(0.16 * s, 0.02 * s, 0.07 * s), std(darken(color, 0.25)), -0.18 * s, 0.08 * s, 0);
  tailF.rotation.z = 0.5;
  g.add(body, h, tailF);
  for (const z of [-1, 1]) {
    const w = m(sph(0.08 * s), std(darken(color, 0.15)), -0.02 * s, 0.15 * s, z * 0.09 * s);
    w.scale.set(1.3, 0.7, 0.25);
    w.rotation.z = 0.4;
    g.add(w);
  }
  for (const z of [-1, 1]) g.add(m(cyl(0.008 * s, 0.008 * s, 0.05 * s, 6), std('#e0a050'), 0.02 * s, 0.02 * s, z * 0.04 * s));
  return {
    group: g,
    update(t) { h.rotation.z = Math.max(0, Math.sin(t * 1.7)) * -0.5 * (Math.sin(t * 0.37) > 0.6 ? 1 : 0.15); g.position.y = Math.abs(Math.sin(t * 3.1)) * 0.015 * (Math.sin(t * 0.5) > 0.8 ? 1 : 0); },
  };
}

function glassMat(color = '#bfe6ff', opacity = 0.22) {
  return new THREE.MeshStandardMaterial({ color, transparent: true, opacity, roughness: 0.05, metalness: 0.1, depthWrite: false });
}

// ── The animal library ───────────────────────────────────────
// place: bed | floor | stand (on a little table, in a tank/cage) | sill (window sill)
export const ANIMALS = {
  cat: {
    emoji: '🐈', label: 'cat', place: 'bed', color: '#f0a04b', vibe: { cozy: 2 },
    words: ['cat', 'kitty', 'kitten', 'kitties', 'cats', 'tabby', 'siamese', 'calico', 'tuxedo', 'maine coon', 'sphynx', 'ragdoll', 'persian cat', 'bengal'],
    build(c) {
      const a = furry({ size: 0.85, color: c, ears: 'pointy', snout: 0.1, tail: 'long', long: 1.05 });
      return { group: a.group, update: breathe(a) };
    },
  },
  dog: {
    emoji: '🐕', label: 'dog', place: 'floor', color: '#c98a4b', cushion: true, vibe: { party: 1, cozy: 1 },
    words: ['dog', 'puppy', 'pup', 'doggo', 'doggy', 'dogs', 'golden retriever', 'retriever', 'lab', 'labrador', 'corgi', 'pug', 'husky', 'poodle', 'doodle', 'goldendoodle', 'chihuahua', 'beagle', 'shiba', 'german shepherd', 'frenchie', 'french bulldog', 'bulldog', 'dachshund', 'wiener dog', 'pomeranian', 'border collie', 'dalmatian', 'yorkie', 'shih tzu', 'pitbull', 'samoyed', 'bernese'],
    build(c) {
      const a = furry({ size: 1.0, color: c, ears: 'floppy', snout: 1, tail: 'wag', legs: true });
      return { group: a.group, update(t) { a.tail.rotation.y = Math.sin(t * 12) * 0.6; a.head.rotation.z = Math.sin(t * 0.8) * 0.08; } };
    },
  },
  bunny: {
    emoji: '🐇', label: 'bunny', place: 'floor', color: '#e8e2da', vibe: { cozy: 1, nature: 1 },
    words: ['bunny', 'rabbit', 'bun', 'bunnies', 'rabbits', 'hare'],
    build(c) {
      const a = furry({ size: 0.7, color: c, ears: 'long', snout: 0.05, tail: 'puff', long: 0.9, noseMat: PINK });
      return { group: a.group, update(t) { const hop = Math.sin(t * 0.9) > 0.85 ? Math.abs(Math.sin(t * 9)) * 0.12 : 0; a.group.position.y = hop; a.head.position.y += 0; } };
    },
  },
  hamster: {
    emoji: '🐹', label: 'hamster', place: 'stand', cage: true, color: '#e0a564', vibe: { cozy: 1, chill: 1 },
    words: ['hamster', 'hammy', 'guinea pig', 'gerbil', 'chinchilla', 'hamsters'],
    build(c) {
      const a = furry({ size: 0.42, color: c, ears: 'round', snout: 0.15, tail: 'none', long: 0.8, belly: '#ffffff', earColor: '#f4a6b8' });
      return { group: a.group, update: breathe(a, 0.05, 6) };
    },
  },
  mouse: {
    emoji: '🐁', label: 'mouse', place: 'floor', color: '#9aa0a6', vibe: { nerd: 1, chill: 1 },
    words: ['mouse', 'rat', 'mice', 'rats'],
    build(c) {
      const a = furry({ size: 0.45, color: c, ears: 'big', snout: 0.7, tail: 'thin', noseMat: PINK });
      return { group: a.group, update(t) { a.head.rotation.y = Math.sin(t * 5) * 0.15; } };
    },
  },
  fox: {
    emoji: '🦊', label: 'fox', place: 'floor', color: '#e0702a', cushion: true, vibe: { nature: 1, creative: 1 },
    words: ['fox', 'foxes', 'arctic fox'],
    build(c) {
      const a = furry({ size: 0.95, color: c, belly: '#ffffff', ears: 'pointy', earInner: std('#2a2a2e'), snout: 1.2, tail: 'fluffy', legs: true, legColor: '#2a2a2e' });
      return { group: a.group, update(t) { a.tail.rotation.y = Math.sin(t * 1.5) * 0.25; } };
    },
  },
  bear: {
    emoji: '🐻', label: 'bear', place: 'floor', color: '#7a5230', vibe: { cozy: 2 },
    words: ['bear', 'teddy', 'teddy bear', 'grizzly', 'polar bear', 'bears'],
    build(c) {
      const a = furry({ size: 1.35, color: c, ears: 'round', snout: 0.6, tail: 'stub', legs: true });
      return { group: a.group, update: breathe(a, 0.02, 1.2) };
    },
  },
  panda: {
    emoji: '🐼', label: 'panda', place: 'floor', color: '#f4f2ee', vibe: { chill: 2 },
    words: ['panda', 'red panda', 'pandas'],
    build(c, words) {
      if (words.includes('red panda')) {
        const a = furry({ size: 0.8, color: '#c2502a', belly: '#f4f2ee', ears: 'pointy', earInner: std('#ffffff'), snout: 0.4, tail: 'striped', legs: true, legColor: '#2a1a14' });
        return { group: a.group, update: breathe(a) };
      }
      const a = furry({ size: 1.2, color: c, belly: '#ffffff', ears: 'round', earColor: '#1d1d22', snout: 0.3, tail: 'stub', legs: true, legColor: '#1d1d22' });
      for (const z of [-1, 1]) {
        const patch = m(sph(0.05 * 1.2), std('#1d1d22'), 0.15 * 1.2, 0.05 * 1.2, z * 0.085 * 1.2);
        patch.scale.set(0.4, 1.2, 0.9);
        a.head.add(patch);
      }
      a.head.children.filter((ch) => ch.material === EYE).forEach((e) => { e.material = std('#ffffff'); e.position.x += 0.012; e.scale.setScalar(0.6); });
      return { group: a.group, update: breathe(a, 0.02, 1.4) };
    },
  },
  pig: {
    emoji: '🐷', label: 'pig', place: 'floor', color: '#f4b6c2', vibe: { cozy: 1, party: 1 },
    words: ['pig', 'piggy', 'piglet', 'mini pig', 'pigs'],
    build(c) {
      const a = furry({ size: 0.85, color: c, ears: 'pointy', earInner: std(darken(c, 0.15)), pigNose: true, tail: 'curl', legs: true });
      return { group: a.group, update(t) { a.tail.rotation.x = t * 3; } };
    },
  },
  hedgehog: {
    emoji: '🦔', label: 'hedgehog', place: 'bed', color: '#c9a57a', vibe: { cozy: 1, nature: 1 },
    words: ['hedgehog', 'hedgie', 'hedgehogs', 'porcupine'],
    build(c) {
      const a = furry({ size: 0.5, color: c, ears: 'round', snout: 1.1, tail: 'none' });
      const spike = std('#5a4030');
      for (let i = 0; i < 60; i++) {
        const dir = new THREE.Vector3(-Math.random() * 1.1 + 0.25, Math.random() * 0.9 + 0.15, (Math.random() - 0.5) * 1.6).normalize();
        const sp = m(cone(0.02, 0.12, 5), spike);
        sp.position.set(dir.x * 0.19, 0.1 + dir.y * 0.11, dir.z * 0.12);
        sp.quaternion.setFromUnitVectors(UP, dir);
        a.group.add(sp);
      }
      return { group: a.group, update: breathe(a, 0.03, 3) };
    },
  },
  sheep: {
    emoji: '🐑', label: 'sheep', place: 'floor', color: '#f4f2ee', vibe: { cozy: 2 },
    words: ['sheep', 'lamb', 'lambs', 'alpaca', 'llama'],
    build(c) {
      const a = furry({ size: 0.95, color: c, headColor: '#3a3330', ears: 'floppy', accent: '#3a3330', tail: 'stub', legs: true, legColor: '#3a3330' });
      const wool = std(c);
      for (let i = 0; i < 14; i++) a.group.add(m(sph(0.12), wool, (Math.random() - 0.5) * 0.6, 0.38 + Math.random() * 0.2, (Math.random() - 0.5) * 0.35));
      return { group: a.group, update: breathe(a, 0.02, 1.5) };
    },
  },
  cow: {
    emoji: '🐄', label: 'cow', place: 'floor', color: '#f4f2ee', vibe: { nature: 2 },
    words: ['cow', 'cows', 'calf', 'highland cow'],
    build(c) {
      const a = furry({ size: 1.3, color: c, ears: 'floppy', accent: c, snout: 0.6, tail: 'tuft', legs: true });
      const spot = std('#1d1d22');
      for (let i = 0; i < 6; i++) {
        const sp = m(sph(0.1), spot, (Math.random() - 0.5) * 0.7, 0.5 + Math.random() * 0.18, (Math.random() > 0.5 ? 1 : -1) * 0.31);
        sp.scale.set(1.4, 1, 0.35);
        a.group.add(sp);
      }
      for (const z of [-1, 1]) { const h = m(cone(0.03, 0.12, 8), std('#efe2cf'), -0.03, 0.27, z * 0.12); h.rotation.x = z * 0.5; a.head.add(h); }
      return { group: a.group, update(t) { a.tail.rotation.x = Math.sin(t * 2) * 0.3; } };
    },
  },
  lion: {
    emoji: '🦁', label: 'lion', place: 'floor', color: '#d9a35a', vibe: { party: 2 },
    words: ['lion', 'lioness', 'lions'],
    build(c) {
      const a = furry({ size: 1.2, color: c, ears: 'round', snout: 0.5, tail: 'tuft', legs: true, accent: '#7a4a20' });
      const mane = std('#8a4f20');
      for (let i = 0; i < 14; i++) { const ang = (i / 14) * Math.PI * 2; a.head.add(m(sph(0.1), mane, -0.06, Math.sin(ang) * 0.24, Math.cos(ang) * 0.24)); }
      return { group: a.group, update: breathe(a, 0.02, 1.3) };
    },
  },
  tiger: {
    emoji: '🐅', label: 'tiger', place: 'floor', color: '#e8812a', vibe: { party: 1, creative: 1 },
    words: ['tiger', 'tigers', 'leopard', 'cheetah', 'jaguar', 'panther', 'snow leopard'],
    build(c, words) {
      const color = words.includes('panther') ? '#1d1d22' : words.includes('snow leopard') ? '#e8e6e0' : c;
      const a = furry({ size: 1.15, color, belly: '#ffffff', ears: 'round', snout: 0.4, tail: 'long', legs: true });
      if (!words.includes('panther')) {
        const stripe = std('#1d1d22');
        for (let i = 0; i < 5; i++) { const st = m(new THREE.BoxGeometry(0.04, 0.42, 0.62), stripe, -0.25 + i * 0.13, 0.42, 0); st.rotation.z = 0.25; a.group.add(st); }
      }
      return { group: a.group, update: breathe(a, 0.02, 1.4) };
    },
  },
  raccoon: {
    emoji: '🦝', label: 'raccoon', place: 'floor', color: '#8a8f96', vibe: { party: 1, nerd: 1 },
    words: ['raccoon', 'racoon', 'trash panda', 'possum', 'opossum'],
    build(c) {
      const a = furry({ size: 0.85, color: c, belly: '#e8e6e0', ears: 'pointy', snout: 0.6, tail: 'striped', legs: true, legColor: '#2a2a2e' });
      const mask = m(sph(0.09), std('#2a2a2e'), 0.13, 0.05, 0);
      mask.scale.set(0.5, 0.45, 2.1);
      a.head.add(mask);
      return { group: a.group, update(t) { a.head.rotation.y = Math.sin(t * 1.3) * 0.25; } };
    },
  },
  frog: {
    emoji: '🐸', label: 'frog', place: 'bed', color: '#6fae5f', vibe: { nature: 2 },
    words: ['frog', 'froggy', 'toad', 'frogs', 'froggie'],
    build(c) {
      const g = new THREE.Group();
      const skin = std(c, { roughness: 0.5 });
      const body = m(sph(0.2), skin, 0, 0.14, 0);
      body.scale.set(1.15, 0.7, 1.05);
      const belly = m(sph(0.17), std(lighten(c, 0.5)), 0.06, 0.1, 0);
      belly.scale.set(1, 0.6, 0.9);
      g.add(body, belly);
      for (const z of [-1, 1]) {
        g.add(m(sph(0.065), skin, 0.1, 0.26, z * 0.1));
        g.add(m(sph(0.035, 10, 8), EYE, 0.14, 0.28, z * 0.11));
        const leg = m(sph(0.09), skin, -0.1, 0.06, z * 0.18);
        leg.scale.set(1.4, 0.5, 0.6);
        g.add(leg);
      }
      return { group: g, update(t) { const hop = Math.sin(t * 0.7) > 0.9 ? Math.abs(Math.sin(t * 8)) * 0.18 : 0; g.position.y = hop; body.scale.y = 0.7 + Math.sin(t * 4) * 0.03; } };
    },
  },
  turtle: {
    emoji: '🐢', label: 'turtle', place: 'floor', color: '#5b8a3c', vibe: { chill: 2 },
    words: ['turtle', 'tortoise', 'turtles', 'sea turtle'],
    build(c) {
      const g = new THREE.Group();
      const shell = m(new THREE.SphereGeometry(0.28, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), std(c, { roughness: 0.6, flatShading: true }), 0, 0.08, 0);
      shell.scale.set(1.2, 0.85, 1);
      const rim = m(cyl(0.34, 0.34, 0.05, 20), std(darken(c, 0.3)), 0, 0.08, 0);
      rim.scale.set(1.0, 1, 0.83);
      const skin = std('#a3b86c');
      const head = m(sph(0.08), skin, 0.38, 0.12, 0);
      head.scale.set(1.3, 0.9, 0.9);
      for (const z of [-1, 1]) head.add(m(sph(0.015, 8, 6), EYE, 0.05, 0.03, z * 0.045));
      g.add(shell, rim, head);
      for (const x of [-0.2, 0.2]) for (const z of [-0.2, 0.2]) g.add(m(sph(0.06), skin, x, 0.04, z));
      return { group: g, update(t) { head.position.x = 0.36 + Math.sin(t * 0.6) * 0.04; } };
    },
  },
  snake: {
    emoji: '🐍', label: 'snake', place: 'bed', color: '#4f8a4b', vibe: { creative: 1, nerd: 1 },
    words: ['snake', 'python', 'ball python', 'corn snake', 'boa', 'snakes', 'serpent'],
    build(c) {
      const g = new THREE.Group();
      const pts = [];
      for (let i = 0; i <= 40; i++) {
        const u = i / 40, ang = u * Math.PI * 5, r = 0.32 - u * 0.18;
        pts.push(new THREE.Vector3(Math.cos(ang) * r, 0.05 + u * 0.12, Math.sin(ang) * r));
      }
      const skin = std(c, { roughness: 0.4 });
      g.add(m(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.05, 10), skin));
      const end = pts[pts.length - 1];
      const head = m(sph(0.065), skin, end.x + 0.05, end.y + 0.03, end.z);
      head.scale.set(1.4, 0.75, 1);
      for (const z of [-1, 1]) head.add(m(sph(0.012, 8, 6), EYE, 0.04, 0.03, z * 0.04));
      const tongue = m(new THREE.BoxGeometry(0.07, 0.005, 0.01), std('#d62839'), 0.1, -0.01, 0);
      head.add(tongue);
      g.add(head);
      return { group: g, update(t) { tongue.visible = Math.sin(t * 6) > 0.5; head.rotation.y = Math.sin(t * 0.8) * 0.3; } };
    },
  },
  lizard: {
    emoji: '🦎', label: 'lizard', place: 'floor', color: '#7fb34a', vibe: { nature: 1, nerd: 1 },
    words: ['lizard', 'gecko', 'leopard gecko', 'bearded dragon', 'iguana', 'chameleon', 'lizards'],
    build(c) {
      const g = new THREE.Group();
      const skin = std(c, { roughness: 0.6 });
      const body = m(new THREE.CapsuleGeometry(0.09, 0.35, 6, 12), skin, 0, 0.1, 0);
      body.rotation.z = Math.PI / 2;
      const head = m(sph(0.09), skin, 0.3, 0.12, 0);
      head.scale.set(1.5, 0.8, 1);
      for (const z of [-1, 1]) head.add(m(sph(0.018, 8, 6), EYE, 0.04, 0.04, z * 0.06));
      g.add(body, head, tube([[-0.25, 0.1, 0], [-0.45, 0.06, 0.08], [-0.65, 0.04, -0.02], [-0.8, 0.03, 0.08]], 0.03, skin));
      for (const x of [-0.12, 0.14]) for (const z of [-1, 1]) {
        const leg = m(cyl(0.025, 0.025, 0.16, 8), skin, x, 0.05, z * 0.12);
        leg.rotation.x = z * 1.0;
        g.add(leg);
      }
      return { group: g, update(t) { head.rotation.y = Math.sin(t * 0.9) * 0.2; } };
    },
  },
  dragon: {
    emoji: '🐉', label: 'dragon', place: 'floor', color: '#b8364a', vibe: { party: 1, creative: 2 },
    words: ['dragon', 'dragons', 'baby dragon', 'wyvern'],
    build(c) {
      const g = new THREE.Group();
      const skin = std(c, { roughness: 0.5 });
      const gold = std('#f3c64f', { roughness: 0.5 });
      const body = m(sph(0.3), skin, 0, 0.3, 0);
      body.scale.set(1.3, 0.85, 0.9);
      const belly = m(sph(0.25), gold, 0.08, 0.26, 0);
      belly.scale.set(1.1, 0.75, 0.85);
      const head = new THREE.Group();
      head.position.set(0.45, 0.58, 0);
      head.add(m(sph(0.18), skin));
      const snout = m(sph(0.1), skin, 0.17, -0.04, 0); snout.scale.set(1.5, 0.8, 1); head.add(snout);
      for (const z of [-1, 1]) {
        head.add(m(sph(0.03, 8, 6), EYE, 0.12, 0.06, z * 0.09));
        const horn = m(cone(0.035, 0.18, 8), gold, -0.06, 0.18, z * 0.08); horn.rotation.z = 0.5; head.add(horn);
      }
      g.add(body, belly, head, tube([[-0.35, 0.25, 0], [-0.65, 0.15, 0.2], [-0.8, 0.1, 0.45], [-0.7, 0.08, 0.6]], 0.06, skin));
      const wings = [];
      for (const z of [-1, 1]) {
        const shape = new THREE.Shape();
        shape.moveTo(0, 0); shape.lineTo(0.5, 0.25); shape.lineTo(0.35, 0.05); shape.lineTo(0.45, -0.1); shape.lineTo(0.2, -0.05); shape.lineTo(0.25, -0.2); shape.closePath();
        const wing = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshStandardMaterial({ color: darken(c, 0.25), side: THREE.DoubleSide, roughness: 0.7 }));
        wing.castShadow = true;
        const pivot = new THREE.Group();
        pivot.position.set(-0.05, 0.5, z * 0.12);
        wing.rotation.y = -z * Math.PI / 2; // span points sideways
        pivot.add(wing);
        g.add(pivot);
        wings.push({ pivot, z });
      }
      for (const x of [-0.2, 0.2]) for (const z of [-0.18, 0.18]) g.add(m(cyl(0.06, 0.06, 0.14, 8), skin, x, 0.06, z));
      return { group: g, update(t) { wings.forEach(({ pivot, z }) => { pivot.rotation.x = -z * (0.5 + Math.sin(t * 2) * 0.35); }); } };
    },
  },
  bird: {
    emoji: '🦜', label: 'bird', place: 'sill', color: '#5dbb63', vibe: { party: 1, nature: 1 },
    words: ['bird', 'birds', 'parrot', 'budgie', 'parakeet', 'cockatiel', 'canary', 'lovebird', 'finch', 'pigeon', 'dove', 'crow', 'raven', 'robin', 'macaw', 'cockatoo', 'bluebird', 'chicken', 'hen'],
    build(c, words) {
      const kinds = {
        parrot: ['#2fae4a', '#d62839', '#f3c64f', 1.3], macaw: ['#d62839', '#f3c64f', '#1f4e8c', 1.4],
        budgie: ['#8fd35a', '#f7e86a', '#d9a35a', 0.9], parakeet: ['#8fd35a', '#f7e86a', '#d9a35a', 0.9],
        cockatiel: ['#b8b8b8', '#f7e86a', '#d9a35a', 1.1], canary: ['#ffd23f', '#ffd23f', '#e8912f', 0.85],
        cockatoo: ['#f4f2ee', '#f7e86a', '#333', 1.3], pigeon: ['#8f97a6', '#6a7a8f', '#555', 1.1], dove: ['#f4f2ee', '#f4f2ee', '#e8a090', 1],
        crow: ['#1d1d22', '#1d1d22', '#333', 1.2], raven: ['#1d1d22', '#1d1d22', '#333', 1.3], robin: ['#8a6a5c', '#8a6a5c', '#f0a04b', 0.9],
        bluebird: ['#3f7fd6', '#3f7fd6', '#f0a04b', 0.9], chicken: ['#f4f2ee', '#f4f2ee', '#f3a03a', 1.4], hen: ['#b8743a', '#b8743a', '#f3a03a', 1.4],
      };
      const k = Object.keys(kinds).find((w) => words.includes(w));
      const [body, head, beak, size] = k ? kinds[k] : [c, lighten(c, 0.25), '#f0a04b', 1];
      return bird(body, head, beak, size);
    },
  },
  owl: {
    emoji: '🦉', label: 'owl', place: 'sill', color: '#8a6a4a', vibe: { nerd: 2 },
    words: ['owl', 'owls', 'barn owl', 'snowy owl'],
    build(c, words) {
      const color = words.includes('snowy owl') ? '#f4f2ee' : c;
      const g = new THREE.Group();
      const feathers = std(color);
      const body = m(sph(0.16), feathers, 0, 0.17, 0);
      body.scale.set(0.9, 1.25, 1);
      const face = m(sph(0.12), std(lighten(color, 0.5)), 0.06, 0.25, 0);
      face.scale.set(0.5, 0.8, 1.1);
      g.add(body, face);
      const eyes = [];
      for (const z of [-1, 1]) {
        const e = m(sph(0.045, 12, 10), std('#ffffff'), 0.12, 0.27, z * 0.055);
        e.add(m(sph(0.026, 10, 8), std('#f3a03a'), 0.03, 0, 0));
        e.add(m(sph(0.014, 8, 6), EYE, 0.046, 0, 0));
        eyes.push(e); g.add(e);
        const tuft = m(cone(0.03, 0.09, 6), feathers, 0, 0.38, z * 0.08); tuft.rotation.x = z * 0.4; g.add(tuft);
      }
      const beak = m(cone(0.018, 0.05, 6), std('#d9a35a'), 0.15, 0.22, 0); beak.rotation.z = Math.PI; g.add(beak);
      return { group: g, update(t) { const blink = Math.sin(t * 0.7) > 0.97 ? 0.1 : 1; eyes.forEach((e) => (e.scale.y = blink)); g.rotation.y = Math.sin(t * 0.3) * 0.4; } };
    },
  },
  penguin: {
    emoji: '🐧', label: 'penguin', place: 'floor', color: '#1d1d22', vibe: { chill: 1, party: 1 },
    words: ['penguin', 'penguins'],
    build() {
      const g = new THREE.Group();
      const body = m(sph(0.22), std('#1d1d22'), 0, 0.3, 0);
      body.scale.set(0.95, 1.35, 1);
      const belly = m(sph(0.18), std('#f4f2ee'), 0.07, 0.27, 0);
      belly.scale.set(0.8, 1.3, 0.95);
      g.add(body, belly);
      for (const z of [-1, 1]) {
        g.add(m(sph(0.022, 8, 6), EYE, 0.17, 0.5, z * 0.06));
        const fl = m(sph(0.08), std('#1d1d22'), 0, 0.3, z * 0.2); fl.scale.set(0.5, 1.4, 0.25); fl.rotation.x = z * 0.3; g.add(fl);
        const foot = m(sph(0.05), std('#f3a03a'), 0.08, 0.02, z * 0.07); foot.scale.set(1.5, 0.35, 1); g.add(foot);
      }
      const beak = m(cone(0.03, 0.09, 8), std('#f3a03a'), 0.24, 0.46, 0); beak.rotation.z = -Math.PI / 2; g.add(beak);
      return { group: g, update(t) { g.rotation.x = Math.sin(t * 3) * 0.06; } };
    },
  },
  duck: {
    emoji: '🦆', label: 'duck', place: 'floor', color: '#ffd23f', vibe: { chill: 1, party: 1 },
    words: ['duck', 'duckling', 'ducky', 'ducks', 'goose', 'swan', 'rubber duck'],
    build(c, words) {
      const color = words.includes('goose') || words.includes('swan') ? '#f4f2ee' : c;
      const g = new THREE.Group();
      const mat = std(color);
      const body = m(sph(0.16), mat, 0, 0.14, 0); body.scale.set(1.35, 0.85, 1);
      const head = m(sph(0.1), mat, 0.16, 0.32, 0);
      for (const z of [-1, 1]) head.add(m(sph(0.016, 8, 6), EYE, 0.06, 0.03, z * 0.06));
      const bill = m(sph(0.05), std('#f3a03a'), 0.11, -0.02, 0); bill.scale.set(1.4, 0.4, 1); head.add(bill);
      const tail = m(cone(0.06, 0.12, 8), mat, -0.24, 0.2, 0); tail.rotation.z = 1.0;
      g.add(body, head, tail);
      return { group: g, update(t) { g.rotation.z = Math.sin(t * 2.5) * 0.05; } };
    },
  },
  fish: {
    emoji: '🐠', label: 'fish', place: 'stand', tank: 'bowl', color: '#ff8a3d', vibe: { chill: 2 },
    words: ['fish', 'goldfish', 'betta', 'beta fish', 'betta fish', 'clownfish', 'fishes', 'koi', 'guppy'],
    build(c, words) {
      const color = words.includes('betta') || words.includes('betta fish') || words.includes('beta fish') ? '#3f5fd6' : c;
      const g = new THREE.Group();
      const swimmer = new THREE.Group();
      const mat = std(color, { roughness: 0.4 });
      const body = m(sph(0.06), mat); body.scale.set(1.5, 1, 0.6);
      const tail = m(cone(0.05, 0.08, 4), mat, -0.11, 0, 0); tail.rotation.z = Math.PI / 2;
      body.add(m(sph(0.01, 6, 6), EYE, 0.045, 0.015, 0.03));
      swimmer.add(body, tail);
      const fishy = new THREE.Group(); fishy.add(swimmer); fishy.position.y = 0.22;
      g.add(fishy);
      return { group: g, update(t) { swimmer.position.set(Math.cos(t * 0.8) * 0.11, Math.sin(t * 1.3) * 0.03, Math.sin(t * 0.8) * 0.11); swimmer.rotation.y = -t * 0.8 - Math.PI / 2; tail.rotation.y = Math.sin(t * 10) * 0.4; } };
    },
  },
  axolotl: {
    emoji: '🦎', label: 'axolotl', place: 'stand', tank: 'tank', color: '#f6a6c0', vibe: { chill: 1, creative: 1 },
    words: ['axolotl', 'axolotls', 'axlotl', 'axolotle'],
    build(c) {
      const g = new THREE.Group();
      const skin = std(c, { roughness: 0.5 });
      const body = m(new THREE.CapsuleGeometry(0.045, 0.16, 4, 10), skin, 0, 0.1, 0); body.rotation.z = Math.PI / 2;
      const head = m(sph(0.06), skin, 0.13, 0.11, 0); head.scale.set(0.9, 0.75, 1.25);
      const gills = [];
      for (const z of [-1, 1]) {
        head.add(m(sph(0.01, 6, 6), EYE, 0.04, 0.02, z * 0.05));
        for (let i = 0; i < 3; i++) {
          const gill = m(new THREE.CapsuleGeometry(0.008, 0.05, 3, 6), std('#e8416b'), -0.02, 0.03 - i * 0.025, z * (0.07 + 0.005 * i));
          gill.rotation.x = z * (0.9 + i * 0.25);
          head.add(gill); gills.push(gill);
        }
      }
      const tail = m(new THREE.BoxGeometry(0.16, 0.06, 0.01), skin, -0.18, 0.1, 0);
      g.add(body, head, tail);
      for (const x of [-0.06, 0.07]) for (const z of [-1, 1]) g.add(m(cyl(0.01, 0.01, 0.06, 6), skin, x, 0.06, z * 0.05));
      return { group: g, update(t) { tail.rotation.y = Math.sin(t * 2) * 0.3; gills.forEach((gi, i) => (gi.scale.y = 1 + Math.sin(t * 3 + i) * 0.15)); } };
    },
  },
};

// Something we don't know (unicorn? capybara?) → a mystery plushie
const PLUSH = {
  emoji: '🧸', label: 'plushie', place: 'bed', color: '#c3a6ff', vibe: { cozy: 1, creative: 1 },
  build(c) {
    const a = furry({ size: 0.7, color: c, ears: 'round', tail: 'stub', snout: 0.2 });
    a.head.children.filter((ch) => ch.material === EYE).forEach((e) => e.scale.setScalar(1.4));
    const tag = m(new THREE.BoxGeometry(0.01, 0.1, 0.08), std('#ffffff'), 0.08, 0.3, 0.18);
    a.group.add(tag);
    return { group: a.group, update: breathe(a, 0.015, 1.5) };
  },
};

const COLORS = [
  [['black', 'tuxedo', 'void', 'panther'], '#2a2a2e'], [['white', 'snow', 'snowy', 'albino', 'samoyed'], '#f4f2ee'],
  [['grey', 'gray', 'silver', 'russian blue'], '#9aa0a6'], [['brown', 'chocolate', 'german shepherd'], '#7a5230'],
  [['orange', 'ginger', 'marmalade', 'tabby', 'corgi', 'shiba'], '#f0a04b'], [['golden', 'gold', 'yellow lab', 'retriever'], '#d9a35a'],
  [['cream', 'siamese', 'ragdoll', 'beige', 'tan', 'pug'], '#e6d3b3'], [['pink'], '#f4a6c0'], [['blue'], '#7fb3e6'],
  [['purple', 'lavender'], '#a98be0'], [['green'], '#5dbb63'], [['red'], '#c8102e'], [['yellow'], '#ffd23f'],
  [['husky'], '#9aa3ad'], [['poodle', 'doodle', 'goldendoodle'], '#e9d6bc'], [['beagle', 'dachshund'], '#b0703a'],
];

// "a black cat named Luna and a corgi" → [{ kind:'cat', color:'#2a2a2e', name:'Luna' }, { kind:'dog', ... }]
export function parsePets(input) {
  const raw = String(input || '').slice(0, 120);
  const parts = raw.split(/,|\band\b|&|\+|\bwith\b|\bplus\b/i).map((p) => p.trim()).filter(Boolean);
  const pets = [];
  for (const part of parts) {
    if (pets.length >= 2) break;
    const p = parsePart(part);
    if (p) pets.push(p);
  }
  if (!pets.length && norm(raw).length > 1) {
    const wish = norm(raw).replace(/\b(named|called|name is|aka)\b.*$/, '').replace(/^(a|an|my|the|probably|prob)\s+/, '').trim();
    pets.push({ kind: 'plush', color: pickColor(norm(raw)) || PLUSH.color, name: findName(raw), wish: titleCase(wish || 'mystery').slice(0, 18) });
  }
  return pets;
}

function findName(text) {
  const m = text.match(/\b(?:named|called|name is|name's|aka)\s+([\p{L}][\p{L}'’-]{0,15})/iu);
  return m ? m[1][0].toUpperCase() + m[1].slice(1) : '';
}
function pickColor(n) {
  for (const [words, hex] of COLORS) if (words.some((w) => hasPhrase(n, w))) return hex;
  return null;
}

function parsePart(part) {
  const n = norm(part);
  let found = null, foundWord = '';
  for (const [kind, a] of Object.entries(ANIMALS)) {
    for (const w of a.words) {
      if (hasPhrase(n, w) && w.length > foundWord.length) { found = kind; foundWord = w; }
    }
  }
  if (!found) {
    // typo-friendly ("axolotel", "hampster")
    for (const word of n.split(' ')) for (const [kind, a] of Object.entries(ANIMALS)) {
      if (a.words.some((w) => !w.includes(' ') && similar(word, w))) { found = kind; break; }
    }
  }
  if (!found) return null;
  const nameMatch = findName(part);
  return { kind: found, color: pickColor(n) || ANIMALS[found].color, name: nameMatch, words: n };
}

export function petInfo(p) { return p.kind === 'plush' ? PLUSH : ANIMALS[p.kind] || PLUSH; }

// "golden retriever", "parrot", "cat"… (the word they typed, if we know it)
export function petLabel(p) {
  const info = petInfo(p);
  if (p.kind === 'plush') return `${p.wish || 'mystery'} plushie`;
  const typed = (info.words || []).filter((w) => p.words && hasPhrase(p.words, w)).sort((a, b) => b.length - a.length)[0];
  return typed || info.label;
}

// "🐈 Luna the cat" / "🦜 parrot"
export function describePet(p) {
  return `${petInfo(p).emoji} ${p.name ? `${p.name} the ` : ''}${petLabel(p)}`;
}

// ── Placing pets in the room ─────────────────────────────────
const SLOTS = {
  bed:   [{ x: -2.25, y: 0.93, z: -0.95, ry: -0.7 }, { x: -3.05, y: 0.93, z: -1.75, ry: -0.4 }],
  floor: [{ x: 0.25, y: 0.04, z: 1.35, ry: -0.75 }, { x: 1.6, y: 0.04, z: 0.05, ry: -0.5 }],
  stand: [{ x: -0.7, y: 0, z: 2.75, ry: -0.6 }, { x: 0.55, y: 0, z: 3.3, ry: -0.6 }],
  sill:  [{ x: 2.35, y: 2.11, z: -3.84, ry: -0.9 }, { x: 0.95, y: 2.11, z: -3.84, ry: -0.6 }],
};
const BOWLS = [{ x: -0.85, z: 0.15 }, { x: -0.35, z: 1.0 }];
const onRug = (x, z) => Math.hypot(x - 0.9, z - 0.7) < 1.65;

function stand(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const wood = std('#b48a5a', { roughness: 0.6 });
  g.add(m(cyl(0.38, 0.38, 0.05, 28), wood, 0, 0.72, 0), m(cyl(0.05, 0.07, 0.7, 10), wood, 0, 0.35, 0), m(cyl(0.25, 0.28, 0.04, 20), wood, 0, 0.02, 0));
  return g;
}

function bowl(label, color, x, z) {
  const g = new THREE.Group();
  g.position.set(x, onRug(x, z) ? 0.04 : 0, z);
  const side = new THREE.Mesh(cyl(0.2, 0.16, 0.12, 32, ), [
    new THREE.MeshStandardMaterial({ map: makeLabelTexture(label, color), roughness: 0.5 }),
    std('#f4f2ee'), std('#f4f2ee'),
  ]);
  side.position.y = 0.06;
  side.castShadow = true;
  const food = m(cyl(0.16, 0.16, 0.02, 24), std('#8a5a3c'), 0, 0.11, 0);
  g.add(side, food);
  return g;
}

export function buildPets(pets) {
  const root = new THREE.Group();
  const updates = [];
  const used = { bed: 0, floor: 0, stand: 0, sill: 0 };
  pets.slice(0, 2).forEach((p, i) => {
    const info = petInfo(p);
    const words = p.words || '';
    const built = info.build.call(info, p.color || info.color, words);
    let place = info.place;
    if (used[place] >= SLOTS[place].length) place = 'floor';
    const slot = SLOTS[place][used[place]++] || SLOTS.floor[0];

    const holder = new THREE.Group();
    holder.position.set(slot.x, slot.y, slot.z);
    holder.rotation.y = slot.ry;

    if (place === 'stand') {
      root.add(stand(slot.x, slot.z));
      holder.position.y = 0.745;
      if (info.tank === 'bowl') {
        const bowlGlass = m(sph(0.27, 28, 20), glassMat('#cfefff', 0.25), 0, 0.26, 0);
        const water = m(new THREE.SphereGeometry(0.25, 28, 20, 0, Math.PI * 2, 0.6, Math.PI - 0.6), glassMat('#5fb8ff', 0.3), 0, 0.26, 0);
        holder.add(bowlGlass, water, m(cyl(0.14, 0.14, 0.04, 20), std('#e8d3a8'), 0, 0.03, 0));
      } else if (info.tank === 'tank') {
        holder.add(m(new THREE.BoxGeometry(0.62, 0.36, 0.42), glassMat('#cfefff', 0.2), 0, 0.18, 0));
        holder.add(m(new THREE.BoxGeometry(0.6, 0.26, 0.4), glassMat('#7fc8ff', 0.22), 0, 0.14, 0));
        holder.add(m(new THREE.BoxGeometry(0.6, 0.04, 0.4), std('#d9c5a0'), 0, 0.02, 0));
        built.group.position.y = 0.02;
      } else if (info.cage) {
        const bar = std('#d9d9e0', { metalness: 0.5, roughness: 0.3 });
        holder.add(m(cyl(0.32, 0.32, 0.05, 24), std('#7fc8ff'), 0, 0.025, 0));
        for (let k = 0; k < 18; k++) { const ang = (k / 18) * Math.PI * 2; holder.add(m(cyl(0.006, 0.006, 0.45, 4), bar, Math.cos(ang) * 0.31, 0.27, Math.sin(ang) * 0.31)); }
        const ring = m(new THREE.TorusGeometry(0.31, 0.012, 6, 32), bar, 0, 0.5, 0);
        ring.rotation.x = Math.PI / 2;
        holder.add(ring);
        const wheel = m(new THREE.TorusGeometry(0.12, 0.012, 6, 24), std('#ff8fb8'), -0.12, 0.17, -0.12);
        holder.add(wheel);
        updates.push((t) => { wheel.rotation.z = -t * 4; });
        built.group.position.set(0.08, 0.05, 0.05);
      }
    }
    if (info.cushion) {
      const pad = m(cyl(0.55, 0.6, 0.1, 28), std(i ? '#8fb3d9' : '#d98f8f', { roughness: 1 }), 0, 0.05, 0);
      pad.scale.set(1.25, 1, 1);
      holder.add(pad);
      built.group.position.y = 0.1;
    }
    holder.add(built.group);
    root.add(holder);
    if (built.update) updates.push(built.update);

    if (place !== 'stand' && place !== 'sill' || p.name) {
      const b = BOWLS[i];
      root.add(bowl(p.name || info.label, i ? '#6f9cd6' : '#ff7eb6', b.x, b.z));
    }
  });
  return { group: root, update(t) { updates.forEach((u) => u(t)); } };
}

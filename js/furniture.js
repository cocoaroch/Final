// ─────────────────────────────────────────────────────────────
//  EVERYDAY STUFF
//  Things every bedroom has, so the room feels lived-in before the
//  quiz even starts: curtains, a dresser, a laptop, a mug, slippers…
//  These are always there. (The quiz adds the personal stuff on top.)
// ─────────────────────────────────────────────────────────────
import * as THREE from 'three';

const DESK_TOP = 1.35;
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt, rb, h, s = 20) => new THREE.CylinderGeometry(rt, rb, h, s);
const sph = (r, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h);

function m(geo, mat, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, mat);
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  return o;
}

function curtains() {
  const g = new THREE.Group();
  const fabric = std('#fbe3ec', { roughness: 1, side: THREE.DoubleSide });
  const rod = std('#c9a45c', { metalness: 0.6, roughness: 0.35 });
  const r = m(cyl(0.02, 0.02, 2.9, 10), rod, 1.6, 3.82, -3.86);
  r.rotation.z = Math.PI / 2;
  g.add(r, m(sph(0.04), rod, 0.15, 3.82, -3.86), m(sph(0.04), rod, 3.05, 3.82, -3.86));
  // each panel = a few soft folds
  for (const x0 of [0.3, 2.62]) {
    for (let i = 0; i < 4; i++) {
      const fold = m(cyl(0.065, 0.075, 1.95, 10, 1, true), fabric, x0 + i * 0.09, 2.82, -3.84 + (i % 2) * 0.03);
      fold.scale.z = 0.5;
      g.add(fold);
    }
    const tie = m(new THREE.TorusGeometry(0.17, 0.02, 6, 16), std('#ff8fb8'), x0 + 0.14, 2.35, -3.82);
    tie.rotation.x = Math.PI / 2;
    tie.scale.set(1, 0.5, 1);
    g.add(tie);
  }
  return g;
}

function dresser() {
  const g = new THREE.Group();
  g.position.set(-3.7, 0, 1.28);
  const body = std('#f3ece4', { roughness: 0.6 });
  const knob = std('#c9a45c', { metalness: 0.6, roughness: 0.35 });
  const W = 0.9, D = 0.5, H = 0.95;
  for (const z of [-W / 2 + 0.06, W / 2 - 0.06]) for (const x of [-0.18, 0.18]) g.add(m(cyl(0.025, 0.02, 0.12, 8), knob, x, 0.06, z));
  g.add(m(box(D, H - 0.12, W), body, 0, 0.12 + (H - 0.12) / 2, 0));
  g.add(m(box(D + 0.04, 0.04, W + 0.04), std('#e7ddd0'), 0, H + 0.02, 0));
  for (let i = 0; i < 3; i++) {
    const y = 0.28 + i * 0.25;
    g.add(m(box(0.01, 0.2, W - 0.08), std('#ece3d8'), D / 2 + 0.005, y, 0));
    for (const z of [-0.2, 0.2]) g.add(m(sph(0.025, 10, 8), knob, D / 2 + 0.03, y, z));
  }
  const top = H + 0.04;
  // jewelry box, perfume, a little framed pic, a trinket dish
  g.add(m(box(0.2, 0.1, 0.26), std('#ffb3cf', { roughness: 0.5 }), -0.05, top + 0.05, -0.25));
  g.add(m(box(0.2, 0.02, 0.26), std('#c9a45c', { metalness: 0.5, roughness: 0.4 }), -0.05, top + 0.11, -0.25));
  const glass = std('#ffd1e3', { transparent: true, opacity: 0.75, roughness: 0.1 });
  g.add(m(cyl(0.04, 0.045, 0.12, 14), glass, 0.08, top + 0.06, 0.05), m(cyl(0.012, 0.012, 0.04, 8), knob, 0.08, top + 0.14, 0.05));
  g.add(m(box(0.08, 0.1, 0.06), std('#d9f0ff', { transparent: true, opacity: 0.75, roughness: 0.1 }), 0.12, top + 0.05, 0.17));
  const frame = m(box(0.03, 0.22, 0.18), std('#ffffff'), -0.15, top + 0.11, 0.25);
  frame.rotation.z = 0.12;
  frame.add(m(box(0.005, 0.17, 0.13), std('#ffb38a'), 0.017, 0, 0));
  g.add(frame, m(cyl(0.07, 0.05, 0.03, 18), std('#bfe3d0', { roughness: 0.4 }), 0.1, top + 0.015, -0.05));
  return g;
}

function bedExtras() {
  const g = new THREE.Group();
  // folded throw blanket at the foot of the bed
  const throwMat = std('#f6d6a8', { roughness: 1 });
  g.add(m(box(2.66, 0.06, 0.6), throwMat, -2.65, 0.96, -0.62));
  for (let i = 0; i < 6; i++) g.add(m(box(0.025, 0.015, 0.4), std('#e8b77a'), -2.65 + (i - 2.5) * 0.06, 1.0, -0.21)); // tassels
  // square throw pillow + a little teddy
  const cushion = m(box(0.5, 0.42, 0.14), std('#ffb3cf', { roughness: 1 }), -3.35, 1.13, -3.18);
  cushion.rotation.set(-0.3, 0.2, 0);
  g.add(cushion);
  const fur = std('#c98a5a', { roughness: 1 });
  const teddy = new THREE.Group();
  teddy.position.set(-1.75, 0.93, -3.15);
  teddy.rotation.y = -0.6;
  const tb = m(sph(0.13), fur, 0, 0.13, 0); tb.scale.set(0.9, 1.1, 0.85);
  const th = m(sph(0.1), fur, 0, 0.32, 0);
  teddy.add(tb, th);
  for (const z of [-1, 1]) {
    teddy.add(m(sph(0.04), fur, 0, 0.41, z * 0.07));
    teddy.add(m(sph(0.05), fur, 0.06, 0.05, z * 0.09));
    th.add(m(sph(0.012, 6, 6), std('#111'), 0.09, 0.02, z * 0.04));
  }
  th.add(m(sph(0.035), std('#e8c9a8'), 0.08, -0.02, 0));
  g.add(teddy);
  // slippers by the bed
  for (const z of [-1.25, -1.05]) {
    const s = m(sph(0.1), std('#ffd1e3', { roughness: 1 }), -1.05, 0.04, z);
    s.scale.set(1.6, 0.4, 0.75);
    s.rotation.y = 0.3;
    g.add(s);
  }
  return g;
}

function nightstandStuff() {
  const g = new THREE.Group();
  const top = 0.7;
  // alarm clock
  const clock = m(cyl(0.08, 0.08, 0.06, 20), std('#ff8fb8', { roughness: 0.4 }), -0.6, top + 0.08, -3.38);
  clock.rotation.x = Math.PI / 2;
  clock.rotation.z = 0.5;
  const face = m(cyl(0.065, 0.065, 0.005, 20), std('#ffffff'), 0, 0.031, 0);
  clock.add(face);
  for (const x of [-0.04, 0.04]) g.add(m(cyl(0.01, 0.01, 0.03, 6), std('#c9a45c'), -0.6 + x, top + 0.015, -3.38));
  g.add(clock);
  // book stack + glasses of water
  ['#7fb3e6', '#f4e3c3', '#e07a5f'].forEach((c, i) => {
    const b = m(box(0.22, 0.04, 0.16), std(c), -1.08, top + 0.02 + i * 0.04, -3.4);
    b.rotation.y = (i - 1) * 0.15;
    g.add(b);
  });
  g.add(m(cyl(0.035, 0.03, 0.1, 14), std('#dff3ff', { transparent: true, opacity: 0.5, roughness: 0.05 }), -0.62, top + 0.05, -3.72));
  return g;
}

function deskStuff() {
  const g = new THREE.Group();
  // laptop (hidden when the gaming setup takes over the desk)
  const laptop = new THREE.Group();
  laptop.position.set(1.7, DESK_TOP, -3.45);
  laptop.rotation.y = -0.15;
  const shell = std('#d9dbe0', { metalness: 0.5, roughness: 0.35 });
  laptop.add(m(box(0.5, 0.02, 0.34), shell, 0, 0.01, 0));
  const lid = new THREE.Group();
  lid.position.set(0, 0.02, -0.17);
  lid.rotation.x = -0.3;
  lid.add(m(box(0.5, 0.33, 0.015), shell, 0, 0.165, 0));
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.29), new THREE.MeshBasicMaterial({ color: '#ffc2dc' }));
  screen.position.set(0, 0.165, 0.009);
  lid.add(screen);
  for (const [i, c] of ['#ff7eb6', '#ffffff', '#ffe066'].entries()) {
    const sticker = m(cyl(0.025, 0.025, 0.004, 12), std(c), -0.15 + i * 0.13, 0.2 - i * 0.04, -0.009);
    sticker.rotation.x = Math.PI / 2;
    lid.add(sticker);
  }
  laptop.add(lid);
  g.add(laptop);
  // mug, pencil cup, notebook, desk lamp
  const mug = m(cyl(0.055, 0.05, 0.12, 16), std('#ffb3cf', { roughness: 0.4 }), 2.55, DESK_TOP + 0.06, -3.05);
  const handle = m(new THREE.TorusGeometry(0.035, 0.01, 6, 12), std('#ffb3cf', { roughness: 0.4 }), 0.06, 0, 0);
  mug.add(handle);
  g.add(mug, m(cyl(0.05, 0.05, 0.005, 16), std('#5a3826'), 2.55, DESK_TOP + 0.11, -3.05));
  g.add(m(cyl(0.045, 0.045, 0.12, 14), std('#bfe3d0'), 0.6, DESK_TOP + 0.06, -3.0));
  ['#ff5d8f', '#3ec1d3', '#ffd23f'].forEach((c, i) => {
    const pen = m(cyl(0.008, 0.008, 0.18, 6), std(c), 0.58 + i * 0.02, DESK_TOP + 0.14, -3.0 + (i - 1) * 0.015);
    pen.rotation.z = (i - 1) * 0.15;
    g.add(pen);
  });
  const lampMetal = std('#ffffff', { roughness: 0.4 });
  g.add(m(cyl(0.08, 0.09, 0.025, 16), lampMetal, 0.72, DESK_TOP + 0.012, -3.78));
  const arm = m(cyl(0.012, 0.012, 0.42, 8), lampMetal, 0.72, DESK_TOP + 0.22, -3.78);
  arm.rotation.x = 0.25;
  const shade = m(cyl(0.05, 0.11, 0.12, 16, 1, true), std('#ff8fb8', { side: THREE.DoubleSide }), 0.72, DESK_TOP + 0.43, -3.68);
  shade.rotation.x = 0.7;
  g.add(arm, shade);
  // backpack leaning on the desk + a trash can under it
  const bag = m(box(0.36, 0.42, 0.18), std('#7fb3e6', { roughness: 1 }), 0.28, 0.22, -2.75);
  bag.rotation.set(0.1, 0.5, 0);
  const pocket = m(box(0.26, 0.16, 0.05), std('#6a9fd6', { roughness: 1 }), 0, -0.06, 0.1);
  bag.add(pocket);
  const can = m(cyl(0.14, 0.11, 0.3, 18, 1, true), std('#ffffff', { side: THREE.DoubleSide }), 2.3, 0.15, -3.62);
  g.add(bag, can, m(sph(0.05, 8, 6), std('#f2f2f2'), 2.33, 0.27, -3.6));
  return { group: g, laptop };
}

function laundry() {
  const g = new THREE.Group();
  g.position.set(-0.85, 0, -2.6);
  g.add(m(cyl(0.22, 0.18, 0.4, 20, 1, true), std('#e8d3a8', { side: THREE.DoubleSide, roughness: 1 }), 0, 0.2, 0));
  g.add(m(cyl(0.18, 0.18, 0.02, 20), std('#d9c19a'), 0, 0.01, 0));
  [['#ff8fb8', 0.05, 0.36], ['#ffffff', -0.07, 0.38], ['#7fb3e6', 0.02, 0.42]].forEach(([c, x, y]) => {
    const cloth = m(sph(0.12, 10, 8), std(c, { roughness: 1 }), x, y, (x * 2));
    cloth.scale.set(1, 0.45, 0.85);
    g.add(cloth);
  });
  const sock = m(new THREE.CapsuleGeometry(0.03, 0.12, 4, 8), std('#ffd1e3'), 0.28, 0.03, 0.12);
  sock.rotation.z = Math.PI / 2;
  sock.rotation.y = 0.6;
  g.add(sock);
  return g;
}

function wallClock() {
  const g = new THREE.Group();
  g.position.set(-0.05, 3.2, -3.97);
  const rim = m(cyl(0.24, 0.24, 0.05, 32), std('#ff8fb8', { roughness: 0.4 }));
  rim.rotation.x = Math.PI / 2;
  const face = m(cyl(0.21, 0.21, 0.01, 32), std('#fffafc'), 0, 0, 0.03);
  face.rotation.x = Math.PI / 2;
  g.add(rim, face);
  const ink = std('#c2185b');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.add(m(box(0.012, i % 3 ? 0.02 : 0.04, 0.005), ink, Math.sin(a) * 0.17, Math.cos(a) * 0.17, 0.04));
  }
  const hour = new THREE.Group(); hour.position.z = 0.045;
  hour.add(m(box(0.014, 0.1, 0.005), ink, 0, 0.05, 0));
  const minute = new THREE.Group(); minute.position.z = 0.05;
  minute.add(m(box(0.01, 0.15, 0.005), ink, 0, 0.075, 0));
  g.add(hour, minute);
  return { group: g, hour, minute };
}

export function buildFurniture() {
  const root = new THREE.Group();
  const desk = deskStuff();
  const clock = wallClock();
  root.add(curtains(), dresser(), bedExtras(), nightstandStuff(), desk.group, laundry(), clock.group);
  return {
    group: root,
    laptop: desk.laptop,
    update() {
      // the wall clock shows your real time ⏰
      const d = new Date();
      clock.minute.rotation.z = -((d.getMinutes() + d.getSeconds() / 60) / 60) * Math.PI * 2;
      clock.hour.rotation.z = -(((d.getHours() % 12) + d.getMinutes() / 60) / 12) * Math.PI * 2;
    },
  };
}

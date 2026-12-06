// ─────────────────────────────────────────────────────────────
//  ROOM
//  Builds the 3D room and morphs it toward whatever "state" you give it.
//  room.applyState(state)        → animate to the new look
//  room.applyState(state, true)  → snap instantly
// ─────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DECOR, buildArtistWall } from './decor.js';
import { makePosterTexture, makeRugTexture } from './textures.js';
import { buildPets } from './pets.js';
import { getArtist } from './artists.js';
import { buildFurniture as buildEverydayStuff } from './furniture.js';

const HALF = 4;      // room is 8 × 8
const WALL_H = 4.5;
const T = 0.2;       // wall thickness

export const STARTER_STATE = Object.freeze({
  wall: '#e7e1d9',
  floor: '#c8b9a4',
  bedding: '#efebe4',
  pillow: '#fbf9f5',
  rug: '#d8cfc2',
  lighting: 'neutral',
  sky: 'day',
  posterA: null,
  posterB: null,
  decor: Object.freeze([]),
  artist: null,    // name typed in the quiz → poster wall
  led: null,       // LED strip color (from the artist)
  rugStyle: null,  // sunset | hearts | checker | checkerPink | persian | stripes
  pets: Object.freeze([]),
});

export const cloneState = (s) => ({
  ...s,
  decor: [...(s.decor || [])],
  pets: (s.pets || []).map((p) => ({ ...p })),
});

export const LIGHTING = {
  neutral: { ambient: '#ffffff', ambientI: 0.6,  sun: '#fff6ea', sunI: 1.8, lamp: '#ffd9a0', lampI: 1.5, bg: '#18181d' },
  bright:  { ambient: '#ffffff', ambientI: 0.8,  sun: '#fffbe8', sunI: 2.6, lamp: '#fff1c9', lampI: 1.0, bg: '#1d2129' },
  cozy:    { ambient: '#ffcf99', ambientI: 0.35, sun: '#ffb36b', sunI: 0.7, lamp: '#ff9d3c', lampI: 5.0, bg: '#1d140e' },
  neon:    { ambient: '#b18cff', ambientI: 0.45, sun: '#ff4fd8', sunI: 1.0, lamp: '#3de8ff', lampI: 5.0, bg: '#120a1f' },
  moody:   { ambient: '#7f8fb3', ambientI: 0.25, sun: '#9fb3ff', sunI: 0.5, lamp: '#ffb070', lampI: 4.0, bg: '#0c0f15' },
  soft:    { ambient: '#ffe6f0', ambientI: 0.6,  sun: '#ffe9f2', sunI: 1.3, lamp: '#ffc4d8', lampI: 2.5, bg: '#1e1719' },
};

export const SKY = { day: '#9fd4ff', sunset: '#ff9a6b', night: '#1a2350', storm: '#56606e' };

const easeOutBack = (x) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, mat);
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  return o;
}

export class Room {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(LIGHTING.neutral.bg);

    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    this.camera.position.set(9, 6.8, 9);

    const c = (this.controls = new OrbitControls(this.camera, canvas));
    c.target.set(0, 1.4, -0.4);
    c.enableDamping = true;
    c.enablePan = false;
    c.minDistance = 6;
    c.maxDistance = 18;
    c.minPolarAngle = 0.3;
    c.maxPolarAngle = 1.38;         // don't go under the floor
    c.minAzimuthAngle = -0.15;      // keep the camera on the open side
    c.maxAzimuthAngle = Math.PI / 2 + 0.15;
    c.update();

    this.clock = new THREE.Clock();
    this.pops = [];
    this.decor = new Map();
    this.viewOffset = { x: 0, y: 0 };
    this.flash = 0;
    this.white = new THREE.Color('#ffffff');
    this.dynamic = { artist: { sig: undefined, item: null }, pets: { sig: undefined, item: null } };
    this.rugTextures = {};

    this.buildLights();
    this.buildShell();
    this.buildFurniture();
    this.extras = buildEverydayStuff(); // curtains, dresser, laptop, slippers…
    this.scene.add(this.extras.group);
    this.applyState(STARTER_STATE, true);

    window.addEventListener('resize', () => this.resize());
    this.resize();
    this.renderer.setAnimationLoop(() => this.tick());
  }

  // ── Building ───────────────────────────────────────────────
  buildLights() {
    this.ambient = new THREE.AmbientLight(0xffffff, 0.6);
    this.sun = new THREE.DirectionalLight(0xffffff, 1.8);
    this.sun.position.set(7, 10, 6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    Object.assign(this.sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 });
    this.sun.shadow.camera.updateProjectionMatrix();
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.02;
    this.lamp = new THREE.PointLight(0xffd9a0, 1.5, 12, 1);
    this.lamp.position.set(-0.85, 1.15, -3.35);
    this.scene.add(this.ambient, this.sun, this.lamp);
    this.lightTarget = {
      ambient: new THREE.Color(), ambientI: 0.6,
      sun: new THREE.Color(), sunI: 1.8,
      lamp: new THREE.Color(), lampI: 1.5,
      bg: new THREE.Color(),
    };
  }

  buildShell() {
    // Materials that the quiz can recolor
    this.mats = {
      wall: std('#fff'),
      floor: std('#fff', { roughness: 0.7 }),
      bedding: std('#fff', { roughness: 0.95 }),
      pillow: std('#fff', { roughness: 0.95 }),
      rug: std('#fff', { roughness: 1 }),
    };
    this.colorTarget = {};
    for (const k of Object.keys(this.mats)) this.colorTarget[k] = new THREE.Color();

    const floor = mesh(box(HALF * 2 + T, T, HALF * 2 + T), this.mats.floor, -T / 2, -T / 2, -T / 2);
    const back = mesh(box(HALF * 2 + T, WALL_H, T), this.mats.wall, -T / 2, WALL_H / 2, -HALF - T / 2);
    const left = mesh(box(T, WALL_H, HALF * 2), this.mats.wall, -HALF - T / 2, WALL_H / 2, 0);
    back.castShadow = left.castShadow = false;
    const trim = std('#f7f4ef');
    this.scene.add(floor, back, left,
      mesh(box(HALF * 2, 0.18, 0.04), trim, 0, 0.09, -HALF + 0.02),
      mesh(box(0.04, 0.18, HALF * 2), trim, -HALF + 0.02, 0.09, 0));

    // Window (its "glass" shows the sky)
    const win = new THREE.Group();
    win.position.set(1.6, 2.85, -HALF);
    this.skyColor = new THREE.Color(SKY.day);
    this.skyTarget = new THREE.Color(SKY.day);
    this.glass = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.3), new THREE.MeshBasicMaterial({ color: this.skyColor.clone() }));
    this.glass.position.z = 0.012;
    const frame = std('#fbfbf8', { roughness: 0.5 });
    win.add(this.glass,
      mesh(box(2.0, 0.1, 0.1), frame, 0, 0.7, 0.05),
      mesh(box(2.0, 0.1, 0.1), frame, 0, -0.7, 0.05),
      mesh(box(0.1, 1.5, 0.1), frame, -0.95, 0, 0.05),
      mesh(box(0.1, 1.5, 0.1), frame, 0.95, 0, 0.05),
      mesh(box(0.05, 1.3, 0.06), frame, 0, 0, 0.04),
      mesh(box(1.8, 0.05, 0.06), frame, 0, 0, 0.04),
      mesh(box(2.2, 0.08, 0.25), frame, 0, -0.78, 0.12));

    // Stars (fade in at night)
    const starPos = [];
    for (let i = 0; i < 45; i++) starPos.push((Math.random() - 0.5) * 1.7, (Math.random() - 0.5) * 1.2, 0.02);
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
    this.stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 0.035, transparent: true, opacity: 0 }));
    win.add(this.stars);
    this.scene.add(win);

    // LED strip along the top of both walls (color comes from your artist)
    this.ledColor = new THREE.Color('#000000');
    this.ledTarget = new THREE.Color('#000000');
    this.ledMat = new THREE.MeshBasicMaterial({ color: this.ledColor });
    this.ledLevel = 0;
    const ledBack = new THREE.Mesh(box(HALF * 2, 0.04, 0.04), this.ledMat);
    ledBack.position.set(0, WALL_H - 0.12, -HALF + 0.03);
    const ledSide = new THREE.Mesh(box(0.04, 0.04, HALF * 2), this.ledMat);
    ledSide.position.set(-HALF + 0.03, WALL_H - 0.12, 0);
    this.ledLights = [new THREE.PointLight('#000', 0, 7, 1), new THREE.PointLight('#000', 0, 7, 1)];
    this.ledLights[0].position.set(0.5, WALL_H - 0.5, -HALF + 0.6);
    this.ledLights[1].position.set(-HALF + 0.6, WALL_H - 0.5, 0.5);
    this.ledGroup = new THREE.Group();
    this.ledGroup.add(ledBack, ledSide, ...this.ledLights);
    this.ledGroup.visible = false;
    this.scene.add(this.ledGroup);
  }

  buildFurniture() {
    const wood = std('#a88565', { roughness: 0.7 });
    const white = std('#f6f4f0');
    const brass = std('#c9a45c', { metalness: 0.6, roughness: 0.35 });

    // Bed (back-left corner)
    const bx = -2.65, bz = -2.1;
    const pillow = mesh(new THREE.CapsuleGeometry(0.15, 1.3, 6, 16), this.mats.pillow, bx, 0.96, -3.45);
    pillow.rotation.z = Math.PI / 2;
    pillow.scale.set(1, 1, 1.9);
    this.scene.add(
      mesh(box(2.7, 0.45, 3.8), wood, bx, 0.225, bz),
      mesh(box(2.5, 0.35, 3.6), white, bx, 0.625, bz),
      mesh(box(2.62, 0.14, 2.4), this.mats.bedding, bx, 0.86, bz + 0.7),
      mesh(box(2.7, 1.5, 0.15), wood, bx, 0.75, -HALF + 0.075),
      pillow,
    );

    // Nightstand + lamp
    this.shadeMat = new THREE.MeshStandardMaterial({ color: '#fff8ec', emissive: '#ffd9a0', emissiveIntensity: 0.6, side: THREE.DoubleSide, roughness: 0.9 });
    this.scene.add(
      mesh(box(0.8, 0.7, 0.7), wood, -0.85, 0.35, -3.55),
      mesh(box(0.12, 0.05, 0.03), brass, -0.85, 0.45, -3.19),
      mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.05, 20), brass, -0.85, 0.725, -3.55),
      mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.35, 8), brass, -0.85, 0.92, -3.55),
      mesh(new THREE.CylinderGeometry(0.15, 0.26, 0.32, 24, 1, true), this.shadeMat, -0.85, 1.15, -3.55),
    );

    // Desk + chair (under the window)
    this.scene.add(mesh(box(2.2, 0.08, 1.0), wood, 1.6, 1.31, -3.45));
    for (const x of [0.6, 2.6]) for (const z of [-3.9, -3.0]) this.scene.add(mesh(box(0.07, 1.27, 0.07), wood, x, 0.635, z));
    this.scene.add(mesh(box(0.6, 0.06, 0.6), white, 1.6, 0.75, -2.55), mesh(box(0.6, 0.7, 0.06), white, 1.6, 1.12, -2.27));
    for (const x of [1.35, 1.85]) for (const z of [-2.8, -2.3]) this.scene.add(mesh(box(0.05, 0.72, 0.05), white, x, 0.36, z));

    // Rug
    const rug = (this.rug = mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.04, 48), this.mats.rug, 0.9, 0.02, 0.7));
    rug.castShadow = false;
    this.scene.add(rug);

    // Two poster slots (hidden until the quiz fills them)
    const slot = (x, y, z, ry) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.rotation.y = ry;
      const art = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.6), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8 }));
      art.position.z = 0.032;
      g.add(mesh(box(1.25, 1.72, 0.03), std('#fdfdfd'), 0, 0, 0.015), art);
      g.visible = false;
      this.scene.add(g);
      return { group: g, art, kind: null };
    };
    this.posters = {
      posterA: slot(-2.65, 2.75, -HALF, 0),
      posterB: slot(-HALF, 2.7, 0.9, Math.PI / 2),
    };
  }

  // ── State ─────────────────────────────────────────────────
  applyState(next, instant = false) {
    const s = cloneState({ ...STARTER_STATE, ...next });
    this.state = s;
    this.instant = instant;

    // Patterned rug? Then the texture decides the colors.
    if (s.rugStyle) {
      this.rugTextures[s.rugStyle] ||= makeRugTexture(s.rugStyle);
      this.mats.rug.map = this.rugTextures[s.rugStyle];
    } else this.mats.rug.map = null;
    this.mats.rug.needsUpdate = true;

    for (const k of Object.keys(this.mats)) {
      this.colorTarget[k].set(k === 'rug' && s.rugStyle ? '#ffffff' : s[k]);
      if (instant) this.mats[k].color.copy(this.colorTarget[k]);
    }

    const L = LIGHTING[s.lighting] || LIGHTING.neutral;
    const lt = this.lightTarget;
    lt.ambient.set(L.ambient); lt.ambientI = L.ambientI;
    lt.sun.set(L.sun); lt.sunI = L.sunI;
    lt.lamp.set(L.lamp); lt.lampI = L.lampI;
    lt.bg.set(L.bg);
    this.skyTarget.set(SKY[s.sky] || SKY.day);
    this.ledTarget.set(s.led || '#000000');
    if (s.led) this.ledGroup.visible = true;
    if (instant) this.snapLights();

    // Classic posters (some spots get taken over by newer stuff)
    const hide = {
      posterA: s.decor.includes('photoWall'),  // photo wall goes above the bed
      posterB: !!s.artist,                      // artist posters take the side wall
    };
    for (const key of ['posterA', 'posterB']) {
      const p = this.posters[key];
      const kind = hide[key] ? null : s[key];
      if (kind === p.kind) continue;
      p.kind = kind;
      if (!kind) { p.group.visible = false; continue; }
      p.art.material.map?.dispose();
      p.art.material.map = makePosterTexture(kind);
      p.art.material.needsUpdate = true;
      p.group.visible = true;
      this.pop(p.group, instant);
    }

    // Decorations
    this.extras.laptop.visible = !s.decor.includes('gaming'); // gaming setup takes the desk
    const want = new Set(s.decor);
    if (want.has('vintageShelf')) want.delete('books'); // same spot
    for (const [name, item] of this.decor) {
      if (!want.has(name)) { this.scene.remove(item.group); this.decor.delete(name); }
    }
    for (const name of want) {
      if (this.decor.has(name) || !DECOR[name]) continue;
      const item = DECOR[name]();
      this.scene.add(item.group);
      this.decor.set(name, item);
      this.pop(item.group, instant);
    }

    // Things built from what you typed
    this.setDynamic('artist', s.artist, (name) => buildArtistWall(getArtist(name)));
    this.setDynamic('pets', s.pets.length ? s.pets : null, (pets) => buildPets(pets));
  }

  // Rebuild a typed-answer object only when its value actually changes
  setDynamic(key, value, build) {
    const slot = this.dynamic[key];
    const sig = JSON.stringify(value ?? null);
    if (slot.sig === sig) return;
    slot.sig = sig;
    if (slot.item) this.scene.remove(slot.item.group);
    slot.item = value ? build(value) : null;
    if (slot.item) {
      this.scene.add(slot.item.group);
      this.pop(slot.item.group, this.instant);
    }
  }

  snapLights() {
    const lt = this.lightTarget;
    this.ambient.color.copy(lt.ambient); this.ambient.intensity = lt.ambientI;
    this.sun.color.copy(lt.sun); this.sun.intensity = lt.sunI;
    this.lamp.color.copy(lt.lamp); this.lamp.intensity = lt.lampI;
    this.scene.background.copy(lt.bg);
    this.skyColor.copy(this.skyTarget);
    this.stars.material.opacity = this.state.sky === 'night' ? 1 : 0;
    this.ledColor.copy(this.ledTarget);
  }

  pop(obj, instant) {
    // Groups sitting at the room's origin pop each piece in place instead
    if (obj.position.lengthSq() === 0 && obj.children.length) {
      obj.children.forEach((ch) => this.pop(ch, instant));
      return;
    }
    obj.userData.baseScale ||= obj.scale.clone();
    const base = obj.userData.baseScale;
    this.pops = this.pops.filter((p) => p.obj !== obj);
    if (instant) { obj.scale.copy(base); return; }
    obj.scale.copy(base).multiplyScalar(0.001);
    this.pops.push({ obj, base, t: 0 });
  }

  // ── Loop ──────────────────────────────────────────────────
  tick() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;
    const k = 1 - Math.pow(0.02, dt); // smooth ease toward targets (~1s)

    for (const key of Object.keys(this.mats)) this.mats[key].color.lerp(this.colorTarget[key], k);

    const lt = this.lightTarget;
    this.ambient.color.lerp(lt.ambient, k); this.ambient.intensity += (lt.ambientI - this.ambient.intensity) * k;
    this.sun.color.lerp(lt.sun, k);         this.sun.intensity += (lt.sunI - this.sun.intensity) * k;
    this.lamp.color.lerp(lt.lamp, k);       this.lamp.intensity += (lt.lampI - this.lamp.intensity) * k;
    this.shadeMat.emissive.copy(this.lamp.color);
    this.scene.background.lerp(lt.bg, k);

    // Sky, stars, and the occasional lightning flash
    this.skyColor.lerp(this.skyTarget, k);
    const starGoal = this.state.sky === 'night' ? 1 : 0;
    this.stars.material.opacity += (starGoal - this.stars.material.opacity) * k;
    if (this.state.sky === 'storm' && Math.random() < 0.006) this.flash = 1;
    this.flash *= 0.88;
    this.glass.material.color.copy(this.skyColor).lerp(this.white, this.flash);

    // Pop-in animation for new things
    for (const p of this.pops) {
      p.t += dt * 2.2;
      p.obj.scale.copy(p.base).multiplyScalar(Math.max(0.001, easeOutBack(Math.min(p.t, 1))));
    }
    this.pops = this.pops.filter((p) => p.t < 1);

    this.extras.update(t);
    for (const item of this.decor.values()) item.update?.(t);
    for (const slot of Object.values(this.dynamic)) slot.item?.update?.(t);

    // LED strip fades between colors (and off)
    this.ledColor.lerp(this.ledTarget, k);
    this.ledMat.color.copy(this.ledColor);
    const lvl = this.ledColor.r + this.ledColor.g + this.ledColor.b;
    this.ledLights.forEach((l) => { l.color.copy(this.ledColor); l.intensity = Math.min(2.2, lvl * 1.4); });
    if (!this.state.led && lvl < 0.02) this.ledGroup.visible = false;

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  // ── Sizing / snapshots ────────────────────────────────────
  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    const aspect = w / h;
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 1.2 ? Math.min(72, 48 / aspect) : 40; // widen on phones
    this.applyViewOffset();
  }

  // Shift the room so it isn't hidden behind the quiz panel
  setViewOffset(x, y) {
    this.viewOffset = { x, y };
    this.applyViewOffset();
  }

  applyViewOffset() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    const { x, y } = this.viewOffset;
    if (!x && !y) this.camera.clearViewOffset();
    else this.camera.setViewOffset(w, h, x, y, w, h);
    this.camera.updateProjectionMatrix();
  }

  // Small JPEG thumbnail for the gallery
  snapshot(width = 480, height = 320) {
    const saved = { ...this.viewOffset };
    this.setViewOffset(0, 0);
    this.renderer.render(this.scene, this.camera);
    const src = this.renderer.domElement;
    const out = document.createElement('canvas');
    out.width = width; out.height = height;
    const scale = Math.max(width / src.width, height / src.height);
    const dw = src.width * scale, dh = src.height * scale;
    out.getContext('2d').drawImage(src, (width - dw) / 2, (height - dh) / 2, dw, dh);
    this.setViewOffset(saved.x, saved.y);
    return out.toDataURL('image/jpeg', 0.8);
  }
}

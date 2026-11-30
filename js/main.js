import { Room, STARTER_STATE, cloneState } from './room.js';
import { QUESTIONS, VIBES } from './quiz-data.js';
import * as gallery from './storage.js';

const $ = (sel) => document.querySelector(sel);
const room = new Room($('#scene'));
const panel = $('#panel');
const dlg = $('#gallery');

let state = cloneState(STARTER_STATE);
let vibes = {};
let qIndex = 0;
let locked = false;
let result = null;
let advanceTimer = null;

// ── Layout ──────────────────────────────────────────────────
function showView(name) {
  document.querySelectorAll('.view').forEach((v) => { v.hidden = v.id !== `view-${name}`; });
  setPanelOpen(true);
}

function setPanelOpen(open) {
  panel.classList.toggle('collapsed', !open);
  $('#btn-show-panel').hidden = open;
  requestAnimationFrame(layout);
}

function layout() {
  if (panel.classList.contains('collapsed')) return room.setViewOffset(0, 0);
  if (window.innerWidth > 820) room.setViewOffset(Math.round((panel.offsetWidth + 24) / 2), 0);
  else room.setViewOffset(0, Math.round(panel.offsetHeight / 2));
}
window.addEventListener('resize', layout);

// ── Quiz ────────────────────────────────────────────────────
function startQuiz() {
  clearTimeout(advanceTimer);
  state = cloneState(STARTER_STATE);
  vibes = {};
  qIndex = 0;
  room.applyState(state);
  $('#btn-save').disabled = false;
  $('#r-name').value = '';
  showView('quiz');
  renderQuestion();
}

function renderQuestion() {
  const q = QUESTIONS[qIndex];
  $('#q-count').textContent = `QUESTION ${qIndex + 1} / ${QUESTIONS.length}`;
  $('#q-text').textContent = q.q;
  $('#progress-bar').style.width = `${(qIndex / QUESTIONS.length) * 100}%`;
  $('#q-note').textContent = '';
  const wrap = $('#q-answers');
  wrap.replaceChildren(...q.answers.map((a, i) => {
    const b = document.createElement('button');
    b.className = 'answer';
    const key = document.createElement('span');
    key.className = 'key';
    key.textContent = i + 1;
    b.append(key, a.text);
    b.addEventListener('click', () => choose(i));
    return b;
  }));
  locked = false;
  requestAnimationFrame(layout);
}

function choose(i) {
  if (locked) return;
  locked = true;
  const a = QUESTIONS[qIndex].answers[i];
  [...$('#q-answers').children].forEach((b, j) => { b.disabled = true; b.classList.toggle('picked', j === i); });

  for (const [k, v] of Object.entries(a.set || {})) {
    if (k === 'decor') v.forEach((d) => { if (!state.decor.includes(d)) state.decor.push(d); });
    else state[k] = v;
  }
  for (const [k, n] of Object.entries(a.vibe || {})) vibes[k] = (vibes[k] || 0) + n;

  room.applyState(state);
  $('#q-note').textContent = a.note;
  $('#progress-bar').style.width = `${((qIndex + 1) / QUESTIONS.length) * 100}%`;

  advanceTimer = setTimeout(() => {
    qIndex++;
    if (qIndex < QUESTIONS.length) renderQuestion();
    else finish();
  }, 1500);
}

function computeResult() {
  const ranked = Object.keys(VIBES).map((k) => [k, vibes[k] || 0]).sort((a, b) => b[1] - a[1]);
  const [top, second] = ranked;
  const total = ranked.reduce((sum, [, n]) => sum + n, 0) || 1;
  return {
    title: `${VIBES[top[0]].adj} ${VIBES[second[0]].noun}`,
    blurb: VIBES[top[0]].blurb,
    breakdown: ranked.filter(([, n]) => n > 0).slice(0, 3)
      .map(([k, n]) => ({ ...VIBES[k], pct: Math.round((n / total) * 100) })),
  };
}

function finish() {
  result = computeResult();
  $('#r-title').textContent = result.title;
  $('#r-blurb').textContent = result.blurb;
  $('#r-vibes').replaceChildren(...result.breakdown.map((b) => {
    const row = document.createElement('div');
    row.className = 'vibe';
    const label = document.createElement('span');
    label.textContent = `${b.emoji} ${b.label}`;
    const bar = document.createElement('span');
    bar.className = 'vibe-bar';
    const fill = document.createElement('i');
    fill.style.width = `${b.pct}%`;
    bar.append(fill);
    const pct = document.createElement('span');
    pct.className = 'vibe-pct';
    pct.textContent = `${b.pct}%`;
    row.append(label, bar, pct);
    return row;
  }));
  showView('result');
}

// ── Saving & gallery ───────────────────────────────────────
function saveRoom() {
  const name = $('#r-name').value.trim() || result.title;
  const entry = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name,
    title: result.title,
    blurb: result.blurb,
    state: cloneState(state),
    createdAt: Date.now(),
    thumb: room.snapshot(),
  };
  if (gallery.add(entry)) {
    toast(`Saved “${name}” to your gallery 🎉`);
    $('#btn-save').disabled = true;
    updateCount();
  } else {
    toast('Couldn’t save — browser storage might be full.');
  }
}

function updateCount() {
  const n = gallery.list().length;
  $('#gallery-count').textContent = n ? n : '';
}

function button(label, cls, onClick) {
  const b = document.createElement('button');
  b.className = cls;
  b.textContent = label;
  b.addEventListener('click', onClick);
  return b;
}

function renderGallery() {
  const items = gallery.list();
  $('#gallery-empty').hidden = items.length > 0;
  $('#gallery-grid').replaceChildren(...items.map((e) => {
    const card = document.createElement('article');
    card.className = 'card';
    const img = document.createElement('img');
    img.src = e.thumb;
    img.alt = `3D room: ${e.name}`;
    img.addEventListener('click', () => viewSaved(e));
    const body = document.createElement('div');
    body.className = 'card-body';
    const h = document.createElement('h3'); h.textContent = e.name;
    const p = document.createElement('p'); p.textContent = e.title;
    const small = document.createElement('small'); small.textContent = new Date(e.createdAt).toLocaleDateString();
    body.append(h, p, small);
    const del = button('Delete', 'ghost small', () => {
      if (del.dataset.armed) { gallery.remove(e.id); renderGallery(); updateCount(); return; }
      del.dataset.armed = '1';
      del.textContent = 'Sure?';
      setTimeout(() => { delete del.dataset.armed; del.textContent = 'Delete'; }, 2500);
    });
    const actions = document.createElement('div');
    actions.className = 'card-actions';
    actions.append(button('View room', 'primary small', () => viewSaved(e)), del);
    card.append(img, body, actions);
    return card;
  }));
}

function openGallery() { renderGallery(); dlg.showModal(); }

function viewSaved(e) {
  clearTimeout(advanceTimer);
  dlg.close();
  state = cloneState(e.state);
  room.applyState(state);
  $('#v-name').textContent = e.name;
  $('#v-title').textContent = e.title;
  $('#v-blurb').textContent = e.blurb;
  showView('viewing');
}

// ── Little helpers ─────────────────────────────────────────
let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

// ── Wire up buttons ────────────────────────────────────────
$('#btn-start').addEventListener('click', startQuiz);
$('#btn-retake').addEventListener('click', startQuiz);
$('#btn-quiz-from-view').addEventListener('click', startQuiz);
$('#btn-save').addEventListener('click', saveRoom);
$('#btn-gallery').addEventListener('click', openGallery);
$('#btn-back-gallery').addEventListener('click', openGallery);
$('#btn-close-gallery').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
$('#btn-look').addEventListener('click', () => setPanelOpen(false));
$('#btn-show-panel').addEventListener('click', () => setPanelOpen(true));

// Press 1–4 to answer
document.addEventListener('keydown', (e) => {
  if (dlg.open || $('#view-quiz').hidden || e.target.matches('input, textarea')) return;
  const i = Number(e.key) - 1;
  if (i >= 0 && i < (QUESTIONS[qIndex]?.answers.length ?? 0)) choose(i);
});

showView('intro');
updateCount();

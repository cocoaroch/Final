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
let details = [];   // personal bits from typed answers (artist, pet…)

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
  const wide = window.innerWidth > 820;
  const titleRoom = wide ? -45 : -20; // nudge the room down, below the big title
  if (panel.classList.contains('collapsed')) return room.setViewOffset(0, titleRoom);
  if (wide) room.setViewOffset(Math.round((panel.offsetWidth + 24) / 2), titleRoom);
  else room.setViewOffset(0, Math.round(panel.offsetHeight / 2));
}
window.addEventListener('resize', layout);

// ── Quiz ────────────────────────────────────────────────────
function startQuiz() {
  clearTimeout(advanceTimer);
  state = cloneState(STARTER_STATE);
  vibes = {};
  details = [];
  qIndex = 0;
  room.applyState(state);
  $('#btn-save').disabled = false;
  $('#btn-save').textContent = 'Save to gallery';
  $('#btn-share').hidden = true;
  savedId = null;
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
  if (q.type === 'text') renderTextQuestion(q);
  else renderChoices(q);
  locked = false;
  requestAnimationFrame(layout);
}

function renderChoices(q) {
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
}

// Type-your-own answer: text box + live hint + quick-pick chips
function renderTextQuestion(q) {
  const form = document.createElement('form');
  form.className = 'type-answer';
  const input = document.createElement('input');
  input.maxLength = 60;
  input.placeholder = q.placeholder || 'Type your answer…';
  input.autocomplete = 'off';
  input.setAttribute('aria-label', q.q);
  const go = document.createElement('button');
  go.type = 'submit';
  go.className = 'primary';
  go.textContent = 'Go →';
  go.disabled = true;
  const row = document.createElement('div');
  row.className = 'type-row';
  row.append(input, go);

  const hint = document.createElement('p');
  hint.className = 'type-hint';
  hint.setAttribute('aria-live', 'polite');

  const chips = document.createElement('div');
  chips.className = 'chips';
  const label = document.createElement('span');
  label.className = 'chips-label';
  label.textContent = 'or tap one:';
  chips.append(label, ...(q.chips || []).map((c) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = c;
    b.addEventListener('click', () => { input.value = c; answerText(c); });
    return b;
  }));

  input.addEventListener('input', () => {
    go.disabled = !input.value.trim();
    hint.textContent = q.preview ? q.preview(input.value) : '';
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (input.value.trim()) answerText(input.value);
  });

  form.append(row, hint, chips);
  $('#q-answers').replaceChildren(form);
  if (window.matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
}

// Shared by both kinds of question: change the room, add vibe points, move on
function applyAnswer(a) {
  for (const [k, v] of Object.entries(a.set || {})) {
    if (k === 'decor') v.forEach((d) => { if (!state.decor.includes(d)) state.decor.push(d); });
    else state[k] = v;
  }
  for (const [k, n] of Object.entries(a.vibe || {})) vibes[k] = (vibes[k] || 0) + n;
  if (a.summary) details.push(a.summary);

  room.applyState(state);
  $('#q-note').textContent = a.note;
  $('#progress-bar').style.width = `${((qIndex + 1) / QUESTIONS.length) * 100}%`;

  // typed answers get a bit longer so you can read the note
  advanceTimer = setTimeout(() => {
    qIndex++;
    if (qIndex < QUESTIONS.length) renderQuestion();
    else finish();
  }, a.summary ? 2600 : 1500);
}

function choose(i) {
  if (locked) return;
  locked = true;
  const a = QUESTIONS[qIndex].answers[i];
  [...$('#q-answers').children].forEach((b, j) => { b.disabled = true; b.classList.toggle('picked', j === i); });
  applyAnswer(a);
}

function answerText(text) {
  if (locked) return;
  locked = true;
  $('#q-answers').querySelectorAll('input, button').forEach((el) => (el.disabled = true));
  applyAnswer(QUESTIONS[qIndex].resolve(text));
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

function renderDetails(el, items = []) {
  el.replaceChildren(...items.map((d) => {
    const row = document.createElement('div');
    row.className = 'detail';
    const k = document.createElement('span');
    k.textContent = `${d.icon} ${d.label}`;
    const v = document.createElement('strong');
    v.textContent = d.value;
    row.append(k, v);
    return row;
  }));
  el.hidden = !items.length;
}

function finish() {
  result = computeResult();
  $('#r-title').textContent = result.title;
  $('#r-blurb').textContent = result.blurb;
  renderDetails($('#r-details'), details);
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
let savedId = null;

async function saveRoom() {
  const btn = $('#btn-save');
  const name = $('#r-name').value.trim() || result.title;
  btn.disabled = true;
  btn.textContent = 'Saving…';
  try {
    const saved = await gallery.add({
      name,
      title: result.title,
      blurb: result.blurb,
      details: [...details],
      vibes: { ...vibes },
      state: cloneState(state),
      thumb: room.snapshot(),
    });
    savedId = saved.id;
    btn.textContent = 'Saved ✓';
    $('#btn-share').hidden = !gallery.isOnline();
    toast(gallery.isOnline() ? `Saved “${saved.name}” to the gallery 🎉` : `Saved “${saved.name}” on this device 🎉`);
    updateCount();
  } catch (err) {
    btn.disabled = false;
    btn.textContent = 'Save to gallery';
    toast(err.message);
  }
}

async function copyShareLink() {
  const link = gallery.shareLink(savedId);
  try { await navigator.clipboard.writeText(link); toast('Link copied! Send it to a friend 💌'); }
  catch { prompt('Copy this link:', link); }
}

async function updateCount() {
  try {
    const { total } = await gallery.list();
    $('#gallery-count').textContent = total ? total : '';
  } catch { /* the count is just a nice-to-have */ }
}

function button(label, cls, onClick) {
  const b = document.createElement('button');
  b.className = cls;
  b.textContent = label;
  b.addEventListener('click', onClick);
  return b;
}

async function renderGallery() {
  $('#gallery-empty').hidden = true;
  $('#gallery-grid').replaceChildren();
  $('#gallery-status').textContent = 'Loading rooms…';
  let items = [];
  try {
    items = (await gallery.list()).rooms;
    $('#gallery-status').textContent = gallery.isOnline()
      ? 'Rooms from everyone who took the quiz. The ones marked “Yours” you can delete.'
      : 'Can’t reach the server, so these are just the rooms saved on this device.';
  } catch (err) {
    $('#gallery-status').textContent = err.message;
  }
  $('#gallery-empty').hidden = items.length > 0;
  $('#gallery-grid').replaceChildren(...items.map((e) => {
    const card = document.createElement('article');
    card.className = 'card';
    const img = document.createElement('img');
    img.src = e.thumb || '';
    img.alt = `3D bedroom called ${e.name}`;
    img.loading = 'lazy';
    img.addEventListener('click', () => viewSaved(e));
    const body = document.createElement('div');
    body.className = 'card-body';
    const h = document.createElement('h3'); h.textContent = e.name;
    const p = document.createElement('p'); p.textContent = e.title;
    const small = document.createElement('small');
    small.textContent = new Date(e.createdAt).toLocaleDateString();
    if (gallery.isMine(e.id)) {
      const tag = document.createElement('span');
      tag.className = 'mine';
      tag.textContent = 'Yours';
      small.append(' · ', tag);
    }
    body.append(h, p, small);
    const actions = document.createElement('div');
    actions.className = 'card-actions';
    actions.append(button('View room', 'primary small', () => viewSaved(e)));
    if (gallery.isMine(e.id)) {
      const del = button('Delete', 'ghost small', async () => {
        if (!del.dataset.armed) {
          del.dataset.armed = '1';
          del.textContent = 'Sure?';
          setTimeout(() => { delete del.dataset.armed; del.textContent = 'Delete'; }, 2500);
          return;
        }
        try { await gallery.remove(e.id); renderGallery(); updateCount(); }
        catch (err) { toast(err.message); }
      });
      actions.append(del);
    }
    card.append(img, body, actions);
    return card;
  }));
}

function openGallery() { dlg.showModal(); renderGallery(); }

// Gallery cards don't include the full room, so fetch it first
async function viewSaved(e) {
  clearTimeout(advanceTimer);
  if (dlg.open) dlg.close();
  try {
    const full = e.state ? e : await gallery.get(e.id);
    if (!full) { toast('That room doesn’t exist anymore 😢'); return; }
    state = cloneState(full.state);
    room.applyState(state);
    $('#v-name').textContent = full.name;
    $('#v-title').textContent = full.title;
    $('#v-blurb').textContent = full.blurb;
    renderDetails($('#v-details'), full.details);
    showView('viewing');
  } catch (err) {
    toast(err.message);
  }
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
$('#btn-share').addEventListener('click', copyShareLink);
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
  if (i >= 0 && i < (QUESTIONS[qIndex]?.answers?.length ?? 0)) choose(i);
});

// Opened from a share link? (…/?room=abc123) → show that room
const sharedId = new URLSearchParams(location.search).get('room');
if (sharedId) viewSaved({ id: sharedId });
else showView('intro');
updateCount();

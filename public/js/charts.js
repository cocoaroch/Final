// ─────────────────────────────────────────────────────────────
//  CHARTS
//  Small chart builders (plain HTML + SVG, no libraries) that match
//  the pink theme. Each one returns an element you can append.
//
//    barChart([{ label, value }])                → horizontal bars
//    donutChart([{ label, value }])              → donut + legend with %
//    compareChart([{ label, you, avg }])         → you vs. everyone bars
// ─────────────────────────────────────────────────────────────
const SHADES = ['#ff5fa8', '#c2185b', '#ff9fcb', '#8a1d4f', '#ffc7df', '#e0287a', '#5e1036'];

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

// Grow bars from 0 after they're on screen (nice little animation)
function grow(fill, pct) {
  fill.style.width = '0%';
  requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = `${pct}%`; }));
}

export function barChart(items, { suffix = '' } = {}) {
  const wrap = el('div', 'chart-bars');
  const max = Math.max(1, ...items.map((i) => i.value));
  items.forEach((item, i) => {
    const row = el('div', 'chart-row');
    const label = el('span', 'chart-label', item.label);
    label.title = item.label;
    const track = el('span', 'chart-track');
    const fill = el('i', i === 0 ? 'top' : '');
    track.append(fill);
    grow(fill, (item.value / max) * 100);
    row.append(label, track, el('span', 'chart-value', `${item.value}${suffix}`));
    wrap.append(row);
  });
  wrap.setAttribute('role', 'img');
  wrap.setAttribute('aria-label', items.map((i) => `${i.label}: ${i.value}${suffix}`).join(', '));
  return wrap;
}

export function donutChart(items) {
  const wrap = el('div', 'chart-donut');
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 120 120');
  const r = 46, C = 2 * Math.PI * r;
  let offset = 0;
  items.forEach((item, i) => {
    const part = (item.value / total) * C;
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', 60); c.setAttribute('cy', 60); c.setAttribute('r', r);
    c.setAttribute('fill', 'none');
    c.setAttribute('stroke', SHADES[i % SHADES.length]);
    c.setAttribute('stroke-width', 20);
    c.setAttribute('stroke-dasharray', `${Math.max(0, part - 1.5)} ${C}`); // tiny gap between slices
    c.setAttribute('stroke-dashoffset', -offset);
    c.setAttribute('transform', 'rotate(-90 60 60)');
    svg.append(c);
    offset += part;
  });
  const legend = el('ul', 'chart-legend');
  items.forEach((item, i) => {
    const li = el('li');
    const sw = el('span', 'swatch');
    sw.style.background = SHADES[i % SHADES.length];
    li.append(sw, el('span', '', item.label), el('strong', '', `${Math.round((item.value / total) * 100)}%`));
    legend.append(li);
  });
  wrap.append(svg, legend);
  wrap.setAttribute('role', 'img');
  wrap.setAttribute('aria-label', items.map((i) => `${i.label} ${Math.round((i.value / total) * 100)}%`).join(', '));
  return wrap;
}

export function compareChart(rows) {
  const wrap = el('div', 'chart-compare');
  const key = el('div', 'chart-key');
  key.innerHTML = '<span><i class="you"></i>You</span><span><i class="avg"></i>Average player</span>';
  wrap.append(key);
  const max = Math.max(1, ...rows.flatMap((r) => [r.you, r.avg]));
  for (const r of rows) {
    const row = el('div', 'compare-row');
    row.append(el('span', 'chart-label', r.label));
    const bars = el('div', 'compare-bars');
    for (const [who, v] of [['you', r.you], ['avg', r.avg]]) {
      const line = el('div', 'compare-line');
      const track = el('span', 'chart-track thin');
      const fill = el('i', who);
      track.append(fill);
      grow(fill, (v / max) * 100);
      line.append(track, el('span', 'chart-value', `${Math.round(v)}%`));
      bars.append(line);
    }
    row.append(bars);
    wrap.append(row);
  }
  wrap.setAttribute('role', 'img');
  wrap.setAttribute('aria-label', rows.map((r) => `${r.label}: you ${Math.round(r.you)}%, average ${Math.round(r.avg)}%`).join('; '));
  return wrap;
}

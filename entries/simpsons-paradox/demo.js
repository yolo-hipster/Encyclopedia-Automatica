// Simpson's paradox: fixed recovery rates within each severity group,
// but the overall comparison depends on how many severe patients each treatment gets.

const canvas = document.getElementById('demo');
const ctx = canvas.getContext('2d');
const controls = document.getElementById('controls');
const W = canvas.width;
const H = canvas.height;

const C = {
  bg: '#fffdf8', ink: '#1d1b17', muted: '#6b655a', rule: '#d9d1bf',
  rust: '#b4441f', teal: '#1c7a82', gold: '#d4a72c',
};

// Made-up recovery rates, the same as the table in the entry.
// The new treatment is 10 points better in each group.
const RATE = {
  new: { mild: 0.9, severe: 0.6 },
  old: { mild: 0.8, severe: 0.5 },
};
const N = 220; // patients on each treatment
const DEFAULT = { new: 200, old: 20 }; // severe patients on each treatment
const s = { severe: { new: DEFAULT.new, old: DEFAULT.old } };

function overall(t) {
  const k = s.severe[t];
  return (RATE[t].mild * (N - k) + RATE[t].severe * k) / N;
}

function pct(x, digits) {
  return `${(x * 100).toFixed(digits)}%`;
}

// Layout
const CHART_TOP = 66;
const CHART_BOTTOM = 286;
const CHART_H = CHART_BOTTOM - CHART_TOP;
const PANEL_W = W / 3;
const BAR_W = 72;
const GAP = 18;

let hatch = null;
function hatchPattern() {
  if (hatch) return hatch;
  const p = document.createElement('canvas');
  p.width = 12;
  p.height = 12;
  const g = p.getContext('2d');
  g.fillStyle = C.teal;
  g.fillRect(0, 0, 12, 12);
  g.strokeStyle = 'rgba(255,253,248,0.55)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(-3, 3); g.lineTo(3, -3);
  g.moveTo(0, 12); g.lineTo(12, 0);
  g.moveTo(9, 15); g.lineTo(15, 9);
  g.stroke();
  hatch = ctx.createPattern(p, 'repeat');
  return hatch;
}

function bar(x, rate, t, sub, digits) {
  if (sub === 0) {
    // No patients in this group: there is no recovery rate to show.
    ctx.strokeStyle = C.muted;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(x, CHART_BOTTOM - 40, BAR_W, 40);
    ctx.setLineDash([]);
    ctx.fillStyle = C.muted;
    ctx.textAlign = 'center';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('none', x + BAR_W / 2, CHART_BOTTOM - 48);
  } else {
    barFill(x, rate, t, digits);
  }
  ctx.fillStyle = C.ink;
  ctx.textAlign = 'center';
  ctx.font = '600 21px system-ui, sans-serif';
  ctx.fillText(t === 'new' ? 'New' : 'Old', x + BAR_W / 2, CHART_BOTTOM + 25);
  ctx.fillStyle = C.muted;
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(`n = ${sub}`, x + BAR_W / 2, CHART_BOTTOM + 49);
}

function barFill(x, rate, t, digits) {
  const h = rate * CHART_H;
  const y = CHART_BOTTOM - h;
  ctx.fillStyle = t === 'new' ? C.rust : hatchPattern();
  ctx.fillRect(x, y, BAR_W, h);
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, BAR_W, h);

  ctx.fillStyle = C.ink;
  ctx.textAlign = 'center';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText(pct(rate, digits), x + BAR_W / 2, y - 8);
}

function panel(i, name, rNew, rOld, nNew, nOld, highlight) {
  const digits = highlight ? 1 : 0;
  const x0 = i * PANEL_W;
  const cx = x0 + PANEL_W / 2;
  if (highlight) {
    ctx.fillStyle = 'rgba(212,167,44,0.13)';
    ctx.fillRect(x0 + 8, CHART_TOP - 34, PANEL_W - 16, H - CHART_TOP + 28);
  }
  bar(cx - GAP / 2 - BAR_W, rNew, 'new', nNew, digits);
  bar(cx + GAP / 2, rOld, 'old', nOld, digits);
  ctx.fillStyle = C.ink;
  ctx.textAlign = 'center';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText(name, cx, H - 14);
}

function verdict() {
  const d = overall('new') - overall('old');
  const pts = Math.abs(d * 100).toFixed(1);
  if (Math.abs(d) < 0.0005) return { short: 'Overall: a tie', long: 'Overall the two treatments tie, even though the new one is 10 points better in each group.', kind: 'tie' };
  if (d < 0) return { short: `Reversed: old ahead by ${pts} points`, long: `Reversal: overall the old treatment looks ${pts} points better, even though the new one is 10 points better in each group.`, kind: 'rev' };
  return { short: `Overall: new ahead by ${pts} points`, long: `No reversal: overall the new treatment is ${pts} points better, matching the groups.`, kind: 'ok' };
}

function draw() {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);

  // Gridlines at 25% steps
  ctx.strokeStyle = C.rule;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let q = 0; q <= 4; q++) {
    const y = CHART_BOTTOM - (q / 4) * CHART_H + 0.5;
    ctx.moveTo(8, y);
    ctx.lineTo(W - 8, y);
  }
  ctx.stroke();
  ctx.strokeStyle = C.ink;
  ctx.beginPath();
  ctx.moveTo(8, CHART_BOTTOM + 0.5);
  ctx.lineTo(W - 8, CHART_BOTTOM + 0.5);
  ctx.stroke();

  // Dividers between panels
  ctx.strokeStyle = C.rule;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  for (let i = 1; i < 3; i++) {
    ctx.moveTo(i * PANEL_W + 0.5, CHART_TOP - 30);
    ctx.lineTo(i * PANEL_W + 0.5, H - 6);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  const kN = s.severe.new;
  const kO = s.severe.old;
  panel(0, 'Mild cases', RATE.new.mild, RATE.old.mild, N - kN, N - kO, false);
  panel(1, 'Severe cases', RATE.new.severe, RATE.old.severe, kN, kO, false);
  panel(2, 'All patients', overall('new'), overall('old'), N, N, true);

  // Heading
  const v = verdict();
  ctx.textAlign = 'left';
  ctx.fillStyle = C.muted;
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Recovery rate (made-up)', 14, 26);
  ctx.textAlign = 'right';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillStyle = v.kind === 'rev' ? C.rust : C.ink;
  ctx.fillText((v.kind === 'rev' ? '⚠ ' : '') + v.short, W - 14, 26);
}

// ---------- controls ----------
function el(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  Object.assign(node, props);
  kids.forEach((k) => node.append(k));
  return node;
}

const sliders = {};
const outs = {};
function slider(t, label) {
  const id = `severe-${t}`;
  const input = el('input', { type: 'range', id, min: 0, max: N, step: 1, value: s.severe[t] });
  const out = el('output', { htmlFor: id });
  input.addEventListener('input', () => {
    s.severe[t] = Math.max(0, Math.min(N, Math.round(Number(input.value)) || 0));
    update(false);
  });
  input.addEventListener('change', () => update(true));
  sliders[t] = input;
  outs[t] = out;
  controls.append(el('label', { htmlFor: id }, label, ' ', input, ' ', out));
}

slider('new', 'Severe patients on the new treatment:');
slider('old', 'Severe patients on the old treatment:');

const sameBtn = el('button', { type: 'button', textContent: 'Give both the same mix' });
sameBtn.addEventListener('click', () => {
  s.severe.old = s.severe.new;
  update(true);
});
const resetBtn = el('button', { type: 'button', textContent: 'Back to the table' });
resetBtn.addEventListener('click', () => {
  s.severe.new = DEFAULT.new;
  s.severe.old = DEFAULT.old;
  update(true);
});
controls.append(el('div', {}, sameBtn, ' ', resetBtn));

const summary = el('p', { id: 'summary' });
summary.setAttribute('aria-live', 'polite');
controls.append(summary);

function summaryText() {
  const kN = s.severe.new;
  const kO = s.severe.old;
  const g = (rate, n) => (n ? `${rate} of ${n}` : 'no patients');
  return `Recovery rates. Mild cases: new ${g('90%', N - kN)}, old ${g('80%', N - kO)}. ` +
    `Severe cases: new ${g('60%', kN)}, old ${g('50%', kO)}. ` +
    `All patients: new ${pct(overall('new'), 1)}, old ${pct(overall('old'), 1)}. ` +
    verdict().long;
}

function update(announce) {
  for (const t of ['new', 'old']) {
    sliders[t].value = s.severe[t];
    outs[t].value = `${s.severe[t]} of ${N} (${Math.round((s.severe[t] / N) * 100)}%)`;
  }
  draw();
  if (announce) summary.textContent = summaryText();
}

update(true);

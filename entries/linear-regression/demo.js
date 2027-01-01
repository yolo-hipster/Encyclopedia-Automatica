// Linear regression by least squares: every vertical residual of a candidate
// line is drawn as a square, so the sum of squared errors is a visible area.
// The least-squares line is the one with the smallest total area.

const cv = document.getElementById('demo');
const g = cv.getContext('2d');
const panel = document.getElementById('controls');

const COL = {
  paper: '#fffdf8', ink: '#1d1b17', grey: '#6b655a', line: '#d9d1bf',
  rust: '#b4441f', teal: '#1c7a82', gold: '#d4a72c', violet: '#7b6fa8',
};

// The plot uses the same scale on both axes, so a square on screen has an
// area proportional to the squared residual. 1 data unit = 33 px.
const U = 33;
const OX = 52;            // pixel x of data x = 0
const OY = 368;           // pixel y of data y = 0
const XMAX = 12, YMAX = 10.5;
const toPx = (x, y) => [OX + x * U, OY - y * U];
const toData = (px, py) => [(px - OX) / U, (OY - py) / U];

const state = {
  pts: [],
  outlier: false,
  slope: 0.2,
  icept: 5,
  idle: true,      // gentle automatic motion until the reader touches something
  t0: 0,
  drag: -1,
  showBest: true,
  cut: 0,        // squares that do not fit inside the plot
};

const OUTLIER = [10.5, 0.8];

function randn() {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function newPoints() {
  // Toy data: y = 1.2 + 0.6 x plus noise, 12 points spread over x = 0.7 to 10.
  const n = 12;
  state.pts = [];
  for (let i = 0; i < n; i++) {
    const x = 0.7 + (9.3 * (i + 0.2 + 0.6 * Math.random())) / n;
    const y = 1.2 + 0.6 * x + 0.8 * randn();
    state.pts.push([x, clamp(y, 0.2, YMAX - 0.3)]);
  }
}

function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

function data() {
  return state.outlier ? state.pts.concat([OUTLIER]) : state.pts;
}

// Ordinary least squares for one predictor.
function leastSquares(pts) {
  const n = pts.length;
  let sx = 0, sy = 0;
  for (const [x, y] of pts) { sx += x; sy += y; }
  const mx = sx / n, my = sy / n;
  let sxy = 0, sxx = 0;
  for (const [x, y] of pts) { sxy += (x - mx) * (y - my); sxx += (x - mx) * (x - mx); }
  const b1 = sxx > 1e-12 ? sxy / sxx : 0;
  return { b0: my - b1 * mx, b1, mx, my };
}

function sse(pts, b0, b1) {
  let s = 0;
  for (const [x, y] of pts) { const r = y - (b0 + b1 * x); s += r * r; }
  return s;
}

function fmt(v, d = 2) {
  const s = v.toFixed(d);
  return s === '-0.00' ? '0.00' : s;
}

function equation(b0, b1) {
  const sign = b1 < 0 && fmt(b1) !== '0.00' ? ' − ' : ' + ';
  return 'ŷ = ' + fmt(b0) + sign + fmt(Math.abs(b1)) + ' x';
}

// ---------- drawing ----------

function drawAxes() {
  g.strokeStyle = COL.line;
  g.lineWidth = 1;
  g.fillStyle = COL.grey;
  g.font = '11px sans-serif';
  g.textAlign = 'center';
  for (let x = 0; x <= XMAX; x += 2) {
    const [px] = toPx(x, 0);
    g.beginPath(); g.moveTo(px, OY); g.lineTo(px, OY - YMAX * U); g.stroke();
    g.fillText(String(x), px, OY + 14);
  }
  g.textAlign = 'right';
  for (let y = 0; y <= 10; y += 2) {
    const [, py] = toPx(0, y);
    g.beginPath(); g.moveTo(OX, py); g.lineTo(OX + XMAX * U, py); g.stroke();
    g.fillText(String(y), OX - 6, py + 4);
  }
  g.strokeStyle = COL.ink;
  g.beginPath(); g.moveTo(OX, OY - YMAX * U); g.lineTo(OX, OY); g.lineTo(OX + XMAX * U, OY); g.stroke();
  g.fillStyle = COL.ink;
  g.textAlign = 'center';
  g.fillText('predictor x (toy units)', OX + (XMAX * U) / 2, OY + 28);
  g.save();
  g.translate(16, OY - (YMAX * U) / 2);
  g.rotate(-Math.PI / 2);
  g.fillText('response y', 0, 0);
  g.restore();
}

function clipPlot() {
  g.beginPath();
  g.rect(OX, OY - YMAX * U, XMAX * U, YMAX * U);
  g.clip();
}

function drawLine(b0, b1, color, dashed, width) {
  const [x1, y1] = toPx(0, b0);
  const [x2, y2] = toPx(XMAX, b0 + b1 * XMAX);
  g.save();
  clipPlot();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.setLineDash(dashed ? [8, 6] : []);
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  g.restore();
}

// Returns how many squares do not fit inside the plot. Those are drawn with a
// dashed violet outline and counted in the panel, because their visible part
// is smaller than the area that enters the totals.
function drawSquares(pts, b0, b1) {
  const L = OX, R = OX + XMAX * U, T = OY - YMAX * U, B = OY;
  let cut = 0;
  g.save();
  clipPlot();
  for (const [x, y] of pts) {
    const fit = b0 + b1 * x;
    const r = y - fit;
    const side = Math.abs(r) * U;
    const [px, py] = toPx(x, y);
    const [, pf] = toPx(x, fit);
    // Put the square on whichever side of the point has more room.
    const left = px + side > R && px - L > R - px;
    const sx = left ? px - side : px;
    const top = Math.min(py, pf);
    const whole = sx >= L - 0.5 && sx + side <= R + 0.5 && top >= T - 0.5 && top + side <= B + 0.5;
    if (!whole) cut++;
    g.fillStyle = whole ? 'rgba(180, 68, 31, 0.16)' : 'rgba(123, 111, 168, 0.18)';
    g.fillRect(sx, top, side, side);
    g.strokeStyle = whole ? 'rgba(180, 68, 31, 0.55)' : COL.violet;
    g.lineWidth = whole ? 1 : 1.5;
    g.setLineDash(whole ? [] : [5, 4]);
    g.strokeRect(sx, top, side, side);
    g.setLineDash([]);
    // The residual itself: a vertical segment from the point to the line.
    g.strokeStyle = COL.rust;
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(px, py); g.lineTo(px, pf); g.stroke();
  }
  g.restore();
  return cut;
}

function drawPoints(pts) {
  pts.forEach(([x, y], i) => {
    const [px, py] = toPx(x, y);
    const isOut = state.outlier && i === pts.length - 1;
    g.beginPath();
    if (isOut) {
      // The outlier is a diamond, so it is told apart by shape, not only colour.
      g.moveTo(px, py - 7); g.lineTo(px + 7, py); g.lineTo(px, py + 7); g.lineTo(px - 7, py); g.closePath();
      g.fillStyle = COL.violet;
    } else {
      g.arc(px, py, 5.5, 0, Math.PI * 2);
      g.fillStyle = state.drag === i ? COL.gold : COL.ink;
    }
    g.fill();
    g.strokeStyle = COL.paper;
    g.lineWidth = 1.5;
    g.stroke();
  });
  if (state.outlier) {
    const [px, py] = toPx(OUTLIER[0], OUTLIER[1]);
    g.fillStyle = COL.violet;
    g.font = '11px sans-serif';
    g.textAlign = 'right';
    g.fillText('outlier', px - 10, py + 4);
  }
}

function drawPanel(pts, mine, best) {
  const x0 = 486, w = 222;
  g.textAlign = 'left';
  g.fillStyle = COL.ink;
  g.font = 'bold 13px sans-serif';
  g.fillText('Total area of the squares', x0, 30);
  g.font = '11px sans-serif';
  g.fillStyle = COL.grey;
  g.fillText('= sum of squared residuals', x0, 46);

  // Two bars on a shared scale.
  const top = Math.max(mine, best, 1e-9);
  const barW = (v) => Math.max(2, (v / top) * (w - 10));
  g.fillStyle = 'rgba(180, 68, 31, 0.35)';
  g.fillRect(x0, 62, barW(mine), 22);
  g.strokeStyle = COL.rust; g.lineWidth = 2;
  g.strokeRect(x0, 62, barW(mine), 22);
  g.fillStyle = 'rgba(28, 122, 130, 0.3)';
  g.fillRect(x0, 110, barW(best), 22);
  g.strokeStyle = COL.teal;
  g.setLineDash([5, 4]);
  g.strokeRect(x0, 110, barW(best), 22);
  g.setLineDash([]);

  g.fillStyle = COL.ink;
  g.font = '12px sans-serif';
  g.fillText('your line (solid): ' + fmt(mine), x0, 100);
  g.fillText('least squares (dashed): ' + fmt(best), x0, 148);

  const ratio = best > 1e-9 ? mine / best : 1;
  g.font = 'bold 12px sans-serif';
  g.fillStyle = ratio < 1.005 ? COL.teal : COL.rust;
  g.fillText(ratio < 1.005 ? 'You found the minimum.' : 'Your area is ' + fmt(ratio, 2) + '× the minimum.', x0, 172);

  g.font = '12px sans-serif';
  g.fillStyle = COL.ink;
  g.fillText('Your line:', x0, 204);
  g.fillText(equation(state.icept, state.slope), x0 + 10, 222);
  const L = leastSquares(pts);
  g.fillText('Least-squares line:', x0, 248);
  g.fillText(equation(L.b0, L.b1), x0 + 10, 266);

  g.fillStyle = COL.grey;
  g.font = '11px sans-serif';
  const notes = [
    'Each square’s side is a vertical',
    'residual: observed y minus the line.',
    'The dashed line passes through the',
    'point of averages (ring).',
    state.idle ? 'Drag a slider or a point to take over.' : 'Drag points to move them.',
  ];
  notes.forEach((s, i) => g.fillText(s, x0, 290 + i * 15));
  if (state.cut > 0) {
    g.fillStyle = COL.violet;
    g.font = 'bold 11px sans-serif';
    const n = state.cut === 1 ? '1 square runs' : state.cut + ' squares run';
    g.fillText(n + ' off the plot (dashed);', x0, 372);
    g.fillText('the totals count the full area.', x0, 387);
  }
}

function draw() {
  const pts = data();
  const best = leastSquares(pts);
  g.fillStyle = COL.paper;
  g.fillRect(0, 0, cv.width, cv.height);
  drawAxes();
  state.cut = drawSquares(pts, state.icept, state.slope);
  if (state.showBest) drawLine(best.b0, best.b1, COL.teal, true, 2.5);
  drawLine(state.icept, state.slope, COL.rust, false, 2.5);
  // Point of averages, drawn as a ring.
  const [mx, my] = toPx(best.mx, best.my);
  g.beginPath(); g.arc(mx, my, 7, 0, Math.PI * 2);
  g.strokeStyle = COL.teal; g.lineWidth = 2; g.stroke();
  drawPoints(pts);
  drawPanel(pts, sse(pts, state.icept, state.slope), sse(pts, best.b0, best.b1));
  syncControls();
}

// ---------- controls ----------

function el(tag, attrs, parent) {
  const e = document.createElement(tag);
  Object.assign(e, attrs);
  (parent || panel).appendChild(e);
  return e;
}

function slider(label, min, max, step, value) {
  const lab = el('label', { textContent: label + ' ' });
  const input = el('input', { type: 'range', min, max, step, value }, lab);
  const out = el('output', {}, lab);
  return { input, out };
}

const slopeCtl = slider('Slope', -1, 2, 0.01, state.slope);
const iceptCtl = slider('Intercept', -3, 9, 0.05, state.icept);
const snapBtn = el('button', { type: 'button', textContent: 'Snap to least squares' });
const newBtn = el('button', { type: 'button', textContent: 'New points' });
const outLab = el('label', { textContent: ' Add an outlier' });
const outBox = el('input', { type: 'checkbox' });
outLab.prepend(outBox);
const bestLab = el('label', { textContent: ' Show least-squares line' });
const bestBox = el('input', { type: 'checkbox', checked: true });
bestLab.prepend(bestBox);

function syncControls() {
  slopeCtl.input.value = state.slope;
  iceptCtl.input.value = state.icept;
  slopeCtl.out.value = fmt(state.slope);
  iceptCtl.out.value = fmt(state.icept);
}

function takeOver() { state.idle = false; }

// Set the line exactly, widening a slider when a fitted value lies outside it,
// so the least-squares coefficients are never clamped to a different line.
function widen(input, v, step) {
  if (!Number.isFinite(v)) return;
  if (v < Number(input.min)) input.min = String(Math.floor(v / step) * step);
  if (v > Number(input.max)) input.max = String(Math.ceil(v / step) * step);
}
function setLine(b1, b0) {
  if (!Number.isFinite(b1) || !Number.isFinite(b0)) return;
  widen(slopeCtl.input, b1, 1);
  widen(iceptCtl.input, b0, 1);
  state.slope = b1;
  state.icept = b0;
}

slopeCtl.input.addEventListener('input', () => {
  takeOver(); state.slope = Number(slopeCtl.input.value); draw();
});
iceptCtl.input.addEventListener('input', () => {
  takeOver(); state.icept = Number(iceptCtl.input.value); draw();
});
snapBtn.addEventListener('click', () => {
  takeOver();
  const L = leastSquares(data());
  setLine(L.b1, L.b0);
  draw();
});
newBtn.addEventListener('click', () => { newPoints(); draw(); });
outBox.addEventListener('change', () => { state.outlier = outBox.checked; draw(); });
bestBox.addEventListener('change', () => { state.showBest = bestBox.checked; draw(); });

// ---------- dragging points ----------

function pointer(ev) {
  const r = cv.getBoundingClientRect();
  return [(ev.clientX - r.left) * (cv.width / r.width), (ev.clientY - r.top) * (cv.height / r.height)];
}

cv.addEventListener('pointerdown', (ev) => {
  const [px, py] = pointer(ev);
  let hit = -1, bestD = 14 * 14;
  state.pts.forEach(([x, y], i) => {
    const [qx, qy] = toPx(x, y);
    const d = (qx - px) ** 2 + (qy - py) ** 2;
    if (d < bestD) { bestD = d; hit = i; }
  });
  if (hit >= 0) {
    takeOver();
    state.drag = hit;
    cv.setPointerCapture(ev.pointerId);
    draw();
  }
});
cv.addEventListener('pointermove', (ev) => {
  if (state.drag < 0) return;
  const [px, py] = pointer(ev);
  const [x, y] = toData(px, py);
  state.pts[state.drag] = [clamp(x, 0.2, XMAX - 0.2), clamp(y, 0.2, YMAX - 0.2)];
  draw();
});
function endDrag() { if (state.drag >= 0) { state.drag = -1; draw(); } }
cv.addEventListener('pointerup', endDrag);
cv.addEventListener('pointercancel', endDrag);

// ---------- idle motion ----------
// Until the reader takes over, the solid line swings slowly about the point of
// averages, so the squares visibly grow and shrink around the minimum.

function frame(now) {
  if (state.idle) {
    if (!state.t0) state.t0 = now;
    const t = (now - state.t0) / 1000;
    const L = leastSquares(data());
    const swing = 0.45 * Math.sin(t * 0.9);
    setLine(L.b1 + swing, L.my - (L.b1 + swing) * L.mx);
    draw();
  }
  requestAnimationFrame(frame);
}

newPoints();
draw();
requestAnimationFrame(frame);

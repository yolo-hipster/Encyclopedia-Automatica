// The logistic sigmoid σ(z) = 1/(1 + e^(−z)) and its slope σ'(z) = σ(z)(1 − σ(z)).
// Move the input z (slider, arrow keys or drag on the plot). The marker shows σ(z), the
// tangent shows the slope, and the panel on the right reads σ(z) and σ(−z) = 1 − σ(z) as the
// probabilities of "yes" and "no". Shaded tails mark where the slope is below 0.01 (saturation).
// "Compare tanh" overlays tanh(z) = 2σ(2z) − 1 and its slope 1 − tanh²(z) on a −1…1 axis.

const canvas = document.getElementById('demo');
const ctx = canvas.getContext('2d');
const controls = document.getElementById('controls');
const W = canvas.width;
const H = canvas.height;

const C = {
  bg: '#fffdf8', ink: '#1d1b17', muted: '#6b655a', rule: '#d9d1bf',
  rust: '#b4441f', teal: '#1c7a82', gold: '#d4a72c', violet: '#7b6fa8', shade: 'rgba(212,167,44,0.16)',
};

const Z_MIN = -8, Z_MAX = 8;
const P = { x: 64, y: 58, w: 400, h: 268 }; // plot area
const R = { x: 500, y: 58, w: 196 };        // readout panel

const s = { z: 2, tanh: false, playing: true, t0: performance.now(), dragging: false };

const sigma = (z) => 1 / (1 + Math.exp(-z));
const dSigma = (z) => { const v = sigma(z); return v * (1 - v); };
const dTanh = (z) => { const v = Math.tanh(z); return 1 - v * v; };
// Where σ' falls below 0.01: σ(1−σ) = 0.01 → σ = (1 + √0.96)/2, z = ln(σ/(1−σ)).
const SAT_SIG = (() => { const p = (1 + Math.sqrt(0.96)) / 2; return Math.log(p / (1 - p)); })(); // ≈ 4.58
const SAT_TANH = Math.atanh(Math.sqrt(0.99)); // 1 − tanh² = 0.01 → ≈ 2.99

const yMin = () => (s.tanh ? -1.05 : -0.04);
const yMax = () => 1.05;
const X = (z) => P.x + ((z - Z_MIN) / (Z_MAX - Z_MIN)) * P.w;
const Y = (v) => P.y + ((yMax() - v) / (yMax() - yMin())) * P.h;
const zFromX = (x) => Math.max(Z_MIN, Math.min(Z_MAX, Z_MIN + ((x - P.x) / P.w) * (Z_MAX - Z_MIN)));

function txt(str, x, y, o = {}) {
  ctx.font = `${o.bold ? '600 ' : ''}${o.size || 17}px system-ui, sans-serif`;
  ctx.fillStyle = o.color || C.ink;
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = o.base || 'alphabetic';
  ctx.fillText(str, x, y);
}

function curve(f, colour, width, dash) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.setLineDash(dash || []);
  ctx.beginPath();
  for (let i = 0; i <= 200; i++) {
    const z = Z_MIN + (i / 200) * (Z_MAX - Z_MIN);
    const px = X(z), py = Y(f(z));
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.setLineDash([]);
}

function dot(x, y, colour, hollow) {
  ctx.beginPath();
  ctx.arc(x, y, 7, 0, Math.PI * 2);
  if (hollow) { ctx.fillStyle = C.bg; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = colour; ctx.stroke(); }
  else { ctx.fillStyle = colour; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.ink; ctx.stroke(); }
}

function draw() {
  const z = s.z, v = sigma(z), d = dSigma(z);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);

  txt('σ(z) = 1 / (1 + e^(−z))', P.x, 30, { size: 21, bold: true });
  txt('drag on the plot or use the slider', W - 20, 30, { size: 15, color: C.muted, align: 'right' });

  // Saturated tails, where the sigmoid's slope is below 0.01.
  ctx.fillStyle = C.shade;
  ctx.fillRect(P.x, P.y, X(-SAT_SIG) - P.x, P.h);
  ctx.fillRect(X(SAT_SIG), P.y, P.x + P.w - X(SAT_SIG), P.h);
  txt('flat:', X(-6.3), P.y + 22, { size: 15, color: C.muted, align: 'center' });
  txt('slope < 0.01', X(-6.3), P.y + 40, { size: 15, color: C.muted, align: 'center' });
  txt('flat:', X(6.3), P.y + P.h - 32, { size: 15, color: C.muted, align: 'center' });
  txt('slope < 0.01', X(6.3), P.y + P.h - 14, { size: 15, color: C.muted, align: 'center' });

  // Grid and axes.
  ctx.strokeStyle = C.rule;
  ctx.lineWidth = 1;
  const ticks = s.tanh ? [-1, -0.5, 0, 0.25, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1];
  for (const t of ticks) {
    ctx.beginPath(); ctx.moveTo(P.x, Y(t)); ctx.lineTo(P.x + P.w, Y(t)); ctx.stroke();
    txt(String(t), P.x - 8, Y(t), { size: 15, color: C.muted, align: 'right', base: 'middle' });
  }
  for (let t = Z_MIN; t <= Z_MAX; t += 4) {
    ctx.beginPath(); ctx.moveTo(X(t), P.y); ctx.lineTo(X(t), P.y + P.h); ctx.stroke();
    txt(String(t), X(t), P.y + P.h + 20, { size: 15, color: C.muted, align: 'center' });
  }
  txt('input z', X(-2), P.y + P.h + 20, { size: 16, color: C.muted, align: 'center' });

  // Curves: tanh first (behind), then the sigmoid and its slope.
  if (s.tanh) {
    curve(Math.tanh, C.violet, 3, [10, 5]);
    curve(dTanh, C.gold, 2.5, [2, 4]);
  }
  curve(dSigma, C.rust, 3, [7, 5]);
  curve(sigma, C.teal, 4);

  // Tangent line at the marker: its slope is σ'(z).
  const half = 1.6;
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(X(z - half), Y(v - d * half));
  ctx.lineTo(X(z + half), Y(v + d * half));
  ctx.stroke();

  // Vertical guide and markers.
  ctx.strokeStyle = C.muted;
  ctx.setLineDash([3, 4]);
  ctx.beginPath(); ctx.moveTo(X(z), P.y); ctx.lineTo(X(z), P.y + P.h); ctx.stroke();
  ctx.setLineDash([]);
  if (s.tanh) dot(X(z), Y(Math.tanh(z)), C.violet, true);
  dot(X(z), Y(d), C.rust, true);
  dot(X(z), Y(v), C.teal, false);

  // Legend (line styles as well as colours).
  const ly = H - 14;
  const key = (x, colour, dash, label) => {
    ctx.strokeStyle = colour; ctx.lineWidth = 3; ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(x, ly - 5); ctx.lineTo(x + 26, ly - 5); ctx.stroke(); ctx.setLineDash([]);
    txt(label, x + 32, ly, { size: 15 });
  };
  key(P.x - 40, C.teal, [], 'σ(z)');
  key(P.x + 40, C.rust, [7, 5], "slope σ'(z)");
  if (s.tanh) {
    key(P.x + 165, C.violet, [10, 5], 'tanh(z)');
    key(P.x + 270, C.gold, [2, 4], 'tanh slope');
  }

  // Readout panel: σ(z) and σ(−z) as yes/no probabilities, then the slope.
  txt(`z = ${z.toFixed(1)}`, R.x, R.y + 6, { size: 20, bold: true });
  txt('read as a probability', R.x, R.y + 34, { size: 15, color: C.muted });
  const barW = R.w - 92, bx = R.x + 44;
  const bar = (y, label, p, colour) => {
    txt(label, R.x, y + 17, { size: 16 });
    ctx.fillStyle = C.rule; ctx.fillRect(bx, y, barW, 24);
    ctx.fillStyle = colour; ctx.fillRect(bx, y, barW * p, 24);
    txt(`${(p * 100).toFixed(1)}%`, bx + barW + 4, y + 17, { size: 16, align: 'left' });
  };
  bar(R.y + 48, 'yes', v, C.teal);
  bar(R.y + 82, 'no', 1 - v, C.muted);
  txt('no = σ(−z) = 1 − σ(z)', R.x, R.y + 128, { size: 15, color: C.muted });

  txt(`σ'(z) = ${d.toFixed(4)}`, R.x, R.y + 166, { size: 18, bold: true, color: C.rust });
  txt(`${((d / 0.25) * 100).toFixed(1)}% of the 0.25 peak`, R.x, R.y + 190, { size: 16 });
  const gauge = R.w - 10;
  ctx.fillStyle = C.rule; ctx.fillRect(R.x, R.y + 200, gauge, 12);
  ctx.fillStyle = C.rust; ctx.fillRect(R.x, R.y + 200, gauge * (d / 0.25), 12);
  if (s.tanh) {
    txt(`tanh(z) = ${Math.tanh(z).toFixed(3)}`, R.x, R.y + 240, { size: 16, color: C.violet });
    txt(`tanh slope = ${dTanh(z).toFixed(4)}`, R.x, R.y + 262, { size: 16, color: C.ink });
  } else {
    txt(`10 layers at this slope:`, R.x, R.y + 240, { size: 15, color: C.muted });
    txt(`× ${sci(Math.pow(d, 10))}`, R.x, R.y + 262, { size: 16 });
  }
}

const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
function sci(x) {
  if (!(x > 0)) return '0';
  let e = Math.floor(Math.log10(x));
  let m = x / Math.pow(10, e);
  if (m >= 9.95) { m = 1; e += 1; }
  return `${m.toFixed(1)} × 10${String(e).split('').map((c) => SUP[c]).join('')}`;
}

// ---------- controls ----------
function el(tag, props, parent) {
  const node = document.createElement(tag);
  Object.assign(node, props);
  if (parent) parent.appendChild(node);
  return node;
}
const zLab = el('label', { textContent: 'Input z ' }, controls);
const zIn = el('input', { type: 'range', min: String(Z_MIN), max: String(Z_MAX), step: '0.1', value: String(s.z) }, zLab);
const zOut = el('output', { textContent: s.z.toFixed(1) }, zLab);
zOut.setAttribute('aria-live', 'off');

const tanhLab = el('label', { textContent: ' Compare tanh ' }, controls);
const tanhIn = el('input', { type: 'checkbox', checked: false }, tanhLab);

const playBtn = el('button', { type: 'button', textContent: 'Pause sweep' }, controls);
playBtn.setAttribute('aria-pressed', 'true');

const presetRow = el('div', {}, controls);
el('span', { textContent: 'Jump to z = ' }, presetRow);
for (const v of [-5, -2, 0, 2, 5]) {
  const b = el('button', { type: 'button', textContent: String(v) }, presetRow);
  b.addEventListener('click', () => setZ(v, true));
}

const statusEl = el('p', { className: 'demo-status' }, controls);
statusEl.setAttribute('aria-live', 'off');

function describe() {
  const z = s.z, v = sigma(z), d = dSigma(z);
  let t = `At z = ${z.toFixed(1)}: σ(z) = ${v.toFixed(3)} (yes ${(v * 100).toFixed(1)}%, no ${((1 - v) * 100).toFixed(1)}%), ` +
    `slope σ'(z) = ${d.toFixed(4)}, ${((d / 0.25) * 100).toFixed(1)}% of its 0.25 peak at z = 0.`;
  t += Math.abs(z) > SAT_SIG ? ' The curve is saturated here: the slope is below 0.01.' : '';
  t += ` Ten layers at this slope would scale an error signal by ${sci(Math.pow(d, 10))}.`;
  if (s.tanh) t += ` tanh(z) = ${Math.tanh(z).toFixed(3)}, which equals 2σ(2z) − 1 = ${(2 * sigma(2 * z) - 1).toFixed(3)}; its slope is ${dTanh(z).toFixed(4)}.`;
  statusEl.textContent = t;
}

function setPlaying(on) {
  s.playing = on;
  playBtn.textContent = on ? 'Pause sweep' : 'Play sweep';
  playBtn.setAttribute('aria-pressed', String(on));
  statusEl.setAttribute('aria-live', on ? 'off' : 'polite');
  if (on) s.t0 = performance.now() - Math.asin(Math.max(-1, Math.min(1, s.z / 6))) / 0.6 * 1000;
}

function setZ(v, fromUser) {
  const z = Math.max(Z_MIN, Math.min(Z_MAX, Math.round((Number.isFinite(v) ? v : 0) * 10) / 10));
  s.z = z;
  zIn.value = String(z);
  zOut.textContent = z.toFixed(1);
  if (fromUser && s.playing) setPlaying(false);
  describe();
  draw();
}

zIn.addEventListener('input', () => setZ(parseFloat(zIn.value), true));
tanhIn.addEventListener('change', () => { s.tanh = tanhIn.checked; describe(); draw(); });
playBtn.addEventListener('click', () => setPlaying(!s.playing));

function pointer(e) {
  const r = canvas.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
}
canvas.addEventListener('pointerdown', (e) => {
  const [x, y] = pointer(e);
  if (x < P.x - 10 || x > P.x + P.w + 10 || y < P.y - 10 || y > P.y + P.h + 10) return;
  s.dragging = true;
  canvas.setPointerCapture(e.pointerId);
  setZ(zFromX(x), true);
});
canvas.addEventListener('pointermove', (e) => { if (s.dragging) setZ(zFromX(pointer(e)[0]), true); });
const endDrag = () => { s.dragging = false; };
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

// Gentle sweep from −6 to 6 and back until the reader takes over.
let lastShown = null;
function frame(now) {
  if (s.playing) {
    const z = Math.round(6 * Math.sin(((now - s.t0) / 1000) * 0.6) * 10) / 10;
    if (z !== lastShown) { lastShown = z; setZ(z, false); }
  }
  requestAnimationFrame(frame);
}
describe();
draw();
requestAnimationFrame(frame);

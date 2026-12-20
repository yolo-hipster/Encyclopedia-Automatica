// Vanishing and exploding gradients in a randomly initialised fully connected network.
// Each layer computes h_l = act(W_l h_{l-1}); every W_l has 48 x 48 entries drawn from a normal
// distribution with standard deviation sigma / sqrt(48). A random input goes forward, a random
// error vector of the same size enters at the output, and backpropagation carries it back:
// g_{l-1} = W_l^T (act'(z_l) * g_l). The bars show |g_l| / |g_L| on a log scale, averaged
// (in log terms) over several random inputs. Glorot & Bengio (2010) suggest sigma = 1 for equal
// layer widths; He et al. (2015) suggest sigma = sqrt(2) for ReLU.

const canvas = document.getElementById('demo');
const ctx = canvas.getContext('2d');
const controls = document.getElementById('controls');

const C = {
  bg: '#fffdf8', ink: '#1d1b17', muted: '#6b655a', rule: '#d9d1bf',
  rust: '#b4441f', teal: '#1c7a82', gold: '#d4a72c', violet: '#7b6fa8',
};
const WIDTH = 48; // neurons per layer
const SAMPLES = 6; // random inputs averaged per setting
const YMIN = -16; // log10 range shown
const YMAX = 8;

const ACTS = {
  sigmoid: { name: 'Sigmoid', f: (z) => 1 / (1 + Math.exp(-z)), d: (z, a) => a * (1 - a) },
  tanh: { name: 'Tanh', f: (z) => Math.tanh(z), d: (z, a) => 1 - a * a },
  relu: { name: 'ReLU', f: (z) => (z > 0 ? z : 0), d: (z) => (z > 0 ? 1 : 0) },
};

const s = {
  act: 'sigmoid',
  depth: 20,
  sigma: 1,
  seed: 7,
  logs: [], // log10 of |g_l| / |g_L| for l = 0..depth-1 (layer l+1 in the labels)
  shown: 0, // how many bars (from the output side) are drawn, for the backward sweep
  animStart: 0,
  animating: false,
};

// ---------- the network ----------
function makeRng(seed) {
  let x = seed % 2147483647 || 1;
  return () => (x = (x * 16807) % 2147483647) / 2147483647;
}
function gauss(r) {
  let u = r();
  while (u <= 1e-12) u = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
}
function norm(v) {
  let t = 0;
  for (let i = 0; i < v.length; i++) t += v[i] * v[i];
  return Math.sqrt(t);
}

function compute() {
  const W = WIDTH;
  const L = s.depth;
  const A = ACTS[s.act];
  const r = makeRng(s.seed * 7919 + 13);
  const sd = s.sigma / Math.sqrt(W);
  const mats = [];
  for (let l = 0; l < L; l++) {
    const m = new Float64Array(W * W);
    for (let i = 0; i < m.length; i++) m[i] = gauss(r) * sd;
    mats.push(m);
  }
  const acc = new Float64Array(L);
  const zs = [];
  const as = [];
  for (let l = 0; l < L; l++) { zs.push(new Float64Array(W)); as.push(new Float64Array(W)); }
  let prev = new Float64Array(W);
  let g = new Float64Array(W);
  let next = new Float64Array(W);
  const dz = new Float64Array(W);
  for (let smp = 0; smp < SAMPLES; smp++) {
    for (let i = 0; i < W; i++) prev[i] = gauss(r);
    for (let l = 0; l < L; l++) {
      const m = mats[l];
      const z = zs[l];
      const a = as[l];
      for (let i = 0; i < W; i++) {
        let t = 0;
        const row = i * W;
        for (let j = 0; j < W; j++) t += m[row + j] * prev[j];
        z[i] = t;
        a[i] = A.f(t);
      }
      prev = a;
    }
    prev = new Float64Array(W);
    for (let i = 0; i < W; i++) g[i] = gauss(r);
    const top = norm(g);
    for (let l = L - 1; l >= 0; l--) {
      // acc[l] is the signal arriving at the output of layer l+1, before its own slope.
      acc[l] += Math.log10(Math.max(norm(g) / top, 1e-300));
      if (l === 0) break;
      const m = mats[l];
      for (let i = 0; i < W; i++) dz[i] = g[i] * A.d(zs[l][i], as[l][i]);
      for (let j = 0; j < W; j++) {
        let t = 0;
        for (let i = 0; i < W; i++) t += m[i * W + j] * dz[i];
        next[j] = t;
      }
      const tmp = g; g = next; next = tmp;
    }
  }
  s.logs = Array.from(acc, (v) => v / SAMPLES);
  s.animStart = performance.now();
  s.shown = 0;
  if (!s.animating) { s.animating = true; requestAnimationFrame(frame); }
  updateStatus();
}

// ---------- text ----------
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
function sci(lg) {
  if (lg > -2 && lg < 3) {
    const v = 10 ** lg;
    if (v >= 10) return String(Math.round(v));
    const t = v.toPrecision(2);
    return t.includes('.') ? t.replace(/0+$/, '').replace(/\.$/, '') : t;
  }
  let e = Math.floor(lg);
  let m = 10 ** (lg - e);
  if (m >= 9.95) { m = 1; e += 1; }
  return m.toFixed(1) + ' × 10' + String(e).split('').map((c) => SUP[c]).join('');
}
function verdict(lg) {
  if (lg < -2) return 'vanished (shrunk more than 100-fold)';
  if (lg > 2) return 'exploded (grown more than 100-fold)';
  return 'roughly kept its size (within 100-fold)';
}

// ---------- controls ----------
function el(tag, props, parent) {
  const e = document.createElement(tag);
  Object.assign(e, props);
  if (parent) parent.appendChild(e);
  return e;
}
const actRow = el('div', {}, controls);
el('span', { textContent: 'Activation: ' }, actRow);
const actButtons = {};
for (const key of Object.keys(ACTS)) {
  const b = el('button', { type: 'button', textContent: ACTS[key].name }, actRow);
  b.addEventListener('click', () => { s.act = key; syncButtons(); compute(); });
  actButtons[key] = b;
}
function syncButtons() {
  for (const k of Object.keys(actButtons)) actButtons[k].setAttribute('aria-pressed', String(k === s.act));
}

const depthLab = el('label', { textContent: 'Layers ' }, controls);
const depthIn = el('input', { type: 'range', min: '2', max: '50', step: '1', value: String(s.depth) }, depthLab);
const depthOut = el('output', { textContent: String(s.depth) }, depthLab);

const sigLab = el('label', { textContent: ' Weight scale σ ' }, controls);
const sigIn = el('input', { type: 'range', min: '0.25', max: '3', step: '0.05', value: String(s.sigma) }, sigLab);
const sigOut = el('output', { textContent: s.sigma.toFixed(2) }, sigLab);

const presetRow = el('div', {}, controls);
const glorotBtn = el('button', { type: 'button', textContent: 'σ = 1 (Glorot)' }, presetRow);
const heBtn = el('button', { type: 'button', textContent: 'σ = √2 (He, for ReLU)' }, presetRow);
const newBtn = el('button', { type: 'button', textContent: 'New random weights' }, presetRow);

const statusEl = el('p', { className: 'demo-status' }, controls);
statusEl.setAttribute('role', 'status');
statusEl.setAttribute('aria-live', 'polite');

let pending = 0;
function schedule() {
  if (pending) return;
  pending = requestAnimationFrame(() => { pending = 0; compute(); });
}
depthIn.addEventListener('input', () => {
  s.depth = Math.max(2, Math.min(50, Math.round(parseFloat(depthIn.value) || 20)));
  depthOut.textContent = String(s.depth);
  schedule();
});
function setSigma(v) {
  s.sigma = Math.max(0.25, Math.min(3, v));
  sigIn.value = String(s.sigma);
  sigOut.textContent = s.sigma.toFixed(2);
  schedule();
}
sigIn.addEventListener('input', () => setSigma(parseFloat(sigIn.value) || 1));
glorotBtn.addEventListener('click', () => setSigma(1));
heBtn.addEventListener('click', () => setSigma(Math.SQRT2));
newBtn.addEventListener('click', () => { s.seed = (s.seed % 1000) + 1; compute(); });

let statusTimer = 0;
function updateStatus() {
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => {
    const first = s.logs[0];
    const perLayer = s.depth > 1 ? first / (s.depth - 1) : 0;
    statusEl.textContent =
      `${ACTS[s.act].name}, ${s.depth} layers, σ = ${s.sigma.toFixed(2)}: ` +
      `the error signal reaching layer 1 is ${sci(first)} times its size at layer ${s.depth}, ` +
      `so it has ${verdict(first)}. ` +
      `On average each layer multiplied it by ${(10 ** perLayer).toFixed(2)}.`;
  }, 250);
}

// ---------- drawing ----------
const P = { x: 92, y: 58, w: 500, h: 262 };
const yOf = (lg) => P.y + P.h - ((Math.max(YMIN, Math.min(YMAX, lg)) - YMIN) / (YMAX - YMIN)) * P.h;

function txt(str, x, y, o = {}) {
  ctx.fillStyle = o.color || C.ink;
  ctx.font = `${o.bold ? '600 ' : ''}${o.size || 20}px system-ui, sans-serif`;
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = o.base || 'alphabetic';
  ctx.fillText(str, x, y);
}

function draw() {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const first = s.logs[0] ?? 0;
  txt('Size of the error signal at each layer', P.x, 30, { size: 22, bold: true });

  // zones
  ctx.fillStyle = 'rgba(28,122,130,0.08)';
  ctx.fillRect(P.x, yOf(2), P.w, yOf(-2) - yOf(2));
  // grid and y labels (powers of ten)
  for (let e = YMIN; e <= YMAX; e += 4) {
    const y = yOf(e);
    ctx.strokeStyle = e === 0 ? C.ink : C.rule;
    ctx.lineWidth = e === 0 ? 2 : 1;
    ctx.beginPath(); ctx.moveTo(P.x, y); ctx.lineTo(P.x + P.w, y); ctx.stroke();
    txt(e === 0 ? '1' : '10' + String(e).split('').map((c) => SUP[c]).join(''), P.x - 10, y, { align: 'right', base: 'middle', size: 20, color: C.muted });
  }
  txt('exploded', P.x + P.w + 10, yOf(YMAX - 2.5), { base: 'middle', size: 20, color: C.violet });
  txt('within 100×', P.x + P.w + 10, yOf(0), { base: 'middle', size: 20, color: C.teal });
  txt('vanished', P.x + P.w + 10, yOf(YMIN), { size: 20, color: C.rust });

  // bars, revealed from the output side backwards
  const L = s.depth;
  const slot = P.w / L;
  const bw = Math.max(2, slot * 0.72);
  const y0 = yOf(0);
  for (let l = 0; l < L; l++) {
    if (L - 1 - l >= s.shown) continue;
    const lg = s.logs[l];
    const y = yOf(lg);
    const x = P.x + l * slot + (slot - bw) / 2;
    ctx.fillStyle = lg2col(lg);
    ctx.fillRect(x, Math.min(y, y0), bw, Math.max(1.5, Math.abs(y - y0)));
    if (lg < YMIN || lg > YMAX) { // off the scale: draw an arrowhead
      const dir = lg < YMIN ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(x - 2, y); ctx.lineTo(x + bw + 2, y); ctx.lineTo(x + bw / 2, y + dir * 10);
      ctx.closePath(); ctx.fill();
    }
  }
  // x axis labels
  txt('layer 1 (input side)', P.x, P.y + P.h + 30, { size: 20, color: C.muted });
  txt(`layer ${L} (output side)`, P.x + P.w, P.y + P.h + 30, { align: 'right', size: 20, color: C.muted });
  txt('← backpropagation carries the signal this way', P.x + P.w / 2, P.y + P.h + 62, { align: 'center', size: 20, color: C.ink });

  // headline number
  if (s.shown >= L) {
    txt(`Layer 1 gets ${sci(first)} times the output signal: ${verdict(first).split(' (')[0]}`, P.x, 52 + 2, { size: 18, color: lg2col(first) });
  }
}
function lg2col(lg) { return lg < -2 ? C.rust : lg > 2 ? C.violet : C.teal; }

function frame(now) {
  const L = s.depth;
  const t = Math.min(1, (now - s.animStart) / 700);
  s.shown = Math.ceil(t * L);
  draw();
  if (t < 1) requestAnimationFrame(frame);
  else s.animating = false;
}

syncButtons();
compute();

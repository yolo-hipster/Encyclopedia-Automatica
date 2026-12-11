// Cross-entropy: drag a model's predicted probabilities and watch the average surprise.

const canvas = document.getElementById('demo');
const ctx = canvas.getContext('2d');
const controls = document.getElementById('controls');
const W = canvas.width;
const H = canvas.height;

const names = ['sunny', 'cloudy', 'rainy', 'snowy'];
const colours = ['#d4a72c', '#7b6fa8', '#1c7a82', '#b4441f'];
const N = names.length;
const Q_MIN = 0.001; // dragging never sets a bar to exactly 0, where the surprise would be infinite

const presets = {
  town: { label: 'Truth: a mixed climate', p: [0.5, 0.25, 0.15, 0.1] },
  rained: { label: 'Truth: it rained (one-hot)', p: [0, 0, 1, 0] },
  even: { label: 'Truth: all equally likely', p: [0.25, 0.25, 0.25, 0.25] },
};
const s = { p: presets.town.p.slice(), q: [0.25, 0.25, 0.25, 0.25], drag: -1 };

// Layout
const TOP = 78, BOTTOM = H - 44, PH = BOTTOM - TOP;
const L = { x: 36, w: 370 };
const R = { x: 470, w: 230 };
const MAX_BITS = 8;
const slot = L.w / N;
const barW = slot / 2 - 8;
const pX = (i) => L.x + i * slot + 6;
const qX = (i) => pX(i) + barW + 4;
const probY = (v) => BOTTOM - v * PH;
const bitsY = (b) => BOTTOM - (Math.min(b, MAX_BITS) / MAX_BITS) * PH;

const log2 = (x) => Math.log(x) / Math.LN2;
function crossEntropy(p, q) {
  let h = 0;
  for (let i = 0; i < N; i++) {
    if (p[i] === 0) continue;
    if (q[i] === 0) return Infinity;
    h -= p[i] * log2(q[i]);
  }
  return h;
}
const entropy = (p) => crossEntropy(p, p);
const fmt = (b) => (Number.isFinite(b) ? b.toFixed(3) : '∞');

// Set q[i] to v and rescale the others so the total stays 1.
function setQ(i, v) {
  v = Math.max(Q_MIN, Math.min(1 - Q_MIN * (N - 1), v));
  const rest = s.q.reduce((a, x, j) => (j === i ? a : a + x), 0);
  const q = s.q.map((x, j) => (j === i ? v : rest > 0 ? (x / rest) * (1 - v) : (1 - v) / (N - 1)));
  // Keep every other outcome above the floor, then renormalise exactly.
  for (let j = 0; j < N; j++) if (j !== i) q[j] = Math.max(Q_MIN, q[j]);
  const others = q.reduce((a, x, j) => (j === i ? a : a + x), 0);
  for (let j = 0; j < N; j++) if (j !== i) q[j] *= (1 - v) / others;
  s.q = q;
}

function draw() {
  const hp = entropy(s.p);
  const hpq = crossEntropy(s.p, s.q);
  const hqp = crossEntropy(s.q, s.p);
  const kl = hpq - hp;

  ctx.fillStyle = '#fffdf8';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1d1b17';
  ctx.font = '600 16px Georgia, serif';
  ctx.fillText('Tomorrow’s weather: the truth p and a model’s forecast q', L.x - 20, 26);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#6b655a';
  ctx.fillText('Probabilities. Outlined = true p; filled = model q (drag to change)', L.x - 20, 50);
  ctx.fillText('Cross-entropy H(p, q), bits', R.x - 30, 50);

  // Left axis and grid
  ctx.strokeStyle = '#d9d1bf';
  ctx.lineWidth = 1;
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'right';
  for (let k = 0; k <= 4; k++) {
    const y = probY(k / 4);
    ctx.beginPath();
    ctx.moveTo(L.x, y);
    ctx.lineTo(L.x + L.w, y);
    ctx.stroke();
    ctx.fillStyle = '#6b655a';
    ctx.fillText(`${k * 25}%`, L.x - 4, y + 4);
  }

  ctx.textAlign = 'center';
  for (let i = 0; i < N; i++) {
    // True probability: outlined bar
    const yp = probY(s.p[i]);
    ctx.strokeStyle = '#1d1b17';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 3]);
    ctx.strokeRect(pX(i), yp, barW, BOTTOM - yp);
    ctx.setLineDash([]);
    // Model probability: filled bar with a handle
    const yq = probY(s.q[i]);
    ctx.fillStyle = colours[i];
    ctx.globalAlpha = s.drag === i ? 1 : 0.85;
    ctx.fillRect(qX(i), yq, barW, BOTTOM - yq);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#1d1b17';
    ctx.fillRect(qX(i) - 2, yq - 2, barW + 4, 4);

    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(`${Math.round(s.p[i] * 100)}%`, pX(i) + barW / 2, yp - 6);
    ctx.fillText(`${(s.q[i] * 100).toFixed(s.q[i] < 0.1 ? 1 : 0)}%`, qX(i) + barW / 2, yq - 8);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(names[i], L.x + i * slot + slot / 2, BOTTOM + 16);
    ctx.fillStyle = '#6b655a';
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(`surprise ${s.q[i] > 0 ? (-log2(s.q[i])).toFixed(2) : '∞'} bits`, L.x + i * slot + slot / 2, BOTTOM + 30);
  }

  // Right: stacked contributions p(x) * (-log2 q(x))
  const bx = R.x, bw = 70;
  ctx.strokeStyle = '#d9d1bf';
  ctx.lineWidth = 1;
  ctx.textAlign = 'right';
  ctx.font = '12px system-ui, sans-serif';
  for (let b = 0; b <= MAX_BITS; b += 2) {
    const y = bitsY(b);
    ctx.beginPath();
    ctx.moveTo(bx - 4, y);
    ctx.lineTo(bx + bw + 4, y);
    ctx.stroke();
    ctx.fillStyle = '#6b655a';
    ctx.fillText(String(b), bx - 8, y + 4);
  }
  let acc = 0;
  for (let i = 0; i < N; i++) {
    if (s.p[i] === 0) continue; // outcomes that never happen add nothing, whatever q says
    const c = s.q[i] > 0 ? s.p[i] * -log2(s.q[i]) : Infinity;
    if (c <= 0) continue;
    const y0 = bitsY(acc), y1 = bitsY(acc + c);
    ctx.fillStyle = colours[i];
    ctx.fillRect(bx, y1, bw, y0 - y1);
    ctx.strokeStyle = '#fffdf8';
    ctx.strokeRect(bx, y1, bw, y0 - y1);
    if (y0 - y1 > 13) {
      ctx.fillStyle = '#fffdf8';
      ctx.textAlign = 'center';
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillText(names[i], bx + bw / 2, (y0 + y1) / 2 + 4);
    }
    acc += c;
  }
  if (acc > MAX_BITS) {
    ctx.fillStyle = '#1d1b17';
    ctx.textAlign = 'center';
    ctx.fillText('▲ off the scale', bx + bw / 2, TOP - 6);
  }
  // Entropy floor
  const ye = bitsY(hp);
  ctx.strokeStyle = '#1d1b17';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(bx - 10, ye);
  ctx.lineTo(bx + bw + 10, ye);
  ctx.stroke();
  ctx.setLineDash([]);

  // Readouts
  ctx.textAlign = 'left';
  const tx = bx + bw + 16;
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillStyle = '#1d1b17';
  ctx.fillText(`H(p, q) = ${fmt(hpq)}`, tx, TOP + 14);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`entropy H(p) = ${fmt(hp)}`, tx, TOP + 36);
  ctx.fillText('(dashed line:', tx, TOP + 52);
  ctx.fillText(' the floor)', tx, TOP + 66);
  ctx.fillText(`gap = KL(p‖q)`, tx, TOP + 90);
  ctx.fillText(`      = ${fmt(kl)}`, tx, TOP + 106);
  ctx.fillStyle = '#6b655a';
  ctx.fillText('Swapped order:', tx, TOP + 138);
  ctx.fillText(`H(q, p) = ${fmt(hqp)}`, tx, TOP + 154);
  if (kl < 0.0005) {
    ctx.fillStyle = '#1c7a82';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText('q matches p:', tx, TOP + 190);
    ctx.fillText('loss = entropy', tx, TOP + 206);
  }
  syncSliders();
  if (s.drag < 0) {
    summary.value =
      `Cross-entropy H(p, q) = ${fmt(hpq)} bits; entropy H(p) = ${fmt(hp)} bits; ` +
      `gap KL(p‖q) = ${fmt(kl)} bits; swapped order H(q, p) = ${fmt(hqp)} bits.` +
      (kl < 0.0005 ? ' The model matches the truth, so the loss equals the entropy.' : '');
  }
}

// Pointer dragging on the model bars
function pointer(e) {
  const r = canvas.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
}
function hit(x, y) {
  for (let i = 0; i < N; i++) {
    const x0 = L.x + i * slot, x1 = x0 + slot;
    if (x >= x0 && x <= x1 && y >= TOP - 20 && y <= BOTTOM + 10) return i;
  }
  return -1;
}
canvas.addEventListener('pointerdown', (e) => {
  const [x, y] = pointer(e);
  const i = hit(x, y);
  if (i < 0) return;
  s.drag = i;
  setQ(i, (BOTTOM - y) / PH);
  canvas.setPointerCapture(e.pointerId);
  draw();
});
canvas.addEventListener('pointermove', (e) => {
  if (s.drag < 0) return;
  setQ(s.drag, (BOTTOM - pointer(e)[1]) / PH);
  draw();
});
const stopDrag = () => {
  s.drag = -1;
  draw();
};
canvas.addEventListener('pointerup', stopDrag);
canvas.addEventListener('pointercancel', stopDrag);

// Controls
function el(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  Object.assign(node, props);
  kids.forEach((k) => node.append(k));
  return node;
}
const button = (label, fn) => {
  const b = el('button', { type: 'button', textContent: label });
  b.addEventListener('click', fn);
  return b;
};
const sliders = names.map((name, i) => {
  const input = el('input', { type: 'range', min: '0.1', max: '99.7', step: '0.1', value: '25' });
  input.setAttribute('aria-label', `Model probability of ${name}, percent`);
  input.addEventListener('input', () => {
    setQ(i, Number(input.value) / 100);
    draw();
  });
  return input;
});
function syncSliders() {
  sliders.forEach((input, i) => {
    if (document.activeElement !== input) input.value = String((s.q[i] * 100).toFixed(1));
  });
}

Object.keys(presets).forEach((k) => {
  controls.append(
    button(presets[k].label, () => {
      s.p = presets[k].p.slice();
      draw();
    }),
  );
});
controls.append(
  button('Set q equal to p', () => {
    s.q = s.p.slice(); // an exact copy: q may hold zeros wherever p does
    draw();
  }),
  button('Reset model to 25% each', () => {
    s.q = [0.25, 0.25, 0.25, 0.25];
    draw();
  }),
);
names.forEach((name, i) => controls.append(el('label', {}, `q(${name}) `, sliders[i])));

const summary = el('output', { className: 'summary' });
summary.setAttribute('aria-live', 'polite');
controls.append(summary);

draw();

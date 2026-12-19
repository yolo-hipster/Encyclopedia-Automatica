// Genetic algorithm on a one-dimensional landscape with a broad hill and a narrow, taller peak.
// Each candidate is a 16-bit string read as a whole number n and scaled to x = n / 65535.
// Every generation: tournament selection, one-point crossover, bit-flip mutation. No elitism.

const canvas = document.getElementById('demo');
const ctx = canvas.getContext('2d');
const controls = document.getElementById('controls');
const W = canvas.width;
const H = canvas.height;
canvas.setAttribute('role', 'img');
canvas.setAttribute('aria-label',
  'Left: a fitness landscape with a broad hill and a narrow, taller peak; dots mark the candidates of the current generation. ' +
  'Right: best and mean fitness over the last generations.');

const BITS = 16;
const MAXN = (1 << BITS) - 1;
const POP = 40;
const HISTORY = 120;

// The landscape: a broad hill near x = 0.2 (height 0.75) and a comb of narrow peaks around x = 0.72,
// the tallest of which is the global maximum.
function fitness(x) {
  const hill = 0.75 * Math.exp(-(((x - 0.2) / 0.12) ** 2));
  const env = Math.exp(-(((x - 0.72) / 0.18) ** 2));
  const comb = ((1 + Math.cos(2 * Math.PI * 8 * (x - 0.72))) / 2) ** 2;
  return hill + env * comb;
}
const decode = (n) => n / MAXN;
// Global maximum, found once by checking every one of the 65 536 strings.
let BEST_N = 0;
for (let n = 1; n <= MAXN; n++) if (fitness(decode(n)) > fitness(decode(BEST_N))) BEST_N = n;
const BEST_F = fitness(decode(BEST_N));

const s = {
  mut: 0.01, tour: 3, running: true,
  pop: [], gen: 0, hist: [], bestEver: 0,
};

function randomPop() {
  s.pop = [];
  // Start everyone on the left half, near the broad hill, so the narrow peak has to be discovered.
  for (let i = 0; i < POP; i++) s.pop.push(Math.floor(Math.random() * 0.5 * MAXN));
  s.gen = 0;
  s.hist = [];
  s.bestEver = 0;
  record();
}

function pick() {
  // Tournament: draw s.tour strings at random (with replacement) and keep the fittest.
  let best = s.pop[Math.floor(Math.random() * POP)];
  for (let i = 1; i < s.tour; i++) {
    const c = s.pop[Math.floor(Math.random() * POP)];
    if (fitness(decode(c)) > fitness(decode(best))) best = c;
  }
  return best;
}

function mutate(n) {
  for (let b = 0; b < BITS; b++) if (Math.random() < s.mut) n ^= 1 << b;
  return n;
}

function generation() {
  const next = [];
  while (next.length < POP) {
    let a = pick(), b = pick();
    // One-point crossover: keep the high bits of one parent and the low bits of the other.
    const cut = 1 + Math.floor(Math.random() * (BITS - 1));
    const low = (1 << (BITS - cut)) - 1;
    const c1 = (a & ~low & MAXN) | (b & low);
    const c2 = (b & ~low & MAXN) | (a & low);
    a = c1; b = c2;
    next.push(mutate(a));
    if (next.length < POP) next.push(mutate(b));
  }
  s.pop = next;
  s.gen++;
  record();
}

function stats() {
  let best = 0, sum = 0;
  for (const n of s.pop) {
    const f = fitness(decode(n));
    sum += f;
    if (f > best) best = f;
  }
  return { best, mean: sum / POP, distinct: new Set(s.pop).size };
}

function record() {
  const st = stats();
  s.hist.push(st);
  if (s.hist.length > HISTORY) s.hist.shift();
  s.bestEver = Math.max(s.bestEver, st.best);
}

// Layout
const L = { x0: 70, x1: 450, y0: 40, y1: 320 };
const R = { x0: 520, x1: 700, y0: 40, y1: 320 };
const lx = (x) => L.x0 + x * (L.x1 - L.x0);
const ly = (f) => L.y1 - (f / 1.05) * (L.y1 - L.y0);
const rx = (i) => R.x0 + (i / (HISTORY - 1)) * (R.x1 - R.x0);
const ry = (f) => R.y1 - (f / 1.05) * (R.y1 - R.y0);

let curve = null;
function landscapePath() {
  curve = new Path2D();
  for (let px = 0; px <= L.x1 - L.x0; px++) {
    const x = px / (L.x1 - L.x0);
    const y = ly(fitness(x));
    px ? curve.lineTo(L.x0 + px, y) : curve.moveTo(L.x0, y);
  }
}

function axes(box, xLabel, ticks) {
  ctx.strokeStyle = '#6b655a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(box.x0, box.y0);
  ctx.lineTo(box.x0, box.y1);
  ctx.lineTo(box.x1, box.y1);
  ctx.stroke();
  ctx.fillStyle = '#6b655a';
  ctx.font = '23px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const t of [0, 0.5, 1]) ctx.fillText(t.toFixed(1), box.x0 - 6, box.y1 - (t / 1.05) * (box.y1 - box.y0));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (const [v, label] of ticks) ctx.fillText(label, v, box.y1 + 6);
  ctx.fillStyle = '#1d1b17';
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillText(xLabel, (box.x0 + box.x1) / 2, box.y1 + 34);
}

function draw() {
  ctx.fillStyle = '#fffdf8';
  ctx.fillRect(0, 0, W, H);

  // Left: landscape and population.
  axes(L, 'candidate x (16 bits)', [[lx(0), '0'], [lx(0.5), '0.5'], [lx(1), '1']]);
  ctx.save();
  ctx.translate(22, (L.y0 + L.y1) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1d1b17';
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillText('fitness', 0, 0);
  ctx.restore();

  ctx.strokeStyle = '#1c7a82';
  ctx.lineWidth = 2.5;
  ctx.stroke(curve);

  // The global maximum: a gold triangle with a label.
  const gx = lx(decode(BEST_N)), gy = ly(BEST_F);
  ctx.fillStyle = '#d4a72c';
  ctx.strokeStyle = '#1d1b17';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(gx, gy - 6); ctx.lineTo(gx - 9, gy - 22); ctx.lineTo(gx + 9, gy - 22); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1d1b17';
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText('best possible', gx, gy - 26);
  ctx.fillText('broad hill', lx(0.2), ly(0.75) - 10);

  // Candidates: dots on the curve. Many strings often sit on the same spot, so each crowded
  // spot (five or more candidates within 10 px) also gets a count such as "×12".
  ctx.fillStyle = 'rgba(180,68,31,0.55)';
  ctx.strokeStyle = '#b4441f';
  ctx.lineWidth = 1.5;
  const bins = new Map();
  for (const n of s.pop) {
    const x = decode(n);
    const px = lx(x), py = ly(fitness(x));
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const k = Math.round(px / 10);
    const b = bins.get(k) || { n: 0, px, py };
    b.n++;
    if (py < b.py) { b.py = py; b.px = px; }
    bins.set(k, b);
  }
  ctx.fillStyle = '#1d1b17';
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (const b of bins.values()) if (b.n >= 5) ctx.fillText(`×${b.n}`, b.px + 10, Math.max(L.y0, b.py + 2));

  // Right: best and mean fitness per generation.
  const g0 = s.gen - s.hist.length + 1;
  axes(R, 'generation', [[R.x0, `${g0}`], [R.x1, `${g0 + HISTORY - 1}`]]);
  const line = (key, colour, dash) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = 3;
    ctx.setLineDash(dash);
    ctx.beginPath();
    s.hist.forEach((h, i) => (i ? ctx.lineTo(rx(i), ry(h[key])) : ctx.moveTo(rx(i), ry(h[key]))));
    ctx.stroke();
    ctx.setLineDash([]);
  };
  line('best', '#b4441f', []);
  line('mean', '#1c7a82', [8, 6]);
  // Line labels in words, so colour isn't the only cue.
  const last = s.hist[s.hist.length - 1];
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  // best >= mean, so "best" goes above its line and "mean" below its line.
  ctx.fillStyle = '#b4441f';
  ctx.fillText('best', R.x1, Math.max(R.y0, ry(last.best) - 16));
  ctx.fillStyle = '#1c7a82';
  ctx.fillText('mean', R.x1, Math.min(R.y1 - 12, ry(last.mean) + 16));
}

// Controls
function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  Object.assign(n, props);
  kids.forEach((k) => n.append(k));
  return n;
}
const mutIn = el('input', { type: 'range', min: '0', max: '0.1', step: '0.0025', value: '0.01' });
const mutOut = el('output', { value: '1.0% per bit' });
mutIn.addEventListener('input', () => {
  s.mut = Number(mutIn.value);
  mutOut.value = `${(s.mut * 100).toFixed(1)}% per bit`;
  announce();
});
const tourIn = el('input', { type: 'range', min: '1', max: '8', step: '1', value: '3' });
const tourOut = el('output', { value: '3' });
const tourText = () => (s.tour === 1 ? '1 (no selection)' : String(s.tour));
tourIn.addEventListener('input', () => {
  s.tour = Number(tourIn.value);
  tourOut.value = tourText();
  announce();
});
const runBtn = el('button', { type: 'button', textContent: 'Pause' });
runBtn.addEventListener('click', () => {
  s.running = !s.running;
  runBtn.textContent = s.running ? 'Pause' : 'Run';
  announce();
});
const stepBtn = el('button', { type: 'button', textContent: 'One generation' });
stepBtn.addEventListener('click', () => { generation(); announce(); });
const newBtn = el('button', { type: 'button', textContent: 'New population' });
newBtn.addEventListener('click', () => { randomPop(); announce(); });
const status = el('p');
const liveStatus = el('div');
liveStatus.setAttribute('role', 'status');
Object.assign(liveStatus.style, { position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)' });

controls.append(
  el('label', {}, 'Mutation rate ', mutIn, ' ', mutOut),
  el('label', {}, 'Tournament size ', tourIn, ' ', tourOut),
  runBtn, stepBtn, newBtn,
  status, liveStatus,
);

function updateStatus() {
  const st = s.hist[s.hist.length - 1];
  let bestN = s.pop[0];
  for (const n of s.pop) if (fitness(decode(n)) > fitness(decode(bestN))) bestN = n;
  const bits = bestN.toString(2).padStart(BITS, '0').replace(/(\d{4})(?=\d)/g, '$1 ');
  const found = s.bestEver >= BEST_F - 1e-9 ? 'The best possible string has been found.' :
    `Best possible fitness: ${BEST_F.toFixed(3)}.`;
  const near = bestN !== BEST_N && st.best.toFixed(3) === BEST_F.toFixed(3);
  const bestText = near ? `within 0.001 of the optimum (${st.best.toFixed(7)})` : st.best.toFixed(3);
  status.textContent = `Generation ${s.gen}. Best now: ${bestText} (string ${bits}, x = ${decode(bestN).toFixed(3)}). ` +
    `Mean: ${st.mean.toFixed(3)}. Different strings: ${st.distinct} of ${POP}. ${found}`;
}

function announce() {
  updateStatus();
  liveStatus.textContent = status.textContent;
}

landscapePath();
randomPop();
updateStatus();
draw();
let lastStep = 0;
function frame(t) {
  if (s.running && t - lastStep > 160) {
    const before = s.bestEver;
    generation();
    lastStep = t;
    if (before < BEST_F - 1e-9 && s.bestEver >= BEST_F - 1e-9) announce();
    else updateStatus();
  }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

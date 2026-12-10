// Benford's law: count the leading digits of a data set and compare them with log10(1 + 1/d).
// Pick a data set, rescale every value, and see which kinds of data follow the law.

const canvas = document.getElementById('demo');
const ctx = canvas.getContext('2d');
const controls = document.getElementById('controls');
const W = canvas.width;
const H = canvas.height;

const C = {
  bg: '#fffdf8', ink: '#1d1b17', muted: '#6b655a', rule: '#d9d1bf',
  rust: '#b4441f', teal: '#1c7a82',
};

const BENFORD = [];
for (let d = 1; d <= 9; d++) BENFORD.push(Math.log10(1 + 1 / d));

const SAMPLE_SIZE = 5000;
const LOG2 = Math.log10(2);

const DATASETS = {
  powers: {
    label: 'Powers of 2',
    note: 'The 100 numbers 2, 4, 8, … up to 2^100, each multiplied by the factor.',
    random: false,
  },
  products: {
    label: 'Products of random numbers',
    note: 'Each value multiplies together random numbers drawn evenly between 1 and 10.',
    random: true,
  },
  uniform: {
    label: 'Even spread, 1 to 9,999',
    note: 'Whole numbers from 1 to 9,999, every one equally likely.',
    random: true,
  },
  heights: {
    label: 'Adult heights (toy)',
    note: 'Toy heights in cm: bell curve with mean 170 cm and standard deviation 10 cm.',
    random: true,
  },
};

const s = { set: 'powers', factors: 1, scale: 1, seed: 1, counts: new Array(9).fill(0), n: 0 };

// Small seeded generator so a sample stays the same until "New sample" is pressed.
function makeRandom(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Leading digit of 10^x, from the fractional part of x.
function digitFromLog(x) {
  const f = x - Math.floor(x);
  const d = Math.floor(Math.pow(10, f) + 1e-12);
  return Math.min(9, Math.max(1, d));
}

function leadingDigit(v) {
  if (!(v > 0) || !Number.isFinite(v)) return 0;
  return digitFromLog(Math.log10(v));
}

function compute() {
  const counts = new Array(9).fill(0);
  const logScale = Math.log10(s.scale);
  let n = 0;
  if (s.set === 'powers') {
    // Work with logarithms so that 2^100 needs no big numbers.
    for (let k = 1; k <= 100; k++) {
      counts[digitFromLog(k * LOG2 + logScale) - 1]++;
      n++;
    }
  } else {
    const rnd = makeRandom(s.seed * 7919 + (s.set === 'products' ? s.factors : 0));
    for (let i = 0; i < SAMPLE_SIZE; i++) {
      let v;
      if (s.set === 'products') {
        v = 1;
        for (let j = 0; j < s.factors; j++) v *= 1 + 9 * rnd();
      } else if (s.set === 'uniform') {
        v = 1 + Math.floor(rnd() * 9999);
      } else {
        const u1 = Math.max(1e-12, rnd());
        const u2 = rnd();
        v = 170 + 10 * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      }
      const d = leadingDigit(v * s.scale);
      if (d) { counts[d - 1]++; n++; }
    }
  }
  s.counts = counts;
  s.n = n;
}

function shares() {
  return s.counts.map((c) => (s.n ? c / s.n : 0));
}

function gap() {
  const p = shares();
  let total = 0;
  for (let i = 0; i < 9; i++) total += Math.abs(p[i] - BENFORD[i]);
  return (total / 9) * 100;
}

// Layout
const X0 = 74, X1 = 704, Y0 = 104, Y1 = 318;
const MAXP = 0.6;
const slot = (X1 - X0) / 9;
const yOf = (p) => Y1 - (Math.min(p, MAXP) / MAXP) * (Y1 - Y0);

function draw() {
  const p = shares();
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'left';
  ctx.fillStyle = C.ink;
  ctx.font = '600 21px Georgia, serif';
  ctx.fillText(`Leading digits: ${DATASETS[s.set].label}`, 20, 30);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = C.muted;
  ctx.fillText(DATASETS[s.set].note, 20, 54);

  // Legend: bars are the data, dots with a dash are Benford's law.
  ctx.fillStyle = C.teal;
  ctx.fillRect(20, 68, 16, 14);
  ctx.fillStyle = C.ink;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(`Bars: this data (${s.n.toLocaleString('en-US')} values)`, 42, 81);
  ctx.strokeStyle = C.rust;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(330, 76); ctx.lineTo(354, 76); ctx.stroke();
  ctx.fillStyle = C.rust;
  ctx.beginPath(); ctx.arc(342, 76, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.ink;
  ctx.fillText('Dash: Benford’s law, log10(1 + 1/d)', 362, 81);

  // Axis and grid
  ctx.strokeStyle = C.rule;
  ctx.lineWidth = 1;
  ctx.font = '14px system-ui, sans-serif';
  ctx.textAlign = 'right';
  for (let g = 0; g <= MAXP + 1e-9; g += 0.1) {
    const y = yOf(g);
    ctx.beginPath(); ctx.moveTo(X0, y); ctx.lineTo(X1, y); ctx.stroke();
    ctx.fillStyle = C.muted;
    ctx.fillText(`${Math.round(g * 100)}%`, X0 - 8, y + 4);
  }
  ctx.save();
  ctx.translate(16, (Y0 + Y1) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.fillText('share of values', 0, 0);
  ctx.restore();

  ctx.textAlign = 'center';
  for (let i = 0; i < 9; i++) {
    const cx = X0 + slot * (i + 0.5);
    const bw = slot * 0.56;
    // Data bar
    const top = yOf(p[i]);
    ctx.fillStyle = C.teal;
    ctx.fillRect(cx - bw / 2, top, bw, Y1 - top);
    // Benford mark
    const by = yOf(BENFORD[i]);
    ctx.strokeStyle = C.rust;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - bw / 2 - 6, by); ctx.lineTo(cx + bw / 2 + 6, by); ctx.stroke();
    ctx.fillStyle = C.rust;
    ctx.beginPath(); ctx.arc(cx, by, 4, 0, Math.PI * 2); ctx.fill();
    // Labels: data share above the bar (or inside if very tall), digit below.
    ctx.fillStyle = C.ink;
    ctx.font = '600 15px system-ui, sans-serif';
    const label = `${(p[i] * 100).toFixed(1)}%`;
    if (p[i] > MAXP) {
      // Bar runs off the top of the scale: say so beside it.
      ctx.textAlign = 'left';
      ctx.fillText(`▲ ${label} (bar cut off)`, cx + bw / 2 + 6, Y0 + 16);
      ctx.textAlign = 'center';
    } else {
      ctx.fillText(label, cx, Math.min(top, by) - 10);
    }
    ctx.fillStyle = C.ink;
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillText(String(i + 1), cx, Y1 + 24);
  }
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = C.muted;
  ctx.fillText('leading digit', (X0 + X1) / 2, Y1 + 44);

  // Summary line
  const g = gap();
  ctx.textAlign = 'left';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = C.ink;
  const verdict = g < 1 ? 'close to Benford' : g < 3 ? 'roughly Benford' : 'far from Benford';
  ctx.fillText(
    `Values × ${s.scale.toFixed(2)} · average gap from Benford: ${g.toFixed(1)} points (${verdict})`,
    20, H - 14,
  );
}

// Controls
function el(tag, props, parent) {
  const e = document.createElement(tag);
  Object.assign(e, props || {});
  if (parent) parent.appendChild(e);
  return e;
}

const setRow = el('div', {}, controls);
setRow.setAttribute('role', 'group');
setRow.setAttribute('aria-label', 'Data set');
const setButtons = {};
for (const key of Object.keys(DATASETS)) {
  const b = el('button', { type: 'button', textContent: DATASETS[key].label }, setRow);
  b.addEventListener('click', () => { s.set = key; update(); });
  setButtons[key] = b;
}

const scaleLabel = el('label', {}, controls);
scaleLabel.append('Multiply every value by ');
const scaleInput = el('input', { type: 'range', min: '0', max: '1', step: '0.005', value: '0' }, scaleLabel);
const scaleOut = el('output', { value: '×1.00' }, scaleLabel);
scaleInput.addEventListener('input', () => {
  s.scale = Math.pow(10, Number(scaleInput.value));
  update();
});

const factorLabel = el('label', {}, controls);
factorLabel.append('Numbers multiplied together ');
const factorInput = el('input', { type: 'range', min: '1', max: '8', step: '1', value: '1' }, factorLabel);
const factorOut = el('output', { value: '1' }, factorLabel);
factorInput.addEventListener('input', () => {
  s.factors = Number(factorInput.value);
  update();
});

const resample = el('button', { type: 'button', textContent: 'New random sample' }, controls);
resample.addEventListener('click', () => { s.seed++; update(); });

const summary = el('output', {}, controls);
summary.setAttribute('aria-live', 'polite');
summary.style.display = 'block';

function update() {
  compute();
  for (const key of Object.keys(setButtons)) {
    setButtons[key].setAttribute('aria-pressed', String(key === s.set));
    setButtons[key].style.fontWeight = key === s.set ? '700' : '400';
  }
  scaleOut.value = `×${s.scale.toFixed(2)}`;
  scaleOut.textContent = scaleOut.value;
  factorOut.value = String(s.factors);
  factorOut.textContent = factorOut.value;
  factorLabel.style.display = s.set === 'products' ? '' : 'none';
  resample.style.display = DATASETS[s.set].random ? '' : 'none';
  const p = shares();
  summary.textContent = `${DATASETS[s.set].label}: leading 1 in ${(p[0] * 100).toFixed(1)}% (Benford 30.1%), ` +
    `leading 9 in ${(p[8] * 100).toFixed(1)}% (Benford 4.6%). Average gap ${gap().toFixed(1)} percentage points.`;
  draw();
}

update();

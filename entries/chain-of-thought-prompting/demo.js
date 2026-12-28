// Self-consistency as a toy model: sample several chains of thought for one
// question, take a majority vote over their final answers, and see when the
// vote beats a single chain. All probabilities are made up for illustration.

const canvas = document.getElementById('demo');
const ctx = canvas.getContext('2d');
const controls = document.getElementById('controls');
const W = canvas.width;
const H = canvas.height;

const C = {
  bg: '#fffdf8', ink: '#1d1b17', muted: '#6b655a', rule: '#d9d1bf',
  rust: '#b4441f', teal: '#1c7a82', gold: '#d4a72c', violet: '#7b6fa8',
};

const QUESTION = '23 apples, 20 used, 6 bought: how many now?';
const CORRECT = '9';
const WRONG = ['27', '3', '29', '17', '6'];
const ANSWERS = [CORRECT].concat(WRONG);
const MAX_PATHS = 41;
const TRIALS = 3000;

const s = { p: 0.4, n: 15, shared: false, chains: [], curve: [], seed: 12345 };

// Small deterministic random generator, so the curve does not flicker.
function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One chain of thought ends in the right answer with probability p. Otherwise
// its wrong answer is spread evenly over five values, or, with a shared
// mistake, is "27" four times out of five.
function sampleAnswer(r) {
  if (r() < s.p) return 0;
  if (s.shared) return r() < 0.8 ? 1 : 2 + Math.floor(r() * 4);
  return 1 + Math.floor(r() * WRONG.length);
}

// Majority vote; ties are broken at random among the leaders.
function vote(counts, r) {
  let best = -1;
  let leaders = [];
  for (let i = 0; i < counts.length; i++) {
    if (counts[i] > best) { best = counts[i]; leaders = [i]; }
    else if (counts[i] === best) leaders.push(i);
  }
  return leaders[Math.floor(r() * leaders.length)];
}

// Estimated accuracy of the vote for 1..MAX_PATHS sampled chains.
function computeCurve() {
  const r = rng(987654);
  const wins = new Array(MAX_PATHS + 1).fill(0);
  const counts = new Array(ANSWERS.length);
  for (let t = 0; t < TRIALS; t++) {
    counts.fill(0);
    for (let k = 1; k <= MAX_PATHS; k++) {
      counts[sampleAnswer(r)]++;
      if (vote(counts, r) === 0) wins[k]++;
    }
  }
  s.curve = wins.map((w) => w / TRIALS);
}

function resample() {
  s.seed = (s.seed * 1103515245 + 12345) >>> 0;
  const r = rng(s.seed);
  s.chains = [];
  for (let i = 0; i < MAX_PATHS; i++) s.chains.push(sampleAnswer(r));
}

function currentCounts() {
  const counts = new Array(ANSWERS.length).fill(0);
  for (let i = 0; i < s.n; i++) counts[s.chains[i]]++;
  return counts;
}

function winnerOf(counts) {
  const best = Math.max(...counts);
  const leaders = [];
  counts.forEach((c, i) => { if (c === best) leaders.push(i); });
  return leaders;
}

function draw() {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'left';
  ctx.fillStyle = C.ink;
  ctx.font = '600 16px Georgia, serif';
  ctx.fillText('Cafeteria question: ' + QUESTION, 20, 28);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = C.muted;
  ctx.fillText('Toy model with made-up probabilities. Correct answer: 9.', 20, 47);

  // Left panel: final answers of the sampled chains, as a vote tally.
  const counts = currentCounts();
  const leaders = winnerOf(counts);
  const LX = 20, LY = 80, LW = 320, rowH = 38;
  ctx.fillStyle = C.ink;
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('Votes from ' + s.n + ' sampled chain' + (s.n === 1 ? '' : 's'), LX, LY - 10);
  const maxCount = Math.max(1, ...counts);
  ANSWERS.forEach((a, i) => {
    const y = LY + i * rowH;
    const isRight = i === 0;
    ctx.fillStyle = C.ink;
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(a + (isRight ? ' ✓' : ' ✗'), LX + 46, y + 20);
    ctx.textAlign = 'left';
    const bw = (counts[i] / maxCount) * (LW - 110);
    ctx.fillStyle = isRight ? C.teal : C.rust;
    ctx.fillRect(LX + 56, y + 6, bw, 22);
    if (leaders.includes(i) && counts[i] > 0) {
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2;
      ctx.strokeRect(LX + 56, y + 6, Math.max(bw, 2), 22);
    }
    ctx.fillStyle = C.ink;
    ctx.fillText(String(counts[i]), LX + 62 + bw, y + 22);
  });
  const tie = leaders.length > 1;
  const won = !tie && leaders[0] === 0;
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillStyle = tie ? C.muted : (won ? C.teal : C.rust);
  const verdict = tie
    ? 'Tie between ' + leaders.map((i) => ANSWERS[i]).join(' and ') + ': broken at random'
    : 'Vote picks ' + ANSWERS[leaders[0]] + (won ? ': right ✓' : ': wrong ✗');
  ctx.fillText(verdict, LX, LY + ANSWERS.length * rowH + 18);

  // Right panel: accuracy of the vote as the number of chains grows.
  const PX = 400, PY = 80, PW = 290, PH = 230;
  ctx.fillStyle = C.ink;
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('Chance the vote is right', PX - 20, PY - 10);
  const yOf = (v) => PY + PH - v * (PH - 20);
  ctx.strokeStyle = C.rule;
  ctx.lineWidth = 1;
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = C.muted;
  for (let v = 0; v <= 1.0001; v += 0.25) {
    const y = yOf(v);
    ctx.beginPath(); ctx.moveTo(PX, y); ctx.lineTo(PX + PW, y); ctx.stroke();
    ctx.textAlign = 'right';
    ctx.fillText(Math.round(v * 100) + '%', PX - 6, y + 4);
  }
  ctx.textAlign = 'center';
  const xOf = (k) => PX + ((k - 1) / (MAX_PATHS - 1)) * PW;
  [1, 11, 21, 31, 41].forEach((k) => ctx.fillText(String(k), xOf(k), PY + PH + 16));
  ctx.fillText('number of sampled chains', PX + PW / 2, PY + PH + 32);

  // Single-chain baseline: dashed line at p.
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = C.muted;
  ctx.beginPath();
  ctx.moveTo(PX, yOf(s.p));
  ctx.lineTo(PX + PW, yOf(s.p));
  ctx.stroke();
  ctx.setLineDash([]);
  // Legend above the plot, so labels never sit on the lines.
  ctx.textAlign = 'left';
  ctx.font = '11px system-ui, sans-serif';
  ctx.strokeStyle = C.violet; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(PX, PY + 6); ctx.lineTo(PX + 18, PY + 6); ctx.stroke();
  ctx.fillStyle = C.ink;
  ctx.fillText('majority vote', PX + 22, PY + 10);
  ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(PX + 110, PY + 6); ctx.lineTo(PX + 128, PY + 6); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillText('one chain (' + Math.round(s.p * 100) + '%)', PX + 132, PY + 10);

  ctx.strokeStyle = C.violet;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let k = 1; k <= MAX_PATHS; k++) {
    const x = xOf(k), y = yOf(s.curve[k]);
    if (k === 1) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  const cx = xOf(s.n), cy = yOf(s.curve[s.n]);
  ctx.fillStyle = C.violet;
  ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
  const rising = s.curve[Math.min(MAX_PATHS, s.n + 4)] >= s.curve[s.n];
  const labelY = Math.min(PY + PH - 6, Math.max(PY + 30, rising ? cy + 20 : cy - 10));
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = cx > PX + PW - 90 ? 'right' : 'left';
  ctx.fillText('vote: ' + Math.round(s.curve[s.n] * 100) + '%', cx + (ctx.textAlign === 'right' ? -8 : 8), labelY);

  ctx.textAlign = 'left';
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = C.muted;
  ctx.fillText('Estimated from ' + TRIALS.toLocaleString('en') + ' simulated questions.', PX - 20, H - 14);
  ctx.fillText(s.shared ? 'Wrong chains: 4 in 5 end on 27.' : 'Wrong chains: spread evenly over 5 answers.', LX, H - 14);

  pOut.value = Math.round(s.p * 100) + '%';
  nOut.value = String(s.n);
  statusEl.textContent = 'With ' + s.n + (s.n === 1 ? ' chain, the ' : ' chains, the ') + verdict.charAt(0).toLowerCase() + verdict.slice(1) + '. Estimated vote accuracy ' +
    Math.round(s.curve[s.n] * 100) + '% versus ' + Math.round(s.p * 100) + '% for one chain.';
}

// Controls.
function addRange(label, min, max, step, value, onInput) {
  const wrap = document.createElement('label');
  wrap.textContent = label + ' ';
  const input = document.createElement('input');
  input.type = 'range';
  input.min = min; input.max = max; input.step = step; input.value = value;
  const out = document.createElement('output');
  input.addEventListener('input', () => { onInput(Number(input.value)); draw(); });
  wrap.appendChild(input);
  wrap.appendChild(out);
  controls.appendChild(wrap);
  return out;
}

const pOut = addRange('Chance one chain is right', 0.05, 0.95, 0.05, s.p, (v) => {
  s.p = v; computeCurve(); resample();
});
const nOut = addRange('Chains sampled', 1, MAX_PATHS, 1, s.n, (v) => { s.n = v; });

const sharedLabel = document.createElement('label');
const shared = document.createElement('input');
shared.type = 'checkbox';
shared.addEventListener('change', () => {
  s.shared = shared.checked; computeCurve(); resample(); draw();
});
sharedLabel.appendChild(shared);
sharedLabel.appendChild(document.createTextNode(' Wrong chains share one mistake'));
controls.appendChild(sharedLabel);

const again = document.createElement('button');
again.type = 'button';
again.textContent = 'Sample again';
again.addEventListener('click', () => { resample(); draw(); });
controls.appendChild(again);

const statusEl = document.createElement('p');
statusEl.setAttribute('aria-live', 'polite');
statusEl.style.margin = '6px 0 0';
controls.appendChild(statusEl);

canvas.setAttribute('role', 'img');
canvas.setAttribute('aria-label', 'Vote tally of sampled chains of thought and a curve of majority-vote accuracy against the number of chains.');

computeCurve();
resample();
draw();

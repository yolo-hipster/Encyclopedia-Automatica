// Hidden Markov model: infer hot and cold days from an ice-cream diary.
// Emission probabilities are the textbook ones (Jurafsky & Martin, after Jason Eisner);
// transitions are simplified to one "persistence" number shared by both states.

const canvas = document.getElementById('demo');
const ctx = canvas.getContext('2d');
const controls = document.getElementById('controls');
const W = canvas.width;
const H = canvas.height;

const C = { bg: '#fffdf8', ink: '#1d1b17', muted: '#6b655a', rule: '#d9d1bf', hot: '#b4441f', cold: '#1c7a82', gold: '#d4a72c' };
const DAYS = 14;
// State 0 = HOT, state 1 = COLD. Emissions b[state][ice creams - 1].
const B = [[0.2, 0.4, 0.4], [0.5, 0.4, 0.1]];
const START = [0.5, 0.5];

const s = {
  persist: 0.7,
  obs: [],
  truth: null,
  showTruth: true,
  focus: 0,
  result: null,
};

const LEFT = 96;
const COLW = (W - LEFT - 14) / DAYS;
const colX = (t) => LEFT + COLW * (t + 0.5);
const OBS_TOP = 44, OBS_BOT = 104;
const TRUTH_Y = 124;
const HOT_Y = 170, COLD_Y = 222;
const BAR_TOP = 250, BAR_BOT = 334;

function transition(i, j) {
  return i === j ? s.persist : 1 - s.persist;
}

function pick(probs) {
  let r = Math.random();
  for (let k = 0; k < probs.length; k++) {
    r -= probs[k];
    if (r < 0) return k;
  }
  return probs.length - 1;
}

function sample() {
  const truth = [];
  const obs = [];
  let q = pick(START);
  for (let t = 0; t < DAYS; t++) {
    if (t > 0) q = pick([transition(q, 0), transition(q, 1)]);
    truth.push(q);
    obs.push(pick(B[q]) + 1);
  }
  s.truth = truth;
  s.obs = obs;
}

// Forward, backward (for per-day posteriors) and Viterbi (for the single best path).
function infer() {
  const T = s.obs.length;
  const e = (j, t) => B[j][s.obs[t] - 1];
  const alpha = [], beta = [], v = [], back = [];
  alpha[0] = [START[0] * e(0, 0), START[1] * e(1, 0)];
  v[0] = alpha[0].slice();
  back[0] = [0, 0];
  for (let t = 1; t < T; t++) {
    alpha[t] = [0, 0];
    v[t] = [0, 0];
    back[t] = [0, 0];
    for (let j = 0; j < 2; j++) {
      let sum = 0, best = -1, arg = 0;
      for (let i = 0; i < 2; i++) {
        sum += alpha[t - 1][i] * transition(i, j);
        const cand = v[t - 1][i] * transition(i, j);
        if (cand > best) { best = cand; arg = i; }
      }
      alpha[t][j] = sum * e(j, t);
      v[t][j] = best * e(j, t);
      back[t][j] = arg;
    }
  }
  beta[T - 1] = [1, 1];
  for (let t = T - 2; t >= 0; t--) {
    beta[t] = [0, 0];
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) beta[t][i] += transition(i, j) * e(j, t + 1) * beta[t + 1][j];
    }
  }
  const total = alpha[T - 1][0] + alpha[T - 1][1];
  const pHot = alpha.map((a, t) => (a[0] * beta[t][0]) / total);
  const path = new Array(T);
  path[T - 1] = v[T - 1][0] >= v[T - 1][1] ? 0 : 1;
  const bestProb = v[T - 1][path[T - 1]];
  for (let t = T - 1; t > 0; t--) path[t - 1] = back[t][path[t]];
  s.result = { total, pHot, path, bestProb };
}

function letter(q) { return q === 0 ? 'H' : 'C'; }

function drawCone(x, y, n) {
  // n scoops stacked on a cone; the number is also written, so colour is not needed.
  ctx.fillStyle = '#c99a5b';
  ctx.beginPath();
  ctx.moveTo(x - 8, y);
  ctx.lineTo(x + 8, y);
  ctx.lineTo(x, y + 18);
  ctx.closePath();
  ctx.fill();
  for (let k = 0; k < n; k++) {
    ctx.fillStyle = ['#f3d9c4', '#e8a6a0', '#efe3b0'][k];
    ctx.strokeStyle = C.muted;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y - 6 - k * 11, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function draw() {
  const r = s.result;
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = C.ink;
  ctx.font = '600 15px Georgia, serif';
  ctx.fillText('Ice creams eaten (click a day to change it)', 12, 22);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = C.muted;
  ctx.textAlign = 'right';
  ctx.fillText(`stay hot / stay cold: ${s.persist.toFixed(2)}   switch: ${(1 - s.persist).toFixed(2)}`, W - 12, 22);

  // Row labels.
  ctx.textAlign = 'right';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = C.ink;
  ctx.fillText('diary', LEFT - 10, OBS_BOT - 18);
  if (s.truth && s.showTruth) ctx.fillText('true weather', LEFT - 10, TRUTH_Y + 4);
  ctx.fillStyle = C.hot;
  ctx.fillText('HOT', LEFT - 10, HOT_Y + 4);
  ctx.fillStyle = C.cold;
  ctx.fillText('COLD', LEFT - 10, COLD_Y + 4);
  ctx.fillStyle = C.ink;
  const labelMid = (BAR_TOP + BAR_BOT) / 2;
  ctx.fillText('P(hot,', LEFT - 30, labelMid - 6);
  ctx.fillText('given diary)', LEFT - 30, labelMid + 10);

  for (let t = 0; t < DAYS; t++) {
    const x = colX(t);
    if (t === s.focus) {
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = 2;
      ctx.strokeRect(x - COLW / 2 + 2, OBS_TOP - 8, COLW - 4, OBS_BOT - OBS_TOP + 16);
    }
    drawCone(x, OBS_BOT - 28, s.obs[t]);
    ctx.fillStyle = C.ink;
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(s.obs[t]), x, OBS_BOT + 4);

    if (s.truth && s.showTruth) {
      const q = s.truth[t];
      ctx.fillStyle = q === 0 ? C.hot : C.cold;
      ctx.font = '600 13px system-ui, sans-serif';
      ctx.fillText(letter(q), x, TRUTH_Y + 5);
    }
  }

  // Viterbi path through the trellis.
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  r.path.forEach((q, t) => {
    const y = q === 0 ? HOT_Y : COLD_Y;
    if (t === 0) ctx.moveTo(colX(t), y); else ctx.lineTo(colX(t), y);
  });
  ctx.stroke();

  // Trellis nodes, filled by posterior probability; path nodes get a letter.
  for (let t = 0; t < DAYS; t++) {
    const x = colX(t);
    for (let q = 0; q < 2; q++) {
      const y = q === 0 ? HOT_Y : COLD_Y;
      const p = q === 0 ? r.pHot[t] : 1 - r.pHot[t];
      ctx.fillStyle = C.bg;
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.15 + 0.85 * p;
      ctx.fillStyle = q === 0 ? C.hot : C.cold;
      ctx.fill();
      ctx.globalAlpha = 1;
      const onPath = r.path[t] === q;
      ctx.strokeStyle = onPath ? C.ink : C.rule;
      ctx.lineWidth = onPath ? 2.5 : 1;
      ctx.stroke();
      if (onPath) {
        ctx.fillStyle = p > 0.5 ? '#ffffff' : C.ink;
        ctx.font = '600 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(letter(q), x, y + 4);
      }
    }
  }

  // Posterior bars.
  ctx.strokeStyle = C.rule;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(LEFT, BAR_BOT);
  ctx.lineTo(W - 14, BAR_BOT);
  ctx.stroke();
  const midY = (BAR_TOP + BAR_BOT) / 2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(LEFT, midY);
  ctx.lineTo(W - 14, midY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = C.muted;
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('1', LEFT - 4, BAR_TOP + 4);
  ctx.fillText('0.5', LEFT - 4, midY + 4);
  ctx.fillText('0', LEFT - 4, BAR_BOT + 4);

  let disagree = 0;
  for (let t = 0; t < DAYS; t++) {
    const x = colX(t);
    const p = r.pHot[t];
    const h = p * (BAR_BOT - BAR_TOP);
    ctx.fillStyle = C.hot;
    ctx.fillRect(x - COLW * 0.3, BAR_BOT - h, COLW * 0.6, h);
    ctx.fillStyle = C.ink;
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.toFixed(2), x, BAR_BOT + 14);
    // A day whose chance is 50/50 (up to rounding) is a tie, not a disagreement.
    const postBest = p >= 0.5 ? 0 : 1;
    if (Math.abs(p - 0.5) > 1e-9 && postBest !== r.path[t]) {
      disagree++;
      ctx.fillStyle = C.gold;
      ctx.font = '600 16px system-ui, sans-serif';
      ctx.fillText('≠', x, COLD_Y + 32);
    }
  }

  // Summary lines.
  const share = (100 * r.bestProb) / r.total;
  let line2 = disagree
    ? `≠ : best path differs from that day's likelier state (${disagree} day${disagree > 1 ? 's' : ''}).`
    : 'Best path agrees with each day\'s likelier state.';
  if (s.truth && s.showTruth) {
    const right = s.truth.filter((q, t) => q === r.path[t]).length;
    line2 += `   Matches the true weather on ${right} of ${DAYS} days.`;
  }
  ctx.fillStyle = C.ink;
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`P(diary) = ${r.total.toExponential(2)}.  The single best weather path accounts for ${share.toFixed(1)}% of that.`, 12, H - 30);
  ctx.fillText(line2, 12, H - 10);

  pathOut.value = r.path.map(letter).join(' ');
  const f = s.focus;
  dayOut.value = `Day ${f + 1} of ${DAYS}: ${s.obs[f]} ice cream${s.obs[f] > 1 ? 's' : ''}, ` +
    `P(hot) = ${r.pHot[f].toFixed(2)}, best path says ${r.path[f] === 0 ? 'hot' : 'cold'}.`;
}

function update() {
  infer();
  draw();
}

// Controls.
function el(tag, props = {}, text) {
  const node = document.createElement(tag);
  Object.assign(node, props);
  if (text) node.textContent = text;
  return node;
}

const sampleBtn = el('button', { type: 'button' }, 'Sample a new fortnight');
sampleBtn.addEventListener('click', () => { sample(); update(); });

const persistLabel = el('label', {}, 'Weather persistence ');
const persistIn = el('input', { type: 'range', min: '0.5', max: '0.95', step: '0.05', value: String(s.persist) });
const persistOut = el('output', {}, s.persist.toFixed(2));
persistLabel.append(persistIn, persistOut);
persistIn.addEventListener('input', () => {
  s.persist = Math.min(0.95, Math.max(0.5, Number(persistIn.value) || 0.7));
  persistOut.value = s.persist.toFixed(2);
  update();
});

const truthLabel = el('label', {}, ' Show true weather');
const truthIn = el('input', { type: 'checkbox', checked: true });
truthLabel.prepend(truthIn);
truthIn.addEventListener('change', () => { s.showTruth = truthIn.checked; draw(); });

const pathLabel = el('label', {}, 'Most likely weather: ');
const pathOut = el('output');
pathLabel.append(pathOut);

// Text readout of the selected day, so keyboard and screen-reader users get feedback.
const dayLabel = el('label', {}, 'Selected day: ');
const dayOut = el('output');
dayOut.setAttribute('aria-live', 'polite');
dayLabel.append(dayOut);

controls.append(sampleBtn, persistLabel, truthLabel, pathLabel, dayLabel);

// Clicking (or pressing 1, 2, 3 on the focused day) edits the diary.
function setDay(t, n) {
  s.focus = t;
  s.obs[t] = n;
  s.truth = null; // an edited diary no longer comes from a known weather sequence
  update();
}

canvas.tabIndex = 0;
canvas.setAttribute('role', 'img');
canvas.setAttribute('aria-label', 'Ice-cream diary with the inferred hot and cold days. Use left and right arrows to pick a day and keys 1 to 3 to set its ice creams.');
canvas.addEventListener('pointerdown', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((ev.clientX - rect.left) / rect.width) * W;
  const y = ((ev.clientY - rect.top) / rect.height) * H;
  const t = Math.floor((x - LEFT) / COLW);
  if (t < 0 || t >= DAYS || y > BAR_BOT + 20) return;
  setDay(t, (s.obs[t] % 3) + 1);
});
canvas.addEventListener('keydown', (ev) => {
  if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
    s.focus = (s.focus + (ev.key === 'ArrowRight' ? 1 : DAYS - 1)) % DAYS;
    draw();
    ev.preventDefault();
  } else if (ev.key === '1' || ev.key === '2' || ev.key === '3') {
    setDay(s.focus, Number(ev.key));
  }
});

// A first diary: a warm spell, a cold snap, an ambiguous stretch.
s.obs = [3, 3, 2, 3, 1, 1, 2, 1, 3, 1, 3, 2, 2, 3];
update();

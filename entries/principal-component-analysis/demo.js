// Principal component analysis in two dimensions: turn a candidate line through
// a cloud of points and compare the spread along it with the distance off it.

const canvas = document.getElementById('demo');
const ctx = canvas.getContext('2d');
const controls = document.getElementById('controls');
const W = canvas.width;
const H = canvas.height;

const C = {
  bg: '#fffdf8', ink: '#1d1b17', muted: '#6b655a', rule: '#d9d1bf',
  rust: '#b4441f', teal: '#1c7a82', gold: '#d4a72c', violet: '#7b6fa8',
};

// Layout: scatter on the left, a plot against angle on the right.
const SC = { cx: 190, cy: 215, r: 165, unit: 34 }; // 1 toy unit = 34 px
const PL = { x: 420, y: 56, w: 270, h: 230 };
const N = 80;

const s = {
  pts: [], mean: [0, 0], cov: [[1, 0], [0, 1]],
  theta: 20, ratio: 3, tilt: 0, auto: true, revealed: false, dragging: false,
  curve: [],
};

function gauss() {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// Raw standard-normal pairs are kept so the elongation slider reshapes the same cloud.
let raw = [];
function newCloud() {
  raw = [];
  for (let i = 0; i < N; i++) raw.push([gauss(), gauss()]);
  s.tilt = (15 + Math.random() * 150) * Math.PI / 180;
  s.revealed = false;
  rebuild();
}

function rebuild() {
  // Stretch along a hidden direction: standard deviation sqrt(ratio) along it, 1/sqrt(ratio) across it.
  const a = 1.0 * Math.sqrt(s.ratio), b = 1.0 / Math.sqrt(s.ratio);
  const c = Math.cos(s.tilt), sn = Math.sin(s.tilt);
  s.pts = raw.map(([g1, g2]) => {
    const u = g1 * a, v = g2 * b;
    return [u * c - v * sn + 0.3, u * sn + v * c - 0.2];
  });
  // Sample mean and covariance (divided by n - 1).
  let mx = 0, my = 0;
  for (const [x, y] of s.pts) { mx += x; my += y; }
  mx /= N; my /= N;
  let sxx = 0, syy = 0, sxy = 0;
  for (const [x, y] of s.pts) {
    const dx = x - mx, dy = y - my;
    sxx += dx * dx; syy += dy * dy; sxy += dx * dy;
  }
  s.mean = [mx, my];
  s.cov = [[sxx / (N - 1), sxy / (N - 1)], [sxy / (N - 1), syy / (N - 1)]];
  // Precompute the two curves against angle, 0..180 degrees.
  s.curve = [];
  for (let d = 0; d <= 180; d++) s.curve.push(measure(d));
}

// Closed-form eigen-decomposition of the symmetric 2x2 covariance matrix.
function eigen() {
  const [[a, b], [, d]] = s.cov;
  const tr = a + d, det = a * d - b * b;
  const disc = Math.sqrt(Math.max(0, tr * tr / 4 - det));
  const l1 = tr / 2 + disc, l2 = tr / 2 - disc;
  let ang = 0.5 * Math.atan2(2 * b, a - d); // direction of the larger eigenvalue
  let deg = ang * 180 / Math.PI;
  if (deg < 0) deg += 180;
  return { l1, l2, deg };
}

// Variance of the projections onto the line at `deg`, and the residual variance:
// the sum of squared perpendicular distances from the line divided by n - 1 (the same
// divisor as the covariance), so the two add to the total variance.
function measure(deg) {
  const t = deg * Math.PI / 180, ux = Math.cos(t), uy = Math.sin(t);
  const [[a, b], [, d]] = s.cov;
  const along = a * ux * ux + 2 * b * ux * uy + d * uy * uy;
  return { along, off: a + d - along };
}

// Toy-unit coordinates to canvas pixels (y up).
const px = (x) => SC.cx + x * SC.unit;
const py = (y) => SC.cy - y * SC.unit;

function draw() {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  const total = s.cov[0][0] + s.cov[1][1];
  const m = measure(s.theta);
  const e = eigen();

  // Titles
  ctx.fillStyle = C.ink;
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('80 points and a candidate line through their mean', 20, 26);
  ctx.fillText('Spread along vs. distance off the line', PL.x - 10, 26);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = C.muted;
  ctx.fillText('Drag on the cloud or use the slider to turn the line (toy units)', 20, 44);

  // Scatter frame and axes
  ctx.save();
  ctx.beginPath();
  ctx.rect(SC.cx - SC.r - 10, SC.cy - SC.r + 10, 2 * SC.r + 20, 2 * SC.r - 40);
  ctx.clip();
  ctx.strokeStyle = C.rule;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(SC.cx - SC.r - 10, SC.cy); ctx.lineTo(SC.cx + SC.r + 10, SC.cy);
  ctx.moveTo(SC.cx, SC.cy - SC.r); ctx.lineTo(SC.cx, SC.cy + SC.r);
  ctx.stroke();

  const [mx, my] = s.mean;
  const t = s.theta * Math.PI / 180, ux = Math.cos(t), uy = Math.sin(t);

  // Principal axes, once revealed: dashed, length proportional to the standard deviation.
  if (s.revealed) {
    const axes = [[e.deg, e.l1, 'PC1'], [e.deg + 90, e.l2, 'PC2']];
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 2.5;
    for (const [deg, lam, name] of axes) {
      const r = (deg * Math.PI) / 180, L = 2 * Math.sqrt(Math.max(0, lam));
      ctx.beginPath();
      ctx.moveTo(px(mx - Math.cos(r) * L), py(my - Math.sin(r) * L));
      ctx.lineTo(px(mx + Math.cos(r) * L), py(my + Math.sin(r) * L));
      ctx.stroke();
      ctx.fillStyle = '#8a6a10';
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.fillText(name, px(mx + Math.cos(r) * L) + 4, py(my + Math.sin(r) * L) - 4);
    }
    ctx.setLineDash([]);
  }

  // Candidate line
  ctx.strokeStyle = C.teal;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px(mx - ux * 12), py(my - uy * 12));
  ctx.lineTo(px(mx + ux * 12), py(my + uy * 12));
  ctx.stroke();

  // Residuals (rust) and points
  for (const [x, y] of s.pts) {
    const dx = x - mx, dy = y - my, z = dx * ux + dy * uy;
    const fx = mx + z * ux, fy = my + z * uy;
    ctx.strokeStyle = C.rust;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px(x), py(y)); ctx.lineTo(px(fx), py(fy));
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = C.teal;
    ctx.fillRect(px(fx) - 1.5, py(fy) - 1.5, 3, 3);
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.arc(px(x), py(y), 2.8, 0, 2 * Math.PI);
    ctx.fill();
  }
  // Mean marker
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px(mx) - 6, py(my)); ctx.lineTo(px(mx) + 6, py(my));
  ctx.moveTo(px(mx), py(my) - 6); ctx.lineTo(px(mx), py(my) + 6);
  ctx.stroke();
  ctx.restore();

  // Legend under the scatter
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = C.teal;
  ctx.fillRect(20, H - 34, 18, 3);
  ctx.fillStyle = C.ink;
  ctx.fillText('candidate line', 42, H - 29);
  ctx.strokeStyle = C.rust;
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(140, H - 26); ctx.lineTo(140, H - 38); ctx.stroke();
  ctx.fillText('distance off the line', 148, H - 29);
  ctx.fillText('mean', 304, H - 29);
  ctx.strokeStyle = C.ink;
  ctx.beginPath();
  ctx.moveTo(288, H - 33); ctx.lineTo(298, H - 33);
  ctx.moveTo(293, H - 38); ctx.lineTo(293, H - 28);
  ctx.stroke();

  drawPlot(total, m, e);

  // Readout under the plot
  ctx.textAlign = 'left';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = C.teal;
  ctx.fillText(`Variance along the line: ${m.along.toFixed(2)} (${(100 * m.along / total).toFixed(0)}% of total)`, PL.x - 10, PL.y + PL.h + 44);
  ctx.fillStyle = C.rust;
  ctx.fillText(`Residual variance off it: ${m.off.toFixed(2)}`, PL.x - 10, PL.y + PL.h + 62);
  ctx.fillStyle = C.muted;
  ctx.fillText(`Total variance ${total.toFixed(2)} = the two added`, PL.x - 10, PL.y + PL.h + 80);
  if (s.revealed) {
    ctx.fillStyle = C.ink;
    ctx.fillText(`PCA: PC1 at ${e.deg.toFixed(1)}°, eigenvalue ${e.l1.toFixed(2)} (${(100 * e.l1 / total).toFixed(0)}%)`, PL.x - 10, PL.y + PL.h + 98);
  }
}

function drawPlot(total, m, e) {
  const yMax = total * 1.08;
  const X = (deg) => PL.x + (deg / 180) * PL.w;
  const Y = (v) => PL.y + PL.h - (v / yMax) * PL.h;
  ctx.strokeStyle = C.rule;
  ctx.lineWidth = 1;
  ctx.strokeRect(PL.x, PL.y, PL.w, PL.h);
  // Total variance line
  ctx.setLineDash([2, 4]);
  ctx.strokeStyle = C.muted;
  ctx.beginPath(); ctx.moveTo(PL.x, Y(total)); ctx.lineTo(PL.x + PL.w, Y(total)); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = C.muted;
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('total', PL.x + PL.w - 4, Y(total) - 4);
  ctx.fillText('0', PL.x - 4, PL.y + PL.h + 4);
  ctx.fillText(total.toFixed(1), PL.x - 4, Y(total) + 4);
  ctx.textAlign = 'center';
  for (const d of [0, 45, 90, 135, 180]) ctx.fillText(`${d}°`, X(d), PL.y + PL.h + 16);
  ctx.fillText('angle of the line', PL.x + PL.w / 2, PL.y + PL.h + 28);

  // Curves: along (teal, solid) and off (rust, dashed)
  const curves = [['along', C.teal, []], ['off', C.rust, [6, 4]]];
  for (const [key, col, dash] of curves) {
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.setLineDash(dash);
    ctx.beginPath();
    s.curve.forEach((p, d) => (d ? ctx.lineTo(X(d), Y(p[key])) : ctx.moveTo(X(d), Y(p[key]))));
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.textAlign = 'left';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = C.teal;
  ctx.fillText('— along', PL.x + 6, PL.y + 14);
  ctx.fillStyle = C.rust;
  ctx.fillText('- - off', PL.x + 66, PL.y + 14);

  // Where PCA puts its first axis: the peak of one curve is the trough of the other.
  if (s.revealed) {
    ctx.strokeStyle = C.gold;
    ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(X(e.deg), PL.y); ctx.lineTo(X(e.deg), PL.y + PL.h); ctx.stroke();
    ctx.setLineDash([]);
  }
  // Current angle
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(X(s.theta), PL.y); ctx.lineTo(X(s.theta), PL.y + PL.h); ctx.stroke();
  for (const [v, col] of [[m.along, C.teal], [m.off, C.rust]]) {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(X(s.theta), Y(v), 4.5, 0, 2 * Math.PI); ctx.fill();
  }
}

// Controls
function make(tag, props, parent = controls) {
  const el = document.createElement(tag);
  Object.assign(el, props);
  parent.appendChild(el);
  return el;
}
const angleLabel = make('label', { textContent: 'Line angle ' });
const angle = make('input', { type: 'range', min: '0', max: '180', step: '0.5', value: String(s.theta) }, angleLabel);
const angleOut = make('output', { textContent: `${s.theta}°` }, angleLabel);
const ratioLabel = make('label', { textContent: ' Elongation ' });
const ratio = make('input', { type: 'range', min: '1', max: '8', step: '0.1', value: String(s.ratio) }, ratioLabel);
const ratioOut = make('output', { textContent: `${s.ratio.toFixed(1)}×` }, ratioLabel);
const snap = make('button', { type: 'button', textContent: 'Show PCA’s answer' });
const fresh = make('button', { type: 'button', textContent: 'New cloud' });
angle.setAttribute('aria-label', 'Angle of the candidate line in degrees');
ratio.setAttribute('aria-label', 'How stretched the cloud is');

function setTheta(deg) {
  s.theta = ((deg % 180) + 180) % 180;
  angle.value = String(s.theta);
  angleOut.textContent = `${s.theta.toFixed(1)}°`;
}
angle.addEventListener('input', () => { s.auto = false; setTheta(Number(angle.value)); draw(); });
ratio.addEventListener('input', () => {
  s.ratio = Number(ratio.value);
  ratioOut.textContent = `${s.ratio.toFixed(1)}×`;
  rebuild(); draw();
});
snap.addEventListener('click', () => { s.auto = false; s.revealed = true; setTheta(Math.round(eigen().deg * 2) / 2); draw(); });
fresh.addEventListener('click', () => { newCloud(); draw(); });

function pointerAngle(ev) {
  const r = canvas.getBoundingClientRect();
  const x = ((ev.clientX - r.left) / r.width) * W, y = ((ev.clientY - r.top) / r.height) * H;
  return { x, y, deg: (Math.atan2(-(y - py(s.mean[1])), x - px(s.mean[0])) * 180) / Math.PI };
}
canvas.addEventListener('pointerdown', (ev) => {
  const p = pointerAngle(ev);
  if (p.x > 400) return;
  s.dragging = true; s.auto = false;
  canvas.setPointerCapture?.(ev.pointerId);
  setTheta(Math.round(p.deg * 2) / 2); draw();
});
canvas.addEventListener('pointermove', (ev) => {
  if (!s.dragging) return;
  setTheta(Math.round(pointerAngle(ev).deg * 2) / 2); draw();
});
const stop = () => { s.dragging = false; };
canvas.addEventListener('pointerup', stop);
canvas.addEventListener('pointercancel', stop);

// Until the reader touches anything, the line sweeps slowly round.
let last = performance.now();
function tick(now) {
  const dt = Math.min(100, now - last);
  last = now;
  if (s.auto) { setTheta(s.theta + dt * 0.012); draw(); }
  requestAnimationFrame(tick);
}

newCloud();
draw();
requestAnimationFrame(tick);

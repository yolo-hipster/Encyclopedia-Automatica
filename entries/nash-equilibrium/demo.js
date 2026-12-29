// Nash equilibrium in 2x2 games: best-response curves in the square of mixed strategies.
// p = chance that Row plays its first strategy, q = chance that Column plays its first strategy.
// An equilibrium is a point where each player's choice is a best response to the other's.

(() => {
  const canvas = document.getElementById('demo');
  const controls = document.getElementById('controls');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  const INK = '#1d1b17', MUTED = '#6b655a', RULE = '#d9d1bf', BG = '#fffdf8';
  const RUST = '#b4441f', TEAL = '#1c7a82', GOLD = '#d4a72c';

  // A[i][j]: Row's payoff when Row plays i and Column plays j. B[i][j]: Column's payoff.
  const GAMES = [
    {
      name: 'Coordination',
      moves: ['Café A', 'Café B'],
      A: [[2, 0], [0, 1]],
      B: [[2, 0], [0, 1]],
      note: 'Two pure equilibria and one mixed one. The mixed one pays least.'
    },
    {
      name: "Prisoner's dilemma",
      moves: ['Cooperate', 'Defect'],
      A: [[3, 0], [5, 1]],
      B: [[3, 5], [0, 1]],
      note: 'One equilibrium, mutual defection, though both prefer (3, 3).'
    },
    {
      name: 'Matching pennies',
      moves: ['Heads', 'Tails'],
      A: [[1, -1], [-1, 1]],
      B: [[-1, 1], [1, -1]],
      note: 'No pure equilibrium: the only one is the 50/50 mix.'
    },
    {
      name: 'Hawk–Dove',
      moves: ['Hawk', 'Dove'],
      A: [[-1, 2], [0, 1]],
      B: [[-1, 0], [2, 1]],
      note: 'Two pure equilibria (one hawk, one dove) and a mixed one.'
    }
  ];

  const s = { g: 0, p: 0.8, q: 0.15, adjust: false, dragging: false };

  // Square of mixed strategies.
  const SQ = { x: 420, y: 46, size: 270 };
  const toX = (q) => SQ.x + q * SQ.size;
  const toY = (p) => SQ.y + (1 - p) * SQ.size;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  // Payoff advantage of a player's first strategy over its second, given the other's mix.
  const rowGain = (G, q) => q * (G.A[0][0] - G.A[1][0]) + (1 - q) * (G.A[0][1] - G.A[1][1]);
  const colGain = (G, p) => p * (G.B[0][0] - G.B[0][1]) + (1 - p) * (G.B[1][0] - G.B[1][1]);
  const rowPay = (G, p, q) => p * q * G.A[0][0] + p * (1 - q) * G.A[0][1] + (1 - p) * q * G.A[1][0] + (1 - p) * (1 - q) * G.A[1][1];
  const colPay = (G, p, q) => p * q * G.B[0][0] + p * (1 - q) * G.B[0][1] + (1 - p) * q * G.B[1][0] + (1 - p) * (1 - q) * G.B[1][1];

  // Where the linear gain a*x + b*(1-x) is zero, if strictly inside (0, 1).
  function indifference(a, b) {
    if (a === b) return null;
    const x = b / (b - a);
    return x > 0 && x < 1 ? x : null;
  }

  function equilibria(G) {
    const list = [];
    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        const rowBest = G.A[i][j] >= G.A[1 - i][j];
        const colBest = G.B[i][j] >= G.B[i][1 - j];
        if (rowBest && colBest) list.push({ p: 1 - i, q: 1 - j, pure: true, i, j });
      }
    }
    const qStar = indifference(G.A[0][0] - G.A[1][0], G.A[0][1] - G.A[1][1]);
    const pStar = indifference(G.B[0][0] - G.B[0][1], G.B[1][0] - G.B[1][1]);
    if (qStar !== null && pStar !== null) list.push({ p: pStar, q: qStar, pure: false });
    return list;
  }

  function frac(x) {
    const known = [[1 / 3, '1/3'], [2 / 3, '2/3'], [0.5, '1/2']];
    for (const [v, t] of known) if (Math.abs(x - v) < 1e-9) return t;
    return x.toFixed(2);
  }

  // ---- Controls ----
  const presetRow = document.createElement('div');
  presetRow.setAttribute('role', 'group');
  presetRow.setAttribute('aria-label', 'Choose a game');
  const buttons = GAMES.map((G, k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = G.name;
    b.addEventListener('click', () => { s.g = k; refresh(); });
    presetRow.append(b);
    return b;
  });
  presetRow.style.display = 'flex';
  presetRow.style.flexWrap = 'wrap';
  presetRow.style.gap = '6px';

  function slider(id, text) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'range'; input.min = '0'; input.max = '1'; input.step = '0.01'; input.id = id;
    const out = document.createElement('output');
    out.htmlFor.add(id);
    out.setAttribute('aria-live', 'off');
    label.append(text + ' ', input, ' ', out);
    return { label, input, out };
  }
  const pS = slider('row-mix', 'p (Row plays first move)');
  const qS = slider('col-mix', 'q (Column plays first move)');
  pS.input.addEventListener('input', () => { s.p = +pS.input.value; refresh(); });
  qS.input.addEventListener('input', () => { s.q = +qS.input.value; refresh(); });

  const adjustLabel = document.createElement('label');
  const adjustBox = document.createElement('input');
  adjustBox.type = 'checkbox';
  adjustBox.id = 'adjust';
  adjustLabel.append(adjustBox, ' Let both players drift toward what pays more');
  adjustBox.addEventListener('change', () => { s.adjust = adjustBox.checked; s.trail = []; });

  // Text readout for screen readers (and small screens), updated on manual changes only.
  const readout = document.createElement('output');
  readout.id = 'readout';
  readout.setAttribute('aria-live', 'polite');
  readout.htmlFor.add('row-mix', 'col-mix');
  adjustBox.addEventListener('change', () => { if (!s.adjust) announce(); });

  // Buttons that jump exactly onto each equilibrium, and the game as plain text.
  const eqRow = document.createElement('div');
  eqRow.setAttribute('role', 'group');
  eqRow.setAttribute('aria-label', 'Jump to an equilibrium');
  eqRow.style.display = 'flex';
  eqRow.style.flexWrap = 'wrap';
  eqRow.style.gap = '6px';
  const summary = document.createElement('p');
  summary.style.margin = '0';
  let shownGame = -1;
  // At most three equilibria in these games; the same buttons are reused for every game.
  const eqButtons = [0, 1, 2].map((k) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.addEventListener('click', () => {
      const e = equilibria(GAMES[s.g])[k];
      if (e) { s.p = e.p; s.q = e.q; refresh(); }
    });
    eqRow.append(btn);
    return btn;
  });

  function eqName(G, e) {
    return e.pure ? `${G.moves[e.i]} / ${G.moves[e.j]}` : `mixed: p = ${frac(e.p)}, q = ${frac(e.q)}`;
  }

  function rebuildGameText() {
    const G = GAMES[s.g];
    const eqs = equilibria(G);
    eqButtons.forEach((btn, k) => {
      btn.hidden = k >= eqs.length;
      if (k < eqs.length) btn.textContent = 'Go to ★ ' + eqName(G, eqs[k]);
    });
    const cells = [0, 1].flatMap((i) => [0, 1].map((j) => `Row ${G.moves[i]} and Column ${G.moves[j]}: ${G.A[i][j]}, ${G.B[i][j]}`));
    const pick = (x, y, i0, i1) => (x === y ? 'either' : x > y ? G.moves[i0] : G.moves[i1]);
    const rowBR = [0, 1].map((j) => `to ${G.moves[j]}: ${pick(G.A[0][j], G.A[1][j], 0, 1)}`).join(', ');
    const colBR = [0, 1].map((i) => `to ${G.moves[i]}: ${pick(G.B[i][0], G.B[i][1], 0, 1)}`).join(', ');
    summary.textContent = `${G.name}. Payoffs (Row, Column): ${cells.join('; ')}. Row's best replies ${rowBR}. Column's best replies ${colBR}. Equilibria: ${eqs.map((e) => eqName(G, e)).join('; ')}.`;
    shownGame = s.g;
  }

  controls.append(presetRow, pS.label, qS.label, adjustLabel, eqRow, readout, summary);
  controls.style.display = 'grid';
  controls.style.gap = '8px';

  // Click or drag in the square to set both mixes.
  function setFromPointer(e) {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width);
    const y = (e.clientY - r.top) * (H / r.height);
    if (!s.dragging && (x < SQ.x - 12 || x > SQ.x + SQ.size + 12 || y < SQ.y - 12 || y > SQ.y + SQ.size + 12)) return false;
    s.q = clamp01((x - SQ.x) / SQ.size);
    s.p = clamp01(1 - (y - SQ.y) / SQ.size);
    // A click on a ★ lands exactly on that equilibrium.
    for (const e of equilibria(GAMES[s.g])) {
      if (Math.hypot(toX(e.q) - x, toY(e.p) - y) < 11) { s.p = e.p; s.q = e.q; }
    }
    refresh();
    return true;
  }
  canvas.addEventListener('pointerdown', (e) => { if (setFromPointer(e)) { s.dragging = true; canvas.setPointerCapture(e.pointerId); } });
  canvas.addEventListener('pointermove', (e) => { if (s.dragging) setFromPointer(e); });
  canvas.addEventListener('pointerup', () => { s.dragging = false; });
  canvas.addEventListener('pointercancel', () => { s.dragging = false; });
  canvas.setAttribute('role', 'img');

  // ---- Drawing ----
  function drawMatrix(G) {
    const x0 = 120, y0 = 100, cw = 130, ch = 62;
    ctx.textAlign = 'center';
    ctx.fillStyle = TEAL;
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText('Column', x0 + cw, y0 - 34);
    ctx.font = '13px system-ui, sans-serif';
    for (let j = 0; j < 2; j++) ctx.fillText(G.moves[j], x0 + cw * j + cw / 2, y0 - 12);
    ctx.fillStyle = RUST;
    ctx.textAlign = 'right';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText('Row', x0 - 12, y0 - 12);
    ctx.font = '13px system-ui, sans-serif';
    for (let i = 0; i < 2; i++) ctx.fillText(G.moves[i], x0 - 10, y0 + ch * i + ch / 2 + 5);

    for (let i = 0; i < 2; i++) {
      for (let j = 0; j < 2; j++) {
        const x = x0 + cw * j, y = y0 + ch * i;
        const rowBest = G.A[i][j] >= G.A[1 - i][j];
        const colBest = G.B[i][j] >= G.B[i][1 - j];
        const ne = rowBest && colBest;
        ctx.fillStyle = ne ? '#f6ecc9' : BG;
        ctx.fillRect(x, y, cw, ch);
        ctx.strokeStyle = ne ? GOLD : RULE;
        ctx.lineWidth = ne ? 3 : 1;
        ctx.strokeRect(x + 0.5, y + 0.5, cw - 1, ch - 1);
        ctx.font = '600 18px Georgia, serif';
        ctx.textAlign = 'right';
        ctx.fillStyle = RUST;
        const a = String(G.A[i][j]), b = String(G.B[i][j]);
        ctx.fillText(a, x + cw / 2 - 8, y + 34);
        ctx.fillStyle = INK;
        ctx.textAlign = 'center';
        ctx.fillText(',', x + cw / 2, y + 34);
        ctx.textAlign = 'left';
        ctx.fillStyle = TEAL;
        ctx.fillText(b, x + cw / 2 + 8, y + 34);
        // Underline a payoff that is a best response (solid for Row, dashed for Column).
        ctx.lineWidth = 2;
        if (rowBest) {
          ctx.strokeStyle = RUST; ctx.setLineDash([]);
          const w = ctx.measureText(a).width;
          ctx.beginPath(); ctx.moveTo(x + cw / 2 - 8 - w, y + 40); ctx.lineTo(x + cw / 2 - 8, y + 40); ctx.stroke();
        }
        if (colBest) {
          ctx.strokeStyle = TEAL; ctx.setLineDash([4, 3]);
          const w = ctx.measureText(b).width;
          ctx.beginPath(); ctx.moveTo(x + cw / 2 + 8, y + 40); ctx.lineTo(x + cw / 2 + 8 + w, y + 40); ctx.stroke();
          ctx.setLineDash([]);
        }
        if (ne) {
          ctx.fillStyle = INK;
          ctx.font = '600 11px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('★ equilibrium', x + cw / 2, y + 56);
        }
      }
    }
    ctx.textAlign = 'left';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = MUTED;
    ctx.fillText('Each cell: Row payoff, Column payoff. Solid underline:', 20, y0 + 2 * ch + 22);
    ctx.fillText("Row's best reply to that column. Dashed: Column's best", 20, y0 + 2 * ch + 38);
    ctx.fillText('reply to that row. A cell with both is an equilibrium.', 20, y0 + 2 * ch + 54);
  }

  function drawSquare(G, eqs) {
    ctx.fillStyle = '#fbf7ec';
    ctx.fillRect(SQ.x, SQ.y, SQ.size, SQ.size);
    ctx.strokeStyle = RULE;
    ctx.lineWidth = 1;
    for (let k = 1; k < 4; k++) {
      ctx.beginPath();
      ctx.moveTo(toX(k / 4), SQ.y); ctx.lineTo(toX(k / 4), SQ.y + SQ.size);
      ctx.moveTo(SQ.x, toY(k / 4)); ctx.lineTo(SQ.x + SQ.size, toY(k / 4));
      ctx.stroke();
    }
    ctx.strokeStyle = MUTED;
    ctx.strokeRect(SQ.x + 0.5, SQ.y + 0.5, SQ.size, SQ.size);

    // Axis labels.
    ctx.fillStyle = MUTED;
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('0', toX(0), SQ.y + SQ.size + 15);
    ctx.fillText('1', toX(1), SQ.y + SQ.size + 15);
    ctx.fillStyle = TEAL;
    ctx.fillText('q = chance Column plays ' + G.moves[0], SQ.x + SQ.size / 2, SQ.y + SQ.size + 30);
    ctx.save();
    ctx.translate(SQ.x - 22, SQ.y + SQ.size / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = RUST;
    ctx.fillText('p = chance Row plays ' + G.moves[0], 0, 0);
    ctx.restore();
    ctx.textAlign = 'right';
    ctx.fillStyle = MUTED;
    ctx.fillText('1', SQ.x - 6, toY(1) + 4);
    ctx.fillText('0', SQ.x - 6, toY(0) + 4);

    // Row's best response p(q): solid rust. Column's best response q(p): dashed teal.
    const qStar = indifference(G.A[0][0] - G.A[1][0], G.A[0][1] - G.A[1][1]);
    const pStar = indifference(G.B[0][0] - G.B[0][1], G.B[1][0] - G.B[1][1]);
    ctx.lineWidth = 4;
    ctx.strokeStyle = RUST;
    ctx.beginPath();
    const rowAt = (q) => (rowGain(G, q) > 0 ? 1 : 0);
    if (qStar === null) {
      const p = rowAt(0.5);
      ctx.moveTo(toX(0), toY(p)); ctx.lineTo(toX(1), toY(p));
    } else {
      const pl = rowAt(qStar / 2), pr = rowAt((qStar + 1) / 2);
      ctx.moveTo(toX(0), toY(pl)); ctx.lineTo(toX(qStar), toY(pl));
      ctx.lineTo(toX(qStar), toY(pr)); ctx.lineTo(toX(1), toY(pr));
    }
    ctx.stroke();

    ctx.lineWidth = 3;
    ctx.strokeStyle = TEAL;
    ctx.setLineDash([8, 5]);
    ctx.beginPath();
    const colAt = (p) => (colGain(G, p) > 0 ? 1 : 0);
    if (pStar === null) {
      const q = colAt(0.5);
      ctx.moveTo(toX(q), toY(0)); ctx.lineTo(toX(q), toY(1));
    } else {
      const qb = colAt(pStar / 2), qt = colAt((pStar + 1) / 2);
      ctx.moveTo(toX(qb), toY(0)); ctx.lineTo(toX(qb), toY(pStar));
      ctx.lineTo(toX(qt), toY(pStar)); ctx.lineTo(toX(qt), toY(1));
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Equilibria: where the two best-response curves cross.
    for (const e of eqs) {
      ctx.beginPath();
      ctx.arc(toX(e.q), toY(e.p), 9, 0, Math.PI * 2);
      ctx.fillStyle = GOLD;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = '600 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★', toX(e.q), toY(e.p) + 4);
    }

    // Trail and current point.
    if (s.trail && s.trail.length > 1) {
      ctx.strokeStyle = 'rgba(29,27,23,0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      s.trail.forEach(([q, p], k) => (k ? ctx.lineTo(toX(q), toY(p)) : ctx.moveTo(toX(q), toY(p))));
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(toX(s.q), toY(s.p), 6, 0, Math.PI * 2);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.strokeStyle = BG;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Legend.
    ctx.textAlign = 'left';
    ctx.font = '12px system-ui, sans-serif';
    ctx.lineWidth = 4; ctx.strokeStyle = RUST;
    ctx.beginPath(); ctx.moveTo(SQ.x - 30, 24); ctx.lineTo(SQ.x - 8, 24); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.fillText("Row's best reply", SQ.x - 2, 28);
    ctx.lineWidth = 3; ctx.strokeStyle = TEAL; ctx.setLineDash([8, 5]);
    ctx.beginPath(); ctx.moveTo(SQ.x + 110, 24); ctx.lineTo(SQ.x + 132, 24); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillText("Column's best reply", SQ.x + 138, 28);
  }

  function status(G, eqs) {
    const gR = rowGain(G, s.q), gC = colGain(G, s.p);
    // How much each player could gain by switching to its best pure move.
    const uR = rowPay(G, s.p, s.q), uC = colPay(G, s.p, s.q);
    const bestR = Math.max(rowPay(G, 1, s.q), rowPay(G, 0, s.q));
    const bestC = Math.max(colPay(G, s.p, 1), colPay(G, s.p, 0));
    const regretR = bestR - uR, regretC = bestC - uC;
    const worst = Math.max(regretR, regretC);
    const isEq = worst < 1e-9;
    const near = !isEq && worst < 0.02;
    const corner = (s.p === 0 || s.p === 1) && (s.q === 0 || s.q === 1);
    let text;
    if (isEq) text = '★ Nash equilibrium: no one gains by switching alone.';
    else if (near) text = 'Near an equilibrium; a switch still gains a little.';
    else if (s.adjust && corner) text = 'Drift is stuck here, yet this is no equilibrium.';
    else text = 'Not an equilibrium: someone gains by switching.';
    return { gR, gC, uR, uC, regretR, regretC, isEq, text };
  }

  function draw() {
    const G = GAMES[s.g];
    const eqs = equilibria(G);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = INK;
    ctx.font = '600 17px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(G.name, 20, 28);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = MUTED;
    ctx.fillText(G.note, 20, 46);

    drawMatrix(G);
    drawSquare(G, eqs);

    const st = status(G, eqs);
    const y = 302;
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = INK;
    ctx.fillText(`At the black dot: p = ${frac(s.p)}, q = ${frac(s.q)}`, 20, y);
    ctx.fillStyle = RUST;
    ctx.fillText(`Row expects ${st.uR.toFixed(2)}; switching could add ${st.regretR.toFixed(3)}`, 20, y + 20);
    ctx.fillStyle = TEAL;
    ctx.fillText(`Column expects ${st.uC.toFixed(2)}; switching could add ${st.regretC.toFixed(3)}`, 20, y + 40);
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillStyle = st.isEq ? INK : MUTED;
    ctx.fillText(st.text, 20, y + 64);

    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = MUTED;
    const list = eqs.map((e) => (e.pure ? `(${G.moves[e.i]}, ${G.moves[e.j]})` : `mixed p = ${frac(e.p)}, q = ${frac(e.q)}`)).join(';  ');
    ctx.fillText('Equilibria (★): ' + list, 20, y + 84);
    ctx.fillText('Drag the dot; click a ★ to jump onto it.', SQ.x, SQ.y + SQ.size + 50);

    const table = [0, 1].flatMap((i) => [0, 1].map((j) => `Row ${G.moves[i]}, Column ${G.moves[j]}: ${G.A[i][j]} and ${G.B[i][j]}`)).join('; ');
    canvas.setAttribute('aria-label', `${G.name}. Payoffs, Row then Column. ${table}. Equilibria: ${list}.`);
    return st;
  }

  function announce() {
    const st = status(GAMES[s.g]);
    readout.value = `p = ${frac(s.p)}, q = ${frac(s.q)}. Row expects ${st.uR.toFixed(2)} and could gain ${st.regretR.toFixed(3)} by switching. Column expects ${st.uC.toFixed(2)} and could gain ${st.regretC.toFixed(3)}. ${st.text.replace('★ ', '')}`;
  }

  function refresh() {
    pS.input.value = String(s.p); pS.out.value = s.p.toFixed(2);
    qS.input.value = String(s.q); qS.out.value = s.q.toFixed(2);
    buttons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === s.g)));
    if (shownGame !== s.g) rebuildGameText();
    s.trail = [];
    draw();
    announce();
  }

  // Two-population replicator dynamics, integrated with small RK4 steps.
  function step(dt) {
    const G = GAMES[s.g];
    const f = (p, q) => [p * (1 - p) * rowGain(G, q), q * (1 - q) * colGain(G, p)];
    let p = s.p, q = s.q;
    const k1 = f(p, q);
    const k2 = f(p + dt / 2 * k1[0], q + dt / 2 * k1[1]);
    const k3 = f(p + dt / 2 * k2[0], q + dt / 2 * k2[1]);
    const k4 = f(p + dt * k3[0], q + dt * k3[1]);
    p += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    q += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    s.p = clamp01(p);
    s.q = clamp01(q);
    s.trail.push([s.q, s.p]);
    if (s.trail.length > 400) s.trail.shift();
  }

  function frame() {
    if (s.adjust && !s.dragging) {
      for (let k = 0; k < 4; k++) step(0.01);
      pS.input.value = String(s.p); pS.out.value = s.p.toFixed(2);
      qS.input.value = String(s.q); qS.out.value = s.q.toFixed(2);
      draw();
    }
    requestAnimationFrame(frame);
  }

  refresh();
  requestAnimationFrame(frame);
})();

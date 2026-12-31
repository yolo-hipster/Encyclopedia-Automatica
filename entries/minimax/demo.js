// Tic-tac-toe against a minimax player whose look-ahead you set.
// Each empty square can show its true minimax value for the player to move
// (+1 win, 0 draw, -1 loss with best play by both sides), found by a full search.
// The computer itself searches only as many moves ahead as the slider allows;
// positions it cannot see to the end are scored 0, as if they were draws.

const canvas = document.getElementById('demo');
const ctx = canvas.getContext('2d');
const controls = document.getElementById('controls');
const W = canvas.width;
const H = canvas.height;

const BG = '#fffdf8', INK = '#1d1b17', MUTED = '#6b655a', RULE = '#d9d1bf';
const RUST = '#b4441f', TEAL = '#1c7a82', GOLD = '#d4a72c', VIOLET = '#7b6fa8';

const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const X = 1, O = -1;

const BOARD = { x: 40, y: 56, cell: 96 };

const s = {
  board: [X, O, 0, 0, 0, 0, 0, 0, 0], // opening example: O's reply on an edge next to X's corner loses
  toMove: X,
  human: X,
  depth: 2,
  showScores: true,
  hints: null,
  lastMove: -1,
  lastMoveAt: 0,
  examined: null,
  pendingAt: 0,
  message: 'O answered X\u2019s corner with the edge next to it. Can you find X\u2019s forced win?',
  tally: { you: 0, computer: 0, draw: 0 },
  hover: -1,
  counted: false,
  blunder: false, // did the computer pick a losing move when a better one existed?
};

function winner(b) {
  for (const [a, c, d] of LINES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
  return 0;
}
const full = (b) => b.every((v) => v !== 0);

// Minimax in its "negamax" form: the score is always from the point of view of
// the player to move, and a child's score is negated because the opponent moves there.
// A win scores 10 minus the number of moves it takes, so faster wins rank higher.
// depth = how many more moves to look at; when it runs out, the position scores 0.
let counter = 0;
function minimax(b, p, depth, ply) {
  counter++;
  const w = winner(b);
  if (w) return w === p ? 10 - ply : -(10 - ply);
  if (full(b)) return 0;
  if (depth === 0) return 0;
  let best = -Infinity;
  for (let i = 0; i < 9; i++) {
    if (b[i]) continue;
    b[i] = p;
    const v = -minimax(b, -p, depth - 1, ply + 1);
    b[i] = 0;
    if (v > best) best = v;
  }
  return best;
}

// Score every legal move for the player to move.
function scoreMoves(b, p, depth) {
  counter = 0;
  const scores = Array(9).fill(null);
  const copy = b.slice();
  for (let i = 0; i < 9; i++) {
    if (copy[i]) continue;
    copy[i] = p;
    scores[i] = -minimax(copy, -p, depth - 1, 1);
    copy[i] = 0;
  }
  return { scores, examined: counter };
}

const sign = (v) => (v > 0 ? 1 : v < 0 ? -1 : 0);
const gameOver = () => winner(s.board) !== 0 || full(s.board);

function refreshHints() {
  s.hints = gameOver() ? null : scoreMoves(s.board, s.toMove, 9).scores;
}

function play(i) {
  if (s.board[i] || gameOver()) return;
  s.board[i] = s.toMove;
  s.toMove = -s.toMove;
  s.lastMove = i;
  s.lastMoveAt = performance.now();
  afterMove();
}

function afterMove() {
  const w = winner(s.board);
  if (w || full(s.board)) {
    s.hints = null;
    if (!s.counted) {
      s.counted = true;
      if (!w) { s.tally.draw++; s.message = 'Draw. With best play on both sides, tic-tac-toe always ends this way.'; }
      else if (w === s.human) {
        s.tally.you++;
        s.message = s.blunder
          ? 'You win: the computer\u2019s look-ahead was too short to see the danger in time.'
          : 'You win: the computer started from a lost position, and no search can save a lost position.';
      }
      else { s.tally.computer++; s.message = 'The computer wins.'; }
    }
  } else {
    refreshHints();
    if (s.toMove !== s.human) { s.pendingAt = performance.now() + 450; s.message = 'Computer is thinking\u2026'; }
    else if (s.message === 'Computer is thinking\u2026' || s.message === '') s.message = 'Your move. Click a square or press 1\u20139.';
  }
}

function computerMove() {
  const { scores, examined } = scoreMoves(s.board, s.toMove, s.depth);
  let best = -Infinity, pick = -1;
  for (let i = 0; i < 9; i++) if (scores[i] !== null && scores[i] > best) { best = scores[i]; pick = i; }
  // Among equally good moves, prefer the centre, then corners, so play looks natural.
  const pref = [4, 0, 2, 6, 8, 1, 3, 5, 7];
  for (const i of pref) if (scores[i] === best) { pick = i; break; }
  s.examined = examined;
  const trueValue = s.hints ? sign(s.hints[pick]) : 0;
  const bestTrue = s.hints ? Math.max(...s.hints.filter((v) => v !== null).map(sign)) : 0;
  const mistake = trueValue < bestTrue;
  if (mistake) s.blunder = true;
  play(pick);
  if (!gameOver()) {
    if (mistake && trueValue < 0) s.message = 'The computer just made a losing move: a better one existed, but its look-ahead was too short to see why. Punish it!';
    else if (mistake) s.message = 'The computer missed a forced win: its look-ahead was too short to find it.';
    else if (bestTrue < 0) s.message = 'Every move loses here against best play, so the computer\u2019s position is lost whatever it searches. Can you finish it off?';
    else s.message = 'Your move. Click a square or press 1\u20139.';
  }
}

function newGame(humanFirst) {
  s.board = Array(9).fill(0);
  s.toMove = X;
  s.human = humanFirst ? X : O;
  s.lastMove = -1;
  s.examined = null;
  s.counted = false;
  s.blunder = false;
  s.message = humanFirst ? 'You are X. Click a square or press 1\u20139.' : 'You are O. Computer is thinking\u2026';
  afterMove();
  if (!humanFirst) s.message = 'Computer is thinking\u2026';
}

// ---------- drawing ----------

function drawMark(v, cx, cy, r, colour) {
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.strokeStyle = colour;
  ctx.beginPath();
  if (v === X) {
    ctx.moveTo(cx - r, cy - r); ctx.lineTo(cx + r, cy + r);
    ctx.moveTo(cx + r, cy - r); ctx.lineTo(cx - r, cy + r);
  } else {
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
  }
  ctx.stroke();
}

function draw(now) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  const { x: bx, y: by, cell } = BOARD;

  ctx.fillStyle = INK;
  ctx.font = '600 16px Georgia, serif';
  ctx.textAlign = 'left';
  const turnText = gameOver() ? 'Game over' : `${s.toMove === X ? 'X' : 'O'} to move (${s.toMove === s.human ? 'you' : 'computer'})`;
  ctx.fillText(turnText, bx, 34);

  // Cells
  for (let i = 0; i < 9; i++) {
    const cx = bx + (i % 3) * cell, cy = by + Math.floor(i / 3) * cell;
    const v = s.board[i];
    if (!v && s.showScores && s.hints && s.hints[i] !== null) {
      const t = sign(s.hints[i]);
      ctx.fillStyle = t > 0 ? 'rgba(28,122,130,0.16)' : t < 0 ? 'rgba(180,68,31,0.14)' : 'rgba(212,167,44,0.14)';
      ctx.fillRect(cx + 3, cy + 3, cell - 6, cell - 6);
      ctx.textAlign = 'center';
      ctx.fillStyle = t > 0 ? TEAL : t < 0 ? RUST : '#8a6a12';
      ctx.font = '700 26px system-ui, sans-serif';
      ctx.fillText(t > 0 ? '+1' : t < 0 ? '\u22121' : '0', cx + cell / 2, cy + cell / 2 + 4);
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillText(t > 0 ? 'win' : t < 0 ? 'loss' : 'draw', cx + cell / 2, cy + cell / 2 + 24);
    }
    if (!v && i === s.hover && !gameOver() && s.toMove === s.human) {
      ctx.strokeStyle = MUTED; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
      ctx.strokeRect(cx + 6, cy + 6, cell - 12, cell - 12); ctx.setLineDash([]);
    }
    ctx.fillStyle = MUTED;
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(String(i + 1), cx + 6, cy + 15);
    if (v) {
      const age = s.lastMove === i ? Math.min(1, (now - s.lastMoveAt) / 250) : 1;
      drawMark(v, cx + cell / 2, cy + cell / 2, 26 * (0.6 + 0.4 * age), v === X ? INK : VIOLET);
    }
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineCap = 'butt';
  ctx.beginPath();
  for (let k = 1; k < 3; k++) {
    ctx.moveTo(bx + k * cell, by); ctx.lineTo(bx + k * cell, by + 3 * cell);
    ctx.moveTo(bx, by + k * cell); ctx.lineTo(bx + 3 * cell, by + k * cell);
  }
  ctx.stroke();

  // Winning line
  const w = winner(s.board);
  if (w) {
    for (const [a, b2, d] of LINES) {
      if (s.board[a] === w && s.board[b2] === w && s.board[d] === w) {
        const c = (i) => [bx + (i % 3) * cell + cell / 2, by + Math.floor(i / 3) * cell + cell / 2];
        const [x1, y1] = c(a), [x2, y2] = c(d);
        ctx.strokeStyle = GOLD; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        break;
      }
    }
  }

  // Side panel
  const px = 370;
  let y = 34;
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText('Square labels: true minimax value', px, y);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = MUTED;
  y += 20; ctx.fillText('for the player to move, from a full search', px, y);
  y += 18; ctx.fillText('to the end of the game (best play by both):', px, y);
  y += 22;
  [['+1', 'win', TEAL], ['0', 'draw', '#8a6a12'], ['\u22121', 'loss', RUST]].forEach(([n, t, c], k) => {
    ctx.fillStyle = c; ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillText(n, px + k * 105, y);
    ctx.fillStyle = INK; ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(t, px + k * 105 + 24, y);
  });

  y += 34;
  ctx.fillStyle = INK; ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(`Computer looks ${s.depth} move${s.depth > 1 ? 's' : ''} ahead`, px, y);
  ctx.font = '13px system-ui, sans-serif'; ctx.fillStyle = MUTED;
  y += 20; ctx.fillText('Positions beyond its horizon score 0, as if drawn.', px, y);
  y += 18;
  ctx.fillText(s.depth >= 9 ? 'At 9 it searches to the end and plays perfectly.' : 'Too short a horizon and it walks into traps.', px, y);
  y += 22;
  ctx.fillStyle = INK;
  ctx.fillText(s.examined === null ? 'Positions examined for its last move: \u2014'
    : `Positions examined for its last move: ${s.examined.toLocaleString('en-US')}`, px, y);

  y += 34;
  ctx.fillStyle = INK; ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(`You ${s.tally.you} \u00b7 Computer ${s.tally.computer} \u00b7 Draws ${s.tally.draw}`, px, y);

  // Message, wrapped
  y += 30;
  ctx.font = '14px Georgia, serif'; ctx.fillStyle = INK;
  const words = s.message.split(' ');
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > W - px - 16) { ctx.fillText(line, px, y); y += 19; line = word; }
    else line = test;
  }
  if (line) ctx.fillText(line, px, y);

  ctx.fillStyle = MUTED; ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('X: ink cross \u00b7 O: violet ring', bx, by + 3 * cell + 22);
}

// Text version of the board for screen readers, updated whenever it changes.
function describe() {
  const cells = s.board.map((v, i) => {
    if (v) return `${i + 1} ${v === X ? 'X' : 'O'}`;
    if (s.showScores && s.hints && s.hints[i] !== null) {
      const t = sign(s.hints[i]);
      return `${i + 1} empty (${t > 0 ? 'win' : t < 0 ? 'loss' : 'draw'})`;
    }
    return `${i + 1} empty`;
  });
  const turn = gameOver() ? 'Game over.' : `${s.toMove === X ? 'X' : 'O'} to move (${s.toMove === s.human ? 'you' : 'computer'}).`;
  return `Squares: ${cells.join(', ')}. ${turn} Computer look-ahead ${s.depth}. ${s.message}`;
}

function frame(now) {
  if (s.pendingAt && now >= s.pendingAt && !gameOver() && s.toMove !== s.human) {
    s.pendingAt = 0;
    computerMove();
  }
  const text = describe();
  if (text !== status.textContent) status.textContent = text;
  draw(now);
  requestAnimationFrame(frame);
}

// ---------- input ----------

function cellAt(evt) {
  const r = canvas.getBoundingClientRect();
  const x = ((evt.clientX - r.left) / r.width) * W;
  const y = ((evt.clientY - r.top) / r.height) * H;
  const c = Math.floor((x - BOARD.x) / BOARD.cell), rw = Math.floor((y - BOARD.y) / BOARD.cell);
  if (c < 0 || c > 2 || rw < 0 || rw > 2) return -1;
  return rw * 3 + c;
}

function humanPlay(i) {
  if (i < 0 || gameOver() || s.toMove !== s.human || s.board[i]) return;
  const value = s.hints ? sign(s.hints[i]) : 0;
  const bestTrue = s.hints ? Math.max(...s.hints.filter((v) => v !== null).map(sign)) : 0;
  play(i);
  if (gameOver()) return;
  if (value < bestTrue && value < 0) s.message = 'That move throws the game away against perfect play. Will this computer notice?';
  else if (value < bestTrue) s.message = 'That move gives up a forced win. The game is now a draw with best play.';
  else if (bestTrue < 0) s.message = 'Every move here loses against best play; this one was no worse than the others.';
}

canvas.addEventListener('pointerdown', (e) => humanPlay(cellAt(e)));
canvas.addEventListener('pointermove', (e) => { s.hover = cellAt(e); });
canvas.addEventListener('pointerleave', () => { s.hover = -1; });
canvas.tabIndex = 0;
canvas.setAttribute('role', 'img');
canvas.setAttribute('aria-label', 'Tic-tac-toe board. Press keys 1 to 9 to play a square, reading left to right, top to bottom. The board, minimax values and game messages are announced as text.');
canvas.addEventListener('keydown', (e) => {
  const n = Number(e.key);
  if (n >= 1 && n <= 9) { humanPlay(n - 1); e.preventDefault(); }
});

// ---------- controls ----------

function button(text, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  b.addEventListener('click', onClick);
  controls.appendChild(b);
  return b;
}

button('New game: you start (X)', () => newGame(true));
button('New game: computer starts', () => newGame(false));

const depthLabel = document.createElement('label');
depthLabel.textContent = 'Computer look-ahead (moves) ';
const depth = document.createElement('input');
depth.type = 'range'; depth.min = '1'; depth.max = '9'; depth.step = '1'; depth.value = String(s.depth);
const depthOut = document.createElement('output');
depthOut.textContent = String(s.depth);
depth.addEventListener('input', () => {
  s.depth = Math.max(1, Math.min(9, Number(depth.value) || 1));
  depthOut.textContent = String(s.depth);
});
depthLabel.append(depth, ' ', depthOut);
controls.appendChild(depthLabel);

const showLabel = document.createElement('label');
const show = document.createElement('input');
show.type = 'checkbox'; show.checked = true;
show.addEventListener('change', () => { s.showScores = show.checked; });
showLabel.append(show, ' Show minimax values');
controls.appendChild(showLabel);

const status = document.createElement('output');
status.setAttribute('aria-live', 'polite');
status.setAttribute('role', 'status');
// Visually hidden but read by screen readers.
status.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;';
controls.appendChild(status);

refreshHints();
requestAnimationFrame(frame);

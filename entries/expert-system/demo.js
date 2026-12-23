// A miniature rule-based expert system that reasons backwards from its goals, the way
// MYCIN did: to test a hypothesis it tries the rules that conclude it, works out each
// premise from other rules if it can, and asks a question only when no rule supplies the
// fact. The knowledge base is a toy one (identify an animal); the engine knows nothing
// about animals and would run any other set of rules unchanged.

const canvas = document.getElementById('demo');
const ctx = canvas.getContext('2d');
const controls = document.getElementById('controls');
const W = canvas.width, H = canvas.height;
const C = { bg: '#fffdf8', ink: '#1d1b17', muted: '#6b655a', rule: '#d9d1bf', rust: '#b4441f', teal: '#1c7a82', gold: '#d4a72c', violet: '#7b6fa8' };

// ---------- the knowledge base: facts the user can be asked about, and rules ----------
const ASK = {
  hair: 'Does it have hair?', milk: 'Does it feed its young on milk?', feathers: 'Does it have feathers?',
  flies: 'Can it fly?', eggs: 'Does it lay eggs?', meat: 'Does it eat meat?', tawny: 'Is its coat tawny (yellow-brown)?',
  spots: 'Does it have dark spots?', stripes: 'Does it have black stripes?', hoofs: 'Does it have hoofs?',
  neck: 'Does it have a long neck?', swims: 'Does it swim?', soars: 'Does it soar for hours over the sea?',
};
const NAME = {
  hair: 'has hair', milk: 'gives milk', feathers: 'has feathers', flies: 'flies', eggs: 'lays eggs', meat: 'eats meat',
  tawny: 'tawny coat', spots: 'dark spots', stripes: 'black stripes', hoofs: 'has hoofs', neck: 'long neck', swims: 'swims',
  soars: 'soars over sea', mammal: 'mammal', bird: 'bird', carnivore: 'carnivore', ungulate: 'ungulate',
  cheetah: 'cheetah', tiger: 'tiger', giraffe: 'giraffe', zebra: 'zebra', ostrich: 'ostrich', penguin: 'penguin', albatross: 'albatross',
};
// A premise is [fact, wanted value]; [fact, false] means "it is not the case that fact".
const RULES = [
  { id: 'R1', if: [['hair', true]], then: 'mammal' },
  { id: 'R2', if: [['milk', true]], then: 'mammal' },
  { id: 'R3', if: [['feathers', true]], then: 'bird' },
  { id: 'R4', if: [['flies', true], ['eggs', true]], then: 'bird' },
  { id: 'R5', if: [['mammal', true], ['meat', true]], then: 'carnivore' },
  { id: 'R6', if: [['mammal', true], ['hoofs', true]], then: 'ungulate' },
  { id: 'R7', if: [['carnivore', true], ['tawny', true], ['spots', true]], then: 'cheetah' },
  { id: 'R8', if: [['carnivore', true], ['tawny', true], ['stripes', true]], then: 'tiger' },
  { id: 'R9', if: [['ungulate', true], ['neck', true], ['spots', true]], then: 'giraffe' },
  { id: 'R10', if: [['ungulate', true], ['stripes', true]], then: 'zebra' },
  { id: 'R11', if: [['bird', true], ['flies', false], ['neck', true]], then: 'ostrich' },
  { id: 'R12', if: [['bird', true], ['flies', false], ['swims', true]], then: 'penguin' },
  { id: 'R13', if: [['bird', true], ['soars', true]], then: 'albatross' },
];
const GOALS = ['cheetah', 'tiger', 'giraffe', 'zebra', 'ostrich', 'penguin', 'albatross'];

// Simulated users: how each would answer. The last two lie outside the rules' world.
const ANIMALS = {
  zebra: { hair: 1, milk: 1, hoofs: 1, stripes: 1, neck: 0 },
  cheetah: { hair: 1, milk: 1, meat: 1, tawny: 1, spots: 1 },
  tiger: { hair: 1, milk: 1, meat: 1, tawny: 1, stripes: 1 },
  giraffe: { hair: 1, milk: 1, hoofs: 1, neck: 1, spots: 1, tawny: 1 },
  penguin: { feathers: 1, eggs: 1, swims: 1 },
  ostrich: { feathers: 1, eggs: 1, neck: 1 },
  albatross: { feathers: 1, eggs: 1, flies: 1, swims: 1, soars: 1 },
  'spotted house cat': { hair: 1, milk: 1, meat: 1, tawny: 1, spots: 1 },
  'fruit bat': { hair: 1, milk: 1, flies: 1 },
};

// ---------- the inference engine: generic backward chaining ----------
// known[fact] = { v: true/false, how: 'asked' | rule id | 'no rule' }
let known, trace, ruleState, engine, pending, result, asked, stack;

function* prove(fact, why) {
  if (fact in known) return known[fact].v;
  const rules = RULES.filter((r) => r.then === fact);
  if (!rules.length) {
    // No rule concludes this fact, so the only way to learn it is to ask.
    const answer = yield { fact, why };
    known[fact] = { v: answer, how: 'asked' };
    asked++;
    return answer;
  }
  for (const r of rules) {
    ruleState[r.id] = 'trying';
    stack.push(r);
    let ok = true;
    for (const [p, want] of r.if) {
      const v = yield* prove(p, r);
      if (v !== want) { ok = false; break; } // one failed premise sinks the rule: skip the rest
    }
    stack.pop();
    ruleState[r.id] = ok ? 'fired' : 'failed';
    trace.push(ok ? r.id + ' fired: ' + NAME[fact] : r.id + ' failed');
    if (ok) { known[fact] = { v: true, how: r.id }; return true; }
  }
  known[fact] = { v: false, how: 'no rule' };
  return false;
}

function* consult() {
  for (const g of GOALS) {
    if (yield* prove(g, null)) return g;
  }
  return null;
}

function reset() {
  known = Object.create(null); trace = []; ruleState = Object.create(null); asked = 0; result = undefined; stack = [];
  engine = consult();
  advance(undefined);
}

function advance(answer) {
  const step = engine.next(answer);
  if (step.done) { pending = null; result = step.value; } else pending = step.value;
  showWhy = false;
  draw(); describe();
}

// ---------- drawing ----------
let showWhy = false;
const premText = ([p, want]) => (want ? NAME[p] : p === 'flies' ? 'cannot fly' : 'not ' + NAME[p]);
const ruleText = (r) => 'IF ' + r.if.map(premText).join(' AND ') + '  THEN ' + NAME[r.then];

function wrap(text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, y); y += lh; line = w; } else line = t;
  }
  if (line) ctx.fillText(line, x, y);
  return y + lh;
}

function draw() {
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'middle';
  // Left: the knowledge base.
  ctx.fillStyle = C.ink; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('Knowledge base (13 rules)', 12, 16);
  const rowH = 26, x0 = 10, y0 = 32, wL = 418;
  const marks = { trying: ['▶', C.gold], fired: ['✓', C.teal], failed: ['✗', C.muted] };
  RULES.forEach((r, i) => {
    const y = y0 + i * rowH, st = ruleState[r.id];
    if (st === 'trying') { ctx.fillStyle = 'rgba(212,167,44,0.22)'; ctx.fillRect(x0, y, wL, rowH - 3); }
    if (st === 'fired') { ctx.fillStyle = 'rgba(28,122,130,0.16)'; ctx.fillRect(x0, y, wL, rowH - 3); }
    ctx.strokeStyle = C.rule; ctx.strokeRect(x0 + 0.5, y + 0.5, wL, rowH - 3);
    const mk = marks[st];
    ctx.font = 'bold 14px sans-serif'; ctx.fillStyle = mk ? mk[1] : C.rule;
    ctx.fillText(mk ? mk[0] : '·', x0 + 6, y + 12);
    ctx.fillStyle = st === 'failed' ? C.muted : C.ink; ctx.font = 'bold 13px sans-serif';
    ctx.fillText(r.id, x0 + 22, y + 12);
    ctx.font = '13px sans-serif';
    let t = ruleText(r);
    while (ctx.measureText(t).width > wL - 62) t = t.slice(0, -2);
    ctx.fillText(t, x0 + 56, y + 12);
  });
  ctx.font = '13px sans-serif'; ctx.fillStyle = C.muted;
  ctx.fillText('▶ trying   ✓ fired   ✗ failed', 12, H - 12);

  // Right: working memory and the dialogue.
  const xr = 444, wr = W - xr - 10;
  ctx.fillStyle = C.ink; ctx.font = 'bold 15px sans-serif';
  ctx.fillText('Working memory', xr, 16);
  const facts = Object.keys(known);
  ctx.font = '13px sans-serif';
  let fy = 40;
  const shown = facts.slice(-7);
  if (!facts.length) { ctx.fillStyle = C.muted; ctx.fillText('(empty: nothing known yet)', xr, fy); fy += 20; }
  for (const f of shown) {
    const k = known[f];
    ctx.fillStyle = k.v ? C.teal : C.rust;
    ctx.fillText((k.v ? 'yes  ' : 'no   ') + NAME[f], xr, fy);
    ctx.fillStyle = C.muted; ctx.textAlign = 'right';
    ctx.fillText(k.how === 'asked' ? 'you said' : k.how === 'no rule' ? 'not provable' : 'by ' + k.how, W - 12, fy);
    ctx.textAlign = 'left'; fy += 19;
  }
  if (facts.length > 7) { ctx.fillStyle = C.muted; ctx.fillText('… and ' + (facts.length - 7) + ' earlier', xr, fy); fy += 19; }

  const by = 196;
  ctx.strokeStyle = C.rule; ctx.strokeRect(xr - 4.5, by - 8.5, wr + 4, H - by - 4);
  ctx.font = 'bold 14px sans-serif';
  if (pending) {
    ctx.fillStyle = C.violet; ctx.fillText('Question ' + (asked + 1) + ':', xr + 4, by + 8);
    ctx.font = '15px sans-serif'; ctx.fillStyle = C.ink;
    const y = wrap(ASK[pending.fact], xr + 4, by + 32, wr - 12, 20);
    if (showWhy) {
      ctx.font = '13px sans-serif'; ctx.fillStyle = C.muted;
      wrap(whyText(), xr + 4, y + 6, wr - 12, 18);
    }
  } else {
    ctx.fillStyle = result ? C.teal : C.rust;
    ctx.fillText(result ? 'Conclusion: it is a ' + NAME[result] : 'No conclusion', xr + 4, by + 8);
    ctx.font = '13px sans-serif'; ctx.fillStyle = C.ink;
    const why = result ? 'Proved by ' + known[result].how + ' after ' + asked + ' questions, out of 13 it could have asked.'
      : 'No rule identifies this animal. The system knows only what its 13 rules say.';
    let y = wrap(why, xr + 4, by + 32, wr - 12, 18);
    if (who.value && who.value !== result) {
      ctx.fillStyle = C.rust; ctx.font = 'bold 13px sans-serif';
      y = wrap('It was really a ' + who.value + ', which none of the rules were written for.', xr + 4, y + 2, wr - 12, 18);
      ctx.font = '13px sans-serif';
    }
    if (showWhy && result) { ctx.fillStyle = C.muted; wrap(howText(), xr + 4, y + 4, wr - 12, 18); }
  }
}

// HOW? after a conclusion: the chain of rules and answers that proved it.
function howText() {
  const parts = [];
  const explain = (f) => {
    const k = known[f];
    if (k.how === 'asked') return;
    const r = RULES.find((x) => x.id === k.how);
    parts.push(r.id + ' gave ' + NAME[f] + ' from ' + r.if.map(premText).join(' + '));
    r.if.forEach(([p, want]) => { if (want) explain(p); });
  };
  explain(result);
  return 'HOW? ' + parts.join('; ') + '. Everything else came from the answers.';
}

function whyText() {
  const r = pending.why;
  const up = stack.slice(0, -1).reverse().map((x) => x.id + ' (' + NAME[x.then] + ')');
  return 'WHY? I am testing rule ' + r.id + ' (' + ruleText(r) + ') to find out: ' + NAME[r.then] + '?' +
    (up.length ? ' That answer is needed by ' + up.join(', which is needed by ') + '.' : '') +
    ' No rule concludes this fact, so I have to ask.';
}

// ---------- controls ----------
function el(tag, props = {}, parent = controls) {
  const e = document.createElement(tag);
  Object.assign(e, props);
  parent.appendChild(e);
  return e;
}
const row1 = el('div'), row2 = el('div');
const yes = el('button', { textContent: 'Yes' }, row1);
const no = el('button', { textContent: 'No' }, row1);
const whyB = el('button', { textContent: 'Why?' }, row1);
const lab = el('label', { textContent: 'Answering: ' }, row2);
const who = el('select', {}, lab);
el('option', { value: '', textContent: 'you' }, who);
for (const a of Object.keys(ANIMALS)) el('option', { value: a, textContent: 'a simulated ' + a }, who);
const restart = el('button', { textContent: 'Start over' }, row2);
const out = el('output', {}, el('div'));
out.setAttribute('aria-live', 'polite');

function describe() {
  whyB.textContent = pending || !result ? 'Why?' : 'How?';
  if (pending) {
    const r = pending.why;
    out.textContent = 'Trying ' + r.id + ': ' + ruleText(r) + '. Question ' + (asked + 1) + ': ' + ASK[pending.fact] + (showWhy ? ' ' + whyText() : '');
  } else {
    const miss = who.value && who.value !== result ? ' It was really a ' + who.value + ', which none of the rules were written for.' : '';
    out.textContent = result ? 'Conclusion: it is a ' + NAME[result] + ', after ' + asked + ' questions.' + miss + (showWhy ? ' ' + howText() : '')
      : 'No conclusion: no rule identifies this animal.' + miss + ' Press Yes or No to start a new consultation.';
  }
}
// Answering yourself takes over from the simulated animal; after a conclusion it starts afresh.
function answer(v) {
  if (who.value) who.value = '';
  if (pending) advance(v); else reset();
}
yes.addEventListener('click', () => answer(true));
no.addEventListener('click', () => answer(false));
whyB.addEventListener('click', () => { if (pending || result) { showWhy = !showWhy; lastAuto = performance.now(); draw(); describe(); } else reset(); });
restart.addEventListener('click', () => { reset(); lastAuto = performance.now(); });
who.addEventListener('change', () => { reset(); lastAuto = performance.now(); });

// A simulated animal answers one question every 1.1 s, so the first view is already reasoning.
// When it has finished, the next simulated animal takes its turn after a pause.
who.value = 'zebra';
let lastAuto = performance.now();
reset();
const NAMES = Object.keys(ANIMALS);
function tick(now) {
  // While Why? or How? is open, the simulated animal waits so the explanation stays put.
  const a = showWhy ? null : ANIMALS[who.value];
  if (a && pending && now - lastAuto > 1100) {
    lastAuto = now;
    advance(!!a[pending.fact]);
  } else if (a && !pending && now - lastAuto > 5000) {
    who.value = NAMES[(NAMES.indexOf(who.value) + 1) % NAMES.length];
    reset(); lastAuto = now;
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

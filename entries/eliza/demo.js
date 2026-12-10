// A miniature ELIZA that shows its work. The machinery follows Weizenbaum (1966):
// pronoun swapping, ranked keywords, punctuation trimming, decomposition patterns
// in which 0 means "any number of words", reassembly templates used in turn,
// the NONE fallback and the MEMORY list filled by the keyword MY.
// The script itself is small and simplified, in the style of the DOCTOR script.

const canvas = document.getElementById('demo');
const ctx = canvas.getContext('2d');
const controls = document.getElementById('controls');
const W = canvas.width, H = canvas.height;
const C = { bg: '#fffdf8', ink: '#1d1b17', muted: '#6b655a', rule: '#d9d1bf', rust: '#b4441f', teal: '#1c7a82', gold: '#d4a72c', violet: '#7b6fa8' };

// Pronoun swaps, applied word by word (two-word phrases first).
const PAIRS = Object.assign(Object.create(null), { 'i am': 'you are', 'you are': 'i am' });
const SWAP = Object.assign(Object.create(null), { i: 'you', "i'm": 'you are', me: 'you', my: 'your', myself: 'yourself', am: 'are', mine: 'yours', you: 'i', your: 'my', yours: 'mine', yourself: 'myself', "you're": 'i am' });
const SAD = ['sad', 'unhappy', 'depressed', 'sick', 'miserable', 'lonely'];

// The script: keyword (as typed), rank, and rules written in the swapped words.
const SCRIPT = [
  { key: ['computer', 'computers', 'machine'], rank: 50, rules: [{ p: '0', r: ['DO COMPUTERS WORRY YOU', 'WHY DO YOU MENTION COMPUTERS', 'WHAT DO YOU THINK MACHINES HAVE TO DO WITH YOUR PROBLEM'] }] },
  { key: ['alike', 'same'], rank: 10, rules: [{ p: '0', r: ['IN WHAT WAY', 'WHAT RESEMBLANCE DO YOU SEE'] }] },
  { key: ['remember'], rank: 5, rules: [{ p: '0 you remember 0', r: ['DO YOU OFTEN THINK OF 4', 'WHAT ELSE DO YOU REMEMBER'] }, { p: '0', r: ['WHAT DOES THAT MEMORY BRING TO MIND'] }] },
  { key: ['dream', 'dreamt', 'dreamed'], rank: 3, rules: [{ p: '0', r: ['WHAT DOES THAT DREAM SUGGEST TO YOU', 'DO YOU DREAM OFTEN'] }] },
  { key: ['my'], rank: 2, memory: true, rules: [{ p: '0 your 0', r: ['YOUR 3', 'WHY DO YOU SAY YOUR 3', 'IS IT IMPORTANT TO YOU THAT YOUR 3'] }] },
  { key: ['always'], rank: 1, rules: [{ p: '0', r: ['CAN YOU THINK OF A SPECIFIC EXAMPLE', 'WHEN', 'REALLY, ALWAYS'] }] },
  { key: ['i', "i'm", 'am'], rank: 0, rules: [
    { p: '0 you are 0 @sad 0', r: ['I AM SORRY TO HEAR YOU ARE 5', 'DO YOU THINK COMING HERE WILL HELP YOU NOT TO BE 5'] },
    { p: '0 you are 0', r: ['IS IT BECAUSE YOU ARE 4 THAT YOU CAME TO ME', 'HOW LONG HAVE YOU BEEN 4'] },
    { p: '0 you want 0', r: ['WHAT WOULD IT MEAN TO YOU IF YOU GOT 4', 'WHY DO YOU WANT 4'] },
    { p: '0 you 0', r: ['YOU SAY 2 3', 'CAN YOU ELABORATE ON THAT'] }] },
  { key: ['you', 'your', "you're"], rank: 0, rules: [
    { p: '0 i am 0', r: ['WHAT MAKES YOU THINK I AM 4', 'DOES IT PLEASE YOU TO BELIEVE I AM 4'] },
    { p: '0 i 0 you', r: ['WHAT MAKES YOU THINK I 3 YOU', 'WHY DO YOU THINK I 3 YOU'] },
    { p: '0', r: ['WE WERE DISCUSSING YOU, NOT ME', 'YOU ARE NOT REALLY TALKING ABOUT ME, ARE YOU'] }] },
  { key: ['because'], rank: 0, rules: [{ p: '0', r: ['IS THAT THE REAL REASON', 'WHAT OTHER REASONS MIGHT THERE BE'] }] },
  { key: ['sorry'], rank: 0, rules: [{ p: '0', r: ['PLEASE DON\'T APOLOGIZE', 'APOLOGIES ARE NOT NECESSARY'] }] },
];
const NONE = ['PLEASE GO ON', 'THAT\'S VERY INTERESTING', 'I SEE'];
const MEMORY_TEMPLATE = 'DOES THAT HAVE ANYTHING TO DO WITH THE FACT THAT YOUR 3';
const PAPER = ['Men are all alike.', 'They\'re always bugging us about something or other.', 'Well, my boyfriend made me come here.',
  'He says I\'m depressed much of the time.', 'It\'s true. I am unhappy.', 'Bullies.'];

const state = { turns: new Map(), memory: [], noneTurn: 0, trace: null, log: [], paperStep: 0 };

function tokenize(text) {
  return text.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9',.?!;\s]/g, ' ')
    .replace(/([,.?!;])/g, ' $1 ').split(/\s+/).filter(Boolean).slice(0, 40);
}
const isDelim = (w) => /^[,.?!;]$/.test(w);
const findEntry = (w) => SCRIPT.find((e) => e.key.includes(w));

// Weizenbaum's scan: keep the best keyword; at a delimiter, cut after a keyword or before one.
function scan(words) {
  let kept = [], stack = [];
  for (const w of words) {
    if (isDelim(w)) {
      if (stack.length) break;
      kept = []; continue;
    }
    kept.push(w);
    const e = findEntry(w);
    if (e && !stack.some((s) => s.entry === e)) {
      const item = { word: w, entry: e };
      if (!stack.length || e.rank > stack[0].entry.rank) stack.unshift(item); else stack.push(item);
    }
  }
  return { kept, stack };
}

function swap(words) {
  const out = [];
  for (let i = 0; i < words.length; i++) {
    const two = words[i] + ' ' + (words[i + 1] || '');
    if (PAIRS[two]) { out.push(...PAIRS[two].split(' ').map((t) => ({ t, swapped: true }))); i++; continue; }
    if (SWAP[words[i]]) out.push(...SWAP[words[i]].split(' ').map((t) => ({ t, swapped: true })));
    else out.push({ t: words[i], swapped: false });
  }
  return out;
}

// Match a decomposition pattern; 0 = any number of words, @sad = one word from the list.
function match(pattern, words) {
  const pat = pattern.split(' ');
  const go = (pi, wi) => {
    if (pi === pat.length) return wi === words.length ? [] : null;
    const p = pat[pi];
    if (p === '0') {
      for (let k = wi; k <= words.length; k++) {
        const rest = go(pi + 1, k);
        if (rest) return [words.slice(wi, k), ...rest];
      }
      return null;
    }
    if (wi >= words.length) return null;
    const ok = p === '@sad' ? SAD.includes(words[wi]) : p === words[wi];
    if (!ok) return null;
    const rest = go(pi + 1, wi + 1);
    return rest ? [[words[wi]], ...rest] : null;
  };
  return go(0, 0);
}

const fill = (template, parts) => template.split(' ').map((t) => (/^\d$/.test(t) ? (parts[+t - 1] || []).join(' ').toUpperCase() : t)).filter(Boolean).join(' ');

function respond(text) {
  const words = tokenize(text);
  const { kept, stack } = scan(words);
  const swapped = swap(kept);
  const plain = swapped.map((s) => s.t);
  const tr = { input: text, swapped, stack, kept };
  for (const { entry, word } of stack) {
    for (const rule of entry.rules) {
      const parts = match(rule.p, plain);
      if (!parts) continue;
      const id = entry.key[0] + '|' + rule.p;
      const n = state.turns.get(id) || 0;
      state.turns.set(id, n + 1);
      const template = rule.r[n % rule.r.length];
      Object.assign(tr, { keyword: word, rank: entry.rank, pattern: rule.p, parts, template, which: (n % rule.r.length) + 1, of: rule.r.length, reply: fill(template, parts) });
      if (entry.memory) {
        state.memory.push(fill(MEMORY_TEMPLATE, parts));
        if (state.memory.length > 5) state.memory.shift();
        tr.stored = state.memory[state.memory.length - 1];
      }
      return tr;
    }
  }
  if (state.memory.length) {
    tr.reply = state.memory.shift();
    tr.fallback = 'MEMORY';
  } else {
    tr.reply = NONE[state.noneTurn++ % NONE.length];
    tr.fallback = 'NONE';
  }
  return tr;
}

// ---------- drawing ----------
function chips(items, x0, y0, maxW, font, style, gap, maxY) {
  ctx.font = font;
  let x = x0, y = y0;
  const h = parseInt(font, 10) + 10;
  for (const it of items) {
    let text = it.text;
    while (ctx.measureText(text).width + 12 > maxW && text.length > 4) text = text.slice(0, -2) + '…';
    if (text !== it.text) text = text.replace(/…+$/, '') + '…';
    it.text = text;
    const w = ctx.measureText(text).width + 12;
    if (x + w > x0 + maxW && x > x0) { x = x0; y += h + (gap || 6); }
    if (maxY && y + h > maxY) return y - (gap || 6);
    const s = style(it);
    ctx.fillStyle = s.fill; ctx.strokeStyle = s.stroke; ctx.lineWidth = s.lw || 1;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = s.ink || C.ink; ctx.textBaseline = 'middle';
    ctx.fillText(it.text, x + 6, y + h / 2 + 1);
    if (it.badge != null) {
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.fillStyle = s.stroke; ctx.textBaseline = 'alphabetic';
      ctx.fillText(it.badge, x + 2, y - 3);
      ctx.font = font;
    }
    x += w + 8;
  }
  return y + h;
}

function label(text, y) {
  ctx.font = 'bold 20px system-ui, sans-serif'; ctx.fillStyle = C.muted; ctx.textBaseline = 'alphabetic';
  if (ctx.measureText(text).width > W - 32) {
    while (ctx.measureText(text + '…)').width > W - 32 && text.length > 8) text = text.slice(0, -1);
    text += '…)';
  }
  ctx.fillText(text, 16, y);
}

function wrapText(text, x, y, maxW, font, color) {
  ctx.font = font; ctx.fillStyle = color; ctx.textBaseline = 'alphabetic';
  const lh = parseInt(font.replace(/^bold /, ''), 10) + 6;
  let line = '';
  for (const word of text.split(' ')) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); y += lh; line = word; } else line = test;
  }
  ctx.fillText(line, x, y);
  return y + lh;
}

function draw() {
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
  ctx.font = '16px system-ui, sans-serif'; ctx.fillStyle = C.muted; ctx.textBaseline = 'alphabetic';
  ctx.fillText('Toy script in the style of DOCTOR · rules as in Weizenbaum (1966) · 0 = any words', 16, H - 10);
  const tr = state.trace;
  if (!tr) {
    label('New conversation: ELIZA\'s memory is empty.', 40);
    wrapText('Type a sentence and press Say it, or press Next to replay the 1966 conversation line by line.', 16, 90, W - 32, '24px system-ui, sans-serif', C.ink);
    return;
  }
  let y = 26;
  label('1  Swap pronouns (gold) · keywords boxed with their rank', y);
  const keys = new Map(tr.stack.map((s, i) => [s.word, i]));
  // Show the kept words; a keyword is marked on the word it came from.
  const shown = [];
  for (let i = 0; i < tr.kept.length; i++) {
    const w = tr.kept[i], two = w + ' ' + (tr.kept[i + 1] || '');
    const key = keys.has(w) ? tr.stack[keys.get(w)] : null;
    if (PAIRS[two]) { shown.push({ text: two + '→' + PAIRS[two], swapped: true, key }); i++; }
    else if (SWAP[w]) shown.push({ text: w + '→' + SWAP[w], swapped: true, key });
    else shown.push({ text: w, swapped: false, key });
  }
  if (!shown.length) shown.push({ text: '(nothing left)', swapped: false, key: null });
  const big = shown.length <= 12;
  y = chips(shown.map((s) => ({ ...s, badge: s.key ? 'rank ' + s.key.entry.rank : null })), 16, y + 24, W - 32, big ? '24px ui-monospace, monospace' : '19px ui-monospace, monospace', (s) => ({
    fill: s.swapped ? '#f6ecc9' : '#fff', stroke: s.key ? (s.key === tr.stack[0] ? C.rust : C.teal) : C.rule, lw: s.key ? 3 : 1,
  }), 20, 170);
  y += 26;
  if (tr.pattern) {
    label('2  Top keyword "' + tr.keyword + '" · pattern (' + tr.pattern.toUpperCase().replace('@SAD', 'SAD-WORD') + ')', y);
    const parts = tr.parts.map((p, i) => ({ text: (i + 1) + ': ' + (p.length ? p.join(' ') : '—'), badge: null }));
    y = chips(parts, 16, y + 12, W - 32, '22px ui-monospace, monospace', () => ({ fill: '#eef6f6', stroke: C.teal, lw: 1.5 }), 6, 262);
    y += 26;
    label('3  Template ' + tr.which + ' of ' + tr.of + ': (' + tr.template + ')', y);
    y += 8;
  } else {
    label('2  No keyword found, so the ' + tr.fallback + ' fallback answers', y);
    y = wrapText(tr.fallback === 'MEMORY' ? 'Reusing a reply stored earlier when "my" was the keyword.' : 'A content-free remark keeps the conversation going.', 16, y + 28, W - 32, '20px system-ui, sans-serif', C.ink);
    y -= 6;
  }
  ctx.fillStyle = C.rust; ctx.fillRect(16, y + 10, W - 32, 3);
  let reply = 'ELIZA: ' + tr.reply;
  if (reply.length > 150) reply = reply.slice(0, 148) + '…';
  y = wrapText(reply, 16, y + 44, W - 32, reply.length > 70 ? 'bold 20px ui-monospace, monospace' : 'bold 28px ui-monospace, monospace', C.ink);
  if (tr.stored && y < H - 70) wrapText('Stored in MEMORY for later: ' + tr.stored, 16, y + 4, W - 32, '18px system-ui, sans-serif', C.violet);
  else if (tr.stored) { ctx.font = '18px system-ui, sans-serif'; ctx.fillStyle = C.violet; ctx.fillText('(a reply was stored in MEMORY for later)', 16, H - 34); }
}

// ---------- controls ----------
function el(tag, props = {}, parent = controls) {
  const e = document.createElement(tag);
  Object.assign(e, props);
  parent.appendChild(e);
  return e;
}
const rowA = el('div');
const inLabel = el('label', { textContent: 'You: ' }, rowA);
const input = el('input', { type: 'text', value: 'It seems that you hate me.', maxLength: 160, size: 34 }, inLabel);
input.setAttribute('aria-label', 'Your sentence for ELIZA');
const send = el('button', { type: 'button', textContent: 'Say it' }, rowA);
const rowB = el('div');
const next = el('button', { type: 'button', textContent: 'Next line of the 1966 conversation' }, rowB);
const reset = el('button', { type: 'button', textContent: 'Start over' }, rowB);
const out = el('output', {}, el('div'));
out.setAttribute('aria-live', 'polite');
const logBox = el('div');
logBox.style.cssText = 'font-family: ui-monospace, monospace; font-size: 14px; line-height: 1.5; white-space: pre-wrap; margin-top: 6px;';

function say(text) {
  text = String(text).trim();
  if (!text) return;
  state.trace = respond(text);
  state.log.push('> ' + text, state.trace.reply);
  if (state.log.length > 12) state.log.splice(0, state.log.length - 12);
  logBox.textContent = state.log.join('\n');
  out.value = 'ELIZA: ' + state.trace.reply;
  draw();
}
send.addEventListener('click', () => say(input.value));
input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); say(input.value); } });
next.addEventListener('click', () => {
  const line = PAPER[state.paperStep % PAPER.length];
  if (state.paperStep % PAPER.length === 0) startOver(false);
  state.paperStep++;
  input.value = line;
  say(line);
});
function startOver(redraw = true) {
  state.turns.clear(); state.memory = []; state.noneTurn = 0; state.log = []; state.trace = null;
  logBox.textContent = ''; out.value = '';
  if (redraw) { state.paperStep = 0; draw(); }
}
reset.addEventListener('click', () => startOver(true));

say(input.value);

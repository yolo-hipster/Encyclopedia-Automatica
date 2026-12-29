(() => {
  const canvas = document.getElementById('demo');
  const ctx = canvas.getContext('2d');
  const controls = document.getElementById('controls');
  const capacity = 12;
  const outputCap = 3;

  function checkbox(title) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = true;
    input.addEventListener('change', draw);
    label.append(input, ' ' + title);
    controls.append(label);
    return input;
  }
  const older = checkbox('Send older message');
  const recent = checkbox('Send recent message');
  const reserve = document.createElement('input');
  reserve.type = 'range';
  reserve.min = 1;
  reserve.max = outputCap;
  reserve.value = outputCap;
  reserve.addEventListener('input', draw);
  const label = document.createElement('label');
  label.append('Reserve for reply ', reserve);
  const result = document.createElement('output');
  result.setAttribute('aria-live', 'polite');
  controls.append(label, result);

  function write(value, x, y, size, color = '#152943') {
    ctx.fillStyle = color;
    ctx.font = '600 ' + size + 'px system-ui';
    ctx.fillText(value, x, y);
  }

  function draw() {
    const input = 3 + 4 * (Number(older.checked) + Number(recent.checked));
    const reply = Number(reserve.value);
    const free = capacity - input;
    const spare = free - reply;
    const status = spare < 0 ? 'Over by ' + (-spare) : spare === 0 ? 'Exact fit' : spare + ' spare';
    const line = input + ' input + ' + reply + ' reserved = ' + (input + reply);
    const limit = Math.min(free, outputCap);
    const note = free + ' free before reply · At most ' + limit + ' reply ' +
      (limit === 1 ? 'token' : 'tokens');
    result.textContent = line + ' tokens. ' + status + '. ' + note + '.';
    reserve.setAttribute('aria-valuetext', reply + (reply === 1 ? ' token' : ' tokens'));
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Toy window of 12 tokens. Reply cap 3. ' +
      'Each message costs 4 tokens and the question costs 3. ' + result.textContent);

    ctx.fillStyle = '#f4f7fc';
    ctx.fillRect(0, 0, 720, 400);
    write('12-token window', 22, 47, 33);
    write(status, 497, 47, 31, spare < 0 ? '#ae3020' : '#00665b');
    write('Toy model · Reply cap of 3 tokens', 22, 88, 24);
    const slots = [
      ...(older.checked ? Array(4).fill('O') : []),
      ...(recent.checked ? Array(4).fill('R') : []),
      'Q', 'Q', 'Q', ...Array(reply).fill('A')
    ];
    const color = { O: '#455e84', R: '#594397', Q: '#096c66', A: '#94500d' };
    for (let i = 0; i < Math.max(slots.length, capacity); i++) {
      const x = 22 + 48 * i;
      const token = slots[i];
      ctx.fillStyle = i >= capacity ? '#ae3020' : token ? color[token] : '#dae2ee';
      ctx.fillRect(x, 134, 43, 62);
      write(token || '–', x + 11, 174, 25, token ? 'white' : '#334561');
    }
    ctx.fillStyle = '#152943';
    ctx.fillRect(594, 114, 3, 98);
    write('O  Older (4)', 22, 245, 23, color.O);
    write('R  Recent (4)', 206, 245, 23, color.R);
    write('Q  Question (3)', 397, 245, 23, color.Q);
    write('A  Reply', 595, 245, 23, color.A);
    write(line, 22, 313, 31);
    write(note, 22, 363, 25);
  }
  draw();
})();

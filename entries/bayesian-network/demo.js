(() => {
  const canvas = document.getElementById('demo');
  const ctx = canvas.getContext('2d');
  const controls = document.getElementById('controls');
  const result = document.createElement('output');
  const wet = document.createElement('input');
  wet.type = 'checkbox';
  wet.checked = true;
  const label = document.createElement('label');
  label.append(wet, ' Observe wet ground');
  controls.append(label);

  // null leaves this root unobserved. Turning off the wet observation
  // removes evidence rather than asserting that the ground is dry.
  let sprinkler = null;
  const buttons = [true, false].map(on => {
    const button = document.createElement('button');
    button.textContent = on ? 'Sprinkler on' : 'Sprinkler off';
    button.addEventListener('click', () => {
      sprinkler = sprinkler === on ? null : on;
      draw();
    });
    controls.append(button);
    return {button, on};
  });
  result.setAttribute('aria-live', 'polite');
  controls.append(result);
  wet.addEventListener('change', draw);

  const cases = [[true, true], [true, false], [false, true], [false, false]];
  function text(value, x, y, size, ink = '#152b41', bold = false) {
    ctx.fillStyle = ink;
    ctx.font = (bold ? '700 ' : '500 ') + size + 'px system-ui';
    ctx.fillText(value, x, y);
  }

  function draw() {
    for (const {button, on} of buttons) {
      button.setAttribute('aria-pressed', String(sprinkler === on));
    }
    const possible = cases.map(([rain, spray]) =>
      (!wet.checked || rain || spray) && (sprinkler === null || spray === sprinkler));
    const total = possible.filter(Boolean).length;
    const rainy = cases.filter(([rain], i) => rain && possible[i]).length;
    const fraction = rainy + ' / ' + total;
    const observed = sprinkler === null ? 'unknown' : sprinkler ? 'on' : 'off';
    const evidence = (wet.checked ? 'Wet ground' : 'Ground unknown') + ' · Sprinkler ' + observed;
    result.textContent = evidence + '. Rain in ' + rainy + ' of ' + total +
      ' possible cases. Press a selected sprinkler button again to clear it.';

    ctx.fillStyle = '#f3f7fa';
    ctx.fillRect(0, 0, 720, 400);
    text('Chance of rain', 24, 48, 34, '#152b41', true);
    text(fraction, 565, 50, 42, '#006b60', true);
    text(evidence, 24, 88, 24);
    ['Rain', 'Sprinkler', 'Ground', 'Matches?'].forEach((title, i) =>
      text(title, [35, 155, 340, 520][i], 137, 23, '#334965', true));
    cases.forEach(([rain, spray], i) => {
      const y = 150 + i * 48;
      ctx.fillStyle = possible[i] ? (rain ? '#c1eee2' : '#d7e6fa') : '#e4e8ed';
      ctx.fillRect(22, y, 676, 44);
      const ink = possible[i] ? '#112f43' : '#515c6b';
      const row = [rain ? 'Yes' : 'No', spray ? 'On' : 'Off',
        rain || spray ? 'Wet' : 'Dry', possible[i] ? 'Yes' : 'Excluded'];
      row.forEach((v, j) => text(v, [35, 155, 340, 520][j], y + 30, 23, ink, j === 3));
    });
    text('Toy model · All four cases start equally likely.', 24, 379, 23);
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Ground is wet if it rains or the sprinkler runs. ' +
      'All four combinations start equally likely. ' + result.textContent);
  }
  draw();
})();

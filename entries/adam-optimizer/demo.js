(() => {
  const canvas = document.getElementById('demo');
  const controls = document.getElementById('controls');
  const ctx = canvas.getContext('2d');
  const start = [2, 1];
  const alpha = 0.1;
  const beta1 = 0.9;
  const beta2 = 0.999;
  const epsilon = 1e-8;
  const originX = 252;
  const originY = 229;
  const scaleX = 72;
  const scaleY = 84;

  let point;
  let previous;
  let m;
  let v;
  let step;
  let gradient;
  let correctedM;
  let correctedV;

  function addButton(text, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', action);
    controls.append(button);
  }

  addButton('Step', advance);
  addButton('Reset', reset);
  const output = document.createElement('output');
  output.setAttribute('aria-label', 'Step, position and loss');
  output.style.flex = '1 1 270px';
  controls.style.gap = '4px 8px';
  controls.style.padding = '4px 10px';
  controls.append(output);
  canvas.style.width = 'min(100%, calc(180vh - 112px))';
  canvas.style.marginInline = 'auto';
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Contour plot of the toy loss x squared plus four y squared. The ring marks the starting point and the filled dot marks the current point. A side panel shows the last gradient and bias-corrected moment estimates.');

  const mapPoint = ([x, y]) => [originX + scaleX * x, originY - scaleY * y];
  const loss = ([x, y]) => x * x + 4 * y * y;

  function reset() {
    point = start.slice();
    previous = null;
    m = [0, 0];
    v = [0, 0];
    step = 0;
    gradient = null;
    correctedM = null;
    correctedV = null;
    draw();
  }

  function advance() {
    gradient = [2 * point[0], 8 * point[1]];
    step += 1;
    m = m.map((value, i) => beta1 * value + (1 - beta1) * gradient[i]);
    v = v.map((value, i) => beta2 * value + (1 - beta2) * gradient[i] ** 2);
    correctedM = m.map(value => value / (1 - beta1 ** step));
    correctedV = v.map(value => value / (1 - beta2 ** step));
    previous = point;
    point = point.map((value, i) => value - alpha * correctedM[i] / (Math.sqrt(correctedV[i]) + epsilon));
    draw();
  }

  function draw() {
    const [x, y] = point;
    output.textContent = 'Step ' + step + ' · x=' + x.toFixed(6) + ' · y=' + y.toFixed(6) + ' · Loss ' + loss(point).toFixed(6);
    ctx.fillStyle = '#fffdf8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1d1b17';
    ctx.font = 'bold 29px system-ui';
    ctx.fillText('Adam on a toy bowl', 33, 32);
    ctx.font = '21px system-ui';
    ctx.fillStyle = '#6b655a';
    ctx.fillText('f(x, y) = x² + 4y²  ·  α = 0.1, β₁ = 0.9, β₂ = 0.999, ε = 10⁻⁸', 33, 69);

    ctx.lineWidth = 2;
    ctx.strokeStyle = '#d9d1bf';
    for (const level of [1, 4, 8]) {
      const radius = Math.sqrt(level);
      ctx.beginPath();
      ctx.ellipse(originX, originY, radius * scaleX, radius * scaleY / 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = '#9d9281';
    ctx.beginPath();
    ctx.moveTo(37, originY);
    ctx.lineTo(467, originY);
    ctx.moveTo(originX, 102);
    ctx.lineTo(originX, 351);
    ctx.stroke();
    ctx.fillText('x', 474, originY);
    ctx.fillText('y', originX + 10, 104);

    const now = mapPoint(point);
    if (previous) {
      ctx.strokeStyle = '#b4441f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(...mapPoint(previous));
      ctx.lineTo(...now);
      ctx.stroke();
    }

    ctx.strokeStyle = '#6b655a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(...mapPoint(start), 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#b4441f';
    ctx.beginPath();
    ctx.arc(...now, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1d1b17';
    ctx.font = 'bold 22px system-ui';
    ctx.fillText('Last update', 504, 114);
    ctx.font = '20px system-ui';
    if (gradient) {
      const format = pair => '(' + pair.map(value => value.toFixed(3)).join(', ') + ')';
      ctx.fillText('g  ' + format(gradient), 504, 153);
      ctx.fillText('m̂  ' + format(correctedM), 504, 189);
      ctx.fillText('v̂  ' + format(correctedV), 504, 225);
      ctx.fillStyle = '#6b655a';
      ctx.fillText('m̂ and v̂ are', 504, 266);
      ctx.fillText('bias-corrected.', 504, 294);
    } else {
      ctx.fillText('No step yet', 504, 153);
    }
    ctx.fillStyle = '#6b655a';
    ctx.fillText('Ring: start  ·  Dot: current', 33, 375);
  }

  reset();
})();

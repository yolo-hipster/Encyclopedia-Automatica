(() => {
  const canvas = document.getElementById('demo');
  const controls = document.getElementById('controls');
  const ctx = canvas.getContext('2d');
  const reference = 550;
  const min = 450;
  const max = 650;
  const left = 78;
  const right = 642;
  const top = 108;
  const bottom = 314;
  const intensity = (wavelength) => (reference / wavelength) ** 4;
  const plotX = (wavelength) => left + (wavelength - min) * (right - left) / (max - min);
  const plotY = (value) => bottom - value * (bottom - top) / 2.5;

  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Rayleigh scattering curve. Shorter wavelengths scatter more strongly. Relative intensity is 1 at 550 nm. Small particles, medium, angle and incident intensity are fixed.');

  const label = document.createElement('label');
  label.textContent = 'Wavelength (nm)';
  const wavelength = document.createElement('input');
  wavelength.id = 'rayleigh-wavelength';
  wavelength.type = 'range';
  wavelength.min = min;
  wavelength.max = max;
  wavelength.step = 1;
  wavelength.value = reference;
  wavelength.style.width = '100%';
  wavelength.style.margin = '0';
  label.append(wavelength);

  const readout = document.createElement('output');
  readout.htmlFor.add(wavelength.id);
  readout.setAttribute('aria-label', 'Wavelength and relative scattered intensity');
  controls.style.display = 'grid';
  controls.style.gridTemplateColumns = 'minmax(0, 1fr) max-content';
  controls.style.gap = '8px';
  controls.style.padding = '4px 10px';
  label.style.display = 'grid';
  label.style.gridTemplateColumns = 'max-content minmax(0, 1fr)';
  controls.append(label, readout);

  const curve = new Path2D();
  curve.moveTo(plotX(min), plotY(intensity(min)));
  for (let nm = min + 1; nm <= max; nm++) {
    curve.lineTo(plotX(nm), plotY(intensity(nm)));
  }

  function draw() {
    const nm = wavelength.valueAsNumber;
    const value = intensity(nm);
    readout.textContent = nm + ' nm · ' + value.toFixed(2) + '×';

    ctx.fillStyle = '#fffdf8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1d1b17';
    ctx.font = 'bold 27px system-ui';
    ctx.fillText('Relative scattered intensity (550 nm = 1)', left, 36);
    ctx.fillStyle = '#6b655a';
    ctx.font = '20px system-ui';
    ctx.fillText('Fixed small particles, medium, angle and incident intensity', left, 72);

    ctx.font = '23px system-ui';
    ctx.textAlign = 'right';
    ctx.lineWidth = 2;
    for (const tick of [0, 1, 2, 2.5]) {
      const row = plotY(tick);
      ctx.strokeStyle = tick === 1 ? '#9d9281' : '#d9d1bf';
      ctx.beginPath();
      ctx.moveTo(left, row);
      ctx.lineTo(right, row);
      ctx.stroke();
      ctx.fillText(tick.toString(), left - 12, row);
    }

    ctx.strokeStyle = '#6b655a';
    ctx.beginPath();
    ctx.moveTo(left, top);
    ctx.lineTo(left, bottom);
    ctx.lineTo(right, bottom);
    ctx.stroke();

    ctx.textAlign = 'center';
    for (const tick of [min, reference, max]) {
      ctx.fillText(tick.toString(), plotX(tick), bottom + 22);
    }
    ctx.fillText('Wavelength (nm)', (left + right) / 2, 374);

    ctx.strokeStyle = '#1c7a82';
    ctx.lineWidth = 4;
    ctx.stroke(curve);

    ctx.beginPath();
    ctx.arc(plotX(nm), plotY(value), 9, 0, Math.PI * 2);
    ctx.fillStyle = '#b4441f';
    ctx.fill();
    ctx.strokeStyle = '#fffdf8';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  wavelength.addEventListener('input', draw);
  draw();
})();

/* Level thumbnail canvas renderer */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { getSwatch } = BZ;

  function renderLevelThumb(canvas, level) {
    if (!canvas || !level) return;
    const size = level.size || 8;
    const px = 96;
    canvas.width = px;
    canvas.height = px;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, px, px);

    const pad = 6;
    const cell = (px - pad * 2) / size;
    const gap = Math.max(1, cell * 0.1);

    for (let gy = 0; gy < size; gy++) {
      const row = level.rows[gy] || '';
      for (let gx = 0; gx < size; gx++) {
        const ch = row[gx] || '.';
        const sw = getSwatch(ch);
        if (!sw) continue;
        const bx = pad + gx * cell + gap * 0.5;
        const by = pad + gy * cell + gap * 0.5;
        const bw = Math.max(2, cell - gap);

        if (sw.special === 'bomb') {
          ctx.fillStyle = '#14171f';
          ctx.fillRect(bx, by, bw, bw);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
          ctx.beginPath();
          ctx.arc(bx + bw * 0.46, by + bw * 0.58, Math.max(1.2, bw * 0.26), 0, Math.PI * 2);
          ctx.fill();
          ctx.fillRect(bx + bw * 0.62, by + bw * 0.22, Math.max(1, bw * 0.16), Math.max(1, bw * 0.16));
        } else {
          ctx.fillStyle = sw.hex;
          ctx.fillRect(bx, by, bw, bw);
        }
      }
    }
  }

  Object.assign(BZ, { renderLevelThumb });
})();

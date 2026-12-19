/* Interactive drag-to-paint grid and 32-swatch palette DOM renderers */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { PALETTE, PALETTE_BY_CODE, MAX_EDITOR_COLORS, isColorBrick, countUsedColors } = BZ;

  function getGuideDivisor(size) {
    for (let d = Math.min(Math.floor(size / 2), 5); d >= 2; d--) {
      if (size % d === 0) return d;
    }
    return 1;
  }

  function renderEditorGrid(container, matrix, onPaint) {
    const size = matrix.length;
    const div = getGuideDivisor(size);
    container.style.setProperty('--ed-size', String(size));
    container.innerHTML = '';

    const frag = document.createDocumentFragment();
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const ch = matrix[y][x];
        const cell = document.createElement('div');
        const isGuide = div > 1
          ? ((Math.floor(x / div) + Math.floor(y / div)) % 2 === 1)
          : (x === (size - 1) / 2 || y === (size - 1) / 2);
        cell.className = isGuide ? 'edcell guide' : 'edcell';
        cell.dataset.x = String(x);
        cell.dataset.y = String(y);
        applyCellStyle(cell, ch);
        frag.appendChild(cell);
      }
    }
    container.appendChild(frag);

    let painting = false;
    let strokeStart = false;
    const hitAtPoint = (clientX, clientY) => {
      const el = document.elementFromPoint(clientX, clientY);
      if (!el || !el.classList.contains('edcell')) return;
      onPaint(Number(el.dataset.x), Number(el.dataset.y), strokeStart);
      strokeStart = false;
    };

    container.onpointerdown = (e) => {
      e.preventDefault();
      painting = true;
      strokeStart = true;
      try { container.setPointerCapture?.(e.pointerId); } catch (_) {}
      hitAtPoint(e.clientX, e.clientY);
    };
    container.onpointermove = (e) => {
      if (!painting) return;
      hitAtPoint(e.clientX, e.clientY);
    };
    const stopPaint = () => { painting = false; strokeStart = false; };
    container.onpointerup = stopPaint;
    container.onpointercancel = stopPaint;
    container.onlostpointercapture = stopPaint;
  }

  function applyCellStyle(cell, ch) {
    const sw = PALETTE_BY_CODE[ch];
    cell.classList.toggle('filled', Boolean(sw));
    cell.classList.toggle('bomb', sw?.special === 'bomb');
    cell.classList.toggle('steel', sw?.special === 'steel');
    cell.style.background = sw ? sw.hex : '';
  }

  function syncGridCells(container, matrix) {
    const size = matrix.length;
    const cells = container.children;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const cell = cells[y * size + x];
        if (cell) applyCellStyle(cell, matrix[y][x]);
      }
    }
  }

  function renderEditorPalette(container, countEl, matrix, selectedCode, onSelect) {
    const used = countUsedColors(matrix);
    if (countEl) {
      countEl.textContent = `${used.size} / ${MAX_EDITOR_COLORS} colors`;
    }

    container.innerHTML = '';
    const frag = document.createDocumentFragment();

    /* Eraser swatch */
    const er = document.createElement('button');
    er.type = 'button';
    er.className = `palbtn ${selectedCode === '.' ? 'selected' : ''}`;
    er.style.background = 'var(--md-surface-0)';
    er.title = 'Eraser';
    er.textContent = 'X';
    er.addEventListener('click', () => onSelect('.'));
    frag.appendChild(er);

    for (const sw of PALETTE) {
      const capped = isColorBrick(sw.code) && !used.has(sw.code) && used.size >= MAX_EDITOR_COLORS;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `palbtn ${selectedCode === sw.code ? 'selected' : ''} ${capped ? 'capped' : ''}`;
      btn.style.background = sw.hex;
      btn.title = sw.name;
      btn.disabled = capped;
      if (sw.special === 'bomb') {
        btn.style.color = '#ff7b29';
        btn.textContent = 'B';
      } else if (sw.special === 'steel') {
        btn.style.color = '#0d1322';
        btn.textContent = 'S';
      }
      btn.addEventListener('click', () => onSelect(sw.code));
      frag.appendChild(btn);
    }
    container.appendChild(frag);
  }

  Object.assign(BZ, { renderEditorGrid, applyCellStyle, syncGridCells, renderEditorPalette });
})();

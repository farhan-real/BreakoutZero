/* Readable JSON level serializer and smart importer (row-array + legacy flat-string formats) */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { PALETTE_BY_CODE, LEGACY_CHAR_MAP, analyzeLevel } = BZ;

  function exportReadableLevelJson(level) {
    const norm = analyzeLevel(level);
    const usedPalette = {};

    for (const row of norm.rows) {
      for (const ch of row) {
        if (ch === '.') continue;
        const sw = PALETTE_BY_CODE[ch];
        if (sw && !usedPalette[ch]) {
          usedPalette[ch] = sw.special ? `${sw.name} (${sw.special})` : `${sw.name} ${sw.hex}`;
        }
      }
    }

    const payload = {
      format: 'breakout-zero-level-v1',
      name: norm.name,
      author: norm.author || 'Player',
      category: norm.category || 'abstract',
      size: norm.size,
      palette: usedPalette,
      rows: norm.rows
    };

    return JSON.stringify(payload, null, 2);
  }

  function importLevelJson(rawText) {
    const text = String(rawText || '').trim();
    if (!text) throw new Error('Paste a level JSON string first.');
    const data = JSON.parse(text);
    if (!data || typeof data !== 'object') {
      throw new Error('JSON must be an object.');
    }

    /* Native Breakout Zero format */
    if (Array.isArray(data.rows) && data.rows.length >= 4) {
      const size = Math.max(5, Math.min(16, Number(data.size) || data.rows.length));
      const cleanRows = [];
      for (let y = 0; y < size; y++) {
        const src = String(data.rows[y] || '');
        let line = '';
        for (let x = 0; x < size; x++) {
          const ch = src[x] || '.';
          line += PALETTE_BY_CODE[ch] ? ch : '.';
        }
        cleanRows.push(line);
      }
      return analyzeLevel({
        id: `custom_${Date.now().toString(36)}`,
        name: String(data.name || 'Imported Level').slice(0, 36),
        author: String(data.author || 'Community').slice(0, 28),
        category: String(data.category || 'abstract'),
        custom: true,
        size,
        rows: cleanRows
      });
    }

    /* Legacy flat-string level format support */
    if (typeof data.bricks === 'string' && Number(data.size) >= 4) {
      const size = Math.max(5, Math.min(16, Number(data.size)));
      const rows = [];
      for (let y = 0; y < size; y++) {
        let line = '';
        for (let x = 0; x < size; x++) {
          const ch = data.bricks[y * size + x] || '_';
          line += LEGACY_CHAR_MAP[ch] || '.';
        }
        rows.push(line);
      }
      return analyzeLevel({
        id: `custom_${Date.now().toString(36)}`,
        name: String(data.name || 'Imported Level').slice(0, 36),
        author: String(data.author || 'Community').slice(0, 28),
        category: 'abstract',
        custom: true,
        size,
        rows
      });
    }

    throw new Error('Unrecognized level JSON. Expected a rows array or flat bricks string.');
  }

  Object.assign(BZ, { exportReadableLevelJson, importLevelJson });
})();

/* Master level registry aggregating built-in and custom levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    ABSTRACT_LEVELS,
    ANIMAL_LEVELS,
    SYMBOL_LEVELS,
    ARCADE_LEVELS,
    LANDSCAPE_LEVELS,
    OBJECT_LEVELS,
    FLAG_LEVELS,
    SPACE_LEVELS,
    FOOD_LEVELS,
    LOGOS_LEVELS,
    VEHICLES_LEVELS,
    NATURE_LEVELS,
    PORTRAITS_LEVELS,
    SPORTS_LEVELS,
    EXTRAS_LEVELS,
    OPENSOURCE_OS_LEVELS,
    OPENSOURCE_APPS_LEVELS,
    TECH_HARDWARE_LEVELS,
    TECH_CONCEPTS_LEVELS,
    FLAGS_WORLDA_LEVELS,
    FLAGS_WORLDB_LEVELS,
    FLAGS_WORLDC_LEVELS,
    MUSIC_LEVELS,
    BUILDINGS_LEVELS,
    MYTH_LEVELS,
    FOODB_LEVELS,
    ANIMALSB_LEVELS,
    ARCADEB_LEVELS,
    SPACEB_LEVELS,
    OBJECTSB_LEVELS,
    ABSTRACTB_LEVELS,
    SYMBOLSB_LEVELS,
    getSwatch
  } = BZ;

  function analyzeLevel(raw) {
    const rows = Array.isArray(raw.rows) ? raw.rows : [];
    const size = Math.max(rows.length, ...rows.map((r) => r.length), raw.size || 5);
    const normRows = [];
    let bricks = 0;
    let bombs = 0;
    let steel = 0;
    const colorSet = new Set();

    for (let y = 0; y < size; y++) {
      const src = rows[y] || '';
      let line = '';
      for (let x = 0; x < size; x++) {
        const ch = src[x] || '.';
        const sw = getSwatch(ch);
        if (!sw) {
          line += '.';
        } else {
          line += ch;
          bricks++;
          if (sw.special === 'bomb') bombs++;
          else if (sw.special === 'steel') steel++;
          else colorSet.add(ch);
        }
      }
      normRows.push(line);
    }

    return {
      id: raw.id || `lvl_${raw.name.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      name: raw.name || 'Untitled Level',
      category: raw.category || 'abstract',
      author: raw.author || 'Breakout Zero',
      custom: Boolean(raw.custom),
      size,
      rows: normRows,
      stats: {
        bricks,
        bombs,
        steel,
        colors: colorSet.size
      }
    };
  }

  const BUILTIN_LEVELS = [
    ...ABSTRACT_LEVELS,
    ...ANIMAL_LEVELS,
    ...SYMBOL_LEVELS,
    ...ARCADE_LEVELS,
    ...LANDSCAPE_LEVELS,
    ...OBJECT_LEVELS,
    ...FLAG_LEVELS,
    ...SPACE_LEVELS,
    ...FOOD_LEVELS,
    ...LOGOS_LEVELS,
    ...VEHICLES_LEVELS,
    ...NATURE_LEVELS,
    ...PORTRAITS_LEVELS,
    ...SPORTS_LEVELS,
    ...EXTRAS_LEVELS,
    ...OPENSOURCE_OS_LEVELS,
    ...OPENSOURCE_APPS_LEVELS,
    ...TECH_HARDWARE_LEVELS,
    ...TECH_CONCEPTS_LEVELS,
    ...FLAGS_WORLDA_LEVELS,
    ...FLAGS_WORLDB_LEVELS,
    ...FLAGS_WORLDC_LEVELS,
    ...MUSIC_LEVELS,
    ...BUILDINGS_LEVELS,
    ...MYTH_LEVELS,
    ...FOODB_LEVELS,
    ...ANIMALSB_LEVELS,
    ...ARCADEB_LEVELS,
    ...SPACEB_LEVELS,
    ...OBJECTSB_LEVELS,
    ...ABSTRACTB_LEVELS,
    ...SYMBOLSB_LEVELS
  ].map(analyzeLevel);

  function getAllLevels(customLevels = []) {
    return [...BUILTIN_LEVELS, ...customLevels.map((l) => analyzeLevel({ ...l, custom: true }))];
  }

  function getLevelById(id, customLevels = []) {
    return getAllLevels(customLevels).find((l) => l.id === id) || BUILTIN_LEVELS[0];
  }

  Object.assign(BZ, { analyzeLevel, BUILTIN_LEVELS, getAllLevels, getLevelById });
})();

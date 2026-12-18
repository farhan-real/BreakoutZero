/* Curated 32-swatch brick palette (30 colors plus Bomb and Steel) */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const MAX_EDITOR_COLORS = 10;

  const PALETTE = [
    { code: 'R', name: 'Crimson', hex: '#ef3340', special: false },
    { code: 'r', name: 'Ruby', hex: '#b31b2c', special: false },
    { code: 'O', name: 'Tangerine', hex: '#ff7b29', special: false },
    { code: 'o', name: 'Amber', hex: '#f5a623', special: false },
    { code: 'Y', name: 'Solar Gold', hex: '#ffd43b', special: false },
    { code: 'y', name: 'Lemon', hex: '#f2f06d', special: false },
    { code: 'L', name: 'Lime', hex: '#a3eb4b', special: false },
    { code: 'G', name: 'Emerald', hex: '#38d982', special: false },
    { code: 'g', name: 'Forest', hex: '#228b4e', special: false },
    { code: 'M', name: 'Mint', hex: '#5ef2c9', special: false },
    { code: 'T', name: 'Teal', hex: '#1cb5b0', special: false },
    { code: 'C', name: 'Cyan', hex: '#38d9ff', special: false },
    { code: 'c', name: 'Ice', hex: '#9ee8ff', special: false },
    { code: 'A', name: 'Azure', hex: '#4d96ff', special: false },
    { code: 'U', name: 'Cobalt', hex: '#5468ff', special: false },
    { code: 'u', name: 'Indigo', hex: '#3b3db5', special: false },
    { code: 'I', name: 'Iris', hex: '#8b6bff', special: false },
    { code: 'V', name: 'Violet', hex: '#b462ff', special: false },
    { code: 'v', name: 'Plum', hex: '#7c2ea8', special: false },
    { code: 'P', name: 'Orchid', hex: '#eb6be0', special: false },
    { code: 'p', name: 'Rose', hex: '#ff6ba3', special: false },
    { code: 'K', name: 'Coral', hex: '#ff7878', special: false },
    { code: 'k', name: 'Terracotta', hex: '#c75b39', special: false },
    { code: 'W', name: 'Pure White', hex: '#f8fafc', special: false },
    { code: 'e', name: 'Sand', hex: '#e8cfa6', special: false },
    { code: 'd', name: 'Slate', hex: '#7f8da6', special: false },
    { code: 'n', name: 'Charcoal', hex: '#343c4d', special: false },
    { code: 'h', name: 'Chestnut', hex: '#8c5332', special: false },
    { code: 'f', name: 'Olive', hex: '#729432', special: false },
    { code: 'x', name: 'Lavender', hex: '#d0bcff', special: false },
    { code: 'B', name: 'Bomb Brick', hex: '#141720', special: 'bomb' },
    { code: 'S', name: 'Steel Brick', hex: '#b8c4d9', special: 'steel' }
  ];

  const PALETTE_BY_CODE = Object.fromEntries(PALETTE.map((c) => [c.code, c]));

  const RAINBOW_HEXES = [
    '#ef3340', '#ff7b29', '#ffd43b', '#38d982', '#38d9ff', '#5468ff', '#b462ff', '#ff6ba3'
  ];

  /* Legacy flat-string character map for compact level code import */
  const LEGACY_CHAR_MAP = {
    '_': '.',
    'B': 'B',
    'W': 'W',
    'g': 'n',
    'y': 'Y',
    'b': 'U',
    't': 'A',
    's': 'K',
    'r': 'R',
    'R': 'r',
    'c': 'M',
    'G': 'L',
    'v': 'V',
    'p': 'P',
    'a': 'C',
    'C': 'G',
    'S': 'R',
    'P': 'p',
    'O': 'O',
    'k': 'f',
    'e': 'e',
    'l': 'd'
  };

  function getSwatch(code) {
    return PALETTE_BY_CODE[code] || null;
  }

  function isColorBrick(code) {
    const sw = PALETTE_BY_CODE[code];
    return Boolean(sw && !sw.special);
  }

  Object.assign(BZ, { MAX_EDITOR_COLORS, PALETTE, PALETTE_BY_CODE, RAINBOW_HEXES, LEGACY_CHAR_MAP, getSwatch, isColorBrick });
})();

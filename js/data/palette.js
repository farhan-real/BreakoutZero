/* 32-swatch brick palette (30 colors, Bomb, Steel) */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const MAX_EDITOR_COLORS = 10;

  const PALETTE = [
    { code: 'R', name: 'Red', hex: '#ef3340', special: false },
    { code: 'r', name: 'Dark Red', hex: '#b31b2c', special: false },
    { code: 'O', name: 'Orange', hex: '#ff7b29', special: false },
    { code: 'o', name: 'Light Orange', hex: '#f5a623', special: false },
    { code: 'Y', name: 'Yellow', hex: '#ffd43b', special: false },
    { code: 'y', name: 'Light Yellow', hex: '#f2f06d', special: false },
    { code: 'L', name: 'Lime', hex: '#a3eb4b', special: false },
    { code: 'G', name: 'Green', hex: '#38d982', special: false },
    { code: 'g', name: 'Dark Green', hex: '#228b4e', special: false },
    { code: 'M', name: 'Mint', hex: '#5ef2c9', special: false },
    { code: 'T', name: 'Teal', hex: '#1cb5b0', special: false },
    { code: 'C', name: 'Cyan', hex: '#38d9ff', special: false },
    { code: 'c', name: 'Light Blue', hex: '#9ee8ff', special: false },
    { code: 'A', name: 'Blue', hex: '#4d96ff', special: false },
    { code: 'U', name: 'Royal Blue', hex: '#5468ff', special: false },
    { code: 'u', name: 'Dark Blue', hex: '#3b3db5', special: false },
    { code: 'I', name: 'Blue Purple', hex: '#8b6bff', special: false },
    { code: 'V', name: 'Purple', hex: '#b462ff', special: false },
    { code: 'v', name: 'Dark Purple', hex: '#7c2ea8', special: false },
    { code: 'P', name: 'Pink Purple', hex: '#eb6be0', special: false },
    { code: 'p', name: 'Pink', hex: '#ff6ba3', special: false },
    { code: 'K', name: 'Light Red', hex: '#ff7878', special: false },
    { code: 'k', name: 'Rust', hex: '#c75b39', special: false },
    { code: 'W', name: 'White', hex: '#f8fafc', special: false },
    { code: 'e', name: 'Tan', hex: '#e8cfa6', special: false },
    { code: 'd', name: 'Blue Gray', hex: '#7f8da6', special: false },
    { code: 'n', name: 'Dark Gray', hex: '#343c4d', special: false },
    { code: 'h', name: 'Brown', hex: '#8c5332', special: false },
    { code: 'f', name: 'Olive', hex: '#729432', special: false },
    { code: 'x', name: 'Light Purple', hex: '#d0bcff', special: false },
    { code: 'B', name: 'Bomb', hex: '#141720', special: 'bomb' },
    { code: 'S', name: 'Steel', hex: '#b8c4d9', special: 'steel' }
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

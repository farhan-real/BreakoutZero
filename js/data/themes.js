/* Flat color theme presets */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const THEME_PRESETS = [
    {
      id: 'amoledblue',
      name: 'AMOLED Blue',
      hue: 218,
      chroma: 13,
      surface: 'amoled',
      shape: 'expressive',
      swatches: ['#000000', '#9ec5fe', '#c5d1eb']
    },
    {
      id: 'slateblue',
      name: 'Slate Blue',
      hue: 222,
      chroma: 12,
      surface: 'dark',
      shape: 'expressive',
      swatches: ['#10131a', '#a6c4f5', '#c8d4e8']
    },
    {
      id: 'terracotta',
      name: 'Warm Terracotta',
      hue: 18,
      chroma: 13,
      surface: 'dark',
      shape: 'expressive',
      swatches: ['#17110f', '#f4b59f', '#e5cbb5']
    },
    {
      id: 'forestgreen',
      name: 'Forest Green',
      hue: 145,
      chroma: 11,
      surface: 'dark',
      shape: 'expressive',
      swatches: ['#0f1512', '#8fd9b0', '#c2d9cb']
    },
    {
      id: 'deeppurple',
      name: 'Muted Plum',
      hue: 274,
      chroma: 12,
      surface: 'amoled',
      shape: 'expressive',
      swatches: ['#000000', '#cfb6f2', '#d9c8e8']
    },
    {
      id: 'warmgold',
      name: 'Warm Ochre',
      hue: 42,
      chroma: 13,
      surface: 'dark',
      shape: 'balanced',
      swatches: ['#16130d', '#ecc979', '#dfd1b4']
    },
    {
      id: 'darkred',
      name: 'Brick Red',
      hue: 354,
      chroma: 13,
      surface: 'amoled',
      shape: 'balanced',
      swatches: ['#000000', '#f2a8b2', '#e0c2c6']
    },
    {
      id: 'coolteal',
      name: 'Ocean Teal',
      hue: 188,
      chroma: 12,
      surface: 'dark',
      shape: 'balanced',
      swatches: ['#0c1518', '#8ad6e4', '#bed8de']
    },
    {
      id: 'lightpaper',
      name: 'Light Paper',
      hue: 218,
      chroma: 12,
      surface: 'light',
      shape: 'expressive',
      swatches: ['#f5f6f9', '#2556b8', '#4f648a']
    },
    {
      id: 'monochrome',
      name: 'Monochrome',
      hue: 220,
      chroma: 2,
      surface: 'amoled',
      shape: 'sharp',
      swatches: ['#000000', '#e4e7ed', '#9ea5b3']
    }
  ];

  const DEFAULT_SETTINGS = {
    themeId: 'amoledblue',
    customHue: 218,
    customChroma: 13,
    surfaceMode: 'amoled',
    shapeStyle: 'expressive',
    highContrast: false,
    motionMode: 'standard',
    brickStyle: 'solid',
    colorfulCoins: false,
    resolutionScale: 'auto',
    targetFps: 0,
    cleanVisuals: false,
    graphicsPreset: 'high',
    particleDensity: 100,
    maxVisibleCoins: 600,
    screenShake: 75,
    comboPopups: true,
    boldCallouts: true,
    missedTrail: true,
    paddleRails: true,
    showFps: false,
    showStats: true,
    touchMode: 'direct',
    pauseOnTouchLift: true,
    extraBottomSpace: true,
    paddleSmoothness: 0,
    mouseSensitivity: 100,
    pointerLock: false,
    delayedStart: false,
    pauseDelay: true,
    haptics: true,
    masterVolume: 75,
    sfxVolume: 85,
    comboPitch: true,
    uiSounds: true,
    autosave: true,
    shortNumbers: true,
    sortShopByPickRate: true,
    autoPlay: false
  };

  Object.assign(BZ, { THEME_PRESETS, DEFAULT_SETTINGS });
})();

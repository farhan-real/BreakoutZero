/* Explorer milestones: level variety, board traits, editor, themes, and creative mode */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const pr = (p) => p.progress || {};
  const t = (p) => pr(p).totals || {};
  const sets = (p) => pr(p).sets || {};
  const catClears = (p, c) => (pr(p).catClears || {})[c] || 0;
  const uniqueLevelsCleared = (p) => Object.keys(p.levelStats || {}).filter((k) => (p.levelStats[k]?.clears || 0) > 0).length;

  const EXPLORER_MILESTONES = [
    {
      id: 'unique_levels',
      name: 'Levels Cleared',
      desc: 'Clear {t} different built-in levels.',
      cat: 'explorer',
      icon: 'levels',
      value: uniqueLevelsCleared,
      levels: [
        { target: 15, tier: 'starter' },
        { target: 50, tier: 'regular' },
        { target: 120, tier: 'veteran' },
        { target: 225, tier: 'veteran' },
        { target: 336, tier: 'master' }
      ]
    },
    {
      id: 'level_categories',
      name: 'Level Categories',
      desc: 'Clear levels from {t} different categories.',
      cat: 'explorer',
      icon: 'search',
      value: (p) => (sets(p).levelCategories || []).length,
      levels: [
        { target: 6, tier: 'starter' },
        { target: 13, tier: 'regular' },
        { target: 19, tier: 'veteran' }
      ]
    },
    {
      id: 'cat_flags',
      name: 'Flags Cleared',
      desc: 'Clear {t} Flags levels.',
      cat: 'explorer',
      icon: 'star',
      value: (p) => catClears(p, 'flags'),
      levels: [
        { target: 10, tier: 'starter' },
        { target: 30, tier: 'regular' },
        { target: 65, tier: 'veteran' }
      ]
    },
    {
      id: 'cat_opensource',
      name: 'Open Source Cleared',
      desc: 'Clear {t} Open Source levels.',
      cat: 'explorer',
      icon: 'unlock',
      value: (p) => catClears(p, 'opensource'),
      levels: [
        { target: 8, tier: 'starter' },
        { target: 25, tier: 'regular' },
        { target: 50, tier: 'veteran' }
      ]
    },
    {
      id: 'cat_tech',
      name: 'Tech Cleared',
      desc: 'Clear {t} Tech levels.',
      cat: 'explorer',
      icon: 'sliders',
      value: (p) => catClears(p, 'tech'),
      levels: [
        { target: 8, tier: 'starter' },
        { target: 25, tier: 'regular' },
        { target: 50, tier: 'veteran' }
      ]
    },
    {
      id: 'cat_arcade',
      name: 'Arcade Cleared',
      desc: 'Clear {t} Arcade levels.',
      cat: 'explorer',
      icon: 'play',
      value: (p) => catClears(p, 'arcade'),
      levels: [
        { target: 8, tier: 'starter' },
        { target: 25, tier: 'regular' },
        { target: 50, tier: 'veteran' }
      ]
    },
    {
      id: 'cat_animals',
      name: 'Animals Cleared',
      desc: 'Clear {t} Animals levels.',
      cat: 'explorer',
      icon: 'heart',
      value: (p) => catClears(p, 'animals'),
      levels: [
        { target: 8, tier: 'starter' },
        { target: 25, tier: 'regular' },
        { target: 50, tier: 'veteran' }
      ]
    },
    {
      id: 'cat_space',
      name: 'Space Cleared',
      desc: 'Clear {t} Space levels.',
      cat: 'explorer',
      icon: 'orbit',
      value: (p) => catClears(p, 'space'),
      levels: [
        { target: 8, tier: 'starter' },
        { target: 25, tier: 'regular' },
        { target: 50, tier: 'veteran' }
      ]
    },
    {
      id: 'cat_food',
      name: 'Food Cleared',
      desc: 'Clear {t} Food levels.',
      cat: 'explorer',
      icon: 'coin',
      value: (p) => catClears(p, 'food'),
      levels: [
        { target: 8, tier: 'starter' },
        { target: 25, tier: 'regular' },
        { target: 50, tier: 'veteran' }
      ]
    },
    {
      id: 'mono_clear',
      name: '1-Color Level',
      desc: 'Clear 5 one-color levels.',
      cat: 'explorer',
      icon: 'fill',
      value: (p) => t(p).monoClears || 0,
      target: 5,
      tier: 'regular'
    },
    {
      id: 'spectrum_clear',
      name: '6+ Color Level',
      desc: 'Clear 8 levels with 6 or more brick colors.',
      cat: 'explorer',
      icon: 'palette',
      value: (p) => t(p).spectrumClears || 0,
      target: 8,
      tier: 'regular'
    },
    {
      id: 'bomb_stages',
      name: 'Bomb Levels',
      desc: 'Clear {t} level{s} that started with bombs.',
      cat: 'explorer',
      icon: 'bomb',
      value: (p) => t(p).bombStagesCleared || 0,
      levels: [
        { target: 5, tier: 'starter' },
        { target: 20, tier: 'regular' },
        { target: 60, tier: 'veteran' }
      ]
    },
    {
      id: 'steel_stages',
      name: 'Steel Levels',
      desc: 'Clear {t} level{s} that started with steel bricks.',
      cat: 'explorer',
      icon: 'shield',
      value: (p) => t(p).steelStagesCleared || 0,
      levels: [
        { target: 5, tier: 'starter' },
        { target: 25, tier: 'regular' },
        { target: 75, tier: 'veteran' }
      ]
    },
    {
      id: 'grid_sizes',
      name: '7x7 and 12x12',
      desc: 'Clear a 7x7 level and a 12x12 level.',
      cat: 'explorer',
      icon: 'layers',
      value: (p) => ((t(p).smallGridClears || 0) > 0 ? 1 : 0) + ((t(p).bigGridClears || 0) > 0 ? 1 : 0),
      levels: [
        { target: 1, tier: 'starter', desc: 'Clear a 7x7 or 12x12 level.' },
        { target: 2, tier: 'regular', desc: 'Clear both a 7x7 and a 12x12 level.' }
      ]
    },
    {
      id: 'heavy_board',
      name: '90+ Brick Level',
      desc: 'Clear 5 levels that started with 90 or more bricks.',
      cat: 'explorer',
      icon: 'layers',
      value: (p) => t(p).heavyBoardClears || 0,
      target: 5,
      tier: 'regular'
    },
    {
      id: 'editor_saves',
      name: 'Custom Levels',
      desc: 'Save {t} custom level{s} in the Level Editor.',
      cat: 'explorer',
      icon: 'editor',
      value: (p) => t(p).customLevelsSaved || 0,
      levels: [
        { target: 2, tier: 'starter' },
        { target: 8, tier: 'regular' },
        { target: 25, tier: 'veteran' }
      ]
    },
    {
      id: 'custom_hazard',
      name: 'Bomb + Steel Level',
      desc: 'Save 3 custom levels with at least 1 bomb and 1 steel brick.',
      cat: 'explorer',
      icon: 'bomb',
      value: (p) => t(p).customHazardSaved || 0,
      target: 3,
      tier: 'regular'
    },
    {
      id: 'sandbox_open',
      name: 'Creative Mode',
      desc: 'Start a build in Creative Mode.',
      cat: 'explorer',
      icon: 'sandbox',
      value: (p) => t(p).sandboxRuns || 0,
      target: 1,
      tier: 'starter'
    },
    {
      id: 'themes_tried',
      name: 'Themes Tried',
      desc: 'Pick {t} different color themes in Settings.',
      cat: 'explorer',
      icon: 'palette',
      value: (p) => (sets(p).themesTried || []).length,
      levels: [
        { target: 4, tier: 'starter' },
        { target: 7, tier: 'regular' },
        { target: 10, tier: 'veteran' }
      ]
    }
  ];

  BZ.EXPLORER_MILESTONES = EXPLORER_MILESTONES;
})();

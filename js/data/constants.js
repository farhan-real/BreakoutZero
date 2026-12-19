/* Game constants, medal cutoffs, and sim limits */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const GAME_VERSION = '1.0.0';
  const BASE_LEVELS = 10;
  const BASE_UPGRADE_CHOICES = 6;
  const BASE_UPGRADE_PICKS = 1;
  const MAX_UPGRADE_PICKS = 4;

  const MIN_ENABLED_LEVELS = 10;
  const MIN_ENABLED_UPGRADES = 12;

  const MEDAL_RULES = {
    timeGoldMs: 25000,
    timeSilverMs: 35000,
    catchGoldRate: 0.98,
    catchSilverRate: 0.90,
    missesGoldMax: 0,
    missesSilverMax: 2
  };

  const MEDAL_REWARDS = {
    gold: { choices: 4, picks: 1 },
    silver: { choices: 2, picks: 1 },
    none: { choices: 0, picks: 0 }
  };

  const SIM_LIMITS = {
    maxSubsteps: 8,
    maxStepDistRatio: 0.38,
    maxDtSec: 0.055,
    maxBalls: 24,
    maxParticles: 1400,
    maxPopups: 64,
    maxShockwaves: 32,
    maxBeams: 16
  };

  const LEVEL_CATEGORIES = [
    { id: 'all', label: 'All' },
    { id: 'abstract', label: 'Abstract' },
    { id: 'animals', label: 'Animals' },
    { id: 'symbols', label: 'Symbols' },
    { id: 'arcade', label: 'Arcade' },
    { id: 'landscapes', label: 'Landscapes' },
    { id: 'objects', label: 'Objects' },
    { id: 'flags', label: 'Flags' },
    { id: 'space', label: 'Space' },
    { id: 'food', label: 'Food' },
    { id: 'logos', label: 'Logos' },
    { id: 'vehicles', label: 'Vehicles' },
    { id: 'nature', label: 'Nature' },
    { id: 'portraits', label: 'Portraits' },
    { id: 'sports', label: 'Sports' },
    { id: 'opensource', label: 'Open Source' },
    { id: 'tech', label: 'Tech' },
    { id: 'music', label: 'Music' },
    { id: 'buildings', label: 'Buildings' },
    { id: 'myth', label: 'Myth' },
    { id: 'custom', label: 'Custom' }
  ];

  const UPGRADE_CATEGORIES = [
    { id: 'all', label: 'All' },
    { id: 'combo', label: 'Combo' },
    { id: 'boost', label: 'Boosters' },
    { id: 'coins', label: 'Coins' },
    { id: 'physics', label: 'Ball & Arena' },
    { id: 'pierce', label: 'Pierce' },
    { id: 'power', label: 'Bombs & Bolts' },
    { id: 'bricks', label: 'Bricks & Color' },
    { id: 'core', label: 'Paddle & Safety' },
    { id: 'run', label: 'Run & Shop' }
  ];

  Object.assign(BZ, { GAME_VERSION, BASE_LEVELS, BASE_UPGRADE_CHOICES, BASE_UPGRADE_PICKS, MAX_UPGRADE_PICKS, MIN_ENABLED_LEVELS, MIN_ENABLED_UPGRADES, MEDAL_RULES, MEDAL_REWARDS, SIM_LIMITS, LEVEL_CATEGORIES, UPGRADE_CATEGORIES });
})();

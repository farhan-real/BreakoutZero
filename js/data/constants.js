/* Core gameplay constants, medal thresholds, and simulation limits */

export const GAME_VERSION = '1.0.0';
export const BASE_LEVELS = 7;
export const BASE_UPGRADE_CHOICES = 3;
export const BASE_UPGRADE_PICKS = 1;
export const MAX_UPGRADE_PICKS = 4;

export const MIN_ENABLED_LEVELS = 10;
export const MIN_ENABLED_UPGRADES = 12;

export const MEDAL_RULES = {
  timeGoldMs: 28000,
  timeSilverMs: 50000,
  catchGoldRate: 0.98,
  catchSilverRate: 0.88,
  missesGoldMax: 0,
  missesSilverMax: 5
};

export const MEDAL_REWARDS = {
  gold: { choices: 3, picks: 1 },
  silver: { choices: 1, picks: 1 },
  none: { choices: 0, picks: 0 }
};

export const SIM_LIMITS = {
  maxSubsteps: 8,
  maxStepDistRatio: 0.38,
  maxDtSec: 0.05,
  maxBalls: 24,
  maxParticles: 1400,
  maxPopups: 64,
  maxShockwaves: 32,
  maxBeams: 16
};

export const LEVEL_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'abstract', label: 'Abstract' },
  { id: 'animals', label: 'Animals' },
  { id: 'symbols', label: 'Symbols' },
  { id: 'arcade', label: 'Arcade' },
  { id: 'landscapes', label: 'Landscapes' },
  { id: 'objects', label: 'Objects' },
  { id: 'flags', label: 'Flags' },
  { id: 'space', label: 'Space' },
  { id: 'custom', label: 'Custom' }
];

export const UPGRADE_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'core', label: 'Core' },
  { id: 'combo', label: 'Combo' },
  { id: 'boost', label: 'Boosters' },
  { id: 'pierce', label: 'Power' },
  { id: 'physics', label: 'Physics' },
  { id: 'alchemy', label: 'Alchemy' }
];

/* Coin physics, color alchemy, and special game rule modifiers */

export const ALCHEMY_UPGRADES = [
  {
    id: 'spacecoins',
    name: 'Coins in Space',
    category: 'alchemy',
    risk: 'risky',
    icon: 'orbit',
    max: 2,
    summary: 'Coins float in zero gravity and bounce softly.',
    detail: 'Eliminates downward gravity on coins so they drift and ricochet across the stage.'
  },
  {
    id: 'ghostcoins',
    name: 'Ghost Coins',
    category: 'alchemy',
    risk: 'benefit',
    icon: 'eye',
    max: 3,
    summary: 'Coins glide smoothly through intact bricks.',
    detail: 'Prevents coins from getting trapped above solid rows and speeds up coin collection.'
  },
  {
    id: 'ballcoins',
    name: 'Ball Coin Orbit',
    category: 'alchemy',
    risk: 'risky',
    icon: 'coin',
    max: 3,
    summary: 'Coins are drawn toward the nearest active ball.',
    detail: 'Creates swirling coin comets around balls that pair wildly with Metamorphosis.'
  },
  {
    id: 'brickcoins',
    name: 'Brick Coin Hold',
    category: 'alchemy',
    risk: 'risky',
    icon: 'layers',
    max: 3,
    summary: 'Coins cling near intact bricks before falling.',
    detail: 'Stores coins high up while Asceticism or Compound builds combo, then drops them in a wave.'
  },
  {
    id: 'goldengoose',
    name: 'Golden Goose',
    category: 'alchemy',
    risk: 'risky',
    icon: 'sparkles',
    max: 2,
    summary: 'Coins hitting bricks warp to the nearest ball.',
    detail: 'Level 2 warps coins on wall impacts too, concentrating payouts near active plays.'
  },
  {
    id: 'trickledown',
    name: 'Trickle Down',
    category: 'alchemy',
    risk: 'risky',
    icon: 'arrowdown',
    max: 1,
    summary: 'Coins spawn from the top rim instead of bricks.',
    detail: 'Creates dramatic cascading coin rains that delay pickup until formations crack open.'
  },
  {
    id: 'helium',
    name: 'Helium Uplift',
    category: 'alchemy',
    risk: 'benefit',
    icon: 'wind',
    max: 3,
    summary: 'Coins outside paddle width lose gravity and rise.',
    detail: 'Keeps off-center coins suspended aloft until you slide underneath to bring them down.'
  },
  {
    id: 'metamorphosis',
    name: 'Metamorphosis',
    category: 'alchemy',
    risk: 'benefit',
    icon: 'palette',
    max: 3,
    summary: 'Colored coins stain bricks they touch.',
    detail: 'Lets you repaint sections of the board to fuel Color Pierce and Picky Eater builds.'
  },
  {
    id: 'rainbow',
    name: 'Prismatic Mint',
    category: 'alchemy',
    risk: 'benefit',
    icon: 'star',
    max: 3,
    summary: 'Spawn prismatic coins worth +25% bonus value.',
    detail: 'Higher stacks spawn gleaming multi-hue coins that directly multiply score income.'
  },
  {
    id: 'discoball',
    name: 'Disco Ball',
    category: 'alchemy',
    risk: 'benefit',
    icon: 'sparkles',
    max: 1,
    summary: 'Wall bounces shift the ball through spectrum colors.',
    detail: 'Cycles ball color continuously so you can tune Color Pierce and Picky Eater targets.'
  },
  {
    id: 'respawn',
    name: 'Echo Bricks',
    category: 'alchemy',
    risk: 'risky',
    icon: 'restart',
    max: 3,
    summary: '15% per stack of bricks regenerate after 5s.',
    detail: 'Extends stages with fresh glowing bricks so high-combo engines can farm extra coins.'
  },
  {
    id: 'midas',
    name: 'Midas Split',
    category: 'alchemy',
    risk: 'benefit',
    icon: 'coin',
    max: 3,
    summary: 'Caught coins can burst into bonus coins.',
    detail: 'Each stack grants an 18% chance on catch to mint a bonus golden payout immediately.'
  },
  {
    id: 'chill',
    name: 'Endless Chill',
    category: 'alchemy',
    risk: 'benefit',
    icon: 'clock',
    max: 1,
    summary: 'Unlimited levels, gentler speed, no more shops.',
    detail: 'Locks in your current build and turns the run into an infinite relaxing arcade loop.'
  }
];

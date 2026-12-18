/* Coin physics, color tricks, and special rule upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const ALCHEMY_UPGRADES = [
    {
      id: 'spacecoins',
      name: 'Zero gravity',
      category: 'alchemy',
      risk: 'risky',
      icon: 'orbit',
      max: 1,
      summary: 'Removes gravity on coins so they bounce freely around the arena.',
      detail: 'Coins lose gravity and keep nearly all speed on wall and brick bounces, drifting until caught or pulled by magnets.'
    },
    {
      id: 'ghostcoins',
      name: 'Ghost coins',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'eye',
      max: 3,
      summary: 'Coins pass slowly through bricks instead of bouncing off them.',
      detail: 'Lets coins glide straight through solid brick rows instead of getting trapped above them. Higher levels pass through faster.'
    },
    {
      id: 'stickycoins',
      name: 'Sticky coins',
      category: 'alchemy',
      risk: 'risky',
      icon: 'lock',
      max: 1,
      summary: 'Coins stick to matching-color bricks until those bricks break.',
      detail: 'Coins match their brick color and stick to intact bricks of the same color until broken. At Lv 2 (via Overclock), coins stick to bricks of any color.'
    },
    {
      id: 'ballcoins',
      name: 'Balls attract coins',
      category: 'alchemy',
      risk: 'risky',
      icon: 'coin',
      max: 3,
      summary: 'Loose coins drift toward the nearest ball.',
      detail: 'Pulls nearby falling coins toward the closest ball in play, gathering coins into moving streams.'
    },
    {
      id: 'brickcoins',
      name: 'Bricks attract coins',
      category: 'alchemy',
      risk: 'risky',
      icon: 'layers',
      max: 3,
      summary: 'Intact bricks gently pull nearby coins toward themselves.',
      detail: 'Holds coins up near remaining bricks longer—especially helpful when delaying catches for Coin allergy.'
    },
    {
      id: 'goldengoose',
      name: 'Coin warp',
      category: 'alchemy',
      risk: 'risky',
      icon: 'sparkles',
      max: 1,
      summary: 'Coins teleport to the nearest ball after bouncing off a brick.',
      detail: 'Whenever a coin bounces off an intact brick, it warps straight to the nearest ball. At Lv 2 (via Overclock), coins also warp off walls.'
    },
    {
      id: 'trickledown',
      name: 'Coin rain',
      category: 'alchemy',
      risk: 'risky',
      icon: 'arrowdown',
      max: 1,
      summary: 'All coins spawn along the top edge instead of inside broken bricks.',
      detail: 'Drops every spawned coin from the ceiling so coins pool atop upper rows and cascade down as you punch holes.'
    },
    {
      id: 'helium',
      name: 'Helium',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'wind',
      max: 3,
      summary: 'Reduces or reverses coin gravity outside your paddle column.',
      detail: 'At Lv 1, coins outside your paddle width fall 65% slower. At Lv 2, they float gently upward; at Lv 3, they rise quickly until you move beneath.'
    },
    {
      id: 'metamorphosis',
      name: 'Paint coins',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'palette',
      max: 1,
      summary: 'Coins take their brick color and repaint 1 hit brick per level.',
      detail: 'Coins inherit the color of the brick that dropped them and paint the first intact brick they touch (becoming hollow once spent).'
    },
    {
      id: 'fumes',
      name: 'Rising tint',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'wind',
      max: 1,
      summary: 'Breaking a brick repaints all bricks directly above it with its color.',
      detail: 'When a brick breaks, every brick in the same column above it (even across gaps) turns into its color. At Lv 2 (via Overclock), paints the horizontal row too.'
    },
    {
      id: 'softbrush',
      name: 'Color coat',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'editor',
      max: 7,
      summary: 'First mismatched brick hit per level is painted instead of broken.',
      detail: 'Once per level after each paddle bounce, hitting a different-colored brick repaints it to match your ball instead of breaking it. Great with Color match.'
    },
    {
      id: 'rainbow',
      name: 'Rainbow',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'star',
      max: 7,
      summary: 'Spawns cycling rainbow-colored coins (higher share per level).',
      detail: 'Turns a growing fraction of spawned coins into time-cycling rainbow colors (50% at Lv 1, 67% at Lv 2, 75% at Lv 3...) for Paint coins and color combos.'
    },
    {
      id: 'discoball',
      name: 'Prism ball',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'sparkles',
      max: 1,
      summary: 'Every wall bounce cycles the ball through rainbow colors.',
      detail: 'Changes the ball\'s color on every wall bounce so you can line up matching targets for Color pierce or Color swap.'
    },
    {
      id: 'respawn',
      name: 'Respawn',
      category: 'alchemy',
      risk: 'risky',
      icon: 'restart',
      max: 4,
      summary: '25% / 50% / 62.5% / 70% of broken bricks respawn faster per level.',
      detail: 'Broken normal bricks have a growing chance to regenerate (after 3s / level) with converging warning particles, letting you farm extra coins.'
    },
    {
      id: 'midas',
      name: 'Coin split',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'coin',
      max: 2,
      summary: '10% chance per level on caught coins for +15% bonus value.',
      detail: 'Caught coins have a 10% chance per level (10% at Lv 1, 20% at Lv 2) to pay out +15% bonus value.'
    },
    {
      id: 'chill',
      name: 'Endless zen',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'clock',
      max: 1,
      summary: 'Unlimited levels, much slower speed ramp, no more upgrade menus.',
      detail: 'Locks in your current build and lets you play endlessly with greatly reduced ball speed scaling between levels.'
    }
  ];

  Object.assign(BZ, { ALCHEMY_UPGRADES });
})();

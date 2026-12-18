/* Coin physics, color tricks, and special rule upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const ALCHEMY_UPGRADES = [
    {
      id: 'spacecoins',
      name: 'Coins, in Space',
      category: 'alchemy',
      risk: 'risky',
      icon: 'orbit',
      max: 2,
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
      max: 2,
      summary: 'Coins stick to matching-color bricks until those bricks break.',
      detail: 'Coins match their brick color and stick to intact bricks of the same color until broken. At Lv 2, coins stick to bricks of any color.'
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
      detail: 'Holds coins up near remaining bricks longer—especially helpful when delaying catches for Asceticism.'
    },
    {
      id: 'goldengoose',
      name: 'Golden goose',
      category: 'alchemy',
      risk: 'risky',
      icon: 'sparkles',
      max: 2,
      summary: 'Coins teleport to the nearest ball after bouncing off a brick.',
      detail: 'Whenever a coin bounces off an intact brick, it warps straight to the nearest ball. At Lv 2, coins also teleport when bouncing off walls.'
    },
    {
      id: 'trickledown',
      name: 'Trickle down',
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
      name: 'Metamorphosis',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'palette',
      max: 3,
      summary: 'Coins take their brick color and repaint 1 hit brick per level.',
      detail: 'Coins inherit the color of the brick that dropped them and paint the first intact brick they touch (1 per level).'
    },
    {
      id: 'fumes',
      name: 'Fumes',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'wind',
      max: 2,
      summary: 'Breaking a brick repaints all bricks directly above it with its color.',
      detail: 'When a brick breaks, every brick in the same column above it (even across gaps) turns into its color. At Lv 2, paints the entire horizontal row as well.'
    },
    {
      id: 'softbrush',
      name: 'Soft brush',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'editor',
      max: 2,
      summary: 'First mismatched brick hit per level is painted instead of broken.',
      detail: 'Once per level after each paddle bounce, hitting a different-colored brick repaints it to match your ball instead of breaking it. Great with Picky Eater.'
    },
    {
      id: 'rainbow',
      name: 'Rainbow',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'star',
      max: 3,
      summary: '50% / 67% / 75% chance to spawn rainbow coins worth +10%/level.',
      detail: 'Spawns cycling rainbow-colored coins (50% at Lv 1, 67% at Lv 2, 75% at Lv 3) worth +10% bonus value per level.'
    },
    {
      id: 'discoball',
      name: 'Disco ball',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'sparkles',
      max: 1,
      summary: 'Every wall bounce cycles the ball through rainbow colors.',
      detail: 'Changes the ball\'s color on every wall bounce so you can line up matching targets for Color Pierce.'
    },
    {
      id: 'respawn',
      name: 'Respawn',
      category: 'alchemy',
      risk: 'risky',
      icon: 'restart',
      max: 3,
      summary: '25% / 50% / 62.5% of broken bricks respawn after 4 seconds.',
      detail: 'Broken normal bricks have a 25% / 50% / 62.5% chance to regenerate 4 seconds later, letting you farm extra high-combo coins.'
    },
    {
      id: 'midas',
      name: 'Coin split',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'coin',
      max: 3,
      summary: '12% chance per level on caught coins for +25% bonus value.',
      detail: 'Caught coins have a 12% chance per level (12% / 24% / 36%) to grant +25% bonus value (+35% at Lv 2+).'
    },
    {
      id: 'chill',
      name: 'Chill',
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

/* Core and utility upgrades that reliably help almost any build */

export const CORE_UPGRADES = [
  {
    id: 'biggerpaddle',
    name: 'Bigger Paddle',
    category: 'core',
    risk: 'benefit',
    icon: 'paddle',
    max: 4,
    summary: 'Widen the paddle by 20% per stack.',
    detail: 'Makes catching coins and angling return shots significantly easier without adding any penalty.'
  },
  {
    id: 'biggerball',
    name: 'Bigger Ball',
    category: 'core',
    risk: 'benefit',
    icon: 'target',
    max: 4,
    summary: 'Increase ball radius by 18% per stack.',
    detail: 'Larger balls sweep through tight brick clusters and clip edges more reliably.'
  },
  {
    id: 'slowball',
    name: 'Slower Ball',
    category: 'core',
    risk: 'benefit',
    icon: 'clock',
    max: 4,
    summary: 'Lower ball speed and gentler acceleration.',
    detail: 'Gives more reaction time on late levels and keeps fast rallies under control.'
  },
  {
    id: 'extralife',
    name: 'Extra Life',
    category: 'core',
    risk: 'benefit',
    icon: 'heart',
    max: 3,
    summary: 'Saves your final ball once per stack.',
    detail: 'When your last ball drops past the paddle, a safety barrier launches it back up and consumes one life.'
  },
  {
    id: 'multiball',
    name: 'Multi Ball',
    category: 'core',
    risk: 'benefit',
    icon: 'multiball',
    max: 4,
    summary: 'Start every level with an extra ball.',
    detail: 'Clears formations faster and lets you lose spare balls without ending the run.'
  },
  {
    id: 'coinmagnet',
    name: 'Coin Magnet',
    category: 'core',
    risk: 'benefit',
    icon: 'magnet',
    max: 4,
    summary: 'Paddle pulls nearby falling coins inward.',
    detail: 'Stronger stacks pull coins from higher up, making 98% Gold catch medals much easier.'
  },
  {
    id: 'buoy',
    name: 'Buoy Line',
    category: 'core',
    risk: 'benefit',
    icon: 'shield',
    max: 3,
    summary: 'Coins float along the bottom for 2.5s per stack.',
    detail: 'Gives extra time to sweep across the bottom rim and scoop up stray coins.'
  },
  {
    id: 'viscosity',
    name: 'Viscosity',
    category: 'core',
    risk: 'benefit',
    icon: 'wind',
    max: 4,
    summary: 'Air drag slows falling coins.',
    detail: 'Tames explosive coin showers so you can collect dense streams cleanly.'
  },
  {
    id: 'cleanup',
    name: 'Easy Cleanup',
    category: 'core',
    risk: 'benefit',
    icon: 'sparkles',
    max: 3,
    summary: 'Final brick(s) self-destruct automatically.',
    detail: 'Eliminates frustrating final-brick chases and helps secure Speed medals.'
  },
  {
    id: 'extrachoice',
    name: 'Extra Choice',
    category: 'core',
    risk: 'benefit',
    icon: 'plus',
    max: 4,
    summary: 'Offer +1 additional upgrade option every shop.',
    detail: 'Increases choice count without changing pick count, letting you hunt specific synergies.'
  },
  {
    id: 'morelevels',
    name: 'Extended Run',
    category: 'core',
    risk: 'benefit',
    icon: 'layers',
    max: 5,
    summary: 'Add +1 level to the run length.',
    detail: 'More levels mean more upgrade shops and exponentially bigger late-run scores.'
  },
  {
    id: 'limitless',
    name: 'Limitless',
    category: 'core',
    risk: 'benefit',
    icon: 'crown',
    max: 1,
    summary: 'Raise every upgrade max stack by +1.',
    detail: 'Also raises its own cap by one, allowing unbounded stacking on deep runs.'
  },
  {
    id: 'clairvoyant',
    name: 'Clairvoyant',
    category: 'core',
    risk: 'benefit',
    icon: 'eye',
    max: 3,
    summary: 'Reveal upcoming levels, brick HP, and aim guide.',
    detail: 'Level 1 previews upcoming stages, level 2 shows brick HP numbers, level 3 draws launch trajectory.'
  },
  {
    id: 'forgiving',
    name: 'Forgiving',
    category: 'core',
    risk: 'benefit',
    icon: 'check',
    max: 3,
    summary: 'Ignore your first missed shot(s) each level.',
    detail: 'Protects your precision medal and prevents accidental early-level slipups.'
  },
  {
    id: 'rerollstock',
    name: 'Reroll Reserve',
    category: 'core',
    risk: 'benefit',
    icon: 'reroll',
    max: 3,
    summary: 'Gain +2 shop rerolls after every level.',
    detail: 'Lets you cycle the upgrade shop repeatedly until key build pieces appear.'
  },
  {
    id: 'cornershot',
    name: 'Corner Shot',
    category: 'core',
    risk: 'benefit',
    icon: 'arrowright',
    max: 3,
    summary: 'Paddle can slide past the left and right edges.',
    detail: 'Unlocks extreme edge bounce angles to reach tucked-away corner bricks.'
  }
];

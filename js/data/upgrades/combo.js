/* High-risk combo engine upgrades that grow coins per brick with a reset rule */

export const COMBO_UPGRADES = [
  {
    id: 'compound',
    name: 'Compound Interest',
    category: 'combo',
    risk: 'challenge',
    icon: 'coin',
    max: 3,
    starter: true,
    summary: '+1 combo per brick, resets if you miss a coin.',
    detail: 'Each brick adds +1 per stack to your combo. Dropping even a single coin off the bottom resets the combo.'
  },
  {
    id: 'hitstreak',
    name: 'Hit Streak',
    category: 'combo',
    risk: 'challenge',
    icon: 'flame',
    max: 3,
    starter: true,
    summary: '+1 combo per brick, resets on paddle bounce.',
    detail: 'Rewards sending the ball deep behind formations for long chain rallies.'
  },
  {
    id: 'skylava',
    name: 'Sky Is The Limit',
    category: 'combo',
    risk: 'challenge',
    icon: 'arrowup',
    max: 3,
    starter: true,
    summary: '+1 combo per brick, resets on top wall hit.',
    detail: 'Carve levels cleanly from underneath without letting the ball touch the ceiling.'
  },
  {
    id: 'leftlava',
    name: 'Avoid Left Wall',
    category: 'combo',
    risk: 'challenge',
    icon: 'arrowleft',
    max: 3,
    starter: true,
    summary: '+1 combo per brick, resets on left wall hit.',
    detail: 'Steer rallies toward the center and right side to preserve a climbing combo.'
  },
  {
    id: 'rightlava',
    name: 'Avoid Right Wall',
    category: 'combo',
    risk: 'challenge',
    icon: 'arrowright',
    max: 3,
    starter: true,
    summary: '+1 combo per brick, resets on right wall hit.',
    detail: 'Keep shots banked off bricks and the left boundary to scale coin output.'
  },
  {
    id: 'topdown',
    name: 'Top Down',
    category: 'combo',
    risk: 'challenge',
    icon: 'arrowdown',
    max: 3,
    starter: true,
    summary: 'Big combo above bottom row, resets on lowest row.',
    detail: 'Breaking upper bricks gains combo equal to the bottom row size. Touching the lowest row resets.'
  },
  {
    id: 'addiction',
    name: 'Addiction',
    category: 'combo',
    risk: 'challenge',
    icon: 'bolt',
    max: 3,
    starter: true,
    summary: '+1 combo per brick, resets after 2.8s idle.',
    detail: 'Maintain nonstop brick breaks. Pause longer than 2.8 seconds and the combo resets.'
  },
  {
    id: 'asceticism',
    name: 'Asceticism',
    category: 'combo',
    risk: 'challenge',
    icon: 'ban',
    max: 3,
    starter: true,
    summary: '+2 combo per brick, -1 combo per coin caught.',
    detail: 'Hold coins aloft while stacking combo, then cash them in at peak value.'
  },
  {
    id: 'hotstart',
    name: 'Hot Start',
    category: 'combo',
    risk: 'challenge',
    icon: 'clock',
    max: 4,
    starter: true,
    summary: 'Start each level at +25 combo, decays over time.',
    detail: 'Adds +25 per stack at level start and drains 1 combo each second. Blitz fast for massive payouts.'
  },
  {
    id: 'babysteps',
    name: 'Baby Steps',
    category: 'combo',
    risk: 'challenge',
    icon: 'target',
    max: 3,
    starter: true,
    summary: '+2 combo per brick, resets past 3 bricks per bounce.',
    detail: 'Break at most 3 bricks between wall or paddle bounces to stay disciplined.'
  },
  {
    id: 'pickyeater',
    name: 'Picky Eater',
    category: 'combo',
    risk: 'challenge',
    icon: 'palette',
    max: 3,
    starter: true,
    summary: 'Match ball color to brick color for huge combo.',
    detail: 'Matching color adds combo equal to remaining colors minus one. Mismatching resets combo.'
  },
  {
    id: 'aura',
    name: 'Aura Column',
    category: 'combo',
    risk: 'challenge',
    icon: 'paddle',
    max: 3,
    starter: true,
    summary: '+1 combo for bricks broken above the paddle.',
    detail: 'Track the ball directly underneath with your paddle. Breaking outside your span resets.'
  },
  {
    id: 'threecushion',
    name: 'Three Cushion',
    category: 'combo',
    risk: 'challenge',
    icon: 'reroll',
    max: 3,
    starter: true,
    summary: 'Gain combo from bank shots off walls first.',
    detail: 'Adds +1 combo per wall bounce before hitting a brick (up to 3 per stack). Direct shots reset.'
  },
  {
    id: 'righthanded',
    name: 'Right Handed',
    category: 'combo',
    risk: 'challenge',
    icon: 'pierce',
    max: 3,
    starter: true,
    summary: '+1 combo per brick, resets if hit from left face.',
    detail: 'Attack bricks from below, above, or the right side to keep the combo alive.'
  },
  {
    id: 'zen',
    name: 'Zen Garden',
    category: 'combo',
    risk: 'challenge',
    icon: 'sparkles',
    max: 3,
    starter: true,
    summary: '+1 combo every 2.5s, resets on any explosion.',
    detail: 'Rewards calm, surgical play that avoids setting off bomb bricks.'
  },
  {
    id: 'passiveincome',
    name: 'Passive Income',
    category: 'combo',
    risk: 'challenge',
    icon: 'lock',
    max: 3,
    starter: true,
    summary: '+2 combo per brick, moving paddle phases coins.',
    detail: 'Paddle must be still to catch coins, turning every catch into a crisp stop-and-hold timing game.'
  }
];

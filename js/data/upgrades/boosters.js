/* Combo boosters and high-stakes risk multipliers */

export const BOOSTER_UPGRADES = [
  {
    id: 'foundations',
    name: 'Strong Foundations',
    category: 'boost',
    risk: 'benefit',
    icon: 'layers',
    max: 5,
    summary: '+3 minimum base combo per stack.',
    detail: 'Raises the floor that combo starts at and resets to, guaranteeing richer brick payouts.'
  },
  {
    id: 'softreset',
    name: 'Soft Reset',
    category: 'boost',
    risk: 'benefit',
    icon: 'shield',
    max: 3,
    summary: 'Retain 25% per stack of combo on reset.',
    detail: 'Cushions harsh reset conditions so one slip never wipes out a huge run.'
  },
  {
    id: 'shunt',
    name: 'Combo Shunt',
    category: 'boost',
    risk: 'benefit',
    icon: 'bolt',
    max: 3,
    summary: 'Carry 30% per stack of combo to next level.',
    detail: 'Turns momentum from one level directly into opening coin bursts on the next.'
  },
  {
    id: 'doubleornothing',
    name: 'Double or Nothing',
    category: 'boost',
    risk: 'extreme',
    icon: 'crown',
    max: 1,
    summary: 'Combo climbs 2x faster, any reset ends the run.',
    detail: 'Extreme risk multiplier. Doubles every combo gain, but resetting above minimum combo triggers game over.'
  },
  {
    id: 'smallpaddle',
    name: 'Smaller Paddle',
    category: 'boost',
    risk: 'risky',
    icon: 'minus',
    max: 3,
    summary: 'Shrink paddle 18%, +35% faster combo rise.',
    detail: 'Trades comfort for explosive combo scaling on every gain trigger.'
  },
  {
    id: 'sturdybricks',
    name: 'Sturdy Bricks',
    category: 'boost',
    risk: 'risky',
    icon: 'lock',
    max: 3,
    summary: '+1 brick HP, +45% faster combo rise.',
    detail: 'Makes levels tougher and longer while dramatically boosting combo generation.'
  },
  {
    id: 'minefield',
    name: 'Minefield',
    category: 'boost',
    risk: 'risky',
    icon: 'bomb',
    max: 3,
    summary: '+18% coins per stack for every intact bomb.',
    detail: 'Leave bomb bricks alive as long as possible to multiply every coin drop.'
  },
  {
    id: 'vibrant',
    name: 'Vibrant Cluster',
    category: 'boost',
    risk: 'benefit',
    icon: 'palette',
    max: 3,
    summary: 'Gain combo from adjacent differing brick colors.',
    detail: 'Counts distinct-color neighbors in a 3x3 box around every broken brick.'
  },
  {
    id: 'varieddiet',
    name: 'Varied Diet',
    category: 'boost',
    risk: 'risky',
    icon: 'sparkles',
    max: 3,
    summary: '+2 combo on color switch, -1 on same color.',
    detail: 'Encourages weaving across multi-color bands without adding a hard reset condition.'
  },
  {
    id: 'trampoline',
    name: 'Trampoline',
    category: 'boost',
    risk: 'risky',
    icon: 'arrowup',
    max: 3,
    summary: '+1 combo on paddle bounce, -1 on wall bounce.',
    detail: 'Rewards clean central volleys while gently penalizing wall ricochets.'
  },
  {
    id: 'fountaintoss',
    name: 'Fountain Toss',
    category: 'boost',
    risk: 'benefit',
    icon: 'coin',
    max: 3,
    summary: 'Missed coins can randomly boost combo.',
    detail: 'While combo is below 30 per stack, missed coins have a chance to raise combo by +1.'
  },
  {
    id: 'sacrifice',
    name: 'Sacrifice',
    category: 'boost',
    risk: 'risky',
    icon: 'heart',
    max: 3,
    summary: 'Losing a ball or life grants +15 combo per stack.',
    detail: 'Pairs brilliantly with Multi Ball and Extra Life to fuel huge mid-level spikes.'
  },
  {
    id: 'transparency',
    name: 'Phantom Ball',
    category: 'boost',
    risk: 'risky',
    icon: 'eye',
    max: 3,
    summary: 'Ball fades at top of arena, +35% coins and combo.',
    detail: 'Tests your mental tracking of ball trajectories in exchange for massive payout scaling.'
  },
  {
    id: 'happyfamily',
    name: 'Happy Family',
    category: 'boost',
    risk: 'challenge',
    icon: 'multiball',
    max: 3,
    summary: '+1 combo per extra ball on bounce, resets on drop.',
    detail: 'Juggle multiple balls cleanly to build rapid combo; dropping any ball resets it.'
  }
];

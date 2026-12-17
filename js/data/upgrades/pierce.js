/* Pierce, explosives, and Breakout Zero signature power upgrades */

export const PIERCE_UPGRADES = [
  {
    id: 'pierce',
    name: 'Piercing Shot',
    category: 'pierce',
    risk: 'benefit',
    icon: 'pierce',
    max: 4,
    summary: 'Ball pierces 2 bricks per stack after paddle hit.',
    detail: 'Carves clean tunnels through dense formations before rebounding normally.'
  },
  {
    id: 'piercecolor',
    name: 'Color Pierce',
    category: 'pierce',
    risk: 'benefit',
    icon: 'palette',
    max: 3,
    summary: 'Ball pierces bricks matching its current color.',
    detail: 'Slices effortlessly through monochrome blocks up to 3 per stack per paddle bounce.'
  },
  {
    id: 'opportunity',
    name: 'Opportunity Window',
    category: 'pierce',
    risk: 'benefit',
    icon: 'target',
    max: 3,
    summary: 'Bricks directly above paddle take +1 pierce damage.',
    detail: 'Align your paddle under tough rows to punch straight through armored clusters.'
  },
  {
    id: 'piercetop',
    name: 'Top Crusher',
    category: 'pierce',
    risk: 'benefit',
    icon: 'arrowdown',
    max: 3,
    summary: 'Hits from above deal +1 damage and surge speed.',
    detail: 'Turns top-side rebounds into destructive wrecking sweeps.'
  },
  {
    id: 'refill',
    name: 'Pierce Refill',
    category: 'pierce',
    risk: 'benefit',
    icon: 'reroll',
    max: 2,
    summary: 'Wall hits recharge pierce stacks and add +1 pierce.',
    detail: 'Keeps piercing balls slicing continuously through bank shots.'
  },
  {
    id: 'sapper',
    name: 'Sapper',
    category: 'pierce',
    risk: 'risky',
    icon: 'bomb',
    max: 2,
    summary: 'First brick hit after bounce turns into a bomb.',
    detail: 'Plants live explosive bricks directly into formations to trigger huge chain blasts.'
  },
  {
    id: 'kaboom',
    name: 'Kaboom',
    category: 'pierce',
    risk: 'benefit',
    icon: 'flame',
    max: 2,
    summary: 'Expand bomb blast radius from 3x3 to 5x5.',
    detail: 'Massive detonations clear wide patches and catapult coin showers.'
  },
  {
    id: 'implosion',
    name: 'Implosion',
    category: 'pierce',
    risk: 'benefit',
    icon: 'magnet',
    max: 2,
    summary: 'Explosions pull coins inward instead of scattering.',
    detail: 'Gathers coins into tight catchable clusters right after a bomb blast.'
  },
  {
    id: 'instantblast',
    name: 'Instant Detonation',
    category: 'pierce',
    risk: 'benefit',
    icon: 'bolt',
    max: 1,
    summary: 'Bomb chains detonate instantaneously.',
    detail: 'Triggers simultaneous chain blasts before combo timers or resets can tick.'
  },
  {
    id: 'lightning',
    name: 'Chain Lightning',
    category: 'pierce',
    risk: 'benefit',
    icon: 'bolt',
    max: 3,
    summary: 'Broken bricks arc electric damage to nearby bricks.',
    detail: 'Each stack arcs to +1 nearby brick with crisp electric bolts, melting formations fast.'
  },
  {
    id: 'laserpaddle',
    name: 'Pulse Turrets',
    category: 'pierce',
    risk: 'benefit',
    icon: 'arrowup',
    max: 3,
    summary: 'Paddle edges fire pulse bolts while sliding.',
    detail: 'Rapid side-to-side movement charges compact edge lasers that chip bricks overhead.'
  },
  {
    id: 'shockwave',
    name: 'Nova Ring',
    category: 'pierce',
    risk: 'benefit',
    icon: 'sparkles',
    max: 3,
    summary: 'Every 12 bricks triggers a damaging shockwave.',
    detail: 'Emits a glowing radial ring that cracks neighboring bricks and nudges coins downward.'
  }
];

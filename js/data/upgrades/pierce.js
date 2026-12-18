/* Pierce, explosive, and damage upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const PIERCE_UPGRADES = [
    {
      id: 'pierce',
      name: 'Piercing',
      category: 'pierce',
      risk: 'benefit',
      icon: 'pierce',
      max: 3,
      summary: 'Ball pierces 2 bricks per level after each paddle bounce.',
      detail: 'Passes straight through 2 bricks per level without bouncing. Pierce charges reset every time the ball hits your paddle.'
    },
    {
      id: 'piercecolor',
      name: 'Color pierce',
      category: 'pierce',
      risk: 'benefit',
      icon: 'palette',
      max: 4,
      summary: 'Ball pierces up to 3 same-color bricks per level.',
      detail: 'Cuts straight through up to 3 bricks per level that match the ball\'s current color before bouncing. Recharges on paddle hit.'
    },
    {
      id: 'opportunity',
      name: 'Sweet spot',
      category: 'pierce',
      risk: 'benefit',
      icon: 'target',
      max: 3,
      summary: '+1 damage and 2 pierce charges per level above your paddle.',
      detail: 'Bricks directly above your paddle take +1 extra damage per level and can be pierced up to 2 times per level per paddle bounce.'
    },
    {
      id: 'piercetop',
      name: 'Pierce top',
      category: 'pierce',
      risk: 'benefit',
      icon: 'arrowdown',
      max: 3,
      summary: 'Bricks take +1 damage per level when hit from above.',
      detail: 'Hitting the top face of any brick deals +1 bonus damage per level and gives the ball a brief downward speed boost.'
    },
    {
      id: 'refill',
      name: 'Wall reload',
      category: 'pierce',
      risk: 'benefit',
      icon: 'reroll',
      max: 1,
      summary: 'Wall bounces recharge pierce and add +1 bonus pierce charge.',
      detail: 'Requires any pierce upgrade. Every wall bounce or wrap immediately refills your pierce charges and adds +1 bonus pierce charge.'
    },
    {
      id: 'sapper',
      name: 'Bomb planter',
      category: 'pierce',
      risk: 'risky',
      icon: 'bomb',
      max: 7,
      summary: 'First brick broken after a paddle bounce is replaced by a bomb.',
      detail: 'Breaks the first brick hit per level after each paddle bounce as normal, then places a live bomb in its spot that detonates on the next hit.'
    },
    {
      id: 'ottawa',
      name: 'Bomb squad',
      category: 'pierce',
      risk: 'benefit',
      icon: 'shield',
      max: 1,
      summary: 'Breaking a brick next to a bomb disarms it into a normal brick.',
      detail: 'Disarms 1 adjacent bomb per level into a normal colored brick whenever you break a neighboring brick. Great with Pacifist.'
    },
    {
      id: 'kaboom',
      name: 'Blast radius',
      category: 'pierce',
      risk: 'benefit',
      icon: 'flame',
      max: 1,
      summary: 'Widens bomb blasts from 3x3 to 5x5 (+1 ring per level).',
      detail: 'Expands every bomb explosion radius by +1 brick ring per level (5x5 at Lv 1, 7x7 at Lv 2 via Overclock) with stronger coin knockback.'
    },
    {
      id: 'implosion',
      name: 'Vacuum blast',
      category: 'pierce',
      risk: 'benefit',
      icon: 'magnet',
      max: 1,
      summary: 'Explosions pull coins inward instead of scattering them.',
      detail: 'Reverses bomb blast force so coins get pulled tightly inward. At Lv 2+ (via Overclock), also expands explosion radius by +1 ring per extra level.'
    },
    {
      id: 'instantblast',
      name: 'Chain flash',
      category: 'pierce',
      risk: 'benefit',
      icon: 'bolt',
      max: 1,
      summary: 'Bomb explosions detonate adjacent bombs and bricks instantly.',
      detail: 'Removes the staggered chain-reaction delay so linked bombs and nearby bricks detonate in the exact same frame.'
    },
    {
      id: 'lightning',
      name: 'Chain shock',
      category: 'pierce',
      risk: 'benefit',
      icon: 'bolt',
      max: 2,
      summary: 'Every 4th break zaps 1 adjacent brick (every 3rd at Lv 2).',
      detail: 'Every 4th direct brick break zaps 1 adjacent brick within 1.6 cells for 1 damage. At Lv 2, triggers every 3rd direct break.'
    },
    {
      id: 'laserpaddle',
      name: 'Side lasers',
      category: 'pierce',
      risk: 'benefit',
      icon: 'arrowup',
      max: 2,
      summary: 'Moving the paddle charges a laser bolt (2.4s cooldown).',
      detail: 'Sliding the paddle charges a vertical laser (1 dmg). Fires 1 center bolt at Lv 1 (2.4s cooldown) and twin edge bolts at Lv 2 (2.0s cooldown).'
    },
    {
      id: 'shockwave',
      name: 'Shockwave',
      category: 'pierce',
      risk: 'benefit',
      icon: 'sparkles',
      max: 2,
      summary: 'Every 20 bricks broken emits a compact damaging pulse.',
      detail: 'Every 20 breaks (16 at Lv 2) emits a tight pulse dealing 1 damage to nearby bricks. Lv 2+ also gently nudges nearby coins toward your paddle.'
    }
  ];

  Object.assign(BZ, { PIERCE_UPGRADES });
})();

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
      max: 4,
      summary: 'Ball pierces 2 bricks per level after each paddle bounce.',
      detail: 'Passes straight through 2 bricks per level without bouncing. Pierce charges reset every time the ball hits your paddle.'
    },
    {
      id: 'piercecolor',
      name: 'Color pierce',
      category: 'pierce',
      risk: 'benefit',
      icon: 'palette',
      max: 3,
      summary: 'Ball pierces up to 3 same-color bricks per level.',
      detail: 'Cuts straight through up to 3 bricks per level that match the ball\'s current color before bouncing. Recharges on paddle hit.'
    },
    {
      id: 'opportunity',
      name: 'Opportunity window',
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
      name: 'Refill',
      category: 'pierce',
      risk: 'benefit',
      icon: 'reroll',
      max: 2,
      summary: 'Wall bounces recharge pierce and add +1 pierce per level.',
      detail: 'Every wall bounce or wrap immediately refills your pierce charges and adds +1 bonus pierce charge per level.'
    },
    {
      id: 'sapper',
      name: 'Sapper',
      category: 'pierce',
      risk: 'risky',
      icon: 'bomb',
      max: 2,
      summary: 'First brick hit after a paddle bounce turns into a bomb.',
      detail: 'Replaces the first brick hit after each paddle bounce with a live bomb brick (first 2 bricks at Lv 2) that detonates on the next hit.'
    },
    {
      id: 'ottawa',
      name: 'Ottawa treaty',
      category: 'pierce',
      risk: 'benefit',
      icon: 'shield',
      max: 2,
      summary: 'Breaking a brick next to a bomb disarms it into a normal brick.',
      detail: 'Disarms 1 adjacent bomb per level into a normal colored brick whenever you break a neighboring brick. Great with Zen.'
    },
    {
      id: 'kaboom',
      name: 'Kaboom',
      category: 'pierce',
      risk: 'benefit',
      icon: 'flame',
      max: 2,
      summary: 'Widens bomb blasts from 3x3 to 5x5 (7x7 at Lv 2).',
      detail: 'Expands every bomb explosion radius by +1 brick ring per level (5x5 at Lv 1, 7x7 at Lv 2) with stronger coin knockback.'
    },
    {
      id: 'implosion',
      name: 'Implosions',
      category: 'pierce',
      risk: 'benefit',
      icon: 'magnet',
      max: 2,
      summary: 'Explosions pull coins inward instead of scattering them.',
      detail: 'Reverses bomb blast force so coins get pulled tightly inward. At Lv 2+, also expands explosion radius by +1 ring per extra level.'
    },
    {
      id: 'instantblast',
      name: 'Instant explosion',
      category: 'pierce',
      risk: 'benefit',
      icon: 'bolt',
      max: 1,
      summary: 'Bomb explosions detonate adjacent bombs and bricks instantly.',
      detail: 'Removes the short chain-reaction delay so linked bombs and nearby bricks detonate in the exact same frame.'
    },
    {
      id: 'lightning',
      name: 'Chain shock',
      category: 'pierce',
      risk: 'benefit',
      icon: 'bolt',
      max: 3,
      summary: 'Every 3rd break zaps 1 adjacent brick (2 at Lv 2, every 2nd at Lv 3).',
      detail: 'Every 3rd direct brick break zaps 1 adjacent brick within 1.6 cells for 1 damage. Lv 2 zaps 2 adjacent bricks; Lv 3 triggers every 2nd break.'
    },
    {
      id: 'laserpaddle',
      name: 'Side lasers',
      category: 'pierce',
      risk: 'benefit',
      icon: 'arrowup',
      max: 3,
      summary: 'Moving the paddle charges a laser bolt (1.9s cooldown).',
      detail: 'Sliding the paddle charges a vertical laser (1 dmg). Fires 1 center bolt at Lv 1 (1.9s), twin edge bolts at Lv 2 (1.55s), and faster twin bolts at Lv 3 (1.25s).'
    },
    {
      id: 'shockwave',
      name: 'Shockwave',
      category: 'pierce',
      risk: 'benefit',
      icon: 'sparkles',
      max: 3,
      summary: 'Every 16 bricks broken emits a compact damaging pulse.',
      detail: 'Every 16 breaks (14 at Lv 2, 12 at Lv 3) emits a tight pulse dealing 1 damage to nearby bricks. Lv 2+ also nudges nearby coins toward your paddle.'
    }
  ];

  Object.assign(BZ, { PIERCE_UPGRADES });
})();

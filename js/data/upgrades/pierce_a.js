/* Pierce, bomb, and damage upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const PIERCE_UPGRADES = [
    {
      id: 'piercing',
      name: 'Piercing',
      category: 'pierce',
      risk: 'benefit',
      icon: 'pierce',
      max: 3,
      summary: 'Ball passes through 2 bricks per level after a paddle hit.',
      detail: 'Ball goes through 2 bricks per level without bouncing. Recharges on each paddle hit.'
    },
    {
      id: 'colorpierce',
      name: 'Color pierce',
      category: 'pierce',
      risk: 'benefit',
      icon: 'palette',
      max: 4,
      summary: 'Ball passes through 3 same-color bricks per level.',
      detail: 'Ball goes through 3 bricks matching its color per level without bouncing. Recharges on each paddle hit.'
    },
    {
      id: 'sweetspot',
      name: 'Sweet spot',
      category: 'pierce',
      risk: 'benefit',
      icon: 'target',
      max: 3,
      summary: 'Above your paddle: +1 damage and 2 pass-through hits.',
      detail: 'Bricks directly above your paddle take +1 damage per level. Ball can pass through 2 killed bricks per level each volley.'
    },
    {
      id: 'topslam',
      name: 'Top slam',
      category: 'pierce',
      risk: 'benefit',
      icon: 'arrowdown',
      max: 3,
      summary: 'Hitting the top side of a brick deals +1 damage and speeds up the ball.',
      detail: 'Hitting the top side of a brick deals +1 damage per level and speeds the ball up slightly. Does not pass through.'
    },
    {
      id: 'wallreload',
      name: 'Wall reload',
      category: 'pierce',
      risk: 'benefit',
      icon: 'reroll',
      max: 1,
      summary: 'Wall bounces refill pass-through hits and add +1.',
      detail: 'Requires any pierce upgrade. Hitting or wrapping a wall refills pass-through hits and adds +1 bonus hit.'
    },
    {
      id: 'bombplanter',
      name: 'Bomb planter',
      category: 'power',
      risk: 'risky',
      icon: 'bomb',
      max: 7,
      summary: 'First brick broken after a paddle hit turns into a bomb.',
      detail: 'Breaks the brick normally, then leaves a bomb in its spot (1 per level after each paddle hit).'
    },
    {
      id: 'bombsquad',
      name: 'Bomb squad',
      category: 'power',
      risk: 'benefit',
      icon: 'shield',
      max: 1,
      summary: 'Breaking a brick next to a bomb turns it normal.',
      detail: 'Turns 1 touching bomb (per level) into a normal brick when you break a brick beside it. Helps Pacifist.'
    },
    {
      id: 'blastradius',
      name: 'Blast radius',
      category: 'power',
      risk: 'benefit',
      icon: 'flame',
      max: 1,
      summary: 'Bomb blasts grow from 3x3 to 5x5 (+1 ring per level).',
      detail: 'Makes bomb blasts bigger (5x5 at Lv 1, 7x7 at Lv 2 via Overclock) and pushes coins harder.'
    },
    {
      id: 'vacuumblast',
      name: 'Vacuum blast',
      category: 'power',
      risk: 'benefit',
      icon: 'magnet',
      max: 1,
      summary: 'Bomb blasts pull coins inward instead of pushing.',
      detail: 'Reverses bomb blast force so coins get pulled in. Extra levels via Overclock also widen blasts.'
    },
    {
      id: 'chainflash',
      name: 'Chain flash',
      category: 'power',
      risk: 'benefit',
      icon: 'bolt',
      max: 1,
      summary: 'Bombs set off nearby bombs and bricks right away.',
      detail: 'Removes the short chain delay so bombs and bricks in a blast break on the same frame.'
    },
    {
      id: 'chainshock',
      name: 'Chain shock',
      category: 'power',
      risk: 'benefit',
      icon: 'bolt',
      max: 2,
      summary: 'Every 4th break zaps 1 neighbor for 1 damage.',
      detail: 'Every 4th direct brick break (3rd at Lv 2) zaps 1 touching brick for 1 damage.'
    },
    {
      id: 'sidelasers',
      name: 'Side lasers',
      category: 'power',
      risk: 'benefit',
      icon: 'arrowup',
      max: 2,
      summary: 'Moving the paddle charges an upward laser.',
      detail: 'Sliding the paddle fires a 1-damage laser upward. Lv 1: 1 center bolt (2.4s cooldown). Lv 2: 2 edge bolts (2.0s).'
    },
    {
      id: 'shockwave',
      name: 'Shockwave',
      category: 'power',
      risk: 'benefit',
      icon: 'sparkles',
      max: 2,
      summary: 'Every 20 breaks sends out a 1-damage pulse.',
      detail: 'Every 20 breaks (16 at Lv 2) damages nearby bricks for 1 HP. Lv 2 also nudges coins toward your paddle.'
    }
  ];

  Object.assign(BZ, { PIERCE_UPGRADES });
})();

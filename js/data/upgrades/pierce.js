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
      summary: 'Ball pierces 2 bricks per stack after a paddle bounce.',
      detail: 'Passes straight through bricks without bouncing until its pierce charge runs out.'
    },
    {
      id: 'piercecolor',
      name: 'Color pierce',
      category: 'pierce',
      risk: 'benefit',
      icon: 'palette',
      max: 3,
      summary: 'Ball pierces bricks matching its current color.',
      detail: 'Goes through same-color blocks up to 3 per stack before rebounding.'
    },
    {
      id: 'opportunity',
      name: 'Opportunity window',
      category: 'pierce',
      risk: 'benefit',
      icon: 'target',
      max: 3,
      summary: 'Bricks directly above the paddle break more easily.',
      detail: 'Adds +1 damage and pierce to bricks aligned above your paddle.'
    },
    {
      id: 'piercetop',
      name: 'Pierce top',
      category: 'pierce',
      risk: 'benefit',
      icon: 'arrowdown',
      max: 3,
      summary: 'Bricks take +1 damage when hit from above.',
      detail: 'Top hits punch through bricks harder and add a slight speed kick.'
    },
    {
      id: 'refill',
      name: 'Refill',
      category: 'pierce',
      risk: 'benefit',
      icon: 'reroll',
      max: 2,
      summary: 'Wall bounces recharge pierce and add +1 pierce.',
      detail: 'Every wall hit or wrap restores your pierce charge immediately.'
    },
    {
      id: 'sapper',
      name: 'Sapper',
      category: 'pierce',
      risk: 'risky',
      icon: 'bomb',
      max: 2,
      summary: 'First brick hit after a paddle bounce becomes a bomb.',
      detail: 'Plants explosive bricks into the grid that detonate on the next hit.'
    },
    {
      id: 'ottawa',
      name: 'Ottawa treaty',
      category: 'pierce',
      risk: 'benefit',
      icon: 'shield',
      max: 2,
      summary: 'Breaking a brick next to a bomb disarms it into a normal brick.',
      detail: 'Helpful when you want to avoid explosions, especially with Zen.'
    },
    {
      id: 'kaboom',
      name: 'Kaboom',
      category: 'pierce',
      risk: 'benefit',
      icon: 'flame',
      max: 2,
      summary: 'Explosions clear a 5x5 square instead of 3x3.',
      detail: 'Wider blast radius and stronger knockback on nearby coins.'
    },
    {
      id: 'implosion',
      name: 'Implosions',
      category: 'pierce',
      risk: 'benefit',
      icon: 'magnet',
      max: 2,
      summary: 'Explosions pull coins inward instead of scattering them.',
      detail: 'Gathers coins into tight groups right after a bomb goes off.'
    },
    {
      id: 'instantblast',
      name: 'Instant explosion',
      category: 'pierce',
      risk: 'benefit',
      icon: 'bolt',
      max: 1,
      summary: 'Explosions break nearby bricks and bombs immediately.',
      detail: 'Removes the short chain-reaction delay between adjacent bombs.'
    },
    {
      id: 'lightning',
      name: 'Chain shock',
      category: 'pierce',
      risk: 'benefit',
      icon: 'bolt',
      max: 3,
      summary: 'Breaking a brick damages 1 nearby brick per stack.',
      detail: 'Sends a quick jump of damage to an adjacent brick on every break.'
    },
    {
      id: 'laserpaddle',
      name: 'Side lasers',
      category: 'pierce',
      risk: 'benefit',
      icon: 'arrowup',
      max: 3,
      summary: 'Moving the paddle charges shots from its left and right edges.',
      detail: 'Sliding side to side fires small vertical shots that chip bricks overhead.'
    },
    {
      id: 'shockwave',
      name: 'Shockwave',
      category: 'pierce',
      risk: 'benefit',
      icon: 'sparkles',
      max: 3,
      summary: 'Every 12 bricks broken sends out a ring that hits nearby bricks.',
      detail: 'Damages bricks around the 12th break and nudges coins downward.'
    }
  ];

  Object.assign(BZ, { PIERCE_UPGRADES });
})();

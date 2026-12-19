/* Additional pierce, blast, and offensive upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const PIERCE_PLUS_UPGRADES = [
    {
      id: 'pierceleft',
      name: 'Left edge',
      category: 'pierce',
      risk: 'benefit',
      icon: 'arrowright',
      max: 3,
      summary: 'Hits on a brick left face deal +1 damage and pierce.',
      detail: 'Strikes landing on the left side of a brick deal +1 bonus damage per stack and let the ball carry straight through.'
    },
    {
      id: 'pierceright',
      name: 'Right edge',
      category: 'pierce',
      risk: 'benefit',
      icon: 'arrowleft',
      max: 3,
      summary: 'Hits on a brick right face deal +1 damage and pierce.',
      detail: 'Strikes landing on the right side of a brick deal +1 bonus damage per stack and let the ball carry straight through.'
    },
    {
      id: 'aftershock',
      name: 'Aftershock',
      category: 'pierce',
      risk: 'benefit',
      icon: 'sparkles',
      max: 3,
      summary: 'Explosions trigger a smaller secondary shockwave 0.45s later.',
      detail: 'Every bomb blast leaves an unstable pulse that bursts again 0.45s later, damaging nearby bricks and nudging nearby coins.'
    },
    {
      id: 'splitter',
      name: 'Split shot',
      category: 'pierce',
      risk: 'benefit',
      icon: 'multiball',
      max: 2,
      starter: true,
      summary: 'First paddle bounce per stage splits the lead ball into two.',
      detail: 'Creates a fresh twin ball on your first paddle return each stage (twice per stage at Lv 2, respecting the ball cap).'
    },
    {
      id: 'mortar',
      name: 'Top mortar',
      category: 'pierce',
      risk: 'benefit',
      icon: 'arrowup',
      max: 3,
      summary: 'Every 5 paddle bounces fires a bolt at the highest brick row.',
      detail: 'Charges every paddle return (5 bounces at Lv 1, 4 at Lv 2, 3 at Lv 3) and launches a vertical bolt at a random brick in the top surviving row.'
    }
  ];

  Object.assign(BZ, { PIERCE_PLUS_UPGRADES });
})();

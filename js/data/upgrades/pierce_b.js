/* Extra pierce and blast upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const PIERCE_PLUS_UPGRADES = [
    {
      id: 'leftedge',
      name: 'Left edge',
      category: 'pierce',
      risk: 'benefit',
      icon: 'arrowright',
      max: 3,
      summary: 'Hitting the left side of a brick deals +1 damage and passes through.',
      detail: 'Hitting the left side of a brick deals +1 damage per level and goes straight through without bouncing.'
    },
    {
      id: 'rightedge',
      name: 'Right edge',
      category: 'pierce',
      risk: 'benefit',
      icon: 'arrowleft',
      max: 3,
      summary: 'Hitting the right side of a brick deals +1 damage and passes through.',
      detail: 'Hitting the right side of a brick deals +1 damage per level and goes straight through without bouncing.'
    },
    {
      id: 'aftershock',
      name: 'Aftershock',
      category: 'power',
      risk: 'benefit',
      icon: 'sparkles',
      max: 3,
      summary: 'Bombs burst again 0.45s later in a 72% radius ring.',
      detail: 'Each bomb triggers a second blast 0.45s later covering 72% of the original blast radius (1 damage, 2 at Lv 3) and pushes nearby coins.'
    },
    {
      id: 'splitshot',
      name: 'Split shot',
      category: 'core',
      risk: 'benefit',
      icon: 'multiball',
      max: 2,
      starter: true,
      summary: 'First paddle hit each stage splits the ball into two.',
      detail: 'Makes a copy of the ball on your first paddle hit each stage (first 2 hits at Lv 2).'
    },
    {
      id: 'topmortar',
      name: 'Top mortar',
      category: 'power',
      risk: 'benefit',
      icon: 'arrowup',
      max: 3,
      summary: 'Every 5 paddle hits fires a bolt at the top row.',
      detail: 'Every 5 paddle hits (4 at Lv 2, 3 at Lv 3) shoots a random brick in the highest row.'
    }
  ];

  Object.assign(BZ, { PIERCE_PLUS_UPGRADES });
})();

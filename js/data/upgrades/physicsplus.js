/* Extra ball and arena physics upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const PHYSICS_PLUS_UPGRADES = [
    {
      id: 'softtouch',
      name: 'Gentle bounce',
      category: 'physics',
      risk: 'risk',
      icon: 'paddle',
      max: 1,
      summary: 'Bricks outside your paddle column take no ball damage.',
      detail: 'Balls bounce harmlessly off normal bricks outside your paddle column (bombs still break).'
    },
    {
      id: 'topgravity',
      name: 'Heavy ceiling',
      category: 'physics',
      risk: 'risk',
      icon: 'arrowdown',
      max: 3,
      summary: 'Top wall hits give the ball downward gravity.',
      detail: 'After hitting the top wall, gravity pulls the ball down until your next paddle hit.'
    },
    {
      id: 'leftgravity',
      name: 'Air anchor',
      category: 'physics',
      risk: 'risk',
      icon: 'wind',
      max: 3,
      summary: 'Left wall hits give the ball downward gravity.',
      detail: 'After hitting the left wall, gravity pulls the ball down until your next paddle hit.'
    },
    {
      id: 'sidemargin',
      name: 'Side gutter',
      category: 'physics',
      risk: 'risk',
      icon: 'layers',
      max: 2,
      summary: 'Moves side walls inward by 6% per stack.',
      detail: 'Pulls both left and right bounce walls inward by 6% per stack.'
    },
    {
      id: 'gravitywell',
      name: 'Core pull',
      category: 'physics',
      risk: 'benefit',
      icon: 'orbit',
      max: 3,
      summary: 'Pulls balls gently toward the center.',
      detail: 'Curves stray balls back toward the middle of the playfield.'
    },
    {
      id: 'slingshot',
      name: 'Edge boost',
      category: 'physics',
      risk: 'benefit',
      icon: 'bolt',
      max: 2,
      summary: 'Outer 20% paddle hits boost ball speed by +15%.',
      detail: 'Hitting near either tip of your paddle boosts ball speed by +15% per stack.'
    }
  ];

  Object.assign(BZ, { PHYSICS_PLUS_UPGRADES });
})();

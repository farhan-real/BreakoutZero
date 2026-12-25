/* Extra ball and arena physics upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const PHYSICS_PLUS_UPGRADES = [
    {
      id: 'gentlebounce',
      name: 'Gentle bounce',
      category: 'physics',
      risk: 'risk',
      icon: 'paddle',
      max: 1,
      summary: 'Bricks outside your paddle width take no ball damage.',
      detail: 'Balls bounce harmlessly off normal bricks not directly above your paddle width (bombs still break).'
    },
    {
      id: 'topgravity',
      name: 'Top gravity',
      category: 'physics',
      risk: 'risk',
      icon: 'arrowdown',
      max: 3,
      summary: 'Top wall hits give the ball downward gravity.',
      detail: 'After hitting the top wall, gravity pulls the ball down until your next paddle hit.'
    },
    {
      id: 'leftgravity',
      name: 'Left gravity',
      category: 'physics',
      risk: 'risk',
      icon: 'wind',
      max: 3,
      summary: 'Left wall hits give the ball downward gravity.',
      detail: 'After hitting the left wall, gravity pulls the ball down until your next paddle hit.'
    },
    {
      id: 'sidegutter',
      name: 'Side gutter',
      category: 'physics',
      risk: 'risk',
      icon: 'layers',
      max: 2,
      summary: 'Moves side walls inward by 6% per level.',
      detail: 'Pulls both left and right bounce walls inward by 6% per level.'
    },
    {
      id: 'corepull',
      name: 'Core pull',
      category: 'physics',
      risk: 'benefit',
      icon: 'orbit',
      max: 3,
      summary: 'Pulls balls gently toward the center of the brick area.',
      detail: 'Curves stray balls back toward the middle of the brick area.'
    },
    {
      id: 'edgeboost',
      name: 'Edge boost',
      category: 'physics',
      risk: 'benefit',
      icon: 'bolt',
      max: 2,
      summary: 'Outer 20% paddle hits boost ball speed by +15%.',
      detail: 'Hitting near either tip of your paddle boosts ball speed by +15% per level.'
    }
  ];

  Object.assign(BZ, { PHYSICS_PLUS_UPGRADES });
})();

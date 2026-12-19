/* Additional ball physics and arena geometry upgrades */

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
      summary: 'Ball bounces harmlessly off bricks outside the paddle column.',
      detail: 'Only bricks directly aligned above your paddle take damage from ball hits. Pairs cleanly with Spotlight and Sweet spot.'
    },
    {
      id: 'topgravity',
      name: 'Heavy ceiling',
      category: 'physics',
      risk: 'risk',
      icon: 'arrowdown',
      max: 3,
      summary: 'Touching the top wall gives balls downward gravity.',
      detail: 'Balls that bounce off the top rail arc heavily downward until returning to your paddle. Higher levels strengthen the curve.'
    },
    {
      id: 'leftgravity',
      name: 'Air anchor',
      category: 'physics',
      risk: 'risk',
      icon: 'wind',
      max: 3,
      summary: 'Touching the left wall gives balls downward gravity.',
      detail: 'A bank off the left rail activates downward pull on that ball until your next paddle bounce, opening steep drop shots.'
    },
    {
      id: 'sidemargin',
      name: 'Side gutter',
      category: 'physics',
      risk: 'risk',
      icon: 'layers',
      max: 2,
      summary: 'Narrows side wall bounds inward by 6% per stack.',
      detail: 'Pulls active left and right bounce walls inward slightly so rallies stay tighter around the center of the playfield.'
    },
    {
      id: 'gravitywell',
      name: 'Core pull',
      category: 'physics',
      risk: 'benefit',
      icon: 'orbit',
      max: 3,
      summary: 'Gentle gravity curves balls toward the brick field center.',
      detail: 'Creates a soft pull centered inside the upper half of the arena so stray shots bend back toward remaining clusters.'
    },
    {
      id: 'slingshot',
      name: 'Edge boost',
      category: 'physics',
      risk: 'benefit',
      icon: 'bolt',
      max: 2,
      summary: 'Outer 20% paddle hits boost ball speed and lateral spin.',
      detail: 'Catching the ball on either paddle tip sends it rocketing upward with extra speed (+15% per stack) and sharper angle.'
    }
  ];

  Object.assign(BZ, { PHYSICS_PLUS_UPGRADES });
})();

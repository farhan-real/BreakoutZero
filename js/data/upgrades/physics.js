/* Ball and arena physics modifiers */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const PHYSICS_UPGRADES = [
    {
      id: 'telekinesis',
      name: 'Telekinesis',
      category: 'physics',
      risk: 'benefit',
      icon: 'orbit',
      max: 3,
      summary: 'Paddle position curves the ball while it moves up.',
      detail: 'Move the paddle left or right while the ball rises to steer it toward targets.'
    },
    {
      id: 'yoyo',
      name: 'Yo-yo',
      category: 'physics',
      risk: 'benefit',
      icon: 'magnet',
      max: 3,
      summary: 'Falling balls curve toward the paddle.',
      detail: 'Opposite of telekinesis: pulls descending balls gently back toward your paddle.'
    },
    {
      id: 'steering',
      name: 'Steering',
      category: 'physics',
      risk: 'benefit',
      icon: 'sliders',
      max: 3,
      summary: 'Balls turn when you move the paddle.',
      detail: 'Quick sideways paddle movements bend ball trajectories in mid-air.'
    },
    {
      id: 'concave',
      name: 'Concave paddle',
      category: 'physics',
      risk: 'benefit',
      icon: 'paddle',
      max: 3,
      summary: 'Tighter vertical bounce angles.',
      detail: 'Ball starts straighter and rebounds with less horizontal spread for tighter aim.'
    },
    {
      id: 'softlanding',
      name: 'Soft landing',
      category: 'physics',
      risk: 'benefit',
      icon: 'shield',
      max: 3,
      summary: 'Paddle slows approaching balls right before contact.',
      detail: 'Cushions fast balls near the bottom so they are easier to return.'
    },
    {
      id: 'groupproject',
      name: 'Group project',
      category: 'physics',
      risk: 'benefit',
      icon: 'multiball',
      max: 2,
      summary: 'Far-apart balls attract each other.',
      detail: 'Keeps multiball volleys closer together so you can catch them in one spot.'
    },
    {
      id: 'personalspace',
      name: 'Personal space',
      category: 'physics',
      risk: 'benefit',
      icon: 'orbit',
      max: 2,
      summary: 'Close balls push each other away.',
      detail: 'Spreads multiple balls across wider sections of the grid.'
    },
    {
      id: 'brickmagnet',
      name: 'Bricks attract balls',
      category: 'physics',
      risk: 'benefit',
      icon: 'target',
      max: 3,
      summary: 'Balls curve toward nearby bricks after each paddle bounce.',
      detail: 'Pulls the ball gently toward the first 3 bricks per stack so stragglers are easier to hit.'
    },
    {
      id: 'shocks',
      name: 'Shocks',
      category: 'physics',
      risk: 'risky',
      icon: 'bolt',
      max: 2,
      summary: 'Balls explode when they collide with each other.',
      detail: 'Colliding balls swap velocity and trigger a small blast around the impact.'
    },
    {
      id: 'wrapwalls',
      name: 'Wrap sides',
      category: 'physics',
      risk: 'benefit',
      icon: 'reroll',
      max: 2,
      summary: 'Left and right walls warp the ball to the opposite side.',
      detail: 'Level 1 wraps balls across the side walls. Level 2 wraps coins as well.'
    },
    {
      id: 'wraptop',
      name: 'Wrap up',
      category: 'physics',
      risk: 'benefit',
      icon: 'arrowdown',
      max: 2,
      summary: 'Hitting the top teleports the ball just above the paddle.',
      detail: 'Does not count as a paddle bounce, keeping Hit streak alive.'
    },
    {
      id: 'wind',
      name: 'Wind',
      category: 'physics',
      risk: 'risky',
      icon: 'wind',
      max: 3,
      summary: 'Paddle position blows wind left or right across balls and coins.',
      detail: 'Stay on the left to blow left, or right to blow right.'
    },
    {
      id: 'roundbricks',
      name: 'Round bricks',
      category: 'physics',
      risk: 'risky',
      icon: 'target',
      max: 1,
      summary: 'Bricks become circles with angled bounces.',
      detail: 'Turns the grid into circular bumpers for unpredictable ricochets and extra coin bounces.'
    },
    {
      id: 'superhot',
      name: 'Superhot',
      category: 'physics',
      risk: 'risky',
      icon: 'clock',
      max: 1,
      summary: 'Time slows down when the paddle stops moving.',
      detail: 'Stop the paddle to slow the board to 18% speed and plan your next move.'
    },
    {
      id: 'orbitball',
      name: 'Paddle helper',
      category: 'physics',
      risk: 'benefit',
      icon: 'orbit',
      max: 3,
      summary: 'A small orbiter circles the paddle and catches nearby coins.',
      detail: 'Each stack adds one helper orbiting your paddle.'
    }
  ];

  Object.assign(BZ, { PHYSICS_UPGRADES });
})();

/* Extra ball bounce and wall physics upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const PHYSICS_XTRA_UPGRADES = [
    {
      id: 'rightgravity',
      name: 'Right anchor',
      category: 'physics',
      risk: 'risk',
      icon: 'wind',
      max: 3,
      summary: 'Right wall hits give the ball downward gravity.',
      detail: 'After hitting the right wall, gravity pulls the ball down until your next paddle hit.'
    },
    {
      id: 'rubberwalls',
      name: 'Turbo walls',
      category: 'physics',
      risk: 'benefit',
      icon: 'bolt',
      max: 3,
      summary: 'Wall bounces add +12% ball speed per stack.',
      detail: 'Raises ball speed by +12% per stack after hitting a side or top wall (up to the speed cap).'
    },
    {
      id: 'bumperpaddle',
      name: 'Paddle kick',
      category: 'physics',
      risk: 'benefit',
      icon: 'paddle',
      max: 3,
      summary: 'Moving paddle adds sideways speed on bounce.',
      detail: 'Sliding your paddle during a hit pushes the ball harder left or right.'
    },
    {
      id: 'floatzone',
      name: 'Upper drift',
      category: 'physics',
      risk: 'benefit',
      icon: 'eye',
      max: 3,
      summary: 'Slows rising balls near the top.',
      detail: 'Reduces upward ball speed near the ceiling so balls stay longer in upper rows.'
    },
    {
      id: 'repelcorners',
      name: 'Corner kick',
      category: 'physics',
      risk: 'benefit',
      icon: 'arrowdown',
      max: 2,
      summary: 'Pushes balls steeper down out of top corners.',
      detail: 'Top wall hits near either side push the ball downward harder.'
    },
    {
      id: 'splitangle',
      name: 'Wide spread',
      category: 'physics',
      risk: 'benefit',
      icon: 'multiball',
      max: 3,
      summary: 'Split shot balls fan out at a wider angle.',
      detail: 'Requires Multi ball or Split shot. Makes split balls launch farther apart.'
    }
  ];

  Object.assign(BZ, { PHYSICS_XTRA_UPGRADES });
})();

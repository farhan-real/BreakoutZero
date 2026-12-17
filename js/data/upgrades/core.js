/* Helper upgrades that work well in almost any run */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const CORE_UPGRADES = [
    {
      id: 'biggerpaddle',
      name: 'Bigger paddle',
      category: 'core',
      risk: 'benefit',
      icon: 'paddle',
      max: 4,
      summary: 'Wider paddle for catching coins and aiming.',
      detail: 'Widens your paddle so catching balls and coins is easier, with finer bounce angle control.'
    },
    {
      id: 'biggerball',
      name: 'Bigger ball',
      category: 'core',
      risk: 'benefit',
      icon: 'target',
      max: 4,
      summary: 'Increases ball diameter.',
      detail: 'A larger ball clips neighboring bricks more easily and sweeps narrow gaps.'
    },
    {
      id: 'slowball',
      name: 'Slower ball',
      category: 'core',
      risk: 'benefit',
      icon: 'clock',
      max: 4,
      summary: 'Ball moves and accelerates more slowly.',
      detail: 'Reduces base ball speed and slows down speed buildup over long rallies.'
    },
    {
      id: 'extralife',
      name: 'Extra life',
      category: 'core',
      risk: 'benefit',
      icon: 'heart',
      max: 3,
      summary: 'Saves your last ball if it drops.',
      detail: 'Bounces your final ball back up from the floor once per stack. Extra lives show as lines under the paddle.'
    },
    {
      id: 'multiball',
      name: 'Multi ball',
      category: 'core',
      risk: 'benefit',
      icon: 'multiball',
      max: 4,
      summary: 'Start every level with an extra ball.',
      detail: 'Clears levels faster and lets you lose spare balls without ending the run.'
    },
    {
      id: 'coinmagnet',
      name: 'Coins magnet',
      category: 'core',
      risk: 'benefit',
      icon: 'magnet',
      max: 4,
      summary: 'Paddle attracts nearby coins.',
      detail: 'Pulls falling coins toward your paddle. Effect gets stronger the closer coins get.'
    },
    {
      id: 'buoy',
      name: 'Buoy',
      category: 'core',
      risk: 'benefit',
      icon: 'shield',
      max: 3,
      summary: 'Coins float on the bottom line for 2.5s per stack.',
      detail: 'Instead of dropping off immediately, coins bob along the bottom edge so you can sweep them up.'
    },
    {
      id: 'viscosity',
      name: 'Viscosity',
      category: 'core',
      risk: 'benefit',
      icon: 'wind',
      max: 4,
      summary: 'Slower coin fall.',
      detail: 'Applies air drag to coins so fast showers and explosions are much easier to catch.'
    },
    {
      id: 'cleanup',
      name: 'Easy cleanup',
      category: 'core',
      risk: 'benefit',
      icon: 'sparkles',
      max: 3,
      summary: 'The last brick(s) self-destruct.',
      detail: 'When only a few bricks remain, they break automatically so you do not have to chase stragglers.'
    },
    {
      id: 'extrachoice',
      name: 'Extra choice',
      category: 'core',
      risk: 'benefit',
      icon: 'plus',
      max: 4,
      summary: 'One more upgrade option after each level.',
      detail: 'Adds one more option to the upgrade picker without changing how many you can take.'
    },
    {
      id: 'morelevels',
      name: '5 min more',
      category: 'core',
      risk: 'benefit',
      icon: 'layers',
      max: 5,
      summary: 'Adds 1 more level to the run.',
      detail: 'Extends the default 7-level run by one stage per stack for more upgrades and higher scores.'
    },
    {
      id: 'limitless',
      name: 'Limitless',
      category: 'core',
      risk: 'benefit',
      icon: 'crown',
      max: 1,
      summary: 'Raises every upgrade max level by 1.',
      detail: 'Also raises its own cap by 1, letting you pick it again.'
    },
    {
      id: 'clairvoyant',
      name: 'Clairvoyant',
      category: 'core',
      risk: 'benefit',
      icon: 'eye',
      max: 3,
      summary: 'See upcoming levels, brick HP, and ball direction.',
      detail: 'Level 1 previews upcoming stages, level 2 displays brick HP, level 3 shows launch aim line.'
    },
    {
      id: 'forgiving',
      name: 'Forgiving',
      category: 'core',
      risk: 'benefit',
      icon: 'check',
      max: 3,
      summary: 'First missed shot(s) in a level are ignored.',
      detail: 'Keeps you eligible for the gold accuracy medal even if you miss once.'
    },
    {
      id: 'rerollstock',
      name: 'Extra rerolls',
      category: 'core',
      risk: 'benefit',
      icon: 'reroll',
      max: 3,
      summary: 'Gain +2 rerolls after every level.',
      detail: 'Lets you refresh the upgrade choices if none of the current options fit your run.'
    },
    {
      id: 'cornershot',
      name: 'Corner shot',
      category: 'core',
      risk: 'benefit',
      icon: 'arrowright',
      max: 3,
      summary: 'Paddle can move past the left and right walls.',
      detail: 'Makes sharp corner shots easier by letting the paddle overlap the borders.'
    }
  ];

  Object.assign(BZ, { CORE_UPGRADES });
})();

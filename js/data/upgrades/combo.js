/* Combo upgrades that grow coins per brick and add a reset rule */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const COMBO_UPGRADES = [
    {
      id: 'compound',
      name: 'Compound interest',
      category: 'combo',
      risk: 'challenge',
      icon: 'coin',
      max: 3,
      starter: true,
      summary: '+1 combo per brick broken. Resets if you miss a coin.',
      detail: 'Every brick raises your combo and drops more coins. Missing any coin resets the combo.'
    },
    {
      id: 'hitstreak',
      name: 'Hit streak',
      category: 'combo',
      risk: 'challenge',
      icon: 'flame',
      max: 3,
      starter: true,
      summary: '+1 combo per brick broken. Resets on paddle bounce.',
      detail: 'Rewards sending the ball above the bricks to break long chains before it returns.'
    },
    {
      id: 'skylava',
      name: 'Sky is the limit',
      category: 'combo',
      risk: 'challenge',
      icon: 'arrowup',
      max: 3,
      starter: true,
      summary: '+1 combo per brick broken. Resets if ball hits top.',
      detail: 'Break bricks without letting the ball touch the ceiling.'
    },
    {
      id: 'leftlava',
      name: 'Avoid left side',
      category: 'combo',
      risk: 'challenge',
      icon: 'arrowleft',
      max: 3,
      starter: true,
      summary: '+1 combo per brick broken. Resets on left wall hit.',
      detail: 'Keep the ball off the left wall to keep your combo climbing.'
    },
    {
      id: 'rightlava',
      name: 'Avoid right side',
      category: 'combo',
      risk: 'challenge',
      icon: 'arrowright',
      max: 3,
      starter: true,
      summary: '+1 combo per brick broken. Resets on right wall hit.',
      detail: 'Keep the ball off the right wall to keep your combo climbing.'
    },
    {
      id: 'topdown',
      name: 'Top down',
      category: 'combo',
      risk: 'challenge',
      icon: 'arrowdown',
      max: 3,
      starter: true,
      summary: 'More coins if you avoid the lowest row of bricks.',
      detail: 'Touching the lowest row resets the combo. Breaking any brick above it adds the lowest row count to combo.'
    },
    {
      id: 'addiction',
      name: 'Addiction',
      category: 'combo',
      risk: 'challenge',
      icon: 'bolt',
      max: 3,
      starter: true,
      summary: '+1 combo per brick broken. Resets after 3s without breaking.',
      detail: 'Keep breaking bricks steadily. Countdown starts after your first break.'
    },
    {
      id: 'asceticism',
      name: 'Asceticism',
      category: 'combo',
      risk: 'challenge',
      icon: 'ban',
      max: 3,
      starter: true,
      summary: '+3 combo per brick broken, -1 combo per coin caught.',
      detail: 'Hold coins up on bricks or in the air while your combo climbs, then catch them.'
    },
    {
      id: 'hotstart',
      name: 'Hot start',
      category: 'combo',
      risk: 'challenge',
      icon: 'clock',
      max: 4,
      starter: true,
      summary: 'Start every level with +25 combo, decreasing by 1 per second.',
      detail: 'Clear levels fast to cash in while the starting combo is still high.'
    },
    {
      id: 'babysteps',
      name: 'Baby steps',
      category: 'combo',
      risk: 'challenge',
      icon: 'target',
      max: 3,
      starter: true,
      summary: '+2 combo per brick. Resets if ball breaks over 3 bricks per bounce.',
      detail: 'Rewards controlled single hits instead of wide chains.'
    },
    {
      id: 'pickyeater',
      name: 'Picky eater',
      category: 'combo',
      risk: 'challenge',
      icon: 'palette',
      max: 3,
      starter: true,
      summary: 'More coins if you break bricks matching the ball color.',
      detail: 'Breaking a matching color adds (colors on screen - 1) to combo. Breaking another color resets it.'
    },
    {
      id: 'aura',
      name: 'Aura',
      category: 'combo',
      risk: 'challenge',
      icon: 'paddle',
      max: 3,
      starter: true,
      summary: '+1 combo per brick broken directly above the paddle.',
      detail: 'Keep your paddle positioned beneath every brick the ball breaks, or the combo resets.'
    },
    {
      id: 'threecushion',
      name: 'Three cushion',
      category: 'combo',
      risk: 'challenge',
      icon: 'reroll',
      max: 3,
      starter: true,
      summary: 'More coins for bank shots off walls before hitting bricks.',
      detail: '+1 combo per wall bounce before a brick hit (up to 3 per stack). Direct hits reset the combo.'
    },
    {
      id: 'righthanded',
      name: 'Right handed',
      category: 'combo',
      risk: 'challenge',
      icon: 'pierce',
      max: 3,
      starter: true,
      summary: '+1 combo per brick. Resets if you hit a brick from its left side.',
      detail: 'Only break bricks from their right, top, or bottom faces.'
    },
    {
      id: 'lefthanded',
      name: 'Left handed',
      category: 'combo',
      risk: 'challenge',
      icon: 'pierce',
      max: 3,
      starter: true,
      summary: '+1 combo per brick. Resets if you hit a brick from its right side.',
      detail: 'Only break bricks from their left, top, or bottom faces.'
    },
    {
      id: 'zen',
      name: 'Zen',
      category: 'combo',
      risk: 'challenge',
      icon: 'sparkles',
      max: 3,
      starter: true,
      summary: '+1 combo every 3 seconds. Resets if any bomb explodes.',
      detail: 'Avoid triggering bombs while letting your combo build steadily.'
    },
    {
      id: 'passiveincome',
      name: 'Passive income',
      category: 'combo',
      risk: 'challenge',
      icon: 'lock',
      max: 3,
      starter: true,
      summary: '+2 combo per brick, but a moving paddle cannot catch coins.',
      detail: 'Stop moving the paddle right before coins arrive so it becomes solid again.'
    }
  ];

  Object.assign(BZ, { COMBO_UPGRADES });
})();

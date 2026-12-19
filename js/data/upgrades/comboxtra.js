/* Extra combo rule and precision upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const COMBO_XTRA_UPGRADES = [
    {
      id: 'zigzag',
      name: 'Zig zag',
      category: 'combo',
      risk: 'risk',
      icon: 'mirrorx',
      max: 2,
      summary: 'Alternating left and right hits add +2 combo; 4 same-side resets.',
      detail: 'Alternating brick breaks between the left and right halves of the board adds +2 combo per stack. Four straight hits on one half resets combo.'
    },
    {
      id: 'centerline',
      name: 'Center stage',
      category: 'combo',
      risk: 'benefit',
      icon: 'target',
      max: 3,
      summary: 'Breaking bricks in the middle third grants +2 bonus combo.',
      detail: 'Channel shots straight up the core: any brick broken in the center column band grants +2 extra combo per stack.'
    },
    {
      id: 'bombhunter',
      name: 'Demolition',
      category: 'combo',
      risk: 'benefit',
      icon: 'bomb',
      max: 3,
      summary: 'Breaking a brick adjacent to a live bomb grants +2 combo.',
      detail: 'Rewards daring clears around ordnance: shattering any brick touching a live bomb adds +2 bonus combo per stack.'
    },
    {
      id: 'colorchain',
      name: 'Color streak',
      category: 'combo',
      risk: 'benefit',
      icon: 'palette',
      max: 3,
      summary: 'Consecutive same-color breaks build an escalating bonus.',
      detail: 'Breaking matching colors back to back stacks bonus combo (+1, +2, +3 up to 3x stack). Switching colors resets the streak counter safely.'
    },
    {
      id: 'airtime',
      name: 'Hang time',
      category: 'combo',
      risk: 'benefit',
      icon: 'wind',
      max: 3,
      summary: 'Bricks broken after 2s+ airborne grant +3 bonus combo.',
      detail: 'Keep the ball trapped high in the brick field: every brick shattered while a ball has been airborne over 2 seconds awards +3 combo per stack.'
    },
    {
      id: 'symmetry',
      name: 'Mirror bonus',
      category: 'combo',
      risk: 'benefit',
      icon: 'mirrory',
      max: 3,
      summary: '+1 combo when the horizontal mirror cell is already broken.',
      detail: 'Encourages symmetric clearing: whenever you break a brick whose opposite-side mirror cell is empty, gain +1 extra combo per stack.'
    }
  ];

  Object.assign(BZ, { COMBO_XTRA_UPGRADES });
})();

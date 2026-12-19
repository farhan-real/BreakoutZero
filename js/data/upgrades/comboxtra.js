/* More combo rule upgrades */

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
      detail: 'Any brick broken in the middle third of the board adds +2 extra combo per stack.'
    },
    {
      id: 'bombhunter',
      name: 'Demolition',
      category: 'combo',
      risk: 'benefit',
      icon: 'bomb',
      max: 3,
      summary: 'Breaking a brick adjacent to a live bomb grants +2 combo.',
      detail: 'Breaking any brick touching a live bomb adds +2 bonus combo per stack.'
    },
    {
      id: 'colorchain',
      name: 'Color streak',
      category: 'combo',
      risk: 'benefit',
      icon: 'palette',
      max: 3,
      summary: 'Consecutive same-color breaks build an escalating bonus.',
      detail: 'Breaking matching colors in a row stacks bonus combo (+1, +2, +3 up to 3x stack). Switching colors resets the streak counter.'
    },
    {
      id: 'airtime',
      name: 'Hang time',
      category: 'combo',
      risk: 'benefit',
      icon: 'wind',
      max: 3,
      summary: 'Bricks broken after 2s+ airborne grant +3 bonus combo.',
      detail: 'Every brick broken while a ball has been in the air for over 2 seconds adds +3 combo per stack.'
    },
    {
      id: 'symmetry',
      name: 'Mirror bonus',
      category: 'combo',
      risk: 'benefit',
      icon: 'mirrory',
      max: 3,
      summary: '+1 combo when the horizontal mirror cell is already broken.',
      detail: 'Whenever you break a brick whose opposite-side mirror cell is empty, you get +1 extra combo per stack.'
    }
  ];

  Object.assign(BZ, { COMBO_XTRA_UPGRADES });
})();

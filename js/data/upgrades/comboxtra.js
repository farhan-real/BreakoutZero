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
      summary: 'Switch left and right hits for +2 combo. 4 same-side resets.',
      detail: 'Alternating breaks between left and right halves adds +2 combo per stack. 4 straight hits on one half resets combo.'
    },
    {
      id: 'centerline',
      name: 'Center stage',
      category: 'combo',
      risk: 'benefit',
      icon: 'target',
      max: 3,
      summary: 'Breaks in the middle third add +2 combo.',
      detail: 'Every brick broken in the middle third of the board adds +2 combo per stack.'
    },
    {
      id: 'bombhunter',
      name: 'Demolition',
      category: 'combo',
      risk: 'benefit',
      icon: 'bomb',
      max: 3,
      summary: 'Breaking a brick touching a bomb adds +2 combo.',
      detail: 'Every break next to a live bomb (including corners) adds +2 combo per stack.'
    },
    {
      id: 'colorchain',
      name: 'Color streak',
      category: 'combo',
      risk: 'benefit',
      icon: 'palette',
      max: 3,
      summary: 'Same-color breaks in a row add growing combo.',
      detail: 'Adds +1, +2, +3... combo (up to 3 per stack) for consecutive matching colors. A new color resets the streak.'
    },
    {
      id: 'airtime',
      name: 'Hang time',
      category: 'combo',
      risk: 'benefit',
      icon: 'wind',
      max: 3,
      summary: 'Breaks after 2s+ in the air add +3 combo.',
      detail: 'Adds +3 combo per stack when a ball breaks a brick after 2s+ since its last paddle hit.'
    },
    {
      id: 'symmetry',
      name: 'Mirror bonus',
      category: 'combo',
      risk: 'benefit',
      icon: 'mirrory',
      max: 3,
      summary: '+1 combo when the mirror spot is already empty.',
      detail: 'Adds +1 combo per stack if the opposite left/right brick cell is already broken.'
    }
  ];

  Object.assign(BZ, { COMBO_XTRA_UPGRADES });
})();

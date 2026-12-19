/* Extra ball trajectory, bounce, and wall physics upgrades */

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
      summary: 'Touching the right wall gives balls downward gravity.',
      detail: 'Mirrors Air anchor: banking off the right wall curves the ball heavily downward until returning to your paddle.'
    },
    {
      id: 'rubberwalls',
      name: 'Turbo walls',
      category: 'physics',
      risk: 'benefit',
      icon: 'bolt',
      max: 3,
      summary: 'Wall bounces briefly surge ball speed by +12% per stack.',
      detail: 'Energizes side and top banks for snappy high-angle returns across the upper brick field.'
    },
    {
      id: 'bumperpaddle',
      name: 'Paddle kick',
      category: 'physics',
      risk: 'benefit',
      icon: 'paddle',
      max: 3,
      summary: 'Moving paddle imparts extra horizontal kick on bounce.',
      detail: 'Lets you whip balls aggressively left or right by sliding cleanly into the bounce.'
    },
    {
      id: 'floatzone',
      name: 'Upper drift',
      category: 'physics',
      risk: 'benefit',
      icon: 'eye',
      max: 3,
      summary: 'Gently softens vertical speed near the top of the arena.',
      detail: 'Reduces upward momentum slightly inside the top band so balls linger longer between high brick rows.'
    },
    {
      id: 'repelcorners',
      name: 'Corner kick',
      category: 'physics',
      risk: 'benefit',
      icon: 'arrowdown',
      max: 2,
      summary: 'Nudges balls gently out of shallow upper corner traps.',
      detail: 'Automatically adds a crisp downward deflection if a ball lingers too flatly in the top-left or top-right corners.'
    },
    {
      id: 'splitangle',
      name: 'Wide spread',
      category: 'physics',
      risk: 'benefit',
      icon: 'multiball',
      max: 3,
      summary: 'Multi-ball splits fan out at wider distinct trajectories.',
      detail: 'Boosts angle separation on Split shot and launch spreads so multiple balls cover the entire board faster.'
    }
  ];

  Object.assign(BZ, { PHYSICS_XTRA_UPGRADES });
})();

/* Space and cosmic pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const SPACE_LEVELS = [
    {
      id: 'spcsaturn',
      name: 'Saturn',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        '.......cc',
        '...oooCC.',
        '..oooooC.',
        '.ooYYYoo.',
        '.oYYYYYo.',
        'CooYYYoo.',
        'CCooooo..',
        'cc.ooo...',
        '.........'
      ]
    },
    {
      id: 'spclunar',
      name: 'Moon',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        '..WWWWW..',
        '.WWddWWW.',
        'WWdddWWWW',
        'WWWWWWdWW',
        'WWWWWWddW',
        'WWdWWWWWW',
        '.WWddWWW.',
        '..WWWWW..',
        '.........'
      ]
    },
    {
      id: 'spccomet',
      name: 'Comet',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        '.......cc',
        '.....ccCC',
        '....cCCAA',
        '...CCAA..',
        '..CAA....',
        '.YWW.....',
        'YWWY.....',
        '.YY......',
        '.........'
      ]
    },
    {
      id: 'spcnebula',
      name: 'Galaxy',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        '..VVVV...',
        '.VP..PV..',
        'VP.CC.PV.',
        'V.CWWC.V.',
        'V.CWBC.V.',
        'V.CWWC.V.',
        '.VPCCPV..',
        '..VVVV...',
        '.........'
      ]
    },
    {
      id: 'spcstation',
      name: 'Satellite',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        'AA..W..AA',
        'AA..W..AA',
        'AA.SWS.AA',
        'AAWWBWWAA',
        'AA.SWS.AA',
        'AA..W..AA',
        'AA..W..AA',
        '.........',
        '.........'
      ]
    },
    {
      id: 'spcbinary',
      name: 'Twin Suns',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        '.OO......',
        'OYYO.....',
        'OYYO.....',
        '.OO...CC.',
        '.....CWWC',
        '.....CWWC',
        '......CC.',
        '.........',
        '.........'
      ]
    },
    {
      id: 'spcsaucer',
      name: 'UFO',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        '...CCC...',
        '..CcccC..',
        '.ddddddd.',
        'dGdYdGdYd',
        '.ddddddd.',
        '...M.M...',
        '..M...M..',
        '.M.....M.',
        '.........'
      ]
    },
    {
      id: 'spcvortex',
      name: 'Black Hole',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        '..OOOOO..',
        '.OYYYYYO.',
        'OYnnBnnYO',
        'OYnBBBnYO',
        'OYnBBBnYO',
        'OYnnBnnYO',
        '.OYYYYYO.',
        '..OOOOO..',
        '.........'
      ]
    }
  ];

  Object.assign(BZ, { SPACE_LEVELS });
})();

/* Symbol and emblem pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const SYMBOL_LEVELS = [
    {
      id: 'symheart',
      name: 'Heart',
      category: 'symbols',
      author: 'Breakout Zero',
      rows: [
        '...........',
        '.RRR...RRR.',
        'RKKKR.RKKKR',
        'RKWWKRKKKKR',
        'RKWWKKKKKKR',
        '.RKKKKKKKR.',
        '..RKKKKKR..',
        '...RKKKR...',
        '....RKR....',
        '.....R.....',
        '...........'
      ]
    },
    {
      id: 'symcrown',
      name: 'Crown',
      category: 'symbols',
      author: 'Breakout Zero',
      rows: [
        '.........',
        '.Y..Y..Y.',
        '.YY.Y.YY.',
        '.YYYYYYY.',
        '.YRYAYRY.',
        '.YYYYYYY.',
        '.OOOOOOO.',
        '.........',
        '.........'
      ]
    },
    {
      id: 'symbolt',
      name: 'Lightning',
      category: 'symbols',
      author: 'Breakout Zero',
      rows: [
        '.....YYY.',
        '....YYY..',
        '...YYY...',
        '..YYYYYY.',
        '.YYYYYYY.',
        '....YYY..',
        '...YYY...',
        '..YYY....',
        '.YY......'
      ]
    },
    {
      id: 'syminfinity',
      name: 'Infinity',
      category: 'symbols',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '..........',
        '.CCC..VVV.',
        'C...CV...V',
        'C....I...V',
        'C...CV...V',
        '.CCC..VVV.',
        '..........',
        '..........',
        '..........'
      ]
    },
    {
      id: 'symstar',
      name: 'Star',
      category: 'symbols',
      author: 'Breakout Zero',
      rows: [
        '....Y....',
        '....Y....',
        '..o.Y.o..',
        '...oYo...',
        'YYYYBYYYY',
        '...oYo...',
        '..o.Y.o..',
        '....Y....',
        '....Y....'
      ]
    },
    {
      id: 'symanchor',
      name: 'Anchor',
      category: 'symbols',
      author: 'Breakout Zero',
      rows: [
        '...AAA...',
        '...A.A...',
        '...AAA...',
        '.AAAAAAA.',
        '....A....',
        'A...A...A',
        'AA..A..AA',
        '.AAAAAAA.',
        '..AAAAA..'
      ]
    },
    {
      id: 'symclover',
      name: 'Clover',
      category: 'symbols',
      author: 'Breakout Zero',
      rows: [
        '..GG.GG..',
        '.GLLGLLG.',
        '.GLLGLLG.',
        '..GGGGG..',
        '.GLLGLLG.',
        '.GLLGLLG.',
        '..GGgGG..',
        '....g....',
        '...gg....'
      ]
    },
    {
      id: 'symhourglass',
      name: 'Hourglass',
      category: 'symbols',
      author: 'Breakout Zero',
      rows: [
        'WWWWWWWWW',
        '.WYYYYYW.',
        '..WYYYW..',
        '...WYW...',
        '....W....',
        '...WYW...',
        '..W.Y.W..',
        '.WYYYYYW.',
        'WWWWWWWWW'
      ]
    }
  ];

  Object.assign(BZ, { SYMBOL_LEVELS });
})();

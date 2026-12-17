/* Landscape and scenery pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const LANDSCAPE_LEVELS = [
    {
      id: 'lanpeaks',
      name: 'Mountains',
      category: 'landscapes',
      author: 'Breakout Zero',
      rows: [
        'OOOOOOYYOO',
        'OOOOOYYYYO',
        'pppppOYYOp',
        'pppWpppppW',
        'ppWWWpppWW',
        'pWWWWWpWWW',
        'VVVVVVVVVV',
        'UUUUUUUUUU',
        'TTTTTTTTTT',
        'AAAAAAAAAA'
      ]
    },
    {
      id: 'lancastle',
      name: 'Castle',
      category: 'landscapes',
      author: 'Breakout Zero',
      rows: [
        'd.d.d.d.d',
        'ddddddddd',
        'ddBdddBdd',
        'ddddddddd',
        'ddSdddSdd',
        'dddhhhddd',
        'dddhhhddd',
        'GGGhhhGGG',
        'GGGGGGGGG'
      ]
    },
    {
      id: 'lanlighthouse',
      name: 'Lighthouse',
      category: 'landscapes',
      author: 'Breakout Zero',
      rows: [
        '....Y....',
        '..YYWYY..',
        '....R....',
        '...WWW...',
        '...RRR...',
        '...WWW...',
        '..RRRRR..',
        'AAWWWWAAA',
        'UUUUUUUUU'
      ]
    },
    {
      id: 'lanpyramid',
      name: 'Pyramid',
      category: 'landscapes',
      author: 'Breakout Zero',
      rows: [
        '.......YY',
        '.......YY',
        '....e....',
        '...eee...',
        '..eeeee..',
        '.eeoeeoe.',
        'eeeoeeoee',
        'ooooooooo',
        'kkkkkkkkk'
      ]
    },
    {
      id: 'lansakura',
      name: 'Blossom Tree',
      category: 'landscapes',
      author: 'Breakout Zero',
      rows: [
        '..ppppp..',
        '.ppPPPpp.',
        'ppPPPPPpp',
        'ppPppPPpp',
        '.ppppppp.',
        '...hhh...',
        '....h....',
        '...hhh...',
        'GGhhhhhGG'
      ]
    },
    {
      id: 'lanvolcano',
      name: 'Volcano',
      category: 'landscapes',
      author: 'Breakout Zero',
      rows: [
        '...O.Y...',
        '..O.B.O..',
        '...ORO...',
        '..nRRRn..',
        '.nnOROnn.',
        '.nnnRnnn.',
        'nnnnnnnnn',
        'hhhhhhhhh',
        'kkkkkkkkk'
      ]
    },
    {
      id: 'lanaurora',
      name: 'Aurora',
      category: 'landscapes',
      author: 'Breakout Zero',
      rows: [
        '..MMMMM..',
        '.MMCCCMM.',
        'MMCCGCCMM',
        'MCC...CCM',
        'CC.....CC',
        'U.......U',
        'UU..g..UU',
        'UU.ggg.UU',
        'ggggggggg'
      ]
    },
    {
      id: 'lanisland',
      name: 'Island',
      category: 'landscapes',
      author: 'Breakout Zero',
      rows: [
        '...GGG...',
        '..GLLLG..',
        '....h....',
        '.GGGGGGG.',
        'GLLLLLLLG',
        '.hhhhhhh.',
        '..hhkhh..',
        '...hhh...',
        '....k....'
      ]
    }
  ];

  Object.assign(BZ, { LANDSCAPE_LEVELS });
})();

/* Open source operating system and distribution pixel-art logos */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const OPENSOURCE_OS_LEVELS = [
    {
      id: 'ostux',
      name: 'Linux Tux',
      category: 'opensource',
      author: 'Breakout Zero',
      rows: [
        '....nnnn....',
        '...nWWWWn...',
        '...nWnWWn...',
        '...noYYon...',
        '..nnWWWWnn..',
        '.nnWWWWWWnn.',
        '.nWWWWWnnWn.',
        '.nWWWWWWnn..',
        '..nnWWWWnn..',
        '.OOO.nn.OOO.',
        'OOOOO..OOOOO',
        '............'
      ]
    },
    {
      id: 'osdebian',
      name: 'Debian Swirl',
      category: 'opensource',
      author: 'Breakout Zero',
      rows: [
        '...RRRRRR...',
        '..RR....RR..',
        '.RR..RRR..R.',
        '.R..R...R.R.',
        'RR.R.RR..RR.',
        'RR.R..R..R..',
        '.R..RR..RR..',
        '.RR....RR...',
        '..RRRRR.....',
        '...RR.......',
        '....R.......',
        '............'
      ]
    },
    {
      id: 'osubuntu',
      name: 'Ubuntu Circle',
      category: 'opensource',
      author: 'Breakout Zero',
      rows: [
        '....O..O....',
        '..OOOOOOWW..',
        '.OO..O..OO..',
        '.O.OOOOO..O.',
        'WW.O...O.WW.',
        'WW.O...O.WW.',
        '.O.OOOOO..O.',
        '.OO..O..OO..',
        '..OOOOOOWW..',
        '....O..O....',
        '............',
        '............'
      ]
    },
    {
      id: 'osarch',
      name: 'Arch Peak',
      category: 'opensource',
      author: 'Breakout Zero',
      rows: [
        '.....CC.....',
        '....CCCC....',
        '....CCCC....',
        '...CCCCCC...',
        '...CCAAACC..',
        '..CCAAAAAC..',
        '..CCAA.AACC.',
        '.CCAA...AACC',
        '.CCAA...AACC',
        'CCAA.....AAC',
        'CCA.......AC',
        '............'
      ]
    },
    {
      id: 'osfedora',
      name: 'Fedora Mark',
      category: 'opensource',
      author: 'Breakout Zero',
      rows: [
        '..UUUUUUUU..',
        '.UUUUWWUUUU.',
        'UUUWWUUWWUUU',
        'UUUWWUUWWUUU',
        'UUUUUWWUUUUU',
        'UUUWWWWWWUUU',
        'UUUWWUUWWUUU',
        'UUWWUUUWUUUU',
        '.UWWWWUUUUU.',
        '..UUUUUUUU..',
        '............',
        '............'
      ]
    },
    {
      id: 'osnixos',
      name: 'Nix Hex',
      category: 'opensource',
      author: 'Breakout Zero',
      rows: [
        '...CC..AA...',
        '..CC.CC.AA..',
        '.CCCC..AAAA.',
        'CC..AAAA..CC',
        '.CC.AA..AACC',
        '..AA.CC.AA..',
        '..AA.CC.AA..',
        '.CCAA..AACC.',
        'CC..AAAA..CC',
        '.AAAA..CCCC.',
        '..AA.CC.CC..',
        '...AA..CC...'
      ]
    },
    {
      id: 'osfreebsd',
      name: 'BSD Horns',
      category: 'opensource',
      author: 'Breakout Zero',
      rows: [
        'RR........RR',
        'RRR.RRRR.RRR',
        '.RRRRRRRRRR.',
        '.RRRRRRRRRR.',
        'RRRRRRRRRRRR',
        'RRRWRRRRWRRR',
        'RRRRRRRRRRRR',
        '.RRRRnnRRRR.',
        '.RRRRRRRRRR.',
        '..RRRRRRRR..',
        '...RRRRRR...',
        '............'
      ]
    },
    {
      id: 'osandroid',
      name: 'Droid Bot',
      category: 'opensource',
      author: 'Breakout Zero',
      rows: [
        '..L......L..',
        '...LLLLLL...',
        '..LLLLLLLL..',
        '..LWLLLLWL..',
        '..LLLLLLLL..',
        '.L.LLLLLL.L.',
        '.L.LLLLLL.L.',
        '.L.LLLLLL.L.',
        '...LLLLLL...',
        '...LL..LL...',
        '...LL..LL...',
        '............'
      ]
    },
    {
      id: 'osmanjaro',
      name: 'Manjaro Bars',
      category: 'opensource',
      author: 'Breakout Zero',
      rows: [
        'GGGGGG.GGG',
        'GGGGGG.GGG',
        'GGG....GGG',
        'GGG.GG.GGG',
        'GGG.GG.GGG',
        'GGG.GG.GGG',
        'GGG.GG.GGG',
        'GGG.GG.GGG',
        'GGG.GG.GGG',
        'GGG.GG.GGG'
      ]
    },
    {
      id: 'osmint',
      name: 'Mint Leaf',
      category: 'opensource',
      author: 'Breakout Zero',
      rows: [
        '..GGGGGG..',
        '.GWWWWWWG.',
        'GWGGWWGGWG',
        'GWGWWWWGWG',
        'GWGWGWGGWG',
        'GWGWWWWGWG',
        'GWGGGGGGWG',
        '.GWWWWWWG.',
        '..GGGGGG..',
        '..........'
      ]
    },
    {
      id: 'osalpine',
      name: 'Alpine Crest',
      category: 'opensource',
      author: 'Breakout Zero',
      rows: [
        '..UUUUUU..',
        '.UUUUUUUU.',
        'UUUWWUUUUU',
        'UUWWWWUUUU',
        'UWWUUWWUWW',
        'WWUUUUWWWW',
        'UUUUUUUUUU',
        '.UUUUUUUU.',
        '..UUUUUU..',
        '..........'
      ]
    },
    {
      id: 'osbsdorb',
      name: 'Crimson Orb',
      category: 'opensource',
      author: 'Breakout Zero',
      rows: [
        '..rrrrrr..',
        '.rRRRRRRr.',
        'rRWRRRRRRr',
        'rRWWRRRRRr',
        'rRRRRRRRRr',
        'rRRRRRoorr',
        'rRRRRoorrr',
        '.rRRoorrr.',
        '..rrrrrr..',
        '..........'
      ]
    }
  ];

  Object.assign(BZ, { OPENSOURCE_OS_LEVELS });
})();

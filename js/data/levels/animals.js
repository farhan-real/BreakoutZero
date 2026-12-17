/* Animal pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const ANIMAL_LEVELS = [
    {
      id: 'aniturtle',
      name: 'Turtle',
      category: 'animals',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '...ff.....',
        '..ffff....',
        '.ffffffGG.',
        '.ffffffGBG',
        '.ffffffGGG',
        '.ffffffGG.',
        '..GGGGGG..',
        '..GG..GG..',
        '..........'
      ]
    },
    {
      id: 'anibutterfly',
      name: 'Butterfly',
      category: 'animals',
      author: 'Breakout Zero',
      rows: [
        'OO.....OO',
        'OYY.n.YYO',
        'OOOYnYOOO',
        'OYYOnOYYO',
        '.OOOnOOO.',
        '..OOnOO..',
        '.OYYnYYO.',
        '.OO.n.OO.',
        '.........'
      ]
    },
    {
      id: 'anioctopus',
      name: 'Octopus',
      category: 'animals',
      author: 'Breakout Zero',
      rows: [
        '...pppp...',
        '..pppppp..',
        '.pppppppp.',
        '.ppWppWpp.',
        '.ppnppnpp.',
        '..pppppp..',
        '.p.p..p.p.',
        'p..p..p..p',
        'p.p....p.p',
        '..........'
      ]
    },
    {
      id: 'aniowl',
      name: 'Owl',
      category: 'animals',
      author: 'Breakout Zero',
      rows: [
        '.dd....dd.',
        '.dddddddd.',
        'ddWWddWWdd',
        'ddWnddnWdd',
        'ddddYYdddd',
        '.ddWWWWdd.',
        '.ddWddWdd.',
        '..ddWWdd..',
        '...O..O...',
        '..........'
      ]
    },
    {
      id: 'anifox',
      name: 'Fox',
      category: 'animals',
      author: 'Breakout Zero',
      rows: [
        'O.......O',
        'OO.....OO',
        'OOO...OOO',
        'OOOOOOOOO',
        'OWnOOOnWO',
        'OOOOOOOOO',
        '.WWOOOWW.',
        '..WWnWW..',
        '....n....'
      ]
    },
    {
      id: 'aniwhale',
      name: 'Whale',
      category: 'animals',
      author: 'Breakout Zero',
      rows: [
        '....C.C...',
        '...C...C..',
        '.....C....',
        '..AAAAAA..',
        '.AAAAAAAA.',
        'AAWAAAAAA.',
        'AAnAAAAA.A',
        'AAccccccAA',
        '.cccccccc.',
        '..........'
      ]
    },
    {
      id: 'anibee',
      name: 'Bee',
      category: 'animals',
      author: 'Breakout Zero',
      rows: [
        '..cc..cc..',
        '.ccc..ccc.',
        '..cc..cc..',
        '.YYYYYYYY.',
        'YYnYYnYYnY',
        'YYnYYnYYnY',
        '.YYYYYYYY.',
        '....nn....',
        '..........',
        '..........'
      ]
    },
    {
      id: 'anifrog',
      name: 'Frog',
      category: 'animals',
      author: 'Breakout Zero',
      rows: [
        '.GG....GG.',
        'GWWG..GWWG',
        'GWnG..GnWG',
        '.GGGGGGGG.',
        'GGGGGGGGGG',
        'GGRRRRRRGG',
        '.GGLLLLGG.',
        '.GG....GG.',
        'GGG....GGG',
        '..........'
      ]
    }
  ];

  Object.assign(BZ, { ANIMAL_LEVELS });
})();

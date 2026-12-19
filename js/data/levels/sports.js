/* Sports gear and competition pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const SPORTS_LEVELS = [
    {
      id: 'sportsoccer',
      name: 'Soccer Ball',
      category: 'sports',
      author: 'Breakout Zero',
      rows: [
        '..WWWWWW..',
        '.WnnWWnnW.',
        'WWnnWWnnWW',
        'WWWWnnWWWW',
        'nnWWnnWWnn',
        'nnWWnnWWnn',
        'WWWWnnWWWW',
        'WWnnWWnnWW',
        '.WnnWWnnW.',
        '..WWWWWW..'
      ]
    },
    {
      id: 'sportbball',
      name: 'Basketball',
      category: 'sports',
      author: 'Breakout Zero',
      rows: [
        '..OOOOOO..',
        '.OOOnnOOO.',
        'OOOnOOnOOO',
        'OOnOOOOOOn',
        'nnnnnnnnnn',
        'OOnOOOOOOn',
        'OOOnOOnOOO',
        '.OOOnnOOO.',
        '..OOOOOO..',
        '..........'
      ]
    },
    {
      id: 'sportbase',
      name: 'Baseball',
      category: 'sports',
      author: 'Breakout Zero',
      rows: [
        '..WWWWWW..',
        '.WRWWWWWR.',
        'WRWWWWWWWR',
        'WWRWWWWWRW',
        'WWRWWWWWRW',
        'WRWWWWWWWR',
        '.WRWWWWWR.',
        '..WWWWWW..',
        '..........',
        '..........'
      ]
    },
    {
      id: 'sporttennis',
      name: 'Tennis Ball',
      category: 'sports',
      author: 'Breakout Zero',
      rows: [
        '..LLLLLL..',
        '.LLWLLWLL.',
        'LLWLLLLWLL',
        'LLWLLLLWLL',
        'LLLWWWWLLL',
        'LLWLLLLWLL',
        'LLWLLLLWLL',
        '.LLWLLWLL.',
        '..LLLLLL..',
        '..........'
      ]
    },
    {
      id: 'sporttrophy',
      name: 'Trophy Cup',
      category: 'sports',
      author: 'Breakout Zero',
      rows: [
        '.YYYYYYYY.',
        'YoYYWYYYoY',
        'Y.YYWYYY.Y',
        'Y.YYYYYY.Y',
        '..YYooYY..',
        '...YYYY...',
        '....YY....',
        '...YYYY...',
        '..oooooo..',
        '..hhhhhh..'
      ]
    },
    {
      id: 'sportpin',
      name: 'Bowling Pin',
      category: 'sports',
      author: 'Breakout Zero',
      rows: [
        '....WW....',
        '...WWWW...',
        '...RRRR...',
        '...WWWW...',
        '...RRRR...',
        '..WWWWWW..',
        '..WWdWWW..',
        '..WWdWWW..',
        '...WWWW...',
        '...dddd...'
      ]
    },
    {
      id: 'sportskate',
      name: 'Skateboard',
      category: 'sports',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '..........',
        '..........',
        '.PPAAAAPP.',
        'PPPAAAAPPP',
        '.nn....nn.',
        '.YY....YY.',
        '..........',
        '..........',
        '..........'
      ]
    },
    {
      id: 'sportflag',
      name: 'Racing Flag',
      category: 'sports',
      author: 'Breakout Zero',
      rows: [
        '.dWnWnWnW.',
        '.dnWnWnWn.',
        '.dWnWnWnW.',
        '.dnWnWnWn.',
        '.dWnWnWnW.',
        '.d........',
        '.d........',
        '.d........',
        '.d........',
        'dd........'
      ]
    },
    {
      id: 'sportdumb',
      name: 'Dumbbell',
      category: 'sports',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '.nn....nn.',
        'ndn....ndn',
        'ndnSSSSndn',
        'ndnSSSSndn',
        'ndn....ndn',
        '.nn....nn.',
        '..........',
        '..........',
        '..........'
      ]
    },
    {
      id: 'sportdart',
      name: 'Dartboard',
      category: 'sports',
      author: 'Breakout Zero',
      rows: [
        '..RRRRRR..',
        '.RWWWWWWR.',
        'RWWGGGGWWR',
        'RWGWWWWGWR',
        'RWGWBBWGWR',
        'RWGWWWWGWR',
        'RWWGGGGWWR',
        '.RWWWWWWR.',
        '..RRRRRR..',
        '..........'
      ]
    }
  ];

  Object.assign(BZ, { SPORTS_LEVELS });
})();

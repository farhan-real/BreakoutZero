/* Everyday objects and artifact pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const OBJECT_LEVELS = [
    {
      id: 'objgem',
      name: 'Gem',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '..CCCCC..',
        '.CcWWcCC.',
        'CcWCCcACC',
        'CCCCAACCC',
        '.CCAACCC.',
        '..CAAAC..',
        '...AAA...',
        '....U....',
        '.........'
      ]
    },
    {
      id: 'objwatch',
      name: 'Watch',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '...YYY...',
        '....Y....',
        '..YYYYY..',
        '.YWWWWWYY',
        '.YWWnWWY.',
        '.YWWnnWY.',
        '.YWWWWWY.',
        '..YYYYY..',
        '.........'
      ]
    },
    {
      id: 'objrocket',
      name: 'Rocket',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '....R....',
        '...RRR...',
        '...WWW...',
        '..WWCWW..',
        '..WWCWW..',
        '.RWWWWWR.',
        'RRWWWWWRR',
        'R..OYO..R',
        '...O.O...'
      ]
    },
    {
      id: 'objcamera',
      name: 'Camera',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '..ddd....',
        'ddddddddd',
        'dWddCCCdd',
        'dddCcccCd',
        'dddCcWcCd',
        'dddCcccCd',
        'ddddCCCdd',
        'ddddddddd',
        '.........'
      ]
    },
    {
      id: 'objchalice',
      name: 'Cup',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '.YYYYYYY.',
        'YYWWYYYYY',
        'YYWYYYYYY',
        '.YYYYYYY.',
        '..YYYYY..',
        '....Y....',
        '....Y....',
        '..YYYYY..',
        '.OOOOOOO.'
      ]
    },
    {
      id: 'objyoyo',
      name: 'Yo-yo',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '....W....',
        '.RRWRRR..',
        'RRWRRRRR.',
        'RRWRRRRR.',
        '.WWWWWW..',
        'RRRRRRRR.',
        'RRRRRRRR.',
        '.RRRRRR..',
        '.........'
      ]
    },
    {
      id: 'objguitar',
      name: 'Guitar',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '.......hh',
        '......hh.',
        '.....hh..',
        '..oooh...',
        '.ooooon..',
        '.oooono..',
        '.ooooooo.',
        '..ooooo..',
        '.........'
      ]
    },
    {
      id: 'objplane',
      name: 'Paper Plane',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '.......WW',
        '.....WWWW',
        '...WWWWcc',
        '.WWWWccAA',
        'WWWccAA..',
        '...AA....',
        '...A.W...',
        '.....WW..',
        '.........'
      ]
    }
  ];

  Object.assign(BZ, { OBJECT_LEVELS });
})();

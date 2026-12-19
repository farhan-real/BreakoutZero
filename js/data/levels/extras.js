/* Bonus levels expanding Objects, Arcade, Space, and Landscapes */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const EXTRAS_LEVELS = [
    {
      id: 'objglass',
      name: 'Magnifier',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '..SSSS....',
        '.SccccS...',
        'ScWWcccS..',
        'ScWccccS..',
        'SccccccS..',
        '.SccccS...',
        '..SSSSh...',
        '.......hh.',
        '........hh',
        '..........'
      ]
    },
    {
      id: 'objteapot',
      name: 'Teapot',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '....CC....',
        '...TTTT...',
        '..TTTTTT..',
        'T.TWTTTT.T',
        'T.TTTTTT.T',
        'TTTTTTTTTT',
        '..TTTTTT..',
        '...CCCC...',
        '..........',
        '..........'
      ]
    },
    {
      id: 'arcdice',
      name: 'Lucky Dice',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '.WWWWWWWW.',
        'WnnnnWWWWn',
        'WnRRnWWWWn',
        'WWWWWWWWWW',
        'WWWWnnWWWW',
        'WWWWnnWWWW',
        'WWWWWWWWWW',
        'WnWWWWnRRn',
        'WnWWWWnnnn',
        '.WWWWWWWW.'
      ]
    },
    {
      id: 'arccabinet',
      name: 'Cabinet',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '.VVVVVVVV.',
        '.VYYYYYYV.',
        '.VVVVVVVV.',
        '.VnCCCCnV.',
        '.VnCWWCnV.',
        '.VnCCCCnV.',
        '.VRRRRRRV.',
        '.VnnRGGnV.',
        '.VVVVVVVV.',
        '.dddddddd.'
      ]
    },
    {
      id: 'spacetail',
      name: 'Meteor Rain',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        'c.....c...',
        '.c...W.c..',
        '..Y.c...Y.',
        '...O...c.O',
        '....R...O.',
        '.c...B...R',
        '..c...O...',
        '...Y...B..',
        '....R.....',
        '..........'
      ]
    },
    {
      id: 'spaceeclipse',
      name: 'Eclipse',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        '...YYYY...',
        '..YooooY..',
        '.YoWWWWoY.',
        'YoWnnnnWoY',
        'YoWnnnnWoY',
        'YoWnnnnWoY',
        'YoWnnnnWoY',
        '.YoWWWWoY.',
        '..YooooY..',
        '...YYYY...'
      ]
    },
    {
      id: 'landcanyon',
      name: 'Canyon',
      category: 'landscapes',
      author: 'Breakout Zero',
      rows: [
        'AAcAAAAcAA',
        'AAAAYYAAAA',
        'AAAAooAAAA',
        'kk..cc..kk',
        'kkk.cc.kkk',
        'OOkkcckkOO',
        'OOOkkkkOOO',
        'hhOOOOOOhh',
        'hhhhhhhhhh',
        '..........'
      ]
    },
    {
      id: 'landpeak',
      name: 'Frozen Peak',
      category: 'landscapes',
      author: 'Breakout Zero',
      rows: [
        '....WW....',
        '...WWWW...',
        '..WWccWW..',
        '.WcAAAAcW.',
        'WcAAUUAAcW',
        'AAAUUUUAAA',
        'dUUUUUUUUd',
        'ddUUUUUUdd',
        'dddddddddd',
        '..........'
      ]
    }
  ];

  Object.assign(BZ, { EXTRAS_LEVELS });
})();

/* Flag and banner inspired pixel levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const FLAG_LEVELS = [
    {
      id: 'flgalpine',
      name: 'Switzerland',
      category: 'flags',
      author: 'Breakout Zero',
      rows: [
        'RRRRRRR',
        'RRRWRRR',
        'RRRWRRR',
        'RWWWWWR',
        'RRRWRRR',
        'RRRWRRR',
        'RRRRRRR'
      ]
    },
    {
      id: 'flgnordic',
      name: 'Sweden',
      category: 'flags',
      author: 'Breakout Zero',
      rows: [
        'UUYUUUUUU',
        'UUYUUUUUU',
        'UUYUUUUUU',
        'YYYYYYYYY',
        'UUYUUUUUU',
        'UUYUUUUUU',
        'UUYUUUUUU',
        '.........',
        '.........'
      ]
    },
    {
      id: 'flgsun',
      name: 'Japan',
      category: 'flags',
      author: 'Breakout Zero',
      rows: [
        'WWWWWWWWW',
        'WWWWWWWWW',
        'WWWRRRWWW',
        'WWWRRRWWW',
        'WWWRRRWWW',
        'WWWWWWWWW',
        'WWWWWWWWW',
        '.........',
        '.........'
      ]
    },
    {
      id: 'flgtricolor',
      name: 'France',
      category: 'flags',
      author: 'Breakout Zero',
      rows: [
        'UUUWWWRRR',
        'UUUWWWRRR',
        'UUUWWWRRR',
        'UUUWWWRRR',
        'UUUWWWRRR',
        'UUUWWWRRR',
        '.........',
        '.........',
        '.........'
      ]
    },
    {
      id: 'flgcrescent',
      name: 'Crescent',
      category: 'flags',
      author: 'Breakout Zero',
      rows: [
        'WWggggggg',
        'WWggWWggg',
        'WWgWgggWg',
        'WWgWggggg',
        'WWgWgggWg',
        'WWggWWggg',
        'WWggggggg',
        '.........',
        '.........'
      ]
    },
    {
      id: 'flgprism',
      name: 'Rainbow',
      category: 'flags',
      author: 'Breakout Zero',
      rows: [
        'RRRRRRRRR',
        'OOOOOOOOO',
        'YYYYYYYYY',
        'GGGGGGGGG',
        'AAAAAAAAA',
        'VVVVVVVVV',
        '.........',
        '.........',
        '.........'
      ]
    },
    {
      id: 'flghorizon',
      name: 'Ukraine',
      category: 'flags',
      author: 'Breakout Zero',
      rows: [
        'AAAAAAAAA',
        'AAAAAAAAA',
        'AAAAAAAAA',
        'YYYYYYYYY',
        'YYYYYYYYY',
        'YYYYYYYYY',
        '.........',
        '.........',
        '.........'
      ]
    },
    {
      id: 'flgmaritime',
      name: 'Signal Flag',
      category: 'flags',
      author: 'Breakout Zero',
      rows: [
        'RRRRYYYY',
        'RRRRYYYY',
        'RRRRYYYY',
        'RRRRYYYY',
        'YYYYRRRR',
        'YYYYRRRR',
        'YYYYRRRR',
        'YYYYRRRR'
      ]
    }
  ];

  Object.assign(BZ, { FLAG_LEVELS });
})();

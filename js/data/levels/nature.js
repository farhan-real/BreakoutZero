/* Nature, plant, and weather pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const NATURE_LEVELS = [
    {
      id: 'natcactus',
      name: 'Cactus',
      category: 'nature',
      author: 'Breakout Zero',
      rows: [
        '....GG....',
        '.G..gG..G.',
        '.G..gG..G.',
        '.GG.gG.GG.',
        '..GGgGGG..',
        '....gG....',
        '...gGGg...',
        '..kkkkkk..',
        '..khhhhk..',
        '...kkkk...'
      ]
    },
    {
      id: 'natsunflower',
      name: 'Sunflower',
      category: 'nature',
      author: 'Breakout Zero',
      rows: [
        '..YY..YY..',
        '.YooYYooY.',
        'YoYYhhYYoY',
        'YoYhhhhYoY',
        'YoYYhhYYoY',
        '.YooYYooY.',
        '..YYGGYY..',
        '...GggG...',
        '..LLGGLL..',
        '....GG....'
      ]
    },
    {
      id: 'nattulip',
      name: 'Tulip',
      category: 'nature',
      author: 'Breakout Zero',
      rows: [
        '..p..p..p.',
        '.ppppp.pp.',
        '.ppRppRpp.',
        '.ppRRRRpp.',
        '..pRRRRp..',
        '...RRRR...',
        '....GG....',
        '.LL.GG.LL.',
        '..LLGGLL..',
        '....GG....'
      ]
    },
    {
      id: 'natmaple',
      name: 'Maple Leaf',
      category: 'nature',
      author: 'Breakout Zero',
      rows: [
        '....RR....',
        '..R.OR.R..',
        '.RROORORR.',
        'ROROYYOROR',
        '.RROOYYRR.',
        '..ROOOOR..',
        '...rrrr...',
        '....hh....',
        '....hh....',
        '..........'
      ]
    },
    {
      id: 'natsnowflake',
      name: 'Snowflake',
      category: 'nature',
      author: 'Breakout Zero',
      rows: [
        '....cc....',
        '.c..WW..c.',
        '..c.WW.c..',
        '...cWWc...',
        'ccWWWWWWcc',
        'ccWWWWWWcc',
        '...cWWc...',
        '..c.WW.c..',
        '.c..WW..c.',
        '....cc....'
      ]
    },
    {
      id: 'natpine',
      name: 'Pine Tree',
      category: 'nature',
      author: 'Breakout Zero',
      rows: [
        '....YY....',
        '...GGGG...',
        '..GGRGGG..',
        '...GGGG...',
        '..GGAGGG..',
        '.GGGGGGGG.',
        'GGGYGGGGGG',
        '.GGGGGGGG.',
        '...hhhh...',
        '...hhhh...'
      ]
    },
    {
      id: 'natshell',
      name: 'Seashell',
      category: 'nature',
      author: 'Breakout Zero',
      rows: [
        '...pppp...',
        '..pWWWWp..',
        '.pWpWWpWp.',
        'pWWpWWpWWp',
        'pWWpWWpWWp',
        'pKpWWWWpKp',
        '.pKWWWWKp.',
        '..ppKKpp..',
        '...eeee...',
        '..........'
      ]
    },
    {
      id: 'natstorm',
      name: 'Storm Cloud',
      category: 'nature',
      author: 'Breakout Zero',
      rows: [
        '..ddWWdd..',
        '.dWWWWWWd.',
        'dWWddddWWd',
        'dddddddddd',
        '.dddddddd.',
        '....YY....',
        '...YYY....',
        '....YY....',
        '..C..Y..C.',
        '.C.......C'
      ]
    },
    {
      id: 'natacorn',
      name: 'Acorn',
      category: 'nature',
      author: 'Breakout Zero',
      rows: [
        '....hh....',
        '...hhhh...',
        '..hnhnhn..',
        '.nhnhnhnh.',
        '.hhhhhhhh.',
        '..oooooo..',
        '..oYoooo..',
        '..oooooo..',
        '...oooo...',
        '....oo....'
      ]
    },
    {
      id: 'natbonsai',
      name: 'Bonsai',
      category: 'nature',
      author: 'Breakout Zero',
      rows: [
        '.GGG..GGG.',
        'GGLLGGGLLG',
        '.GGG..GGG.',
        '...h..h...',
        '....hh....',
        '...hh..GG.',
        '...h..GLLG',
        '...hh..GG.',
        '..kkkkkk..',
        '...kkkk...'
      ]
    }
  ];

  Object.assign(BZ, { NATURE_LEVELS });
})();

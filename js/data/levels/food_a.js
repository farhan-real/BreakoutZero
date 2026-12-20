/* Food and drink pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const FOOD_LEVELS = [
    {
      id: 'foodpizza',
      name: 'Pizza Slice',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '.ooOOOOoo.',
        '.ooYYYYoo.',
        '..YRYRYR..',
        '..YYYYYY..',
        '...YRYR...',
        '...YGGY...',
        '....YR....',
        '....YY....',
        '.....Y....',
        '..........'
      ]
    },
    {
      id: 'foodburger',
      name: 'Burger',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '..oooooo..',
        '.ooWoooWo.',
        '.oooooooo.',
        '.LLLLLLLL.',
        '.RRRRRRRR.',
        '.YYYYYYYY.',
        '.hhhhhhhh.',
        '.oooooooo.',
        '..........'
      ]
    },
    {
      id: 'foodtaco',
      name: 'Taco',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '..LLRRLL..',
        '.LLoRGoLL.',
        '.YYoRGoYY.',
        'YYYYYYYYYY',
        'YooYYYYooY',
        'YYYYooYYYY',
        '.YYYYYYYY.',
        '..........',
        '..........'
      ]
    },
    {
      id: 'fooddonut',
      name: 'Donut',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '..pppppp..',
        '.pYppCppp.',
        'pppWppppWp',
        'pppo..oppp',
        'oOo....oOo',
        'oYo.BB.oYo',
        'oooo..oooo',
        '.oooooooo.',
        '..oooooo..',
        '..........'
      ]
    },
    {
      id: 'foodicecream',
      name: 'Ice Cream',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '....RR....',
        '...pppp...',
        '..ppWppp..',
        '..pCCCpp..',
        '..CCWWCC..',
        '..oooooo..',
        '...oeeo...',
        '...oeeo...',
        '....oo....',
        '....oo....'
      ]
    },
    {
      id: 'foodcupcake',
      name: 'Cupcake',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '....RR....',
        '...pppp...',
        '..ppWppp..',
        '.ppYppCpp.',
        '.pWppppWp.',
        '..WWWWWW..',
        '..KAKAKA..',
        '..AKAKAK..',
        '...KAKA...',
        '..........'
      ]
    },
    {
      id: 'foodmelon',
      name: 'Watermelon',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '..........',
        'g........g',
        'gL......Lg',
        'gLRRRRRRLg',
        'gLRnRRnRLg',
        '.gLRRRRLg.',
        '.gLRnRRLg.',
        '..gLRRLg..',
        '...gLLg...',
        '....gg....'
      ]
    },
    {
      id: 'foodsushi',
      name: 'Sushi Roll',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '..nnnnnn..',
        '.nWWWWWWn.',
        '.nWOOROWn.',
        '.nWOGGROn.',
        '.nWORROWn.',
        '.nWWWWWWn.',
        '..nnnnnn..',
        '..........',
        '..........'
      ]
    },
    {
      id: 'foodramen',
      name: 'Ramen Bowl',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '..c..c..c.',
        '...c..c...',
        '..G.WW.L..',
        '.oyyYYyyo.',
        '.yooYYooy.',
        '.RRRRRRRR.',
        '.RYRYRYRY.',
        '..RRRRRR..',
        '...rrrr...',
        '..........'
      ]
    },
    {
      id: 'foodcherries',
      name: 'Cherries',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '.....LL...',
        '....LgLL..',
        '...g..g...',
        '..g....g..',
        '..g....g..',
        '.RRR..RRR.',
        'RWrrR.RWrr',
        'RRRRR.RRRR',
        '.rrr...rrr',
        '..........'
      ]
    },
    {
      id: 'foodavocado',
      name: 'Avocado',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '....gg....',
        '...gLLg...',
        '...gLLg...',
        '..gLyyLg..',
        '..gLyyLg..',
        '.gLyhhyLg.',
        '.gLyhhyLg.',
        '.gLyyyyLg.',
        '..gLLLLg..',
        '...gggg...'
      ]
    },
    {
      id: 'foodpretzel',
      name: 'Pretzel',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '..oo..oo..',
        '.ohhoohho.',
        'oh..oo..ho',
        'oW.ohho.Wo',
        '.oo.hh.oo.',
        '..oohhoo..',
        '.oh.oo.ho.',
        'oh..WW..ho',
        '.ooh..hoo.',
        '..oo..oo..'
      ]
    }
  ];

  Object.assign(BZ, { FOOD_LEVELS });
})();

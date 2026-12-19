/* More food, fruit, dessert, and cafe pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const FOODB_LEVELS = [
    {
      id: 'foodcroiss',
      name: 'Croissant',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '...oooo...',
        '..ooYYoo..',
        '.ooYooYoo.',
        'ooYo..oYoo',
        'oYo....oYo',
        'oo......oo',
        '..........',
        '..........',
        '..........'
      ]
    },
    {
      id: 'foodstraw',
      name: 'Strawberry',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '...gLLg...',
        '..LLggLL..',
        '..RRRRRR..',
        '.RYRRRRWR.',
        '.RRRRRYRR.',
        '.RRWRRRRR.',
        '..RRYRRR..',
        '..RRRRRR..',
        '...RRYR...',
        '....RR....'
      ]
    },
    {
      id: 'foodpineapp',
      name: 'Pineapple',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '...L..L...',
        '..LLggLL..',
        '...gLLg...',
        '..oYYYYo..',
        '.YoYoYoYo.',
        '.oYoYoYoY.',
        '.YoYoYoYo.',
        '.oYoYoYoY.',
        '..oYYYYo..',
        '...oooo...'
      ]
    },
    {
      id: 'foodbanana',
      name: 'Banana',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '......hh..',
        '......YY..',
        '.....YYY..',
        '....YYo...',
        '...YYYo...',
        '..YYYo....',
        '.YYYo.....',
        '.YYo......',
        'hYo.......',
        '..........'
      ]
    },
    {
      id: 'foodapple',
      name: 'Apple',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '....hhLL..',
        '....hLL...',
        '..RRRRRR..',
        '.RWWRRRRR.',
        'RRWRRRRRRR',
        'RRRRRRRRRR',
        'RRRRRRRRRR',
        '.RRRRRRRR.',
        '..RR..RR..',
        '..........'
      ]
    },
    {
      id: 'foodhotdog',
      name: 'Hot Dog',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '..........',
        '..oooooo..',
        '.oRRRRRRo.',
        'RRYYYYYYRR',
        '.oRRRRRRo.',
        '..oooooo..',
        '..........',
        '..........',
        '..........'
      ]
    },
    {
      id: 'foodfries',
      name: 'French Fries',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '.Y.Y.YY.Y.',
        '.YoYoYYoY.',
        '.YYYYYYYY.',
        '.RRRRRRRR.',
        '.RRRRRRRR.',
        '.RRRYRRRR.',
        '.RRRYYRRR.',
        '.RRRRRRRR.',
        '..RRRRRR..',
        '..........'
      ]
    },
    {
      id: 'foodpancake',
      name: 'Pancakes',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '....YY....',
        '...oooo...',
        '..hhoohh..',
        '..oooooo..',
        '.hhoooohh.',
        '.oooooooo.',
        '.hhoooohh.',
        'oooooooooo',
        '.SSSSSSSS.',
        '..........'
      ]
    },
    {
      id: 'foodtoast',
      name: 'Egg Toast',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '.oooooooo.',
        'oeeeeeeeeo',
        'oeWWWWWWoe',
        'oeWWYYWWoe',
        'oeWWYYWWoe',
        'oeWWWWWWoe',
        'oeeeeeeeeo',
        '.oooooooo.',
        '..........',
        '..........'
      ]
    },
    {
      id: 'foodboba',
      name: 'Boba Tea',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '......CC..',
        '.....CC...',
        '..WWWWWW..',
        '..eCeeCe..',
        '..eeeeee..',
        '..eeeeee..',
        '..enenee..',
        '..nennne..',
        '..nenenn..',
        '...eeee...'
      ]
    },
    {
      id: 'foodcoffee',
      name: 'Coffee Mug',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '..c..c..c.',
        '...c..c...',
        '.WWWWWWWW.',
        '.WhhhhhhWW',
        '.WWWWWWW.W',
        '.WWWWWWW.W',
        '.WWWWWWWWW',
        '.WWWWWWWW.',
        '..dddddd..',
        '..........'
      ]
    },
    {
      id: 'foodcake',
      name: 'Cake Slice',
      category: 'food',
      author: 'Breakout Zero',
      rows: [
        '....RR....',
        '...pppp...',
        '..ppWWpp..',
        '.eeWWWWee.',
        '.eeeeeeee.',
        '.pppppppp.',
        '.eeeeeeee.',
        '.eeeeeeee.',
        '.SSSSSSSS.',
        '..........'
      ]
    }
  ];

  Object.assign(BZ, { FOODB_LEVELS });
})();

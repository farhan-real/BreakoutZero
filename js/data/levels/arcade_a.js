/* Classic arcade inspired pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const ARCADE_LEVELS = [
    {
      id: 'arcinvader',
      name: 'Invader',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '..L.....L..',
        '...L...L...',
        '..LLLLLLL..',
        '.LLnLLLnLL.',
        'LLLLLLLLLLL',
        'L.LLLLLLL.L',
        'L.L.....L.L',
        '...LL.LL...',
        '...........',
        '...........',
        '...........'
      ]
    },
    {
      id: 'arcghost',
      name: 'Ghost',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '...CCCC...',
        '..CCCCCC..',
        '.CCCCCCCC.',
        '.CWWCCWWC.',
        '.CWUCCWUC.',
        '.CCCCCCCC.',
        '.CCCCCCCC.',
        '.CCCCCCCC.',
        '.C.CC.CC.C',
        '..........'
      ]
    },
    {
      id: 'arcmushroom',
      name: 'Mushroom',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '...RRRR...',
        '.RRWWRWRR.',
        'RRWWWRRWRR',
        'RRWWRRRWRR',
        'RRRRRRRRRR',
        '..eeeeee..',
        '..enWWne..',
        '..eeeeee..',
        '...eeee...',
        '..........'
      ]
    },
    {
      id: 'arcsword',
      name: 'Sword',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '.......CC',
        '......CWC',
        '.....CWC.',
        '....CWC..',
        '.Y.CWC...',
        '..YYC....',
        '.hYY.....',
        'hh..Y....',
        'h........'
      ]
    },
    {
      id: 'arcpotion',
      name: 'Potion',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '...hhh...',
        '...hhh...',
        '..WWWWW..',
        '...W.W...',
        '..WCCCW..',
        '.WCCACCW.',
        '.WAAUAAW.',
        '.WUUUUUW.',
        '..WWWWW..'
      ]
    },
    {
      id: 'arcpad',
      name: 'Controller',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '.dddddddd.',
        'dddddddddd',
        'ddWddddRdd',
        'dWWWddYddG',
        'ddWddddAdd',
        'dddddddddd',
        '.ddd..ddd.',
        '..........',
        '..........'
      ]
    },
    {
      id: 'arcchest',
      name: 'Chest',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '.YYYYYYYY.',
        'YhhhhhhhhY',
        'YhhYYYYhhY',
        'YYYYWWYYYY',
        'YhhYYYYhhY',
        'YhhhhhhhhY',
        'YhhhhhhhhY',
        '.YYYYYYYY.',
        '..........',
        '..........'
      ]
    },
    {
      id: 'arcbombcore',
      name: 'Minefield',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '..O.Y.O..',
        '.O..Y..O.',
        '..O.B.O..',
        '.Y.BBB.Y.',
        'YYBBRBBYY',
        '.Y.BBB.Y.',
        '..O.B.O..',
        '.O..Y..O.',
        '..O.Y.O..'
      ]
    }
  ];

  Object.assign(BZ, { ARCADE_LEVELS });
})();

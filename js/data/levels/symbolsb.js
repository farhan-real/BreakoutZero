/* Greek letters, glyphs, and iconic symbol pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const SYMBOLSB_LEVELS = [
    {
      id: 'symomega',
      name: 'Omega',
      category: 'symbols',
      author: 'Breakout Zero',
      rows: [
        '..YYYYYY..',
        '.YY....YY.',
        'YY......YY',
        'YY......YY',
        'YY......YY',
        '.YY....YY.',
        '..YY..YY..',
        '...Y..Y...',
        '.YYY..YYY.',
        '.YYY..YYY.'
      ]
    },
    {
      id: 'symdelta',
      name: 'Delta',
      category: 'symbols',
      author: 'Breakout Zero',
      rows: [
        '....CC....',
        '...CCCC...',
        '...C..C...',
        '..CC..CC..',
        '..C....C..',
        '.CC....CC.',
        '.C......C.',
        'CC......CC',
        'CCCCCCCCCC',
        '..........'
      ]
    },
    {
      id: 'sympi',
      name: 'Pi Glyph',
      category: 'symbols',
      author: 'Breakout Zero',
      rows: [
        '..........',
        'PPPPPPPPPP',
        'PPPPPPPPPP',
        '..PP..PP..',
        '..PP..PP..',
        '..PP..PP..',
        '..PP..PP..',
        '..PP..PPP.',
        '.PP....PP.',
        '..........'
      ]
    },
    {
      id: 'symsigma',
      name: 'Sigma',
      category: 'symbols',
      author: 'Breakout Zero',
      rows: [
        'GGGGGGGGGG',
        'GG......GG',
        '.GG.......',
        '..GG......',
        '...GG.....',
        '...GG.....',
        '..GG......',
        '.GG.......',
        'GG......GG',
        'GGGGGGGGGG'
      ]
    },
    {
      id: 'symbio',
      name: 'Biohazard',
      category: 'symbols',
      author: 'Breakout Zero',
      rows: [
        '..LL..LL..',
        '.L..LL..L.',
        '.L..LL..L.',
        '..LL..LL..',
        '....BB....',
        '..LL..LL..',
        'LL..LL..LL',
        'L..L..L..L',
        '.LL....LL.',
        '..........'
      ]
    },
    {
      id: 'symtrefoil',
      name: 'Trefoil',
      category: 'symbols',
      author: 'Breakout Zero',
      rows: [
        'YYYYYYYYYY',
        'Y.nnn..nnn',
        'Y.nn....nn',
        'Y..n.YY.nY',
        'Y...YBBY.Y',
        'Y....YY..Y',
        'Y...nnnn.Y',
        'Y..nnnnnnY',
        'Y...nnnn.Y',
        'YYYYYYYYYY'
      ]
    },
    {
      id: 'symnotes',
      name: 'Notes Pair',
      category: 'symbols',
      author: 'Breakout Zero',
      rows: [
        '...AAAAAAA',
        '...AA...AA',
        '...AA...AA',
        '...AA...AA',
        '...AA...AA',
        '.AAAA.AAAA',
        'AAAAA.AAAA',
        '.AAA...AAA',
        '..........',
        '..........'
      ]
    },
    {
      id: 'symsunburst',
      name: 'Sunburst',
      category: 'symbols',
      author: 'Breakout Zero',
      rows: [
        'O...YY...O',
        '.O..YY..O.',
        '..OYYYYO..',
        '..YWWWWY..',
        'YYYWWWWYYY',
        'YYYWWWWYYY',
        '..YWWWWY..',
        '..OYYYYO..',
        '.O..YY..O.',
        'O...YY...O'
      ]
    }
  ];

  Object.assign(BZ, { SYMBOLSB_LEVELS });
})();

/* More retro arcade, puzzle block, and power-up pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const ARCADEB_LEVELS = [
    {
      id: 'arcchomp',
      name: 'Chomp Dot',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '..YYYYYY..',
        '.YYnYYYY..',
        'YYYYYYY...',
        'YYYYYY.W.W',
        'YYYYY..W.W',
        'YYYYYY.W.W',
        'YYYYYYY...',
        '.YYYYYYY..',
        '..YYYYYY..',
        '..........'
      ]
    },
    {
      id: 'arcblockt',
      name: 'Block T',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '..VVVVVV..',
        '..VWWWWV..',
        '..VVVVVV..',
        '....VV....',
        '...VVVV...',
        '...VWWV...',
        '...VVVV...',
        '..........',
        '..........'
      ]
    },
    {
      id: 'arcblockz',
      name: 'Block Z',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '.RRRRRR...',
        '.RWWWWR...',
        '.RRRRRR...',
        '...RRRRRR.',
        '...RWWWWR.',
        '...RRRRRR.',
        '..........',
        '..........',
        '..........'
      ]
    },
    {
      id: 'arcmana',
      name: 'Mana Gem',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '....CC....',
        '...CWWC...',
        '..CCWWCC..',
        '.CCAAAAAC.',
        'CCAAAAUUCC',
        'CCAAAAUUCC',
        '.CCAUUUCC.',
        '..CCUUCC..',
        '...CUUC...',
        '....UU....'
      ]
    },
    {
      id: 'arcpipe',
      name: 'Warp Pipe',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '.GGGGGGGG.',
        '.GLLGGGGg.',
        '.GLLGGGGg.',
        '.GGGGGGGG.',
        '..GLLGGg..',
        '..GLLGGg..',
        '..GLLGGg..',
        '..GLLGGg..',
        '..GLLGGg..',
        '..GGGGGG..'
      ]
    },
    {
      id: 'arcqblock',
      name: 'Loot Block',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '.YYYYYYYY.',
        'YoYYYYYYoY',
        'YYWWWWWWYY',
        'YYWWYYWWYY',
        'YYYYYWWYYY',
        'YYYYWWYYYY',
        'YYYYYYYYYY',
        'YYYYWWYYYY',
        'YoYYYYYYoY',
        '.YYYYYYYY.'
      ]
    },
    {
      id: 'archtank',
      name: 'Heart Tank',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '.SSSSSSSS.',
        'SCCCCCCCCS',
        'SCcWWWWcCS',
        'SCcWnnWcCS',
        'SCcWnnWcCS',
        'SCcWWWWcCS',
        'SCCCCCCCCS',
        'SddRRRRddS',
        'SSSSSSSSSS',
        '..........'
      ]
    },
    {
      id: 'arcshield',
      name: 'Shield Orb',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '..CCCCCC..',
        '.CCAAAAAC.',
        'CCA.WW.AAC',
        'CCAWWWWAAC',
        'CCAWBBWAAC',
        'CCAWWWWAAC',
        'CCA.WW.AAC',
        '.CCAAAAAC.',
        '..CCCCCC..',
        '..........'
      ]
    },
    {
      id: 'arcturret',
      name: 'Laser Turret',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '....RR....',
        '....RR....',
        '...SSSS...',
        '..SCCCCS..',
        '..SCCCCS..',
        '.SSddddSS.',
        'SSddYYddSS',
        'SddddddddS',
        '.nn....nn.',
        '..........'
      ]
    },
    {
      id: 'arcboss',
      name: 'Boss Core',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        'S..RRRR..S',
        '.SRRRRRRS.',
        '..RRWWWR..',
        'RRRWRBWRRR',
        'RRRWBBWRRR',
        'RRRWRBWRRR',
        '..RRWWWR..',
        '.SRRRRRRS.',
        'S..RRRR..S',
        '..........'
      ]
    },
    {
      id: 'arckey',
      name: 'Pixel Key',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '..YYYY....',
        '.YYooYY...',
        '.YY..YY...',
        '.YYooYY...',
        '..YYYY....',
        '...YY.....',
        '...YYYY...',
        '...YY.....',
        '...YYYYY..',
        '...YY.....'
      ]
    },
    {
      id: 'arcflag',
      name: 'Stage Flag',
      category: 'arcade',
      author: 'Breakout Zero',
      rows: [
        '..Y.......',
        '..SGGGG...',
        '..SGGGGGG.',
        '..SGGGG...',
        '..S.......',
        '..S.......',
        '..S.......',
        '..S.......',
        '.hhh......',
        'hhhhh.....'
      ]
    }
  ];

  Object.assign(BZ, { ARCADEB_LEVELS });
})();

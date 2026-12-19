/* More everyday tool, home, and craft pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const OBJECTSB_LEVELS = [
    {
      id: 'objbulb',
      name: 'Lightbulb',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '...YYYY...',
        '..YYWWYY..',
        '.YYWWWWYY.',
        '.YYYYYYYY.',
        '.YYoYYoYY.',
        '..YYYYYY..',
        '...SSSS...',
        '...dddd...',
        '...SSSS...',
        '....dd....'
      ]
    },
    {
      id: 'objsciss',
      name: 'Scissors',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '.SS....SS.',
        '..SS..SS..',
        '...SSSS...',
        '....SS....',
        '...SSSS...',
        '..SS..SS..',
        '.RR....RR.',
        'R..R..R..R',
        '.RR....RR.',
        '..........'
      ]
    },
    {
      id: 'objumbr',
      name: 'Umbrella',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '....RR....',
        '..RRRRRR..',
        '.RRWWRRWR.',
        'RRRRRRRRRR',
        'RR.RR.RR.R',
        '....hh....',
        '....hh....',
        '....hh....',
        '..h.hh....',
        '..hhh.....'
      ]
    },
    {
      id: 'objlant',
      name: 'Lantern',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '...SSSS...',
        '..SS..SS..',
        '.nnnnnnnn.',
        '.nYYYYYYn.',
        '.nYYWWYYn.',
        '.nYYWWYYn.',
        '.nYYYYYYn.',
        '.nnnnnnnn.',
        '..dddddd..',
        '..........'
      ]
    },
    {
      id: 'objbkey',
      name: 'Brass Key',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '..oooo....',
        '.ooYYoo...',
        '.oY..Yo...',
        '.ooYYoo...',
        '..oooo....',
        '...oo.....',
        '...oooo...',
        '...oo.....',
        '...oooo...',
        '...oo.....'
      ]
    },
    {
      id: 'objbox',
      name: 'Lockbox',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '.SSSSSSSS.',
        'SddddddddS',
        'SdSSSSSSdS',
        'SdSSYYSSdS',
        'SdSSnnSSdS',
        'SdSSnnSSdS',
        'SdSSSSSSdS',
        'SddddddddS',
        '.SSSSSSSS.',
        '..........'
      ]
    },
    {
      id: 'objbell',
      name: 'Gold Bell',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '....oo....',
        '...YYYY...',
        '..YYWWYY..',
        '..YYYYYY..',
        '.YYYYYYYY.',
        '.YYYYYYYY.',
        'YYYYYYYYYY',
        'oooooooooo',
        '....YY....',
        '..........'
      ]
    },
    {
      id: 'objgift',
      name: 'Gift Box',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '..YY..YY..',
        '...YYYY...',
        '.RRRYYRRR.',
        '.RRRYYRRR.',
        'YYYYYYYYYY',
        '.RRRYYRRR.',
        '.RRRYYRRR.',
        '.RRRYYRRR.',
        '.RRRRRRRR.',
        '..........'
      ]
    },
    {
      id: 'objwrench',
      name: 'Wrench',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        'SS..SS....',
        'SSSSSS....',
        '.SSSS.....',
        '..SSS.....',
        '...SSS....',
        '....SSS...',
        '.....SSS..',
        '......SS..',
        '......SS..',
        '..........'
      ]
    },
    {
      id: 'objhammer',
      name: 'Hammer',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '.SSSSSSSS.',
        '.SSddddSS.',
        '.SSSSSSSS.',
        '....hh....',
        '....hh....',
        '....hh....',
        '....hh....',
        '....hh....',
        '....hh....',
        '..........'
      ]
    },
    {
      id: 'objbrush',
      name: 'Paintbrush',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '....RR....',
        '...RRRR...',
        '...RRRR...',
        '...SSSS...',
        '...SSSS...',
        '....hh....',
        '....hh....',
        '....hh....',
        '....hh....',
        '....hh....'
      ]
    },
    {
      id: 'objbook',
      name: 'Open Book',
      category: 'objects',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '.UUUUUUUU.',
        'UWWWUUWWWU',
        'UWdWUUWdWU',
        'UWWWUUWWWU',
        'UWdWUUWdWU',
        'UWWWUUWWWU',
        'UUUUUUUUUU',
        '..........',
        '..........'
      ]
    }
  ];

  Object.assign(BZ, { OBJECTSB_LEVELS });
})();

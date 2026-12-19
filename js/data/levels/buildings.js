/* World landmarks, towers, and cozy building pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const BUILDINGS_LEVELS = [
    {
      id: 'bldeiffel',
      name: 'Eiffel Tower',
      category: 'buildings',
      author: 'Breakout Zero',
      rows: [
        '....SS....',
        '....dd....',
        '....dd....',
        '...dddd...',
        '...d..d...',
        '..dddddd..',
        '..d....d..',
        '.dd....dd.',
        '.d......d.',
        'dd......dd'
      ]
    },
    {
      id: 'bldbigben',
      name: 'Clock Tower',
      category: 'buildings',
      author: 'Breakout Zero',
      rows: [
        '....nn....',
        '...nnnn...',
        '...oooo...',
        '..oWWWWo..',
        '..oWnnWo..',
        '..oWWWWo..',
        '..oooooo..',
        '..ohhhho..',
        '..oooooo..',
        '..ohhhho..'
      ]
    },
    {
      id: 'bldtorii',
      name: 'Torii Gate',
      category: 'buildings',
      author: 'Breakout Zero',
      rows: [
        'RRRRRRRRRR',
        '.rrrrrrrr.',
        '..R.nn.R..',
        '.RRRRRRRR.',
        '..R....R..',
        '..R....R..',
        '..R....R..',
        '..R....R..',
        '..n....n..',
        '.nn....nn.'
      ]
    },
    {
      id: 'bldpagoda',
      name: 'Pagoda',
      category: 'buildings',
      author: 'Breakout Zero',
      rows: [
        '....YY....',
        '..RRRRRR..',
        '...WWWW...',
        '.RRRRRRRR.',
        '..WWWWWW..',
        'RRRRRRRRRR',
        '..WWnnWW..',
        '..WWnnWW..',
        '..dddddd..',
        '..........'
      ]
    },
    {
      id: 'bldmill',
      name: 'Windmill',
      category: 'buildings',
      author: 'Breakout Zero',
      rows: [
        'W.......W.',
        '.W..o..W..',
        '..WoooW...',
        '...oWo....',
        '..WoooW...',
        '.W.ooo.W..',
        'W..ooo..W.',
        '..ohoho...',
        '..ohoho...',
        '..ggggg...'
      ]
    },
    {
      id: 'bldbarn',
      name: 'Red Barn',
      category: 'buildings',
      author: 'Breakout Zero',
      rows: [
        '...RRRR...',
        '..RWWWWr..',
        '.RRWnnWRR.',
        'RRRRRRRRRR',
        '.RRRRRRRR.',
        '.RWWRRWWR.',
        '.RWRWWRWR.',
        '.RWWRRWWR.',
        '.gggggggg.',
        '..........'
      ]
    },
    {
      id: 'bldigloo',
      name: 'Igloo',
      category: 'buildings',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '...WWWW...',
        '..WcWWcW..',
        '.WWWWWWWW.',
        '.WcWWWWcW.',
        'WWWWnnWWWW',
        'WcWnnnnWcW',
        'WWWnnnnWWW',
        'cccccccccc',
        '..........'
      ]
    },
    {
      id: 'bldtower',
      name: 'Skyscraper',
      category: 'buildings',
      author: 'Breakout Zero',
      rows: [
        '....SS....',
        '...SSSS...',
        '..SdCCdS..',
        '..SdCCdS..',
        '..SdCCdS..',
        '..SdCCdS..',
        '..SdCCdS..',
        '..SdCCdS..',
        '..SdnddS..',
        '.dddddddd.'
      ]
    },
    {
      id: 'bldbridge',
      name: 'Red Bridge',
      category: 'buildings',
      author: 'Breakout Zero',
      rows: [
        '.R......R.',
        '.RR....RR.',
        '.R.R..R.R.',
        '.R..RR..R.',
        'RRRRRRRRRR',
        '.R..AA..R.',
        '.R.AAAA.R.',
        'AAAAAAAAA.',
        'cccAAACccc',
        '..........'
      ]
    },
    {
      id: 'bldcolo',
      name: 'Arch Arena',
      category: 'buildings',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '.eeeeee...',
        '.eheeeeh..',
        '.eeeeeeeee',
        'eheeeeeehe',
        'eheeeeeehe',
        'eheeeeeehe',
        'eeeeeeeeee',
        'hhhhhhhhhh',
        '..........'
      ]
    },
    {
      id: 'blddome',
      name: 'Dome Palace',
      category: 'buildings',
      author: 'Breakout Zero',
      rows: [
        '....YY....',
        '...WWWW...',
        '..WWWWWW..',
        '.WWWWWWWW.',
        'WWcWWWWcWW',
        'WWcWnnWcWW',
        'WWWWnnWWWW',
        'W..WWWW..W',
        'eeeeeeeeee',
        '..........'
      ]
    },
    {
      id: 'bldtent',
      name: 'Camp Tent',
      category: 'buildings',
      author: 'Breakout Zero',
      rows: [
        '....YY....',
        '...OOOO...',
        '..OOYYOO..',
        '..OOYYOO..',
        '.OOOnnOOO.',
        '.OOOnnOOO.',
        'OOOOnnOOOO',
        'OOOOnnOOOO',
        'gggggggggg',
        '..........'
      ]
    }
  ];

  Object.assign(BZ, { BUILDINGS_LEVELS });
})();

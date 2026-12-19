/* Fantasy, dragons, relics, and mythic pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const MYTH_LEVELS = [
    {
      id: 'mythdragon',
      name: 'Dragon',
      category: 'myth',
      author: 'Breakout Zero',
      rows: [
        '..GG..RR..',
        '.GGGG.RRR.',
        'GGYYGGRR..',
        'GGGGGGGG..',
        '.gGGGGGGg.',
        '..GGGGGGG.',
        '.OO.GGG.G.',
        'OO..G.G...',
        '....G.G...',
        '..........'
      ]
    },
    {
      id: 'mythphoenix',
      name: 'Phoenix',
      category: 'myth',
      author: 'Breakout Zero',
      rows: [
        'RR..YY..RR',
        'ORR.YY.RRO',
        'OORROORROO',
        '.OYYOOYYO.',
        '..OYYYYO..',
        '...YYYY...',
        '..RRYYRR..',
        '.R..OO..R.',
        '....OO....',
        '..........'
      ]
    },
    {
      id: 'mythunicorn',
      name: 'Unicorn',
      category: 'myth',
      author: 'Breakout Zero',
      rows: [
        '......YY..',
        '.....YP...',
        '...WWPP...',
        '..WWWWP...',
        '.WWnWWP...',
        '.WWWWWP...',
        '..WWWWPP..',
        '...WWWW...',
        '...WW.W...',
        '..........'
      ]
    },
    {
      id: 'mythstaff',
      name: 'Crystal Staff',
      category: 'myth',
      author: 'Breakout Zero',
      rows: [
        '...CCCC...',
        '..CWWWWC..',
        '..CWCCWC..',
        '...CCCC...',
        '....YY....',
        '....hh....',
        '....hh....',
        '....hh....',
        '....hh....',
        '....YY....'
      ]
    },
    {
      id: 'mythaxe',
      name: 'Battle Axe',
      category: 'myth',
      author: 'Breakout Zero',
      rows: [
        '.SS.hh.SS.',
        'SSSShhSSSS',
        'SScShhScSS',
        'SSSShhSSSS',
        '.SS.hh.SS.',
        '....hh....',
        '....hh....',
        '....hh....',
        '....YY....',
        '..........'
      ]
    },
    {
      id: 'mythmimic',
      name: 'Mimic Chest',
      category: 'myth',
      author: 'Breakout Zero',
      rows: [
        '..hhhhhh..',
        '.hYYYYYYh.',
        'hRRRRRRRRh',
        'hW.W..W.Wh',
        'hnRnYYnRnh',
        'hW.W..W.Wh',
        'hRRRRRRRRh',
        '.hYYYYYYh.',
        '..hhhhhh..',
        '..........'
      ]
    },
    {
      id: 'mythtower',
      name: 'Wizard Tower',
      category: 'myth',
      author: 'Breakout Zero',
      rows: [
        '....VV....',
        '...VVVV...',
        '..VVVVVV..',
        '..ddYYdd..',
        '..dddddd..',
        '..ddCCdd..',
        '..dddddd..',
        '..ddnndd..',
        '.dddddddd.',
        'gggggggggg'
      ]
    },
    {
      id: 'mythrune',
      name: 'Runestone',
      category: 'myth',
      author: 'Breakout Zero',
      rows: [
        '..dddddd..',
        '.ddCCCCdd.',
        '.dCddddCd.',
        '.ddCCCCdd.',
        '.dddCCddd.',
        '.ddCddCdd.',
        '.dCddddCd.',
        '.ddCCCCdd.',
        '..dddddd..',
        '..........'
      ]
    },
    {
      id: 'mythjewels',
      name: 'Crown Jewels',
      category: 'myth',
      author: 'Breakout Zero',
      rows: [
        '..R.CC.G..',
        '.RR.CC.GG.',
        'YYYYYYYYYY',
        'YRoYCCYoGY',
        'YYYYYYYYYY',
        'YPoYAAYoRY',
        'YYYYYYYYYY',
        '.oooooooo.',
        '..........',
        '..........'
      ]
    },
    {
      id: 'mythtome',
      name: 'Magic Tome',
      category: 'myth',
      author: 'Breakout Zero',
      rows: [
        '.VVVVVVVV.',
        'VVYYYYYYVV',
        'VVYCCCCYVV',
        'VVYCWWCYVV',
        'VVYCCCCYVV',
        'VVYYYYYYVV',
        'VVVVVVVVVV',
        '.WWWWWWWW.',
        '.VVVVVVVV.',
        '..........'
      ]
    },
    {
      id: 'mythportal',
      name: 'Portal Gate',
      category: 'myth',
      author: 'Breakout Zero',
      rows: [
        '.nnnnnnnn.',
        'nnVVVVVVnn',
        'nVVPPPPVVn',
        'nVPCCCCPVn',
        'nVPCWWCPVn',
        'nVPCWWCPVn',
        'nVPCCCCPVn',
        'nVVPPPPVVn',
        'nnVVVVVVnn',
        '.nnnnnnnn.'
      ]
    },
    {
      id: 'mythhelm',
      name: 'Winged Helm',
      category: 'myth',
      author: 'Breakout Zero',
      rows: [
        'W...YY...W',
        'WW.SSSS.WW',
        '.WSSccSSW.',
        '..SSSSSS..',
        '..SdSSdS..',
        '..SnnnnS..',
        '..SdSSdS..',
        '...SSSS...',
        '....SS....',
        '..........'
      ]
    }
  ];

  Object.assign(BZ, { MYTH_LEVELS });
})();

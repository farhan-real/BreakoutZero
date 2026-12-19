/* Vehicle and craft pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const VEHICLES_LEVELS = [
    {
      id: 'vehracecar',
      name: 'Race Car',
      category: 'vehicles',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '..........',
        '..WW..cc..',
        '.RRRRccRR.',
        'RRRRRRRRRR',
        'RRYRRRRRWR',
        'nndRRRRdnn',
        '.nn....nn.',
        '..........',
        '..........'
      ]
    },
    {
      id: 'vehsailboat',
      name: 'Sailboat',
      category: 'vehicles',
      author: 'Breakout Zero',
      rows: [
        '....WW....',
        '...WWW....',
        '..WWWW.R..',
        '.WWWWW.R..',
        'WWWWWW.R..',
        '....h..h..',
        'hhhhhhhhhh',
        '.hhhhhhhh.',
        'CCAAcCCAAc',
        'AACcCAACcC'
      ]
    },
    {
      id: 'vehsub',
      name: 'Submarine',
      category: 'vehicles',
      author: 'Breakout Zero',
      rows: [
        '....nn....',
        '....Y.....',
        '...YYY....',
        '..YYYYYY..',
        'n.YCYCYCY.',
        'nnYYYYYYYR',
        'n.YYYYYYY.',
        '..YYYYYY..',
        'CC.c..c.CC',
        '..........'
      ]
    },
    {
      id: 'vehheli',
      name: 'Helicopter',
      category: 'vehicles',
      author: 'Breakout Zero',
      rows: [
        'SSSSSSSSSS',
        '....dd....',
        '...AAAA...',
        '..AAccAA..',
        'n.AAccAA..',
        'nnAAAAAAA.',
        'n..AAAAA..',
        '....d..d..',
        '...dddddd.',
        '..........'
      ]
    },
    {
      id: 'vehtrain',
      name: 'Steam Train',
      category: 'vehicles',
      author: 'Breakout Zero',
      rows: [
        '.WW..W....',
        '..W..W....',
        '..n...RRRR',
        '..n...RCCR',
        '..nnnnRRRR',
        '.RRnRRnRRR',
        '.RRRRRRRRR',
        '.SS.SS.SS.',
        'dddddddddd',
        '..........'
      ]
    },
    {
      id: 'vehbiplane',
      name: 'Biplane',
      category: 'vehicles',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '..YYYYYY..',
        '....d.d...',
        'RRRRRRRRS.',
        'R.ccRRRRSS',
        '..YYYYYY..',
        '....d.d...',
        '...n...n..',
        '..........',
        '..........'
      ]
    },
    {
      id: 'vehballoon',
      name: 'Air Balloon',
      category: 'vehicles',
      author: 'Breakout Zero',
      rows: [
        '..ROYOOR..',
        '.RROYOOYR.',
        'RRROYOYYYR',
        'RROOYYOORR',
        '.ROOYOOYR.',
        '..dOYYOd..',
        '...d..d...',
        '...hhhh...',
        '...hhhh...',
        '..........'
      ]
    },
    {
      id: 'vehrover',
      name: 'Moon Rover',
      category: 'vehicles',
      author: 'Breakout Zero',
      rows: [
        '......Y...',
        '......d...',
        '...SSSS...',
        '..SCCCCS..',
        '..SSSSSS..',
        '.d.d..d.d.',
        'nn.nn.nn.n',
        'nn.nn.nn.n',
        'dddddddddd',
        '..........'
      ]
    },
    {
      id: 'vehscooter',
      name: 'Scooter',
      category: 'vehicles',
      author: 'Breakout Zero',
      rows: [
        '.......MM.',
        '......MM..',
        '......MM..',
        '......TT..',
        '.TT...TT..',
        '.TTTTTTT..',
        '.TTTTTTT..',
        'nn.TT..nn.',
        'nn.....nn.',
        '..........'
      ]
    },
    {
      id: 'vehcapsule',
      name: 'Capsule Pod',
      category: 'vehicles',
      author: 'Breakout Zero',
      rows: [
        '....AA....',
        '...AWWA...',
        '...ACcA...',
        '..SSSSSS..',
        '..SWRRWS..',
        '..SWRRWS..',
        '.dSSSSSSd.',
        '.d.OYYO.d.',
        '...OYYO...',
        '....OO....'
      ]
    }
  ];

  Object.assign(BZ, { VEHICLES_LEVELS });
})();

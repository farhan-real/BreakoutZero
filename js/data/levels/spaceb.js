/* More cosmic, orbital, and deep-space pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const SPACEB_LEVELS = [
    {
      id: 'spnebula',
      name: 'Nebula',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        '..VV..PP..',
        '.VPPCCPPV.',
        'VPPcWWcPPV',
        '.VPPCCPP..',
        '..VVPPAA..',
        '..AAPPVV..',
        '.AACCWWAA.',
        '.VVAAUUAA.',
        '..UU..VV..',
        '..........'
      ]
    },
    {
      id: 'sppulsar',
      name: 'Pulsar',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        'C........C',
        '.C..WW..C.',
        '..c.WW.c..',
        '...cWWc...',
        '..CCWWCC..',
        '..CCWWCC..',
        '...cWWc...',
        '..c.WW.c..',
        '.C..WW..C.',
        'C........C'
      ]
    },
    {
      id: 'spstation',
      name: 'Orbital Rig',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        'UU.SSSS.UU',
        'UU..SS..UU',
        'UU.SSSS.UU',
        'UUUUWWUUUU',
        'SSSWCCWSSS',
        'SSSWCCWSSS',
        'UUUUWWUUUU',
        'UU.SSSS.UU',
        'UU..SS..UU',
        'UU.SSSS.UU'
      ]
    },
    {
      id: 'splander',
      name: 'Moon Lander',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        '...SSSS...',
        '..SWWWWS..',
        '..SWnnWS..',
        '..SSSSSS..',
        '..YYYYYY..',
        '.YYoYYoYY.',
        '.d.YYYY.d.',
        'd..d..d..d',
        'dd......dd',
        '..........'
      ]
    },
    {
      id: 'spdwarf',
      name: 'Red Dwarf',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        '..rRRRRr..',
        '.rROOORRr.',
        'rROYYYYORr',
        'ROYYWWYORR',
        'ROYYWWYORR',
        'rROYYYYORr',
        '.rROOORRr.',
        '..rRRRRr..',
        '..........',
        '..........'
      ]
    },
    {
      id: 'spbelt',
      name: 'Asteroids',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        'dd......d.',
        'dd..dd..dd',
        '....dd....',
        '..d....dd.',
        '.ddd..ddd.',
        '..d..d..d.',
        '....ddd...',
        'dd...d..dd',
        'dd..dd...d',
        '..........'
      ]
    },
    {
      id: 'spbinary',
      name: 'Twin Orbit',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        '.YY....CC.',
        'YWWY..CWWC',
        'YYYY..CCCC',
        '.YY.dd.CC.',
        '...d..d...',
        '...d..d...',
        '..d....d..',
        '.C......Y.',
        '..........',
        '..........'
      ]
    },
    {
      id: 'spwormhole',
      name: 'Wormhole',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        'VVVVVVVVVV',
        'VUUUUUUUUV',
        'VUAAAAAAUV',
        'VUACCCCAAV',
        'VUACnnCAAV',
        'VUACnnCAAV',
        'VUACCCCAAV',
        'VUAAAAAAUV',
        'VUUUUUUUUV',
        'VVVVVVVVVV'
      ]
    },
    {
      id: 'spflare',
      name: 'Solar Flare',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        'R.O.YY.O.R',
        '.ROYYYYOR.',
        'OYYYYYYYYO',
        '.OYYWWYYO.',
        'RYYWWWWYYR',
        'RYYWWWWYYR',
        '.OYYWWYYO.',
        'OYYYYYYYYO',
        '.ROYYYYOR.',
        'R.O.YY.O.R'
      ]
    },
    {
      id: 'spbase',
      name: 'Dome Base',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        '....cc....',
        '..ccWWcc..',
        '.cWWWWWWc.',
        '.cWCCCCWc.',
        'SSWWWWWWSS',
        'SWWWnnWWWS',
        'SWWWnnWWWS',
        'SSSSSSSSSS',
        'dddddddddd',
        '..........'
      ]
    },
    {
      id: 'spstars',
      name: 'Starfield',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        'W...Y...c.',
        '..c...W...',
        '....W...Y.',
        'Y..c..W...',
        '.W...Y..c.',
        '...W...W..',
        'c...c...Y.',
        '..Y..W....',
        'W...Y..c..',
        '..c...W...'
      ]
    },
    {
      id: 'spprobe',
      name: 'Deep Probe',
      category: 'space',
      author: 'Breakout Zero',
      rows: [
        '....WW....',
        '...WWWW...',
        '..WWCCWW..',
        '...WWWW...',
        '....SS....',
        'SS..SS..SS',
        'AA..SS..AA',
        'AA..YY..AA',
        '....OO....',
        '..........'
      ]
    }
  ];

  Object.assign(BZ, { SPACEB_LEVELS });
})();

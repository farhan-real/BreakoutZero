/* Iconic emblem, tech mark, and graphic symbol levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const LOGOS_LEVELS = [
    {
      id: 'logoplay',
      name: 'Play Emblem',
      category: 'logos',
      author: 'Breakout Zero',
      rows: [
        '.RRRRRRRR.',
        'RRRRRRRRRR',
        'RRRWWWRRRR',
        'RRRWWWWRRR',
        'RRRWWWWWRR',
        'RRRWWWWRRR',
        'RRRWWWRRRR',
        'RRRRRRRRRR',
        '.RRRRRRRR.',
        '..........'
      ]
    },
    {
      id: 'logopower',
      name: 'Power Mark',
      category: 'logos',
      author: 'Breakout Zero',
      rows: [
        '....GG....',
        '..G.GG.G..',
        '.GG.GG.GG.',
        'GG..GG..GG',
        'GG..GG..GG',
        'GG......GG',
        'GG......GG',
        '.GG....GG.',
        '..GGGGGG..',
        '..........'
      ]
    },
    {
      id: 'logowifi',
      name: 'Wi-Fi Waves',
      category: 'logos',
      author: 'Breakout Zero',
      rows: [
        '..CCCCCC..',
        '.CC....CC.',
        'CC.AAAA.CC',
        '..AA..AA..',
        '.AA.UU.AA.',
        '...U..U...',
        '....WW....',
        '...WWWW...',
        '....WW....',
        '..........'
      ]
    },
    {
      id: 'logoyinyang',
      name: 'Yin Yang',
      category: 'logos',
      author: 'Breakout Zero',
      rows: [
        '..WWnnnn..',
        '.WWnnWWnn.',
        'WWWnnWWnnn',
        'WWWWnnnnnn',
        'WWWWWnnnnn',
        'WWWWWWnnnn',
        'WWWnnWWnnn',
        '.WWnnWWnn.',
        '..WWnnnn..',
        '..........'
      ]
    },
    {
      id: 'logoatom',
      name: 'Atom Mark',
      category: 'logos',
      author: 'Breakout Zero',
      rows: [
        '..C....C..',
        '.C.C..C.C.',
        '.C..CC..C.',
        '..C.YY.C..',
        '...YBBY...',
        '..C.YY.C..',
        '.C..CC..C.',
        '.C.C..C.C.',
        '..C....C..',
        '..........'
      ]
    },
    {
      id: 'logorecycle',
      name: 'Recycle',
      category: 'logos',
      author: 'Breakout Zero',
      rows: [
        '....GG....',
        '...GLLG...',
        '..GL..LG..',
        '.GL....LG.',
        'GL..gg..LG',
        '.G..gg..G.',
        '.GG....GG.',
        '..GGGGGG..',
        '...GGGG...',
        '..........'
      ]
    },
    {
      id: 'logopeace',
      name: 'Peace Sign',
      category: 'logos',
      author: 'Breakout Zero',
      rows: [
        '..VVVVVV..',
        '.VV.VV.VV.',
        'VV..VV..VV',
        'VV..VV..VV',
        'VV.VVVV.VV',
        'VVVVVVVVVV',
        'VV.V..V.VV',
        '.VV.VV.VV.',
        '..VVVVVV..',
        '..........'
      ]
    },
    {
      id: 'logotarget',
      name: 'Target Mark',
      category: 'logos',
      author: 'Breakout Zero',
      rows: [
        '..RRRRRR..',
        '.RWWWWWWR.',
        'RWWRRRRWWR',
        'RWRWWWWRWR',
        'RWRWBBWRWR',
        'RWRWBBWRWR',
        'RWRWWWWRWR',
        'RWWRRRRWWR',
        '.RWWWWWWR.',
        '..RRRRRR..'
      ]
    },
    {
      id: 'logorss',
      name: 'RSS Signal',
      category: 'logos',
      author: 'Breakout Zero',
      rows: [
        'OOOOOOOOOO',
        'OOWWWOOOOO',
        'OOWWWWOOOO',
        'OOOOOWWOOO',
        'OOWWWOWWOO',
        'OOWWWOWWOO',
        'OOOOOWWWOO',
        'OOWWOOOOOO',
        'OOWWOOOOOO',
        'OOOOOOOOOO'
      ]
    },
    {
      id: 'logoshield',
      name: 'Shield Crest',
      category: 'logos',
      author: 'Breakout Zero',
      rows: [
        '.SSSSSSSS.',
        'SUUUUUUUUS',
        'SUUAAAAUUS',
        'SUA.YY.AUS',
        'SUAAYYAAUS',
        'SUA.YY.AUS',
        '.SUAAAAUS.',
        '..SUUUUS..',
        '...SUUS...',
        '....SS....'
      ]
    },
    {
      id: 'logomusic',
      name: 'Music Mark',
      category: 'logos',
      author: 'Breakout Zero',
      rows: [
        '....PPPPPP',
        '....PP..PP',
        '....PP..PP',
        '....PP..PP',
        '....PP..PP',
        '..PPPP..PP',
        '.PPPPP.PPP',
        '.PPPP..PPP',
        '..PP....PP',
        '..........'
      ]
    },
    {
      id: 'logocompass',
      name: 'Compass Rose',
      category: 'logos',
      author: 'Breakout Zero',
      rows: [
        '....RR....',
        '....RR....',
        '..d.WW.d..',
        '...WRRW...',
        'AAWWBBWWAA',
        'AAWWBBWWAA',
        '...WWWW...',
        '..d.WW.d..',
        '....AA....',
        '....AA....'
      ]
    }
  ];

  Object.assign(BZ, { LOGOS_LEVELS });
})();

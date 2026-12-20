/* Abstract geometric pixel levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const ABSTRACT_LEVELS = [
    {
      id: 'absstairs',
      name: 'Stairs',
      category: 'abstract',
      author: 'Breakout Zero',
      rows: [
        'AA......',
        'AA......',
        'UUAA....',
        'UUAA....',
        'VVUUAA..',
        'VVUUAA..',
        'PPVVUUAA',
        'PPVVUUAA'
      ]
    },
    {
      id: 'abshelix',
      name: 'Helix',
      category: 'abstract',
      author: 'Breakout Zero',
      rows: [
        '.CC....PP.',
        '..CC..PP..',
        '...CCPP...',
        '...PPCC...',
        '..PP..CC..',
        '.PP....CC.',
        '..PP..CC..',
        '...PPCC...',
        '...CCPP...',
        '..CC..PP..'
      ]
    },
    {
      id: 'absdiamond',
      name: 'Diamond',
      category: 'abstract',
      author: 'Breakout Zero',
      rows: [
        '....Y....',
        '...YOY...',
        '..YOROY..',
        '.YORBROY.',
        'YORBWBROY',
        '.YORBROY.',
        '..YOROY..',
        '...YOY...',
        '....Y....'
      ]
    },
    {
      id: 'abschecker',
      name: 'Checkerboard',
      category: 'abstract',
      author: 'Breakout Zero',
      rows: [
        'C.A.U.I.V',
        '.A.U.I.V.',
        'A.U.I.V.P',
        '.U.I.V.P.',
        'U.I.V.P.p',
        '.I.V.P.p.',
        'I.V.P.p.R',
        '.V.P.p.R.',
        'V.P.p.R.O'
      ]
    },
    {
      id: 'absvortex',
      name: 'Spiral',
      category: 'abstract',
      author: 'Breakout Zero',
      rows: [
        'UUUUUUUUU',
        'U.......U',
        'U.CCCCC.U',
        'U.C...C.U',
        'U.C.B.C.U',
        'U.C.G.C.U',
        'U.C.G.C.U',
        'U...GGG.U',
        'UUUUUUU.U'
      ]
    },
    {
      id: 'abssignal',
      name: 'Bars',
      category: 'abstract',
      author: 'Breakout Zero',
      rows: [
        '........G',
        '.......GG',
        '......LGG',
        '.....YLGG',
        '....OYLGG',
        '...ROYLGG',
        '..pROYLGG',
        '.VpROYLGG',
        'UVpROYLGG'
      ]
    },
    {
      id: 'abscross',
      name: 'Cross',
      category: 'abstract',
      author: 'Breakout Zero',
      rows: [
        'TT..Y..TT',
        'TM.YYY.MT',
        '..MYBYM..',
        '.YYBWBYY.',
        'YYBWYWBYY',
        '.YYBWBYY.',
        '..MYBYM..',
        'TM.YYY.MT',
        'TT..Y..TT'
      ]
    },
    {
      id: 'absvault',
      name: 'Vault',
      category: 'abstract',
      author: 'Breakout Zero',
      rows: [
        'SSSSSSSSSS',
        'S.YYYYYY.S',
        'S.YOOOOY.S',
        'S.YOBBOY.S',
        'S.YOBBOY.S',
        'S.YOOOOY.S',
        'S.YYYYYY.S',
        'S........S',
        'SSS....SSS',
        '..........'
      ]
    }
  ];

  Object.assign(BZ, { ABSTRACT_LEVELS });
})();

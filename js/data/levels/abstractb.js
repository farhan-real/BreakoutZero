/* More geometric, optical, and abstract pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const ABSTRACTB_LEVELS = [
    {
      id: 'abschevron',
      name: 'Chevron',
      category: 'abstract',
      author: 'Breakout Zero',
      rows: [
        'CC......CC',
        '.CC....CC.',
        '..CC..CC..',
        'AA.CCCC.AA',
        '.AA.CC.AA.',
        '..AA..AA..',
        'VV.AAAA.VV',
        '.VV.AA.VV.',
        '..VV..VV..',
        '...VVVV...'
      ]
    },
    {
      id: 'abslaby',
      name: 'Labyrinth',
      category: 'abstract',
      author: 'Breakout Zero',
      rows: [
        'CCCCCCCCCC',
        'C........C',
        'C.AAAAAA.C',
        'C.A....A.C',
        'C.A.VV.A.C',
        'C.A.V..A.C',
        'C.A.VVVA.C',
        'C.A......C',
        'C.AAAAAAAA',
        'C.........'
      ]
    },
    {
      id: 'absmosaic',
      name: 'Mosaic',
      category: 'abstract',
      author: 'Breakout Zero',
      rows: [
        'RRYYCCGGPP',
        'RRYYCCGGPP',
        'GGPPRRYYCC',
        'GGPPRRYYCC',
        'CCGGPPRRYY',
        'CCGGPPRRYY',
        'YYCCGGPPRR',
        'YYCCGGPPRR',
        '..........',
        '..........'
      ]
    },
    {
      id: 'absprism',
      name: 'Prism Grid',
      category: 'abstract',
      author: 'Breakout Zero',
      rows: [
        'R.O.Y.G.C.',
        '.O.Y.G.C.U',
        'Y.G.C.U.V.',
        '.G.C.U.V.P',
        'C.U.V.P.R.',
        '.U.V.P.R.O',
        'V.P.R.O.Y.',
        '.P.R.O.Y.G',
        '..........',
        '..........'
      ]
    },
    {
      id: 'abswaves',
      name: 'Wave Field',
      category: 'abstract',
      author: 'Breakout Zero',
      rows: [
        '.CC....CC.',
        'C..C..C..C',
        '....CC....',
        '.AA....AA.',
        'A..A..A..A',
        '....AA....',
        '.UU....UU.',
        'U..U..U..U',
        '....UU....',
        '..........'
      ]
    },
    {
      id: 'absrings',
      name: 'Twin Rings',
      category: 'abstract',
      author: 'Breakout Zero',
      rows: [
        '.PPPP.....',
        'P....P....',
        'P..CCC..P.',
        'P.C..PC.P.',
        '.PCPP.CP..',
        '..C...C...',
        '..C...C...',
        '...CCC....',
        '..........',
        '..........'
      ]
    },
    {
      id: 'absnoise',
      name: 'Pixel Rain',
      category: 'abstract',
      author: 'Breakout Zero',
      rows: [
        'C.A.G.C.A.',
        '.G.C.A.G.C',
        'A.C.G.A.C.',
        '.C.A.C.G.A',
        'G.A.C.A.G.',
        '.A.G.C.C.A',
        'C.G.A.G.C.',
        '.G.C.A.A.G',
        '..........',
        '..........'
      ]
    },
    {
      id: 'absdiag',
      name: 'Split Diag',
      category: 'abstract',
      author: 'Breakout Zero',
      rows: [
        'RRRRRRRRRW',
        'RRRRRRRRWC',
        'RRRRRRRWWC',
        'RRRRRRWCCC',
        'RRRRRWCCCC',
        'RRRRWCCCCC',
        'RRRWCCCCCC',
        'RRWCCCCCCC',
        'RWCCCCCCCC',
        'WCCCCCCCCC'
      ]
    },
    {
      id: 'absconcen',
      name: 'Concentric',
      category: 'abstract',
      author: 'Breakout Zero',
      rows: [
        'OOOOOOOOOO',
        'O........O',
        'O.YYYYYY.O',
        'O.Y....Y.O',
        'O.Y.CC.Y.O',
        'O.Y.CC.Y.O',
        'O.Y....Y.O',
        'O.YYYYYY.O',
        'O........O',
        'OOOOOOOOOO'
      ]
    },
    {
      id: 'abscube',
      name: 'Iso Cube',
      category: 'abstract',
      author: 'Breakout Zero',
      rows: [
        '....CC....',
        '..CCCCCC..',
        'CCCCCCCCCC',
        'AAAAWWWWUU',
        'AAAAWWWWUU',
        'AAAAWWWWUU',
        'AAAAWWWWUU',
        '.AAAWWWUU.',
        '..AAWWUU..',
        '...AWWU...'
      ]
    },
    {
      id: 'absbraid',
      name: 'Braid',
      category: 'abstract',
      author: 'Breakout Zero',
      rows: [
        'RR..GG..UU',
        '.RR.GG.UU.',
        '..RRGGUU..',
        '..GGUURR..',
        '.GG.UU.RR.',
        'GG..UU..RR',
        '.GG.RR.UU.',
        '..GGRRUU..',
        '..RRUUGG..',
        '.RR.UU.GG.'
      ]
    },
    {
      id: 'abslattice',
      name: 'Lattice',
      category: 'abstract',
      author: 'Breakout Zero',
      rows: [
        'WW.WW.WW.W',
        '.CC..CC..C',
        'WW.WW.WW.W',
        '.AA..AA..A',
        'WW.WW.WW.W',
        '.VV..VV..V',
        'WW.WW.WW.W',
        '.PP..PP..P',
        '..........',
        '..........'
      ]
    }
  ];

  Object.assign(BZ, { ABSTRACTB_LEVELS });
})();

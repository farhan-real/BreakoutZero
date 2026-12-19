/* Music instruments, audio gear, and sound pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const MUSIC_LEVELS = [
    {
      id: 'musvinyl',
      name: 'Vinyl Record',
      category: 'music',
      author: 'Breakout Zero',
      rows: [
        '..nnnnnn..',
        '.nndnddnn.',
        'ndnnnnnndn',
        'nnnnRRnnnn',
        'nnRRWWRRnn',
        'nnRRWWRRnn',
        'nnnnRRnnnn',
        'ndnnnnnndn',
        '.nndnddnn.',
        '..nnnnnn..'
      ]
    },
    {
      id: 'muscassette',
      name: 'Cassette',
      category: 'music',
      author: 'Breakout Zero',
      rows: [
        '..........',
        'nnnnnnnnnn',
        'nOOOOOOOOO',
        'nOWWWWWWWn',
        'nOWnWWnOWn',
        'nOWWWWWWWn',
        'nnnnnnnnnn',
        'nn.nnnn.nn',
        'nnnnnnnnnn',
        '..........'
      ]
    },
    {
      id: 'musmic',
      name: 'Microphone',
      category: 'music',
      author: 'Breakout Zero',
      rows: [
        '...SSSS...',
        '..SdSdSS..',
        '..SdSdSS..',
        '..SSSSSS..',
        '...nnnn...',
        '....nn....',
        '....nn....',
        '....nn....',
        '...nnnn...',
        '..dddddd..'
      ]
    },
    {
      id: 'muspiano',
      name: 'Piano Keys',
      category: 'music',
      author: 'Breakout Zero',
      rows: [
        '..........',
        'nnnnnnnnnn',
        'WWnWWnWnWW',
        'WWnWWnWnWW',
        'WWnWWnWnWW',
        'WWnWWnWnWW',
        'WWWWWWWWWW',
        'WWWWWWWWWW',
        'dddddddddd',
        '..........'
      ]
    },
    {
      id: 'musdrums',
      name: 'Drum Kit',
      category: 'music',
      author: 'Breakout Zero',
      rows: [
        'YYY....YYY',
        '.d......d.',
        '.d.RRRR.d.',
        '.d.RRRR.d.',
        '.dRRRRRRd.',
        '.RWWWWWWWR',
        '.RWWYYWWWR',
        '.RWWWWWWWR',
        '.d.RRRR.d.',
        '..........'
      ]
    },
    {
      id: 'mustrumpet',
      name: 'Trumpet',
      category: 'music',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '.......YY.',
        '...Y.Y.YYY',
        'YYYYYYYYYY',
        'YYYYYYYYYY',
        '...Y.Y.YYY',
        '.......YY.',
        '..........',
        '..........',
        '..........'
      ]
    },
    {
      id: 'mussax',
      name: 'Saxophone',
      category: 'music',
      author: 'Breakout Zero',
      rows: [
        '.nY.......',
        '..YY......',
        '...Y......',
        '...Yo.....',
        '...Yo.....',
        '...Yo..Y..',
        '...Yo.YYY.',
        '...YooYYY.',
        '....YYYY..',
        '.....YY...'
      ]
    },
    {
      id: 'mussynth',
      name: 'Synthesizer',
      category: 'music',
      author: 'Breakout Zero',
      rows: [
        '..........',
        'nnnnnnnnnn',
        'nR.Y.G.C.n',
        'nPPPPPPPPn',
        'nWWnWnWWnn',
        'nWWnWnWWnn',
        'nWWWWWWWWn',
        'nnnnnnnnnn',
        '..........',
        '..........'
      ]
    },
    {
      id: 'musboombox',
      name: 'Boombox',
      category: 'music',
      author: 'Breakout Zero',
      rows: [
        '..SSSSSS..',
        '..S....S..',
        'nnnnnnnnnn',
        'ndddYYdddn',
        'ndWdnndWdn',
        'ndddnnWddn',
        'ndWdnndWdn',
        'nddddddddn',
        'nnnnnnnnnn',
        '..........'
      ]
    },
    {
      id: 'musclef',
      name: 'Music Clef',
      category: 'music',
      author: 'Breakout Zero',
      rows: [
        '.....VV...',
        '....V..V..',
        '....V..V..',
        '.....VV...',
        '....VV....',
        '...VVVV...',
        '..VV.V.V..',
        '..VV.V.V..',
        '...VVVV...',
        '..V..V....'
      ]
    },
    {
      id: 'musturn',
      name: 'Turntable',
      category: 'music',
      author: 'Breakout Zero',
      rows: [
        'dddddddddd',
        'dnnnnnnSSd',
        'dnWWWWn.Sd',
        'dnWnnWn.Sd',
        'dnWnnWn.Sd',
        'dnWWWWn.Sd',
        'dnnnnnn.Sd',
        'dG.Y.R.SSd',
        'dddddddddd',
        '..........'
      ]
    },
    {
      id: 'musspeaker',
      name: 'Speaker',
      category: 'music',
      author: 'Breakout Zero',
      rows: [
        '.nnnnnnnn.',
        '.nddddddn.',
        '.ndWWWWdn.',
        '.ndWnnWdn.',
        '.nddddddn.',
        '.ndWWWWdn.',
        '.ndWnnWdn.',
        '.ndWnnWdn.',
        '.ndWWWWdn.',
        '.nnnnnnnn.'
      ]
    }
  ];

  Object.assign(BZ, { MUSIC_LEVELS });
})();

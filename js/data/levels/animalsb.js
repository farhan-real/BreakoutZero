/* More animal and sea creature pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const ANIMALSB_LEVELS = [
    {
      id: 'anipenguin',
      name: 'Penguin',
      category: 'animals',
      author: 'Breakout Zero',
      rows: [
        '...nnnn...',
        '..nWWWWn..',
        '..nWnWWn..',
        '..noYYon..',
        '.nnWWWWnn.',
        '.nWWWWWWn.',
        '.nWWWWWWn.',
        '..nnWWnn..',
        '.OOO..OOO.',
        '..........'
      ]
    },
    {
      id: 'anicrab',
      name: 'Crab',
      category: 'animals',
      author: 'Breakout Zero',
      rows: [
        'RR......RR',
        'R.R....R.R',
        'RR.RRRR.RR',
        '..RRnRnR..',
        '.RRRRRRRR.',
        'RRRRRRRRRR',
        'R.RRRRRR.R',
        'R..R..R..R',
        '..........',
        '..........'
      ]
    },
    {
      id: 'anijelly',
      name: 'Jellyfish',
      category: 'animals',
      author: 'Breakout Zero',
      rows: [
        '..PPPPPP..',
        '.PPWWWWPP.',
        'PPWPPPPWPP',
        'PPPPPPPPPP',
        '.PPPPPPPP.',
        '.P..PP..P.',
        'P..P..P..P',
        '.P.P..P.P.',
        '..P....P..',
        '..........'
      ]
    },
    {
      id: 'anilady',
      name: 'Ladybug',
      category: 'animals',
      author: 'Breakout Zero',
      rows: [
        '..n.nn.n..',
        '...nnnn...',
        '..RRRRRR..',
        '.RnRnnRnR.',
        '.RRRnnRRR.',
        '.RnRnnRnR.',
        '.RRRnnRRR.',
        '..RRRRRR..',
        '...R..R...',
        '..........'
      ]
    },
    {
      id: 'aniduck',
      name: 'Duck',
      category: 'animals',
      author: 'Breakout Zero',
      rows: [
        '..YYYY....',
        '.YYnYYY...',
        '.YYYYYOOO.',
        '..YYYYOO..',
        '...YYYY...',
        '..YYYYYYY.',
        '.YYoYYYYY.',
        '.YYYYYYYY.',
        '..YYYYYY..',
        'CCCCCCCCCC'
      ]
    },
    {
      id: 'anitabcat',
      name: 'Tabby Cat',
      category: 'animals',
      author: 'Breakout Zero',
      rows: [
        'h..h......',
        'hhhh......',
        'hGnG...hh.',
        'hhhh...hh.',
        '.hhh..hh..',
        '.hhhhhhh..',
        '.hhohhho..',
        '.hh...hh..',
        '.hh...hh..',
        '..........'
      ]
    },
    {
      id: 'anipuppy',
      name: 'Puppy',
      category: 'animals',
      author: 'Breakout Zero',
      rows: [
        'hh.oooo.hh',
        'hhoooooohh',
        'hhoWoWwohh',
        '.ooonnooo.',
        '..ooRRoo..',
        '..oooooo..',
        '..oeeeeo..',
        '..oo..oo..',
        '..ee..ee..',
        '..........'
      ]
    },
    {
      id: 'anipanda',
      name: 'Panda',
      category: 'animals',
      author: 'Breakout Zero',
      rows: [
        '.nn....nn.',
        '.nWWWWWWn.',
        'WWWWWWWWWW',
        'WnnWWWWnnW',
        'WnWnnnnWnW',
        'WWWWnnWWWW',
        '.WWnnnnWW.',
        '..WWWWWW..',
        '.nnWWWWnn.',
        '.nn....nn.'
      ]
    },
    {
      id: 'aniflaming',
      name: 'Flamingo',
      category: 'animals',
      author: 'Breakout Zero',
      rows: [
        '...pppp...',
        '..pWppn...',
        '..pp..nn..',
        '...pp.....',
        '...pp.....',
        '..pppppp..',
        '.ppppppp..',
        '..ppppp...',
        '...p.p....',
        '...p..p...'
      ]
    },
    {
      id: 'anibat',
      name: 'Night Bat',
      category: 'animals',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '..n.nn.n..',
        'nn.nnnn.nn',
        'nnnYnYnYnn',
        'nnnnnnnnnn',
        'nn.nnnn.nn',
        'n...nn...n',
        '..........',
        '..........',
        '..........'
      ]
    },
    {
      id: 'anisea',
      name: 'Seahorse',
      category: 'animals',
      author: 'Breakout Zero',
      rows: [
        '...CCC....',
        '..CCnCC...',
        '.CCCCCCC..',
        '...CCC....',
        '..CCCC....',
        '..CYYC....',
        '...CYYC...',
        '...CCC....',
        '..CC.CC...',
        '..CCC.....'
      ]
    },
    {
      id: 'anisnail',
      name: 'Snail',
      category: 'animals',
      author: 'Breakout Zero',
      rows: [
        '.......e.e',
        '.......e.e',
        '..oooo.ee.',
        '.ohhhhoee.',
        'ohoooohoee',
        'ohoohoohoe',
        'ohooooohoe',
        '.ooooooee.',
        'eeeeeeeeee',
        '..........'
      ]
    }
  ];

  Object.assign(BZ, { ANIMALSB_LEVELS });
})();

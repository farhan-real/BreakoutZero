/* Character, mask, and expressive portrait pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const PORTRAITS_LEVELS = [
    {
      id: 'portrobot',
      name: 'Robot',
      category: 'portraits',
      author: 'Breakout Zero',
      rows: [
        '....RR....',
        '....dd....',
        '..SSSSSS..',
        '.SSddddSS.',
        '.SdCCddCS.',
        '.SSddddSS.',
        '.SdYYYYdS.',
        '..SSSSSS..',
        '..dS..Sd..',
        '..nn..nn..'
      ]
    },
    {
      id: 'portalien',
      name: 'Alien',
      category: 'portraits',
      author: 'Breakout Zero',
      rows: [
        '..LL..LL..',
        '.LLLLLLLL.',
        'LLLLLLLLLL',
        'LLnnLLnnLL',
        'LnWLLLnnWL',
        'LLLLLLLLLL',
        '.LLLnnLLL.',
        '..LLLLLL..',
        '...LLLL...',
        '....LL....'
      ]
    },
    {
      id: 'portwizard',
      name: 'Wizard',
      category: 'portraits',
      author: 'Breakout Zero',
      rows: [
        '....VV....',
        '...VVYV...',
        '..VVVVVV..',
        '.VVYVVVVV.',
        'VVVVVVVVVV',
        '..eeeeee..',
        '.eeenneee.',
        '.WWWWWWWW.',
        '..WWWWWW..',
        '...WWWW...'
      ]
    },
    {
      id: 'portcat',
      name: 'Cat Face',
      category: 'portraits',
      author: 'Breakout Zero',
      rows: [
        '.o......o.',
        '.oo....oo.',
        '.oOooOooO.',
        '.oOOOOOOo.',
        'ooOGOOOGOo',
        'oOOOppOOOo',
        '.oOOWWOOo.',
        '..ooOOoo..',
        '...oooo...',
        '..........'
      ]
    },
    {
      id: 'portskull',
      name: 'Skull',
      category: 'portraits',
      author: 'Breakout Zero',
      rows: [
        '..WWWWWW..',
        '.WWWWWWWW.',
        'WWWWWWWWWW',
        'WWnnWWnnWW',
        'WWnnWWnnWW',
        'WWWWnnWWWW',
        '.WWdWWdWW.',
        '..WdWWdW..',
        '..WWWWWW..',
        '..........'
      ]
    },
    {
      id: 'portninja',
      name: 'Ninja',
      category: 'portraits',
      author: 'Breakout Zero',
      rows: [
        '..nnnnnn..',
        '.nRRRRRRn.',
        'nRRRRRRRRn',
        'nRnnRRnnRn',
        'nnWWWWWWnn',
        'nnWennWeRn',
        'nnnnnnnnnn',
        '.nnnnnnnn.',
        '..nnnnnn..',
        '..........'
      ]
    },
    {
      id: 'portknight',
      name: 'Knight',
      category: 'portraits',
      author: 'Breakout Zero',
      rows: [
        '...RRRR...',
        '..SRRRRS..',
        '.SSSSSSSS.',
        '.SddSSddS.',
        '.SnnnnnnS.',
        '.SddnnndS.',
        '.SSddddSS.',
        '.SSdSSdSS.',
        '..SSSSSS..',
        '...SSSS...'
      ]
    },
    {
      id: 'portastro',
      name: 'Astronaut',
      category: 'portraits',
      author: 'Breakout Zero',
      rows: [
        '..WWWWWW..',
        '.WWAAAAWW.',
        'WWAcAAAAWW',
        'WWAAAAAUWW',
        'WWUUUUUUWW',
        '.WWAAAAWW.',
        '..WWRRWW..',
        '.WWdSSdWW.',
        '.WWSSSSWW.',
        '..WW..WW..'
      ]
    },
    {
      id: 'portsmiley',
      name: 'Smiley',
      category: 'portraits',
      author: 'Breakout Zero',
      rows: [
        '..YYYYYY..',
        '.YYoYYoYY.',
        'YYYoYYoYYY',
        'YYYnYYnYYY',
        'YYYYYYYYYY',
        'YYoYYYYoYY',
        'YYYoYYoYYY',
        '.YYooooYY.',
        '..YYYYYY..',
        '..........'
      ]
    },
    {
      id: 'portshades',
      name: 'Sunglasses',
      category: 'portraits',
      author: 'Breakout Zero',
      rows: [
        '..YYYYYY..',
        '.YYYYYYYY.',
        'YnnnnnnnnY',
        'YnWnnnnWnY',
        'YnnnYYnnnY',
        'YYYYYYYYYY',
        'YYoYYYYoYY',
        '.YYooooYY.',
        '..YYYYYY..',
        '..........'
      ]
    }
  ];

  Object.assign(BZ, { PORTRAITS_LEVELS });
})();

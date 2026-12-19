/* Computer hardware and electronics pixel-art levels */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const TECH_HARDWARE_LEVELS = [
    {
      id: 'techcpu',
      name: 'CPU Chip',
      category: 'tech',
      author: 'Breakout Zero',
      rows: [
        '..Y.Y.Y.Y.',
        '.SSSSSSSS.',
        'YSnnnnnnSY',
        '.SnCCCCnS.',
        'YSnCWWCnSY',
        '.SnCWWCnS.',
        'YSnCCCCnSY',
        '.SnSSSSnS.',
        '.SSSSSSSS.',
        '..Y.Y.Y.Y.'
      ]
    },
    {
      id: 'techgpu',
      name: 'GPU Card',
      category: 'tech',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '.dSSSSSSSS',
        '.dnnnnnnnS',
        '.dnCCnCCnS',
        '.dCWWCWnCS',
        '.dnCCnCCnS',
        '.dnnnnnnnS',
        '.dYYYY.YY.',
        '..........',
        '..........'
      ]
    },
    {
      id: 'techfloppy',
      name: 'Floppy Disk',
      category: 'tech',
      author: 'Breakout Zero',
      rows: [
        'UUUUUUUUU.',
        'UUSSSSSSUU',
        'UUSnnSSSUU',
        'UUSnnSSSUU',
        'UUUUUUUUUU',
        'UUWWWWWWUU',
        'UUWAAAAWUU',
        'UUWWWWWWUU',
        'UUWAAAAWUU',
        'UUUUUUUUUU'
      ]
    },
    {
      id: 'techusb',
      name: 'USB Plug',
      category: 'tech',
      author: 'Breakout Zero',
      rows: [
        '...SSSS...',
        '...SnSS...',
        '...SnSS...',
        '...SSSS...',
        '..nnnnnn..',
        '..nCCCCn..',
        '..nnnnnn..',
        '...nnnn...',
        '....dd....',
        '....dd....'
      ]
    },
    {
      id: 'techram',
      name: 'RAM Stick',
      category: 'tech',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '..........',
        'GGGGGGGGGG',
        'GnGnGnGnGn',
        'GnGnGnGnGn',
        'GGGGGGGGGG',
        'YYYY.YYYYY',
        '..........',
        '..........',
        '..........'
      ]
    },
    {
      id: 'techmobo',
      name: 'Motherboard',
      category: 'tech',
      author: 'Breakout Zero',
      rows: [
        'gggggggggg',
        'gSSSSggGGg',
        'gSnCSggGGg',
        'gSSSSgYggg',
        'ggggggYggg',
        'gRRRRgYggg',
        'gddddgYggg',
        'gRRRRggggg',
        'gddddgSSSg',
        'gggggggggg'
      ]
    },
    {
      id: 'techserver',
      name: 'Server Rack',
      category: 'tech',
      author: 'Breakout Zero',
      rows: [
        '.nnnnnnnn.',
        '.nG.SSSSn.',
        '.nnnnnnnn.',
        '.nC.SSSSn.',
        '.nnnnnnnn.',
        '.nG.SSSSn.',
        '.nnnnnnnn.',
        '.nY.SSSSn.',
        '.nnnnnnnn.',
        '.dd....dd.'
      ]
    },
    {
      id: 'techmonitor',
      name: 'Monitor',
      category: 'tech',
      author: 'Breakout Zero',
      rows: [
        'nnnnnnnnnn',
        'nCCCCCCCCn',
        'nCCWWCCCCn',
        'nCWCCCCCCn',
        'nCCCCCCCCn',
        'nAAAUUUUAn',
        'nnnnnnnnnn',
        '....dd....',
        '..dddddd..',
        '..........'
      ]
    },
    {
      id: 'techkeybd',
      name: 'Keyboard',
      category: 'tech',
      author: 'Breakout Zero',
      rows: [
        '..........',
        '..........',
        'dddddddddd',
        'dWnWnWnWnd',
        'dnWnWnWnWd',
        'dWnWWWWnWd',
        'dddddddddd',
        '..........',
        '..........',
        '..........'
      ]
    },
    {
      id: 'techmouse',
      name: 'Tech Mouse',
      category: 'tech',
      author: 'Breakout Zero',
      rows: [
        '....dd....',
        '...dWWd...',
        '..WWnWWW..',
        '..WWnWWW..',
        '..WWWWWW..',
        '..WWWWWW..',
        '..WWWWWW..',
        '..WWCCWW..',
        '...WWWW...',
        '....WW....'
      ]
    },
    {
      id: 'techhdd',
      name: 'Hard Drive',
      category: 'tech',
      author: 'Breakout Zero',
      rows: [
        '.SSSSSSSS.',
        '.SddddddS.',
        '.SdWWWWdS.',
        '.SdWnnWdS.',
        '.SdWnnWdS.',
        '.SdWWWWdS.',
        '.SddYdddS.',
        '.SddRYddS.',
        '.SddddddS.',
        '.SSSSSSSS.'
      ]
    },
    {
      id: 'techrouter',
      name: 'Wi-Fi Router',
      category: 'tech',
      author: 'Breakout Zero',
      rows: [
        '..C....C..',
        '..n....n..',
        '..n....n..',
        '..n....n..',
        '.nnnnnnnn.',
        '.nG.G.C.n.',
        '.nnnnnnnn.',
        '.dd....dd.',
        '..........',
        '..........'
      ]
    }
  ];

  Object.assign(BZ, { TECH_HARDWARE_LEVELS });
})();

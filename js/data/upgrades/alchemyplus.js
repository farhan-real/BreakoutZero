/* Additional coin and color alchemy upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const ALCHEMY_PLUS_UPGRADES = [
    {
      id: 'doublemint',
      name: 'Twin coin',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'coin',
      max: 4,
      summary: 'Every 5th spawned coin (faster with stacks) is worth 2x.',
      detail: 'Marks regular drops as gleaming twin coins worth double points (every 5th at Lv 1, 4th at Lv 2, 3rd at Lv 3, 2nd at Lv 4).'
    },
    {
      id: 'midastouch',
      name: 'Steel to gold',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'star',
      max: 2,
      summary: 'Falling coins hitting a steel brick convert it to normal.',
      detail: 'Every time a coin bounces against a steel brick, it softens the armor into a single-HP colored brick (and at Lv 2 adds +1 coin value).'
    },
    {
      id: 'painter',
      name: 'Splash coat',
      category: 'alchemy',
      risk: 'benefit',
      icon: 'fill',
      max: 3,
      summary: 'Breaking a brick can repaint its 4 direct neighbors.',
      detail: 'Has a 30% chance per stack to splash the broken brick color onto up, down, left, and right neighboring color bricks.'
    }
  ];

  Object.assign(BZ, { ALCHEMY_PLUS_UPGRADES });
})();

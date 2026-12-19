/* Trick milestones: bombs, walls, saves, paint, and odd finishes */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const pr = (p) => p.progress || {};
  const t = (p) => pr(p).totals || {};
  const b = (p) => pr(p).best || {};

  const TRICK_EXTRA_MILESTONES = [
    {
      id: 'sweep_around',
      name: 'No Bombs Hit',
      desc: 'Clear a stage that started with bombs without setting off any.',
      cat: 'tricks',
      icon: 'shield',
      value: (p) => t(p).bombsAvoidedStages || 0,
      levels: [
        { target: 1, tier: 'regular' },
        { target: 5, tier: 'veteran' }
      ]
    },
    {
      id: 'bomb_defuser',
      name: 'Bombs Disarmed',
      desc: 'Disarm {t} bomb{s} with Ottawa Treaty.',
      cat: 'tricks',
      icon: 'check',
      value: (p) => t(p).bombsDisarmed || 0,
      levels: [
        { target: 1, tier: 'regular' },
        { target: 10, tier: 'veteran' },
        { target: 30, tier: 'master' }
      ]
    },
    {
      id: 'sapper_chaos',
      name: 'Bombs Planted',
      desc: 'Plant {t} live bomb{s} with Sapper.',
      cat: 'tricks',
      icon: 'bomb',
      value: (p) => t(p).bombsPlanted || 0,
      levels: [
        { target: 1, tier: 'starter' },
        { target: 15, tier: 'regular' },
        { target: 60, tier: 'veteran' }
      ]
    },
    {
      id: 'side_door',
      name: 'Lost Out a Wall',
      desc: 'Lose a ball out the left, right, or top wall.',
      cat: 'tricks',
      icon: 'arrowleft',
      value: (p) => t(p).voidLosses || 0,
      target: 1,
      tier: 'veteran'
    },
    {
      id: 'wrap_loop',
      name: 'Wall Wraps',
      desc: 'Wrap balls through walls or top {t} times.',
      cat: 'tricks',
      icon: 'redo',
      value: (p) => t(p).wrapsTotal || 0,
      levels: [
        { target: 5, tier: 'starter' },
        { target: 30, tier: 'regular' },
        { target: 120, tier: 'veteran' }
      ]
    },
    {
      id: 'multiball_peak',
      name: 'Balls at Once',
      desc: 'Have {t} balls in play at once.',
      cat: 'tricks',
      icon: 'multiball',
      value: (p) => b(p).maxBallsAlive || 1,
      levels: [
        { target: 2, tier: 'starter' },
        { target: 4, tier: 'regular' },
        { target: 8, tier: 'veteran' },
        { target: 14, tier: 'master' }
      ]
    },
    {
      id: 'bumper_cars',
      name: 'Ball Shocks',
      desc: 'Trigger Shocks ball blasts {t} times.',
      cat: 'tricks',
      icon: 'bolt',
      value: (p) => t(p).shockBlasts || 0,
      levels: [
        { target: 1, tier: 'regular' },
        { target: 15, tier: 'veteran' }
      ]
    },
    {
      id: 'ball_saves',
      name: 'Saves Used',
      desc: 'Stay alive with Safe Floor or Extra Life {t} time{s}.',
      cat: 'tricks',
      icon: 'heart',
      value: (p) => t(p).savesUsed || 0,
      levels: [
        { target: 1, tier: 'starter' },
        { target: 10, tier: 'regular' },
        { target: 40, tier: 'veteran' }
      ]
    },
    {
      id: 'double_save',
      name: '2 Saves in 1 Stage',
      desc: 'Use 2 or more saves in the same stage.',
      cat: 'tricks',
      icon: 'heart',
      value: (p) => b(p).maxSavesStage || 0,
      target: 2,
      tier: 'veteran'
    },
    {
      id: 'high_wire',
      name: 'Extra Life Save',
      desc: 'Survive an All or Nothing combo reset using an extra life.',
      cat: 'tricks',
      icon: 'shield',
      value: (p) => t(p).allOrNothingSaves || 0,
      target: 1,
      tier: 'master'
    },
    {
      id: 'steel_finale',
      name: 'Steel Last Brick',
      desc: 'Break a steel brick as the last brick of a stage.',
      cat: 'tricks',
      icon: 'shield',
      value: (p) => t(p).steelFinals || 0,
      target: 1,
      tier: 'regular'
    },
    {
      id: 'blast_finale',
      name: 'Indirect Finish',
      desc: 'Break the last brick with a blast, arc, shockwave, or laser.',
      cat: 'tricks',
      icon: 'bomb',
      value: (p) => t(p).indirectFinals || 0,
      target: 1,
      tier: 'starter'
    },
    {
      id: 'fresh_coat',
      name: 'Bricks Repainted',
      desc: 'Repaint {t} bricks using paint perks.',
      cat: 'tricks',
      icon: 'palette',
      value: (p) => t(p).paintsTotal || 0,
      levels: [
        { target: 5, tier: 'starter' },
        { target: 40, tier: 'regular' },
        { target: 200, tier: 'veteran' }
      ]
    },
    {
      id: 'color_picky',
      name: '5-Color Picky Clear',
      desc: 'Clear a 5+ color stage while holding Picky Eater or Varied Diet.',
      cat: 'tricks',
      icon: 'eye',
      value: (p) => t(p).colorPickyClears || 0,
      target: 1,
      tier: 'veteran'
    },
    {
      id: 'timer_expire',
      name: 'Coin Timer Expired',
      desc: 'Let the 5-second end-of-stage coin timer run out with coins left.',
      cat: 'tricks',
      icon: 'clock',
      value: (p) => t(p).timerExpiredWithCoins || 0,
      target: 1,
      tier: 'starter'
    },
    {
      id: 'tiny_paddle',
      name: 'Narrow Paddle Clear',
      desc: 'Clear a stage with a paddle narrower than 2/12 of the playfield.',
      cat: 'tricks',
      icon: 'minus',
      value: (p) => t(p).tinyPaddleClears || 0,
      target: 1,
      tier: 'veteran'
    },
    {
      id: 'slingshot_ace',
      name: 'Slingshot Boosts',
      desc: 'Trigger Slingshot edge boosts {t} times.',
      cat: 'tricks',
      icon: 'arrowup',
      value: (p) => t(p).slingshotHits || 0,
      levels: [
        { target: 5, tier: 'regular' },
        { target: 35, tier: 'veteran' }
      ]
    }
  ];

  BZ.TRICK_EXTRA_MILESTONES = TRICK_EXTRA_MILESTONES;
})();

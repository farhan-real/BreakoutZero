/* Combat milestones: bricks, bombs, steel, blasts, gadgets, and bounces */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const pr = (p) => p.progress || {};
  const t = (p) => pr(p).totals || {};
  const b = (p) => pr(p).best || {};

  const COMBAT_MILESTONES = [
    {
      id: 'total_bricks',
      name: 'Bricks Broken',
      desc: 'Break {t} total bricks.',
      cat: 'combat',
      icon: 'bomb',
      value: (p) => p.totalBricks || 0,
      levels: [
        { target: 250, tier: 'starter' },
        { target: 1000, tier: 'starter' },
        { target: 3500, tier: 'regular', id: 'bricks_1k', name: '3,500 Bricks' },
        { target: 12000, tier: 'regular' },
        { target: 40000, tier: 'veteran' },
        { target: 125000, tier: 'master' },
        { target: 400000, tier: 'master' }
      ]
    },
    {
      id: 'run_bricks',
      name: 'Bricks in One Run',
      desc: 'Break {t} bricks in a single run.',
      cat: 'combat',
      icon: 'layers',
      value: (p) => b(p).bestRunBricks || 0,
      levels: [
        { target: 350, tier: 'starter' },
        { target: 650, tier: 'regular' },
        { target: 1200, tier: 'veteran' },
        { target: 2500, tier: 'master' }
      ]
    },
    {
      id: 'bombs_detonated',
      name: 'Bombs Set Off',
      desc: 'Detonate {t} bomb{s} in normal runs.',
      cat: 'combat',
      icon: 'bomb',
      value: (p) => t(p).bombsDetonated || 0,
      levels: [
        { target: 5, tier: 'starter' },
        { target: 30, tier: 'regular' },
        { target: 125, tier: 'veteran' },
        { target: 450, tier: 'master' }
      ]
    },
    {
      id: 'blast_chain',
      name: 'Bomb Chain',
      desc: 'Break {t} bricks from 1 bomb blast.',
      cat: 'combat',
      icon: 'flame',
      value: (p) => b(p).maxBlastChain || 0,
      levels: [
        { target: 5, tier: 'starter' },
        { target: 10, tier: 'regular' },
        { target: 20, tier: 'veteran' },
        { target: 36, tier: 'master' }
      ]
    },
    {
      id: 'steel_broken',
      name: 'Steel Broken',
      desc: 'Break {t} steel brick{s}.',
      cat: 'combat',
      icon: 'shield',
      value: (p) => t(p).steelBroken || 0,
      levels: [
        { target: 5, tier: 'starter' },
        { target: 40, tier: 'regular' },
        { target: 175, tier: 'veteran' },
        { target: 600, tier: 'master' }
      ]
    },
    {
      id: 'steel_stage',
      name: 'Steel in One Stage',
      desc: 'Break {t} steel bricks in one stage.',
      cat: 'combat',
      icon: 'shield',
      value: (p) => b(p).maxSteelInStage || 0,
      levels: [
        { target: 6, tier: 'regular' },
        { target: 16, tier: 'veteran' },
        { target: 30, tier: 'master' }
      ]
    },
    {
      id: 'steel_transmuted',
      name: 'Steel to Gold',
      desc: 'Turn {t} steel brick{s} into gold with Transmute or Midas Touch.',
      cat: 'combat',
      icon: 'sparkles',
      value: (p) => t(p).steelTransmuted || 0,
      levels: [
        { target: 5, tier: 'regular' },
        { target: 35, tier: 'veteran' },
        { target: 150, tier: 'master' }
      ]
    },
    {
      id: 'arc_breaks',
      name: 'Lightning Breaks',
      desc: 'Break {t} brick{s} with lightning arcs.',
      cat: 'combat',
      icon: 'bolt',
      value: (p) => t(p).arcBreaks || 0,
      levels: [
        { target: 10, tier: 'starter' },
        { target: 60, tier: 'regular' },
        { target: 250, tier: 'veteran' },
        { target: 900, tier: 'master' }
      ]
    },
    {
      id: 'nova_breaks',
      name: 'Shockwave Breaks',
      desc: 'Break {t} brick{s} with Shockwave.',
      cat: 'combat',
      icon: 'orbit',
      value: (p) => t(p).novaBreaks || 0,
      levels: [
        { target: 10, tier: 'starter' },
        { target: 75, tier: 'regular' },
        { target: 300, tier: 'veteran' },
        { target: 1000, tier: 'master' }
      ]
    },
    {
      id: 'laser_shots',
      name: 'Lasers Fired',
      desc: 'Fire {t} side laser bolt{s}.',
      cat: 'combat',
      icon: 'pierce',
      value: (p) => t(p).laserShots || 0,
      levels: [
        { target: 25, tier: 'starter' },
        { target: 125, tier: 'regular' },
        { target: 500, tier: 'veteran' },
        { target: 1800, tier: 'master' }
      ]
    },
    {
      id: 'laser_breaks',
      name: 'Laser Breaks',
      desc: 'Break {t} brick{s} with lasers.',
      cat: 'combat',
      icon: 'pierce',
      value: (p) => t(p).laserBreaks || 0,
      levels: [
        { target: 10, tier: 'starter' },
        { target: 60, tier: 'regular' },
        { target: 250, tier: 'veteran' },
        { target: 850, tier: 'master' }
      ]
    },
    {
      id: 'mortar_shots',
      name: 'Mortars Fired',
      desc: 'Fire {t} mortar shot{s}.',
      cat: 'combat',
      icon: 'arrowup',
      value: (p) => t(p).mortarShots || 0,
      levels: [
        { target: 5, tier: 'regular' },
        { target: 45, tier: 'veteran' },
        { target: 180, tier: 'master' }
      ]
    },
    {
      id: 'echo_shots',
      name: 'Echo Lasers',
      desc: 'Fire {t} Echo Ball laser{s}.',
      cat: 'combat',
      icon: 'wind',
      value: (p) => t(p).echoShots || 0,
      levels: [
        { target: 5, tier: 'regular' },
        { target: 45, tier: 'veteran' },
        { target: 180, tier: 'master' }
      ]
    },
    {
      id: 'revived_bricks',
      name: 'Bricks Revived',
      desc: 'See {t} brick{s} return from Respawn or Resurrect.',
      cat: 'combat',
      icon: 'redo',
      value: (p) => t(p).revivedBricks || 0,
      levels: [
        { target: 10, tier: 'starter' },
        { target: 60, tier: 'regular' },
        { target: 250, tier: 'veteran' },
        { target: 800, tier: 'master' }
      ]
    },
    {
      id: 'paddle_bounces',
      name: 'Paddle Bounces',
      desc: 'Bounce balls off the paddle {t} times.',
      cat: 'combat',
      icon: 'paddle',
      value: (p) => p.totalPaddleBounces || 0,
      levels: [
        { target: 100, tier: 'starter' },
        { target: 750, tier: 'starter' },
        { target: 3000, tier: 'regular' },
        { target: 12000, tier: 'veteran' },
        { target: 40000, tier: 'master' }
      ]
    },
    {
      id: 'wall_bounces',
      name: 'Wall Bounces',
      desc: 'Bounce balls off walls or top {t} times.',
      cat: 'combat',
      icon: 'orbit',
      value: (p) => p.totalWallBounces || 0,
      levels: [
        { target: 250, tier: 'starter' },
        { target: 1500, tier: 'starter' },
        { target: 6000, tier: 'regular' },
        { target: 25000, tier: 'veteran' },
        { target: 85000, tier: 'master' }
      ]
    },
    {
      id: 'phoenix_sweep',
      name: 'Phoenix Sweep',
      desc: 'Clear a row with Foundation Sacrifice after a ball save 3 times.',
      cat: 'combat',
      icon: 'flame',
      value: (p) => t(p).phoenixSweeps || 0,
      target: 3,
      tier: 'veteran'
    }
  ];

  BZ.COMBAT_MILESTONES = COMBAT_MILESTONES;
})();

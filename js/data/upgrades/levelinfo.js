/* Per-level milestone text, prerequisites, and caps */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { BASE_LEVELS } = BZ;

  const UPGRADE_REQUIRES = {
    happyfamily: ['multiball'],
    groupproject: ['multiball'],
    personalspace: ['multiball'],
    shocks: ['multiball'],
    sacrifice: ['extralife'],
    refill: ['pierce', 'piercecolor', 'opportunity', 'piercetop', 'pierceleft', 'pierceright', 'piercebottom'],
    phoenix: ['extralife'],
    splitangle: ['multiball', 'splitter']
  };

  const UPGRADE_HARD_LIMITS = {
    biggerball: 8,
    extrachoice: 6,
    babysteps: 6,
    varieddiet: 9,
    leftlava: 2,
    rightlava: 2,
    skylava: 2,
    fumes: 2,
    hardhat: 3,
    doubleornothing: 1,
    discoball: 1,
    chill: 1,
    hitstreak: 1,
    pickyeater: 1,
    aura: 1,
    vibrant: 1,
    refill: 1,
    trickledown: 1,
    instantblast: 1,
    roundbricks: 1,
    rerollstock: 4,
    lightning: 4,
    laserpaddle: 4,
    shockwave: 4,
    orbitball: 4,
    midas: 4,
    palette: 1,
    softtouch: 1,
    sidemargin: 2,
    stickycatch: 2,
    topgravity: 3,
    leftgravity: 3,
    splitter: 2,
    twinreroll: 3,
    aftershock: 3,
    doublemint: 4,
    mortar: 3
  };

  const LEVEL_MILESTONES = {
    leftlava: {
      2: 'Lv 2: Removes the left wall completely. Balls and coins can fly out the left side.'
    },
    rightlava: {
      2: 'Lv 2: Removes the right wall completely. Balls and coins can fly out the right side.'
    },
    skylava: {
      2: 'Lv 2: Removes the top wall completely. Balls and coins can fly out the top.'
    },
    passiveincome: {
      2: 'Lv 2+: Moving makes the paddle pass-through for balls as well as coins (150ms window; +100ms per extra level).'
    },
    fumes: {
      2: 'Lv 2: In addition to bricks above, also repaints every brick in the same horizontal row.'
    },
    stickycoins: {
      2: 'Lv 2: Coins stick to bricks of any color, not only matching colors.'
    },
    goldengoose: {
      2: 'Lv 2: Coins also warp to the nearest ball when bouncing off walls.'
    },
    wrapwalls: {
      2: 'Lv 2: Side portals also warp falling coins across the playfield.'
    },
    wraptop: {
      2: 'Lv 2: Top portal also warps coins down above your paddle.'
    },
    steering: {
      2: 'Lv 2+: Draws live velocity direction lines on every ball in flight.'
    },
    clairvoyant: {
      2: 'Lv 2: Switches bricks to hollow outlines so coins and balls behind them stay visible.',
      3: 'Lv 3+: Draws live flight direction lines on every ball.'
    },
    helium: {
      2: 'Lv 2: Coins outside your paddle column slowly float upward.',
      3: 'Lv 3+: Coins outside your paddle column rise rapidly until you move underneath.'
    },
    implosion: {
      2: 'Lv 2+: Also expands explosion radius by +1 brick ring per extra level.'
    },
    shocks: {
      2: 'Lv 2+: Widens the shockwave blast radius when balls collide.'
    },
    ghostcoins: {
      2: 'Lv 2+: Coins glide through intact bricks faster.'
    },
    laserpaddle: {
      2: 'Lv 2+: Fires twin edge bolts with a shorter 2.0s cooldown.'
    },
    shockwave: {
      2: 'Lv 2+: Triggers every 16 bricks and gently nudges nearby coins toward your paddle.'
    },
    lightning: {
      2: 'Lv 2+: Triggers every 3rd direct brick break (was every 4th).'
    }
  };

  function getMilestoneText(id, level) {
    return LEVEL_MILESTONES[id]?.[level] || '';
  }

  function getAllMilestones(id) {
    const m = LEVEL_MILESTONES[id];
    if (!m) return [];
    return Object.keys(m).sort((a, b) => Number(a) - Number(b)).map((k) => m[k]);
  }

  function calcMinCombo(lvl) {
    let base = 1;
    for (let i = 0; i < lvl; i++) base += 3 + i;
    return base;
  }

  function calcMoreLevelsBonus(lvl) {
    const n = Math.max(0, lvl || 0);
    return (n * (n + 1)) / 2;
  }

  function calcSoftPct(lvl) {
    return Math.round(Math.max(0, Math.min(1, 1 - 1.5 / (1 + lvl))) * 100);
  }

  function getUpgradeLevelDesc(upgrade, nextLevel) {
    if (nextLevel >= 2) {
      const special = getMilestoneText(upgrade.id, nextLevel);
      if (special) return special;
    }

    const id = upgrade.id;
    if (id === 'multiball') return `Start every level with ${nextLevel + 1} balls.`;
    if (id === 'pierce') return `Ball pierces ${nextLevel * 2} bricks after each paddle bounce.`;
    if (id === 'piercecolor') return `Ball pierces up to ${nextLevel * 3} same-color bricks per volley.`;
    if (id === 'opportunity') return `+${nextLevel} damage and ${nextLevel * 2} pierce charges on bricks directly above your paddle.`;
    if (id === 'foundations') return `Raises starting and reset combo floor to x${calcMinCombo(nextLevel)}.`;
    if (id === 'hotstart') return `Start every level at +${nextLevel * 30} combo, dropping by ${nextLevel}/s.`;
    if (id === 'extralife') return `Save your final ball (or All or nothing) ${nextLevel} time${nextLevel > 1 ? 's' : ''} per level.`;
    if (id === 'buoy') return `Coins bob along the bottom line for ${(nextLevel * 0.65).toFixed(2)}s before sinking.`;
    if (id === 'cleanup') return `Auto-destroy the last ${nextLevel} normal brick${nextLevel > 1 ? 's' : ''} in every level.`;
    if (id === 'addiction') return `+${nextLevel} combo per brick. Resets after ${(5 / nextLevel).toFixed(1)}s without breaking a brick.`;
    if (id === 'asceticism') return `+${nextLevel * 3} combo per brick broken, -${nextLevel} combo per coin value caught.`;
    if (id === 'babysteps') return `+${nextLevel * 2} combo per brick. Resets if a ball breaks over ${nextLevel * 2} bricks between bounces.`;
    if (id === 'sacrifice') return `Gain +${nextLevel * 25} combo whenever an extra life saves you or a spare ball drops.`;
    if (id === 'forgiving') return `Ignore the first ${nextLevel} missed shot${nextLevel > 1 ? 's' : ''} per level.`;
    if (id === 'morelevels') {
      const totalBonus = calcMoreLevelsBonus(nextLevel);
      return `Adds +${nextLevel} level${nextLevel > 1 ? 's' : ''} (+${totalBonus} total, ${BASE_LEVELS + totalBonus} levels).`;
    }
    if (id === 'extrachoice') return `See +${nextLevel} extra upgrade choice${nextLevel > 1 ? 's' : ''} after each level.`;
    if (id === 'rerollstock') return `Gain +${nextLevel} shop reroll${nextLevel > 1 ? 's' : ''} after every level.`;
    if (id === 'softreset') return `Keep ${calcSoftPct(nextLevel)}% of your combo above the floor on reset.`;
    if (id === 'shunt') return `Carry ${calcSoftPct(nextLevel)}% of your ending combo into the next level.`;
    if (id === 'respawn') return `${calcSoftPct(nextLevel)}% of broken bricks respawn after ${(3 / nextLevel).toFixed(1)}s.`;
    if (id === 'sapper') return `First ${nextLevel} brick${nextLevel > 1 ? 's' : ''} broken per volley ${nextLevel > 1 ? 'are' : 'is'} replaced by a live bomb.`;
    if (id === 'softbrush') return `First ${nextLevel} mismatched brick hit${nextLevel > 1 ? 's' : ''} per volley get painted, not broken.`;
    if (id === 'limitless') return `Raises max level of all upgrades (including itself) by +${nextLevel}.`;
    if (id === 'transparency') return `Ball fades earlier near the top. +${nextLevel * 50}% combo growth rate.`;
    if (id === 'sturdybricks') return `Bricks gain +${nextLevel} HP. +${nextLevel * 50}% combo growth rate.`;
    if (id === 'smallpaddle') return `Shrinks paddle by ${nextLevel}/12 width. +${nextLevel * 50}% combo growth rate.`;
    if (id === 'minefield') return `+${nextLevel * 10}% combo growth rate per intact bomb brick on screen.`;
    if (id === 'hardhat') return `Bricks take ${Math.round(100 / Math.pow(2, nextLevel))}% damage when hit from above, keeping balls bouncing on top longer.`;
    if (id === 'superhot') return `Slows time to ${Math.round(Math.max(0.06, 0.22 / nextLevel) * 100)}% speed whenever your paddle stops moving.`;
    if (id === 'midas') return `${nextLevel * 10}% chance on caught coins for +15% bonus value.`;
    if (id === 'rainbow') return `${Math.round((nextLevel / (1 + nextLevel)) * 100)}% of coins spawn in cycling rainbow colors.`;

    return nextLevel > 1
      ? `Lv ${nextLevel}: strengthens effect. ${upgrade.summary}`
      : upgrade.detail;
  }

  Object.assign(BZ, {
    UPGRADE_REQUIRES,
    UPGRADE_HARD_LIMITS,
    LEVEL_MILESTONES,
    getMilestoneText,
    getAllMilestones,
    getUpgradeLevelDesc,
    calcMoreLevelsBonus
  });
})();

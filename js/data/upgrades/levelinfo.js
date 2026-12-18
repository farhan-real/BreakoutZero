/* Per-level unique upgrade milestones, prerequisites, and hard caps like Breakout 71 */

(() => {
  const BZ = (window.BZ = window.BZ || {});

  const UPGRADE_REQUIRES = {
    happyfamily: ['multiball'],
    groupproject: ['multiball'],
    personalspace: ['multiball'],
    shocks: ['multiball'],
    sacrifice: ['extralife']
  };

  const UPGRADE_HARD_LIMITS = {
    leftlava: 2,
    rightlava: 2,
    skylava: 2,
    doubleornothing: 1,
    discoball: 1,
    chill: 1,
    hitstreak: 1,
    pickyeater: 1,
    aura: 1,
    trickledown: 1,
    instantblast: 1,
    roundbricks: 1,
    superhot: 1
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
      2: 'Lv 2+: Moving makes the paddle pass-through for balls as well as coins (150ms window; 250ms at Lv 3).'
    },
    fumes: {
      2: 'Lv 2: In addition to bricks above, also repaints every brick in the same horizontal row.'
    },
    stickycoins: {
      2: 'Lv 2: Coins stick to bricks of any color, not only matching colors.'
    },
    goldengoose: {
      2: 'Lv 2: Coins also teleport to the nearest ball when bouncing off walls.'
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
    sapper: {
      2: 'Lv 2+: Plants bombs on the first 2 bricks hit after each paddle bounce.'
    },
    laserpaddle: {
      2: 'Lv 2: Fires twin edge bolts with a shorter 1.55s cooldown.',
      3: 'Lv 3+: Fires twin edge bolts faster (1.25s cooldown).'
    },
    orbitball: {
      2: 'Lv 2+: Widens orbiter path and lets orbiters chip low bricks in addition to catching coins.'
    },
    midas: {
      2: 'Lv 2+: Raises bonus coin payout from +25% to +35% and boosts trigger chance.'
    },
    shockwave: {
      2: 'Lv 2+: Triggers every 14 bricks (12 at Lv 3) and nudges nearby coins toward your paddle.'
    },
    lightning: {
      2: 'Lv 2: Zaps 2 adjacent bricks instead of 1 on every 3rd direct break.',
      3: 'Lv 3+: Triggers every 2nd direct break instead of every 3rd.'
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
    if (id === 'extralife') return `Save your final ball (or Double or Nothing) ${nextLevel} time${nextLevel > 1 ? 's' : ''} per level.`;
    if (id === 'buoy') return `Coins float along the bottom edge for ${(nextLevel * 2.5).toFixed(1)}s.`;
    if (id === 'cleanup') return `Auto-destroy the last ${nextLevel} brick${nextLevel > 1 ? 's' : ''} in every level.`;
    if (id === 'addiction') return `+${nextLevel} combo per brick. Resets after ${(5 / nextLevel).toFixed(1)}s without breaking a brick.`;
    if (id === 'asceticism') return `+${nextLevel * 3} combo per brick broken, -${nextLevel} combo per coin value caught.`;
    if (id === 'babysteps') return `+${nextLevel * 2} combo per brick. Resets if a ball breaks over ${nextLevel * 2} bricks between bounces.`;
    if (id === 'sacrifice') return `Gain +${nextLevel * 25} combo whenever an extra life saves you or a spare ball drops.`;
    if (id === 'forgiving') return `Ignore the first ${nextLevel} missed shot${nextLevel > 1 ? 's' : ''} per level.`;
    if (id === 'morelevels') return `Run length extends to ${7 + nextLevel} levels.`;
    if (id === 'extrachoice') return `See +${nextLevel} extra upgrade choice${nextLevel > 1 ? 's' : ''} after each level.`;
    if (id === 'rerollstock') return `Gain +${nextLevel} shop reroll${nextLevel > 1 ? 's' : ''} after every level.`;
    if (id === 'softreset') return `Retain ${calcSoftPct(nextLevel)}% of your combo above the floor on reset.`;
    if (id === 'shunt') return `Carry ${calcSoftPct(nextLevel)}% of your ending combo into the next level.`;
    if (id === 'respawn') return `${calcSoftPct(nextLevel)}% of broken bricks respawn after 4 seconds.`;
    if (id === 'limitless') return `Raises max level of all upgrades (including itself) by +${nextLevel}.`;
    if (id === 'transparency') return `Ball fades earlier near the top. +${nextLevel * 50}% combo growth rate.`;
    if (id === 'sturdybricks') return `Bricks gain +${nextLevel} HP. +${nextLevel * 50}% combo growth rate.`;
    if (id === 'smallpaddle') return `Shrinks paddle by ${nextLevel}/12 width. +${nextLevel * 50}% combo growth rate.`;
    if (id === 'minefield') return `+${nextLevel * 10}% combo growth rate per intact bomb brick on screen.`;
    if (id === 'hardhat') return `Bricks take ${Math.round(100 / Math.pow(2, nextLevel))}% damage when hit from above, keeping balls bouncing on top longer.`;
    if (id === 'midas') return `${nextLevel * 12}% chance on caught coins for +${nextLevel >= 2 ? 35 : 25}% bonus value.`;
    if (id === 'rainbow') return `${Math.round((nextLevel / (1 + nextLevel)) * 100)}% rainbow coins worth +${nextLevel * 10}% bonus value.`;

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
    getUpgradeLevelDesc
  });
})();

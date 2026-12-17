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
    palette: 1,
    aura: 1,
    trickledown: 1,
    instantblast: 1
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
      2: 'Lv 2+: Moving makes the paddle immaterial to balls too, not only coins.'
    },
    softtouch: {
      2: 'Lv 2+: Balls pass straight through bricks outside your paddle column without bouncing.'
    },
    fumes: {
      2: 'Lv 2+: Also paints every brick in the same horizontal row.'
    },
    stickycoins: {
      2: 'Lv 2+: Coins stick to bricks of any color, not just matching ones.'
    },
    goldengoose: {
      2: 'Lv 2+: Coins also teleport to the nearest ball when bouncing off walls.'
    },
    wrapwalls: {
      2: 'Lv 2+: Side portals also warp falling coins across the arena.'
    },
    wraptop: {
      2: 'Lv 2+: Top portal also warps coins down to your paddle.'
    },
    steering: {
      2: 'Lv 2+: Draws live direction lines on every ball in flight.'
    },
    clairvoyant: {
      2: 'Lv 2: Bricks turn into hollow outlines so coins and balls behind them stay visible.',
      3: 'Lv 3+: Shows live flight direction lines on every ball.'
    },
    helium: {
      2: 'Lv 2: Coins outside your paddle column slowly float upward.',
      3: 'Lv 3+: Coins outside your paddle column rise rapidly until you move underneath.'
    },
    implosion: {
      2: 'Lv 2+: Also widens explosion radius by +1 cell per extra level.'
    },
    shocks: {
      2: 'Lv 2+: Bigger shockwave explosion radius when balls collide.'
    },
    ghostcoins: {
      2: 'Lv 2+: Coins glide through intact bricks much faster.'
    },
    sapper: {
      2: 'Lv 2+: Plants bombs on the first 2 bricks hit after each paddle bounce.'
    },
    laserpaddle: {
      2: 'Lv 2: Fires faster and each laser bolt pierces through 2 bricks.',
      3: 'Lv 3+: Adds a 3rd heavy center bolt.'
    },
    orbitball: {
      2: 'Lv 2+: Orbiters also collect nearby coins as they circle.'
    },
    midas: {
      2: 'Lv 2+: Golden coin triggers also grant +1 combo.'
    },
    shockwave: {
      2: 'Lv 2+: Triggers every 9 bricks instead of 12 and pulls coins toward your paddle.'
    },
    lightning: {
      3: 'Lv 3+: Lightning arcs fork to a second nearby brick.'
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

  function getUpgradeLevelDesc(upgrade, nextLevel) {
    const special = getMilestoneText(upgrade.id, nextLevel);
    if (special) return special;

    const id = upgrade.id;
    if (id === 'multiball') return `Start every level with ${nextLevel + 1} balls.`;
    if (id === 'pierce') return `Ball pierces ${nextLevel * 2} bricks after each paddle bounce.`;
    if (id === 'piercecolor') return `Ball pierces up to ${nextLevel * 3} same-color bricks.`;
    if (id === 'foundations') return `Minimum combo becomes x${1 + nextLevel * 3}.`;
    if (id === 'hotstart') return `Start every level at +${nextLevel * 25} combo, dropping by ${nextLevel}/s.`;
    if (id === 'extralife') return `Save your final ball ${nextLevel} time${nextLevel > 1 ? 's' : ''} per level.`;
    if (id === 'buoy') return `Coins float along the bottom edge for ${(nextLevel * 2.5).toFixed(1)}s.`;
    if (id === 'cleanup') return `Auto-clear the final ${nextLevel} brick${nextLevel > 1 ? 's' : ''} in every level.`;
    if (id === 'addiction') return `+${nextLevel} combo per brick. Resets after ${(5 / nextLevel).toFixed(1)}s without breaking.`;
    if (id === 'asceticism') return `+${nextLevel * 3} combo per brick, -${nextLevel} combo per coin caught.`;
    if (id === 'sacrifice') return `Gain +${nextLevel * 20} combo whenever an extra life saves you.`;
    if (id === 'forgiving') return `Ignore the first ${nextLevel} missed shot${nextLevel > 1 ? 's' : ''} per level.`;
    if (id === 'morelevels') return `Run length extends to ${7 + nextLevel} levels.`;
    if (id === 'extrachoice') return `See +${nextLevel} extra upgrade option${nextLevel > 1 ? 's' : ''} after each level.`;
    if (id === 'softreset') return `Keep ${Math.min(85, nextLevel * 25)}% of your combo on reset.`;
    if (id === 'limitless') return `Raises max level of all other upgrades by +${nextLevel}.`;
    if (id === 'transparency') return `Ball fades earlier near the top. +${nextLevel * 40}% combo and +${nextLevel * 35}% coins.`;
    if (id === 'sturdybricks') return `Bricks gain +${nextLevel} HP. +${nextLevel * 50}% combo gain.`;

    return nextLevel > 1
      ? `Level ${nextLevel}: strengthens effect. ${upgrade.summary}`
      : upgrade.detail;
  }

  Object.assign(BZ, { UPGRADE_REQUIRES, UPGRADE_HARD_LIMITS, LEVEL_MILESTONES, getMilestoneText, getAllMilestones, getUpgradeLevelDesc });
})();

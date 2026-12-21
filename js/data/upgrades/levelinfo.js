/* Per-level milestone text, prerequisites, and caps */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { BASE_LEVELS } = BZ;

  const UPGRADE_REQUIRES = {
    fullhouse: ['multiball'],
    ballflock: ['multiball'],
    ballrepel: ['multiball'],
    collider: ['multiball'],
    martyr: ['extralife'],
    wallreload: ['piercing', 'colorpierce', 'sweetspot', 'topslam', 'leftedge', 'rightedge', 'bottomdrill'],
    foundationsacrifice: ['extralife'],
    widespread: ['multiball', 'splitshot']
  };

  const UPGRADE_HARD_LIMITS = {
    biggerball: 8,
    extrachoice: 6,
    paceyourself: 6,
    colorswap: 9,
    noleftwall: 2,
    norightwall: 2,
    lowceiling: 2,
    risingtint: 2,
    armoredtops: 3,
    allornothing: 1,
    discoball: 1,
    endlesszen: 1,
    notouch: 1,
    colormatch: 1,
    spotlight: 1,
    contrast: 1,
    wallreload: 1,
    coinrain: 1,
    chainflash: 1,
    roundbricks: 1,
    extrarerolls: 4,
    chainshock: 4,
    sidelasers: 4,
    shockwave: 4,
    paddlehelper: 4,
    luckypayout: 4,
    colorspectrum: 1,
    gentlebounce: 1,
    sidegutter: 2,
    catchandaim: 2,
    topgravity: 3,
    leftgravity: 3,
    rightgravity: 3,
    splitshot: 2,
    bonusreroll: 3,
    aftershock: 3,
    twincoin: 4,
    topmortar: 3
  };

  const LEVEL_MILESTONES = {
    noleftwall: {
      2: 'Lv 2: Removes the left wall. Balls and coins can fly out.'
    },
    norightwall: {
      2: 'Lv 2: Removes the right wall. Balls and coins can fly out.'
    },
    lowceiling: {
      2: 'Lv 2: Removes the top wall. Balls and coins can fly out.'
    },
    stillhands: {
      2: 'Lv 2+: Moving also lets balls pass through your paddle (150ms, +100ms per extra stack).'
    },
    risingtint: {
      2: 'Lv 2: Also paints every normal brick in the same row.'
    },
    stickycoins: {
      2: 'Lv 2: Coins stick to any normal brick color.'
    },
    coinwarp: {
      2: 'Lv 2: Coins also warp to the nearest ball off walls.'
    },
    wrapsides: {
      2: 'Lv 2: Side portals also warp coins.'
    },
    wrapup: {
      2: 'Lv 2: Top portal also warps coins above your paddle.'
    },
    steering: {
      2: 'Lv 2+: Draws flight direction lines on each ball.'
    },
    foresight: {
      2: 'Lv 2: Outlines bricks so coins and balls behind them show through.',
      3: 'Lv 3+: Draws flight direction lines on each ball.'
    },
    helium: {
      2: 'Lv 2: Coins outside your paddle width pull inward and float slowly upward.',
      3: 'Lv 3+: Coins outside your paddle width pull inward and rise fast until above your paddle.'
    },
    vacuumblast: {
      2: 'Lv 2+: Also grows explosion size by +1 brick ring per extra stack.'
    },
    collider: {
      2: 'Lv 2+: Widens the shockwave when balls hit each other.'
    },
    ghostcoins: {
      2: 'Lv 2+: Coins pass through bricks faster.'
    },
    sidelasers: {
      2: 'Lv 2+: Fires two edge lasers with a 2.0s cooldown.'
    },
    shockwave: {
      2: 'Lv 2+: Triggers every 16 breaks and nudges coins toward your paddle.'
    },
    chainshock: {
      2: 'Lv 2+: Triggers every 3rd direct break.'
    },
    steeltogold: {
      2: 'Lv 2+: Coins also gain +1 value when turning a steel brick.'
    },
    gentlelaunch: {
      2: 'Lv 2+: Slow start lasts 7s instead of 4s.'
    },
    aftershock: {
      3: 'Lv 3: Second burst deals 2 damage.'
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
    const n = nextLevel;
    if (id === 'multiball') return `Start each stage with ${n + 1} balls.`;
    if (id === 'piercing') return `Ball passes through ${n * 2} bricks after each paddle hit.`;
    if (id === 'colorpierce') return `Ball passes through ${n * 3} same-color bricks after each paddle hit.`;
    if (id === 'sweetspot') return `+${n} damage and ${n * 2} pass-through hits above your paddle.`;
    if (id === 'bottomdrill') return `Hitting the bottom side of a brick deals +${n} damage and passes through.`;
    if (id === 'leftedge') return `Hitting the left side of a brick deals +${n} damage and passes through.`;
    if (id === 'rightedge') return `Hitting the right side of a brick deals +${n} damage and passes through.`;
    if (id === 'topslam') return `Hitting the top side of a brick deals +${n} damage and speeds up the ball.`;
    if (id === 'basefloor') return `Sets starting and reset combo floor to x${calcMinCombo(n)}.`;
    if (id === 'headstart') return `Start each stage at +${n * 30} combo. Drops by ${n}/s.`;
    if (id === 'extralife') return `Saves your last ball ${n} time${n > 1 ? 's' : ''} per stage.`;
    if (id === 'floaters') return `Coins float at the bottom for ${(n * 0.65).toFixed(2)}s before sinking.`;
    if (id === 'autofinish') return `Breaks the last ${n} normal brick${n > 1 ? 's' : ''} automatically.`;
    if (id === 'rushhour') return `+${n} combo per brick. Resets after ${(5 / n).toFixed(1)}s with no break.`;
    if (id === 'coinallergy') return `+${n * 3} combo per brick. Lose ${n} combo per coin value caught.`;
    if (id === 'paceyourself') return `+${n * 2} combo per brick. Resets over ${n * 2} breaks between bounces.`;
    if (id === 'martyr') return `+${n * 25} combo when an extra life saves you or a spare ball drops.`;
    if (id === 'forgiving') return `Ignores the first ${n} missed shot${n > 1 ? 's' : ''} per stage.`;
    if (id === 'overtime') {
      const totalBonus = calcMoreLevelsBonus(n);
      return `Adds +${n} stage${n > 1 ? 's' : ''} (+${totalBonus} total, ${BASE_LEVELS + totalBonus} stages).`;
    }
    if (id === 'extrachoice') return `Shows +${n} extra shop choice${n > 1 ? 's' : ''} after each stage.`;
    if (id === 'extrarerolls') return `+${n} shop reroll${n > 1 ? 's' : ''} after each stage.`;
    if (id === 'bonusreroll') return `+${n} shop reroll${n > 1 ? 's' : ''} on any Gold medal clear.`;
    if (id === 'safetynet') return `Keeps ${calcSoftPct(n)}% of combo above the floor on reset.`;
    if (id === 'carryover') return `Carries ${calcSoftPct(n)}% of your ending combo into the next stage.`;
    if (id === 'respawn') return `${calcSoftPct(n)}% of broken bricks return after ${(3 / n).toFixed(1)}s.`;
    if (id === 'bombplanter') return `First ${n} break${n > 1 ? 's' : ''} after a paddle hit leave${n > 1 ? '' : 's'} a bomb.`;
    if (id === 'colorcoat') return `First ${n} wrong-color hit${n > 1 ? 's' : ''} after a paddle hit paint${n > 1 ? '' : 's'} instead of breaking.`;
    if (id === 'overclock') return `Raises every upgrade's max level by +${n} (including itself).`;
    if (id === 'phantomball') return `Ball fades earlier near the top. +${n * 50}% combo gain.`;
    if (id === 'sturdybricks') return `Normal bricks get +${n} HP. +${n * 50}% combo gain.`;
    if (id === 'smallerpaddle') return `Shrinks paddle by ${n}/12 width. +${n * 50}% combo gain.`;
    if (id === 'liveordnance') return `+${n * 10}% combo gain per intact bomb on screen.`;
    if (id === 'armoredtops') return `Bricks take ${Math.round(100 / Math.pow(2, n))}% damage when hit on their top face.`;
    if (id === 'bullettime') return `Slows time to ${Math.round(Math.max(0.06, 0.22 / n) * 100)}% speed when your paddle stops.`;
    if (id === 'luckypayout') return `${Math.min(40, n * 10)}% chance for caught coins to give +15% value.`;
    if (id === 'rainbow') return `${Math.round((n / (1 + n)) * 100)}% of coins cycle rainbow colors.`;
    if (id === 'twincoin') return `Every ${Math.max(2, 6 - n)}${Math.max(2, 6 - n) === 2 ? 'nd' : Math.max(2, 6 - n) === 3 ? 'rd' : 'th'} coin spawned is worth 2x.`;
    if (id === 'armorbreaker') return `Steel bricks take +${n} damage and drop ${2 * n}x coins.`;
    if (id === 'crossblast') return `Every ${Math.max(3, 8 - n)}th break hits its 4 side neighbors for 1 damage.`;
    if (id === 'echoshot') return `Every ${Math.max(2, 5 - n)} wall bounces fires an upward laser.`;
    if (id === 'topmortar') return `Every ${Math.max(2, 6 - n)} paddle hits fires a bolt at the top row.`;
    if (id === 'aftershock') return `Bombs burst again 0.45s later for ${n >= 3 ? 2 : 1} damage.`;
    if (id === 'clusterbomb') return `Explosions have a ${Math.min(65, 25 * n)}% chance to turn 1 brick into a bomb.`;
    if (id === 'splashcoat') return `Breaks have a ${Math.min(90, 30 * n)}% chance to paint 4 side neighbors.`;
    if (id === 'catchandaim') return `Holds the ball for ${(0.25 + (n - 1) * 0.2).toFixed(2)}s on paddle catch.`;
    if (id === 'gentlelaunch') return `Ball starts slower for the first ${n >= 2 ? 7 : 4}s of each stage.`;
    if (id === 'openingstrike') return `First 3 breaks per stage deal +${n} damage and +${3 * n} combo.`;
    if (id === 'safetybounce') return `Bottom edge bounces a dropped ball back ${n} time${n > 1 ? 's' : ''} per stage.`;
    if (id === 'magnetpulse') return `Pulls coins toward your paddle every ${Math.max(2, 4.5 - n * 0.6).toFixed(1)}s.`;

    return n > 1
      ? `Lv ${n}: stronger effect. ${upgrade.summary}`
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

/* Long descriptions and per-level stats for pierce upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    piercing: {
      desc: 'Lets each ball go straight through bricks without bouncing off them. Charges refill every time a ball hits your paddle (and on wall hits if you have Wall reload). Balls show sparks while charges are ready.',
      perLevel: (n) => `Goes through ${n * 2} bricks per paddle hit.`,
      notes: ['Each ball in Multi ball tracks its own charges.']
    },
    colorpierce: {
      desc: 'Lets each ball go through bricks matching its own color without bouncing. Charges refill on every paddle hit (and on wall hits with Wall reload). Your ball switches to the color of the last normal brick it broke.',
      perLevel: (n) => `Goes through ${n * 3} matching-color bricks per paddle hit.`,
      notes: ['Does not use up charges on bombs or wrong-color bricks.']
    },
    sweetspot: {
      desc: 'Bricks directly above your paddle width take extra damage. If a hit breaks one while you have charges left, the ball keeps going straight through. Charges refill on every paddle hit (and on wall hits with Wall reload).',
      perLevel: (n) => `Above paddle: +${n} damage and ${n * 2} pass-through breaks per paddle hit.`,
      notes: ['Bigger paddle makes the strip wider.']
    },
    topslam: {
      desc: 'Hitting the top side of any brick deals extra damage and adds +0.03 arena widths per second to ball speed (up to the speed cap). Unlike Left edge, Right edge, and Bottom drill, this hit still bounces.',
      perLevel: (n) => `Top-side brick hits deal +${n} damage and add +0.03 ball speed.`,
      notes: ['Works well with Wrap up, top wall bounces, and Armored tops.']
    },
    wallreload: {
      desc: 'Every wall bounce (or wall wrap) refills your Piercing, Color pierce, and Sweet spot charges, and adds +1 extra Piercing hit (even if you only own a different pierce upgrade). Shows a short Refill popup when empty charges come back.',
      perLevel: (n) => `Wall bounces refill all pierce charges and add +${n} extra pass-through hit.`,
      notes: ['Hard cap is Lv 1, even with Overclock.', 'Needs at least one pierce upgrade to unlock.']
    },
    leftedge: {
      desc: 'Hitting the left side of any brick deals extra damage and lets the ball go straight through without bouncing. There is no charge limit. Launches your ball angled left at stage start.',
      perLevel: (n) => `Left-side brick hits deal +${n} damage and always pass through.`,
      notes: ['Does not trigger if Gentle bounce drops damage to 0.']
    },
    rightedge: {
      desc: 'Hitting the right side of any brick deals extra damage and lets the ball go straight through without bouncing. There is no charge limit. Launches your ball angled right at stage start.',
      perLevel: (n) => `Right-side brick hits deal +${n} damage and always pass through.`,
      notes: ['Does not trigger if Gentle bounce drops damage to 0.']
    },
    bottomdrill: {
      desc: 'Hitting the bottom side of any brick deals extra damage and lets the ball go straight through without bouncing. There is no charge limit, so you can cut straight up through columns.',
      perLevel: (n) => `Bottom-side brick hits deal +${n} damage and always pass through.`,
      notes: ['Does not trigger if Gentle bounce drops damage to 0.']
    }
  });
})();

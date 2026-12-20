/* Long descriptions and per-level stats for pierce upgrades */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    piercing: {
      desc: 'Lets each ball pass straight through bricks without bouncing off them. Charges refill every time a ball hits your paddle (and on wall hits if you own Wall reload). Armed balls emit sparks as a visual cue.',
      perLevel: (n) => `Passes through ${n * 2} bricks per paddle hit.`,
      notes: ['Charges are separate for each ball in Multi ball.']
    },
    colorpierce: {
      desc: 'Lets each ball pass through bricks matching its own color without bouncing. Charges refill on every paddle hit (and on wall hits with Wall reload). Your ball switches to the color of the last normal brick it broke.',
      perLevel: (n) => `Passes through ${n * 3} matching-color bricks per paddle hit.`,
      notes: ['Does not spend charges on bombs or wrong-color bricks.']
    },
    sweetspot: {
      desc: 'Rewards breaking bricks positioned directly above your paddle width. Those bricks take extra damage, and if a hit kills one while you have pass-through charges left, the ball keeps flying straight through. Charges refill on every paddle hit (and on wall hits with Wall reload).',
      perLevel: (n) => `Above paddle: +${n} damage and ${n * 2} pass-through kills per volley.`,
      notes: ['Bigger paddle widens the active column.']
    },
    topslam: {
      desc: 'Hitting the top face of any brick deals bonus damage and bumps the ball speed up by +0.03 arena widths per second (up to the speed cap). Unlike Left edge, Right edge, and Bottom drill, Top slam does not pass through bricks.',
      perLevel: (n) => `Top-face brick hits deal +${n} damage and +0.03 ball speed.`,
      notes: ['Pairs with Wrap up, Top wall bounces, and Armored tops.']
    },
    wallreload: {
      desc: 'Every wall bounce (or wall wrap) refills your Piercing, Color pierce, and Sweet spot pass-through charges and adds +1 bonus Piercing hit (even if you only own a different pierce perk). Shows a quick Refill popup when empty charges come back.',
      perLevel: (n) => `Wall bounces refill all pierce charges and grant +${n} bonus pass-through hit.`,
      notes: ['Hard cap is Lv 1 even with Overclock.', 'Requires at least one pierce upgrade.']
    },
    leftedge: {
      desc: 'Hitting the left side of any brick deals bonus damage and lets the ball pass straight through without bouncing. There is no charge limit per volley. Starts your ball angled left on launch to line up side cuts.',
      perLevel: (n) => `Left-side brick hits deal +${n} damage and always pass through.`,
      notes: ['Ignored if damage is reduced to 0 by Gentle bounce.']
    },
    rightedge: {
      desc: 'Hitting the right side of any brick deals bonus damage and lets the ball pass straight through without bouncing. There is no charge limit per volley. Starts your ball angled right on launch to line up side cuts.',
      perLevel: (n) => `Right-side brick hits deal +${n} damage and always pass through.`,
      notes: ['Ignored if damage is reduced to 0 by Gentle bounce.']
    },
    bottomdrill: {
      desc: 'Hitting the bottom face of any brick deals bonus damage and lets the ball pass straight through without bouncing. There is no charge limit per volley, so you can tear straight up through columns.',
      perLevel: (n) => `Bottom-face brick hits deal +${n} damage and always pass through.`,
      notes: ['Ignored if damage is reduced to 0 by Gentle bounce.']
    }
  });
})();

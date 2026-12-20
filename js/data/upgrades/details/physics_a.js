/* Long descriptions and per-level stats for ball and arena physics upgrades (part 1) */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const D = (BZ.UPGRADE_DETAILS = BZ.UPGRADE_DETAILS || {});

  Object.assign(D, {
    updraftguide: {
      desc: 'When a ball is moving up, it gently bends sideways toward your paddle. Slide your paddle under a rising ball to guide it toward the column you want.',
      perLevel: (n) => `Upward pull strength is ${(1.2 + n * 0.65).toFixed(2)} toward your paddle.`,
      notes: ['Ball speed stays the same. Only the path bends.']
    },
    returnpull: {
      desc: 'When a ball is falling down, it gently bends sideways toward your paddle. Makes catching balls easier, especially with Multi ball.',
      perLevel: (n) => `Downward pull strength is ${(1.25 + n * 0.7).toFixed(2)} toward your paddle.`,
      notes: ['Ball speed stays the same. Only the path bends.']
    },
    steering: {
      desc: 'Moving your paddle left or right pushes all moving balls in that same direction mid-air. At Lv 2 and above, lines show which way each moving ball is heading.',
      perLevel: (n) => `Mid-air steering force is ${(n * 0.28).toFixed(2)}x paddle speed${n >= 2 ? ' (shows ball direction lines)' : ''}.`,
      notes: ['Affects every ball on screen at once.']
    },
    concavepaddle: {
      desc: 'Curves the top of your paddle inward and flips the bounce angles. Hitting the right side sends the ball left, hitting the left side sends it right, and the middle sends it straight up. Also makes bounce angles narrower.',
      perLevel: (n) => `Flips bounce direction and narrows angle to 1/${1 + n}.`,
      notes: ['Launches the ball straight up at the start of each stage.']
    },
    airbrake: {
      desc: 'Slows falling balls down once they drop below 72% of the playfield height. Gives you more time to react before balls reach your paddle.',
      perLevel: (n) => `Downward slow rate is ${(n * 0.35).toFixed(2)} below 72% screen height.`,
      notes: ['Only slows falling balls, never rising balls.']
    },
    ballflock: {
      desc: 'When two balls get more than 65% of playfield width apart, they gently pull back toward each other. Keeps Multi ball groups closer together.',
      perLevel: (n) => `Pulls balls together when more than 65% width apart (strength ${(n * 0.1).toFixed(2)}).`,
      notes: ['Needs Multi ball to unlock.']
    },
    ballrepel: {
      desc: 'When two balls get closer than 28% of playfield width, they gently push apart. Keeps Multi ball shots spread out across the board.',
      perLevel: (n) => `Pushes balls apart when closer than 28% width (strength ${(n * 0.16).toFixed(2)}).`,
      notes: ['Needs Multi ball to unlock.']
    },
    bricksattractballs: {
      desc: 'Bends balls toward the nearest brick when close by. Each ball gets 3 homing hits per level after each paddle bounce.',
      perLevel: (n) => `Guides toward nearby bricks for ${n * 3} brick hits per paddle bounce (pull ${(1.1 + n * 0.5).toFixed(1)}).`,
      notes: ['Charges refill on every paddle hit.']
    },
    collider: {
      desc: 'When two balls bump into each other in mid-air, they swap paths and send out a 1-damage blast around the hit spot. Higher levels (with Overclock) make the blast wider.',
      perLevel: (n) => {
        const rad = Math.round((0.14 + (n - 1) * 0.08) * 100);
        return `Ball bumps swap paths and hit bricks within ${rad}% playfield width for 1 damage.`;
      },
      notes: ['Needs Multi ball to unlock.']
    },
    wrapsides: {
      desc: 'Links the left and right walls together. A ball going out one side comes right back out the other side going the same way. At Lv 2 (with Overclock), coins wrap through the side walls too.',
      perLevel: (n) => n >= 2 ? 'Balls and coins wrap between the left and right walls.' : 'Balls wrap between the left and right walls (coins still bounce).',
      notes: ['Counts as a wall bounce for Wall reload, Bank shot, Echo shot, and Disco ball.', 'Stops No left wall and No right wall from resetting combo.']
    },
    wrapup: {
      desc: 'Turns the top wall into a warp back to just above your paddle, heading upward. This skips the paddle hit, so No touch stays active. At Lv 2 (with Overclock), coins warp from the top edge too.',
      perLevel: (n) => n >= 2 ? 'Balls and coins warp from the top wall to above your paddle.' : 'Balls warp from the top wall to above your paddle (coins still bounce).',
      notes: ['Counts as a wall bounce for Wall reload, Bank shot, Echo shot, and Disco ball.', 'Stops Low ceiling from resetting combo.']
    },
    wind: {
      desc: 'Adds sideways wind based on where your paddle sits. Left of center blows balls and coins left. Right of center blows them right. Dead center has no wind.',
      perLevel: (n) => `Wind strength is ${(n * 0.65).toFixed(2)} on balls and ${(n * 1.25).toFixed(2)} on coins.`,
      notes: ['Gets stronger the farther your paddle is from the middle.']
    },
    roundbricks: {
      desc: 'Makes balls and coins bounce off bricks as if every brick were round, creating sharper angled bounces off edges and corners.',
      perLevel: () => 'Bricks bounce balls and coins like circles.',
      notes: ['Hard cap is Lv 1, even with Overclock.']
    }
  });
})();

/* Ball-loss resurrection and extended combo perk helpers */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { ARENA_H, addCombo, spawnBurst } = BZ;

  function onPlusBallLost(run, pad, settings, sound) {
    const p = run.perks;
    if (!p.resurrect || !run.brokenBricks || run.brokenBricks.length === 0) return;
    const count = Math.max(1, Math.ceil(run.brokenBricks.length * 0.5));
    let revived = 0;
    for (let i = run.brokenBricks.length - 1; i >= 0 && revived < count; i--) {
      const br = run.brokenBricks.splice(i, 1)[0];
      if (br && !br.alive) {
        br.alive = true;
        br.hp = br.maxHp;
        if (!br.isBomb) run.aliveCount++;
        spawnBurst(run, settings, br.x + br.w * 0.5, br.y + br.h * 0.5, br.color, 4, 0.24);
        revived++;
      }
    }
    if (revived > 0) addCombo(run, 10 * p.resurrect, pad.x, ARENA_H - 0.14, settings, sound);
  }

  Object.assign(BZ, { onPlusBallLost });
})();

/* Combo scaling, multiplier stacking, soft reset, and Double or Nothing */

import { spawnPopup } from './effects.js';

export function getMinCombo(perks) {
  return 1 + (perks.foundations || 0) * 3;
}

export function getComboMultiplier(perks) {
  let mult = 1;
  if (perks.smallpaddle) mult *= 1 + 0.4 * perks.smallpaddle;
  if (perks.sturdybricks) mult *= 1 + 0.5 * perks.sturdybricks;
  if (perks.transparency) mult *= 1 + 0.4 * perks.transparency;
  if (perks.hardhat) mult *= 1 + 0.35 * perks.hardhat;
  if (perks.doubleornothing) mult *= 2;
  return mult;
}

export function addCombo(run, rawDelta, x, y, settings, sound) {
  if (rawDelta === 0) return;
  const perks = run.perks;
  const minC = getMinCombo(perks);

  if (rawDelta > 0) {
    const scaled = Math.max(1, Math.round(rawDelta * getComboMultiplier(perks)));
    run.combo += scaled;
    if (run.combo > run.stats.maxCombo) run.stats.maxCombo = run.combo;
    run.stats.comboSamples++;
    run.stats.comboSum += run.combo;
    if (settings.comboPopups && x !== undefined) {
      spawnPopup(run, x, y, `+${scaled}`, '#7de3ad', false);
    }
  } else {
    run.combo = Math.max(minC, run.combo + rawDelta);
    if (settings.comboPopups && x !== undefined) {
      spawnPopup(run, x, y, `${rawDelta}`, '#ffd269', false);
    }
  }
}

export function resetCombo(run, x, y, reason, settings, sound) {
  const perks = run.perks;
  const minC = getMinCombo(perks);
  if (run.combo <= minC) return;

  if (perks.doubleornothing && run.mode === 'normal') {
    run.combo = minC;
    run.gameOverReason = `Combo reset (${reason}) triggered Double or Nothing.`;
    run.status = 'lost';
    sound?.comboReset();
    return;
  }

  const keepRatio = Math.min(0.85, (perks.softreset || 0) * 0.25);
  const nextCombo = Math.max(minC, Math.floor(minC + (run.combo - minC) * keepRatio));
  run.combo = nextCombo;
  sound?.comboReset();

  if (settings.comboPopups) {
    spawnPopup(run, x ?? 0.5, y ?? 0.5, keepRatio > 0 ? `SOFT ${nextCombo}` : 'RESET', '#ff8a96', true);
  }
}

export function getCoinMultiplier(run) {
  const perks = run.perks;
  let mult = 1;
  if (perks.transparency) mult *= 1 + 0.35 * perks.transparency;
  if (perks.minefield) {
    let bombs = 0;
    for (let i = 0; i < run.bricks.length; i++) {
      if (run.bricks[i].alive && run.bricks[i].isBomb) bombs++;
    }
    mult *= 1 + bombs * 0.18 * perks.minefield;
  }
  return mult;
}

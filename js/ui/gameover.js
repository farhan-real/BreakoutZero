/* End-of-Run Debrief and Victory Summary Modal */

import { UPGRADE_BY_ID } from '../data/upgrades.js';
import { formatScore, formatSeconds, iconMarkup, escapeHtml } from '../engine/format.js';

export function openGameOverDialog(ctx, run, won, isNewBest) {
  const { dialogs, state, sound, actions } = ctx;
  const avgCombo = run.stats.comboSamples > 0
    ? (run.stats.comboSum / run.stats.comboSamples).toFixed(1)
    : '1.0';

  const ownedBadges = Object.entries(run.perks)
    .filter(([, v]) => v > 0)
    .map(([id, v]) => `<span class="badge primary">${escapeHtml(UPGRADE_BY_ID[id]?.name || id)} ${v}</span>`)
    .join('');

  const bodyHtml = `
    <div class="herohead">
      <div class="herobrand">${won ? 'You Won' : 'Game Over'}</div>
      <div class="herotag">${escapeHtml(won ? 'You cleared all levels.' : (run.gameOverReason || 'Run ended.'))}</div>
      ${isNewBest ? `<div class="chiprow"><span class="badge gold">${iconMarkup('trophy', 'sm')} New High Score</span></div>` : ''}
    </div>

    <div class="statgrid">
      <div class="stattile"><span class="statlabel">Final Score</span><span class="statval">${formatScore(run.score, state.settings.shortNumbers)}</span></div>
      <div class="stattile"><span class="statlabel">Stages Cleared</span><span class="statval">${won ? run.levelIndex + 1 : run.levelIndex}</span></div>
      <div class="stattile"><span class="statlabel">Peak Combo</span><span class="statval">x${run.stats.maxCombo}</span></div>
      <div class="stattile"><span class="statlabel">Avg Combo</span><span class="statval">x${avgCombo}</span></div>
      <div class="stattile"><span class="statlabel">Bricks Broken</span><span class="statval">${run.stats.bricksBroken}</span></div>
      <div class="stattile"><span class="statlabel">Run Time</span><span class="statval">${formatSeconds(run.totalTimeMs)}</span></div>
      <div class="stattile"><span class="statlabel">Gold Medals</span><span class="statval">${run.stats.goldMedals}</span></div>
      <div class="stattile"><span class="statlabel">Upgrades Picked</span><span class="statval">${run.stats.upgradesPicked}</span></div>
    </div>

    ${ownedBadges ? `<div class="sectionhead">Final Build</div><div class="buildchips">${ownedBadges}</div>` : ''}
  `;

  const footHtml = `
    <button type="button" class="btn tonal" id="gomenu">${iconMarkup('menu', 'sm')} Menu</button>
    <button type="button" class="btn primary" id="goretry">${iconMarkup('restart', 'sm')} Play Again</button>
  `;

  const { foot } = dialogs.open({
    title: won ? 'You Won' : 'Game Over',
    subtitle: run.mode === 'normal' ? 'Saved to history' : 'Unranked session',
    icon: won ? 'trophy' : 'flame',
    size: 'normal',
    allowClose: false,
    bodyHtml,
    footHtml
  });

  foot.querySelector('#gomenu')?.addEventListener('click', () => { sound.uiClick(); actions.openMenu(); });
  foot.querySelector('#goretry')?.addEventListener('click', () => { sound.uiClick(); actions.startNewRun(); });
}

/* Sortable Run History and Lifetime Statistics Modal */

import { UPGRADE_BY_ID } from '../data/upgrades.js';
import { formatScore, formatDateShort, iconMarkup, escapeHtml } from '../engine/format.js';

export function openHistoryDialog(ctx) {
  const { dialogs, state, sound, actions } = ctx;
  let sortKey = 'score';
  let sortDesc = true;

  function render() {
    const prof = state.profile;
    const rows = [...prof.history].sort((a, b) => {
      const av = a[sortKey] || 0;
      const bv = b[sortKey] || 0;
      return sortDesc ? bv - av : av - bv;
    });

    const tableRows = rows.map((r) => `
      <tr>
        <td>${escapeHtml(formatDateShort(r.date))}</td>
        <td>${escapeHtml(UPGRADE_BY_ID[r.starter]?.name || 'Random')}</td>
        <td class="num"><strong>${formatScore(r.score, state.settings.shortNumbers)}</strong></td>
        <td class="num">${r.levelReached}</td>
        <td class="num">x${r.maxCombo}</td>
        <td class="num">${r.goldMedals || 0}</td>
        <td><span class="badge ${r.won ? 'success' : 'error'}">${r.won ? 'Cleared' : 'Ended'}</span></td>
      </tr>
    `).join('');

    const bodyHtml = `
      <div class="statgrid">
        <div class="stattile"><span class="statlabel">Best Score</span><span class="statval">${formatScore(prof.highScore, state.settings.shortNumbers)}</span></div>
        <div class="stattile"><span class="statlabel">Total Coins</span><span class="statval">${formatScore(prof.totalScore, state.settings.shortNumbers)}</span></div>
        <div class="stattile"><span class="statlabel">Runs Played</span><span class="statval">${prof.totalRuns}</span></div>
        <div class="stattile"><span class="statlabel">Bricks Broken</span><span class="statval">${formatScore(prof.totalBricks, state.settings.shortNumbers)}</span></div>
        <div class="stattile"><span class="statlabel">Gold Medals</span><span class="statval">${prof.totalGoldMedals}</span></div>
      </div>

      ${rows.length ? `
        <div class="tablewrap">
          <table class="histtable">
            <thead>
              <tr>
                <th data-sort="date">Date</th>
                <th>Starter</th>
                <th class="num" data-sort="score">Score</th>
                <th class="num" data-sort="levelReached">Stage</th>
                <th class="num" data-sort="maxCombo">Peak Combo</th>
                <th class="num" data-sort="goldMedals">Golds</th>
                <th>Outcome</th>
              </tr>
            </thead>
            <tbody>${tableRows}</tbody>
          </table>
        </div>
      ` : '<div class="emptystate">Complete your first run to record history and build stats here.</div>'}
    `;

    const footHtml = `<button type="button" class="btn tonal" id="histback">${iconMarkup('menu', 'sm')} Main Menu</button>`;

    const { body, foot } = dialogs.open({
      title: 'Run History',
      subtitle: 'Top recorded runs sorted by performance',
      icon: 'history',
      size: 'wide',
      allowClose: true,
      bodyHtml,
      footHtml
    });

    body.querySelectorAll('[data-sort]').forEach((th) => {
      th.addEventListener('click', () => {
        sound.uiClick();
        const k = th.dataset.sort;
        if (sortKey === k) sortDesc = !sortDesc;
        else { sortKey = k; sortDesc = true; }
        render();
      });
    });

    foot.querySelector('#histback')?.addEventListener('click', () => { sound.uiClick(); actions.openMenu(); });
  }

  render();
}

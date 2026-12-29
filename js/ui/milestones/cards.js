/* Milestone summary math, tier badges, and card markup */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { PROFILE_MILESTONES, iconMarkup, escapeHtml } = BZ;

  const TIER_LABELS = { starter: 'New', regular: 'Normal', veteran: 'Veteran', master: 'Master' };

  function buildMilestoneSummaryData(profile) {
    const unlockedSet = new Set(profile.unlockedMilestones || []);
    const tierStats = {
      starter: { done: 0, total: 0 },
      regular: { done: 0, total: 0 },
      veteran: { done: 0, total: 0 },
      master: { done: 0, total: 0 }
    };
    let goalsDone = 0;
    for (const m of PROFILE_MILESTONES) {
      const ts = tierStats[m.tier] || tierStats.starter;
      ts.total++;
      if (unlockedSet.has(m.id)) {
        goalsDone++;
        ts.done++;
      }
    }
    const goalsTotal = PROFILE_MILESTONES.length;
    const pct = goalsTotal > 0 ? Math.round((goalsDone / goalsTotal) * 100) : 0;
    return { unlockedSet, tierStats, goalsDone, goalsTotal, pct };
  }

  function renderTierBadge(tier) {
    const label = TIER_LABELS[tier] || 'New';
    return `<span class="badge tierchip ${tier}">${escapeHtml(label)}</span>`;
  }

  function renderMilestoneCardHtml(group, st, unlockedSet, isOpen) {
    const pipHtml = group.multi
      ? `<div class="mspips">${group.levels.map((lv) => `<span class="mspip ${unlockedSet.has(lv.id) ? 'filled' : ''}"></span>`).join('')}</div>`
      : '';
    const lvBadge = group.multi
      ? `<span class="badge ${st.allDone ? 'gold' : st.doneCount > 0 ? 'primary' : ''}">${st.allDone ? `Max ${st.totalLevels}` : `Lv ${st.doneCount}/${st.totalLevels}`}</span>`
      : `<span class="badge ${st.allDone ? 'gold' : ''}">${st.allDone ? 'Done' : 'Locked'}</span>`;
    const levelsHtml = group.multi && isOpen
      ? `
        <div class="mslevels">
          ${group.levels.map((lv) => {
            const done = unlockedSet.has(lv.id);
            return `
              <div class="mslevelrow ${done ? 'done' : ''}">
                <span class="mslevelleft">
                  ${iconMarkup(done ? 'check' : 'lock', 'sm')}
                  <span><strong>${escapeHtml(lv.name)}</strong>: ${escapeHtml(lv.desc)}</span>
                </span>
                ${renderTierBadge(lv.tier)}
              </div>
            `;
          }).join('')}
        </div>
      `
      : '';
    const arrowHtml = group.multi
      ? `<span class="msarrow" aria-hidden="true">${iconMarkup('chevrondown', 'sm')}</span>`
      : '';
    const expandAttrs = group.multi ? `role="button" tabindex="0" aria-expanded="${isOpen}"` : '';

    return `
      <div class="mscard ${group.multi ? 'expandable' : ''} ${isOpen ? 'open' : ''} ${st.allDone ? 'done' : ''}" data-msid="${group.id}" ${expandAttrs}>
        <div class="mstop">
          <span class="cardicon ${st.allDone ? 'boost' : st.doneCount > 0 ? 'physics' : ''}">${iconMarkup(st.allDone ? 'trophy' : group.icon, 'sm')}</span>
          <div class="msbody">
            <div class="mstitlerow">
              <span class="mstitle">${escapeHtml(group.multi ? group.name : st.active.name)}</span>
              ${renderTierBadge(st.active.tier)}
            </div>
            <div class="msdesc">${escapeHtml(st.active.desc)}</div>
            ${pipHtml}
          </div>
          <div class="msright">${lvBadge}${arrowHtml}</div>
        </div>
        <div class="msprog">
          <div class="msbar ${st.allDone ? 'gold' : ''}"><i style="inline-size:${st.pct}%"></i></div>
          <span class="msproglbl">${escapeHtml(st.allDone ? 'Complete' : st.label)}</span>
        </div>
        ${levelsHtml}
      </div>
    `;
  }

  Object.assign(BZ, { TIER_LABELS, buildMilestoneSummaryData, renderTierBadge, renderMilestoneCardHtml });
})();

/* Searchable and filterable Milestones browser with multi-level cards */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    MILESTONE_CATEGORIES,
    MILESTONE_GROUPS,
    PROFILE_MILESTONES,
    TIER_RANK,
    getGroupState,
    iconMarkup,
    escapeHtml
  } = BZ;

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

  function openMilestonesDialog(ctx) {
    const { dialogs, state, sound, actions } = ctx;
    let activeCat = 'all';
    let activeTier = 'all';
    let activeStatus = 'all';
    let sortKey = 'default';
    let query = '';
    const expandedIds = new Set();

    function render(preserveScroll = false) {
      const prof = state.profile;
      const sum = buildMilestoneSummaryData(prof);
      const { unlockedSet, tierStats, goalsDone, goalsTotal, pct } = sum;

      const entries = MILESTONE_GROUPS.map((g) => ({
        group: g,
        st: getGroupState(g, prof, unlockedSet)
      }));

      const q = query.trim().toLowerCase();
      const filtered = entries.filter(({ group, st }) => {
        if (activeCat !== 'all' && group.cat !== activeCat) return false;
        if (activeTier !== 'all') {
          const matchesTier = group.levels.some((lv) => lv.tier === activeTier);
          if (!matchesTier) return false;
        }
        if (activeStatus === 'done' && !st.allDone && st.doneCount === 0) return false;
        if (activeStatus === 'progress' && (st.allDone || !st.inProgress)) return false;
        if (activeStatus === 'locked' && (st.allDone || st.doneCount > 0)) return false;
        if (q) {
          const hitGroup = group.name.toLowerCase().includes(q)
            || st.active.desc.toLowerCase().includes(q)
            || group.levels.some((lv) => lv.name.toLowerCase().includes(q) || lv.desc.toLowerCase().includes(q));
          if (!hitGroup) return false;
        }
        return true;
      });

      if (sortKey === 'nearest') {
        filtered.sort((a, b) => {
          if (a.st.allDone !== b.st.allDone) return a.st.allDone ? 1 : -1;
          return b.st.pct - a.st.pct || a.group.name.localeCompare(b.group.name);
        });
      } else if (sortKey === 'done') {
        filtered.sort((a, b) => b.st.doneCount - a.st.doneCount || b.st.pct - a.st.pct);
      } else if (sortKey === 'tier') {
        filtered.sort((a, b) => (TIER_RANK[a.st.active.tier] || 0) - (TIER_RANK[b.st.active.tier] || 0) || a.group.name.localeCompare(b.group.name));
      } else if (sortKey === 'name') {
        filtered.sort((a, b) => a.group.name.localeCompare(b.group.name));
      }

      const tierBtns = ['starter', 'regular', 'veteran', 'master'].map((id) => {
        const ts = tierStats[id];
        return `
          <button type="button" class="mstierbtn ${activeTier === id ? 'active' : ''}" data-tier="${id}">
            <span>${TIER_LABELS[id]}</span>
            <strong>${ts.done} / ${ts.total}</strong>
          </button>
        `;
      }).join('');

      const catTabs = MILESTONE_CATEGORIES.map((c) => `
        <button type="button" class="tabbtn ${activeCat === c.id ? 'active' : ''}" data-cat="${c.id}">
          ${escapeHtml(c.label)}
        </button>
      `).join('');

      const cardsHtml = filtered.map(({ group, st }) => {
        const isOpen = expandedIds.has(group.id);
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
        const expandAttrs = group.multi
          ? `role="button" tabindex="0" aria-expanded="${isOpen}"`
          : '';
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
      }).join('');

      const statusChips = [['all', 'All'], ['progress', 'In Progress'], ['done', 'Unlocked'], ['locked', 'Locked']]
        .map(([id, label]) => `<button type="button" class="chip ${activeStatus === id ? 'active' : ''}" data-status="${id}">${label}</button>`)
        .join('');
      const sortChips = [['default', 'Default'], ['nearest', 'Nearest'], ['done', 'Completed'], ['tier', 'Tier'], ['name', 'Name']]
        .map(([id, label]) => `<button type="button" class="chip ${sortKey === id ? 'active' : ''}" data-sort="${id}">${label}</button>`)
        .join('');

      const bodyHtml = `
        <div class="mssummary">
          <div class="mssummarytop">
            <span class="mssummaryval">${goalsDone} / ${goalsTotal} goals</span>
            <span class="mssummarypct">${pct}%</span>
          </div>
          <div class="msbar gold"><i style="inline-size:${pct}%"></i></div>
          <div class="mstiergrid">${tierBtns}</div>
        </div>
        <div class="filterbar">
          <div class="searchbox">
            ${iconMarkup('search', 'sm')}
            <input type="search" id="mssearch" placeholder="Search milestones..." value="${escapeHtml(query)}" aria-label="Search milestones">
          </div>
        </div>
        <div class="tabs">${catTabs}</div>
        <div class="chiprow"><span class="sortlbl">Filter:</span>${statusChips}</div>
        <div class="chiprow"><span class="sortlbl">Sort by:</span>${sortChips}</div>
        <div class="mslist">${cardsHtml || '<div class="emptystate">No milestones match this filter.</div>'}</div>
      `;

      const footHtml = `
        <button type="button" class="btn tonal" id="msback">${iconMarkup('arrowleft', 'sm')} Menu</button>
        <button type="button" class="btn ghost" id="mshist">${iconMarkup('history', 'sm')} History</button>
      `;

      const { body, foot } = dialogs.open({
        title: 'Milestones',
        subtitle: `${goalsDone} of ${goalsTotal} goals across ${MILESTONE_GROUPS.length} badges`,
        icon: 'trophy',
        size: 'normal',
        allowClose: true,
        preserveScroll,
        bodyHtml,
        footHtml
      });

      const input = body.querySelector('#mssearch');
      input?.addEventListener('input', () => {
        query = input.value;
        render(false);
        const refreshed = dialogs.el.querySelector('#mssearch');
        if (refreshed) {
          refreshed.focus();
          refreshed.setSelectionRange(query.length, query.length);
        }
      });

      body.querySelectorAll('[data-tier]').forEach((btn) => {
        btn.addEventListener('click', () => {
          sound.uiClick();
          activeTier = activeTier === btn.dataset.tier ? 'all' : btn.dataset.tier;
          render(true);
        });
      });

      body.querySelectorAll('[data-cat]').forEach((btn) => {
        btn.addEventListener('click', () => { sound.uiClick(); activeCat = btn.dataset.cat; render(false); });
      });

      body.querySelectorAll('[data-status]').forEach((btn) => {
        btn.addEventListener('click', () => { sound.uiClick(); activeStatus = btn.dataset.status; render(false); });
      });

      body.querySelectorAll('[data-sort]').forEach((btn) => {
        btn.addEventListener('click', () => { sound.uiClick(); sortKey = btn.dataset.sort; render(false); });
      });

      const toggleCard = (id, refocus = false) => {
        sound.uiClick();
        if (expandedIds.has(id)) expandedIds.delete(id);
        else expandedIds.add(id);
        render(true);
        if (refocus) dialogs.el.querySelector(`.mscard[data-msid="${id}"]`)?.focus();
      };
      body.querySelectorAll('.mscard.expandable').forEach((card) => {
        card.addEventListener('click', () => toggleCard(card.dataset.msid));
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleCard(card.dataset.msid, true);
          }
        });
      });

      foot.querySelector('#msback')?.addEventListener('click', () => { sound.uiClick(); actions.openMenu(); });
      foot.querySelector('#mshist')?.addEventListener('click', () => { sound.uiClick(); actions.openHistory(); });
    }

    render(false);
  }

  Object.assign(BZ, { buildMilestoneSummaryData, renderTierBadge, openMilestonesDialog });
})();

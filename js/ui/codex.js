/* Single-column Upgrades list with starter selection and include/exclude toggles */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    ALL_UPGRADES,
    UPGRADE_BY_ID,
    getAllMilestones,
    UPGRADE_CATEGORIES,
    MIN_ENABLED_UPGRADES,
    getUpgradePickRate,
    updateProfile,
    openUpgradeDetail,
    iconMarkup,
    escapeHtml
  } = BZ;

  function openUpgradeCodex(ctx) {
    const { dialogs, state, sound, toast, actions } = ctx;
    let activeCat = 'all';
    let sortKey = 'default';
    let query = '';

    function render(preserveScroll = false) {
      const excluded = new Set(state.profile.excludedUpgrades);
      const starterId = state.profile.starterPerk || 'random';
      const uStats = state.profile.upgradeStats || {};

      const filtered = ALL_UPGRADES.filter((u) => {
        if (activeCat !== 'all' && u.category !== activeCat) return false;
        if (query) {
          const q = query.toLowerCase();
          const longDesc = BZ.UPGRADE_DETAILS?.[u.id]?.desc || '';
          return u.name.toLowerCase().includes(q)
            || u.summary.toLowerCase().includes(q)
            || u.detail.toLowerCase().includes(q)
            || longDesc.toLowerCase().includes(q);
        }
        return true;
      });

      if (sortKey === 'pickrate') {
        filtered.sort((a, b) => getUpgradePickRate(uStats, b.id) - getUpgradePickRate(uStats, a.id) || (uStats[b.id]?.picked || 0) - (uStats[a.id]?.picked || 0) || a.name.localeCompare(b.name));
      } else if (sortKey === 'picked') {
        filtered.sort((a, b) => (uStats[b.id]?.picked || 0) - (uStats[a.id]?.picked || 0) || a.name.localeCompare(b.name));
      } else if (sortKey === 'name') {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
      }

      const tabsHtml = UPGRADE_CATEGORIES.map((c) => `
        <button type="button" class="tabbtn ${activeCat === c.id ? 'active' : ''}" data-cat="${c.id}">
          ${escapeHtml(c.label)}
        </button>
      `).join('');

      const rowsHtml = filtered.map((u) => {
        const isExcl = excluded.has(u.id);
        const isStarter = starterId === u.id;
        const st = uStats[u.id];
        const pct = st?.shown > 0 ? Math.round(getUpgradePickRate(uStats, u.id) * 100) : 0;
        const pickNote = st?.shown > 0
          ? ` · Picked ${st.picked || 0}/${st.shown} (${pct}%)`
          : (st?.picked ? ` · Picked ${st.picked}×` : '');
        const notes = getAllMilestones(u.id);
        const milestoneHtml = notes.length
          ? `<span class="menuitemdesc" style="color:var(--md-primary)">${escapeHtml(notes.join(' '))}</span>`
          : '';
        return `
          <div class="menuitem ${isExcl ? 'excluded' : ''}" data-inspect="${u.id}" style="cursor:pointer">
            <span class="cardicon ${u.category}">${iconMarkup(u.icon)}</span>
            <span class="menuitembody">
              <span class="menuitemtitle">${escapeHtml(u.name)} <span class="cardsub">(Max Lv ${u.max}${pickNote})</span></span>
              <span class="menuitemdesc">${escapeHtml(u.detail)}</span>
              ${milestoneHtml}
            </span>
            <span class="rowactions">
              <button type="button" class="btn sm icononly ${isStarter ? 'primary' : 'ghost'}" data-starter="${u.id}" title="Use as starter">
                ${iconMarkup('star', 'sm')}
              </button>
              <button type="button" class="btn sm icononly ${isExcl ? 'danger' : 'tonal'}" data-toggle="${u.id}" title="${isExcl ? 'Include upgrade' : 'Exclude upgrade'}">
                ${iconMarkup(isExcl ? 'ban' : 'check', 'sm')}
              </button>
            </span>
          </div>
        `;
      }).join('');

      const sortHtml = `
        <div class="chiprow">
          <span class="sortlbl">Sort by:</span>
          <button type="button" class="chip ${sortKey === 'default' ? 'active' : ''}" data-sort="default">Default</button>
          <button type="button" class="chip ${sortKey === 'pickrate' ? 'active' : ''}" data-sort="pickrate">Pick Rate</button>
          <button type="button" class="chip ${sortKey === 'picked' ? 'active' : ''}" data-sort="picked">Most Picked</button>
          <button type="button" class="chip ${sortKey === 'name' ? 'active' : ''}" data-sort="name">Name</button>
        </div>
      `;

      const bodyHtml = `
        <div class="filterbar">
          <div class="searchbox">
            ${iconMarkup('search', 'sm')}
            <input type="search" id="codexsearch" placeholder="Search upgrades..." value="${escapeHtml(query)}" aria-label="Search upgrades">
          </div>
          <button type="button" class="btn sm ghost" id="codexenableall">Include all</button>
        </div>
        <div class="tabs">${tabsHtml}</div>
        ${sortHtml}
        <div class="menulist">${rowsHtml || '<div class="emptystate">No upgrades found.</div>'}</div>
      `;

      const footHtml = `
        <button type="button" class="btn tonal" id="codexback">${iconMarkup('arrowleft', 'sm')} Menu</button>
        <button type="button" class="btn primary" id="codexplay">${iconMarkup('play', 'sm')} New Game</button>
      `;

      const catPool = activeCat === 'all'
        ? ALL_UPGRADES
        : ALL_UPGRADES.filter((u) => u.category === activeCat);
      const catEnabled = catPool.filter((u) => !excluded.has(u.id)).length;
      const catLabel = UPGRADE_CATEGORIES.find((c) => c.id === activeCat)?.label || activeCat;
      const searchNote = query.trim() ? ` · ${filtered.length} match${filtered.length === 1 ? '' : 'es'}` : '';
      const subtitle = activeCat === 'all'
        ? `${catEnabled} of ${catPool.length} included${searchNote}`
        : `${catLabel}: ${catEnabled} of ${catPool.length} included${searchNote}`;

      const { body, foot } = dialogs.open({
        title: 'Upgrades',
        subtitle,
        icon: 'upgrades',
        size: 'normal',
        allowClose: true,
        preserveScroll,
        bodyHtml,
        footHtml
      });

      const input = body.querySelector('#codexsearch');
      input.addEventListener('input', () => {
        query = input.value;
        render();
        const refreshed = dialogs.el.querySelector('#codexsearch');
        if (refreshed) {
          refreshed.focus();
          refreshed.setSelectionRange(query.length, query.length);
        }
      });

      body.querySelectorAll('[data-cat]').forEach((b) => {
        b.addEventListener('click', () => { sound.uiClick(); activeCat = b.dataset.cat; render(); });
      });

      body.querySelector('#codexenableall')?.addEventListener('click', () => {
        sound.uiClick();
        updateProfile(state, { excludedUpgrades: [] });
        toast('All upgrades included', 'success', 'check');
        render();
      });

      body.querySelectorAll('[data-sort]').forEach((b) => {
        b.addEventListener('click', () => { sound.uiClick(); sortKey = b.dataset.sort; render(); });
      });

      body.querySelectorAll('[data-inspect]').forEach((row) => {
        row.addEventListener('click', (e) => {
          if (e.target.closest('button')) return;
          sound.uiClick();
          openUpgradeDetail?.(ctx, row.dataset.inspect, filtered, () => render(true));
        });
      });

      body.querySelectorAll('[data-starter]').forEach((b) => {
        b.addEventListener('click', () => {
          sound.uiClick();
          const id = b.dataset.starter;
          const nextId = state.profile.starterPerk === id ? 'random' : id;
          updateProfile(state, { starterPerk: nextId });
          toast(nextId === 'random' ? 'Starter set to random' : `Starter: ${UPGRADE_BY_ID[id]?.name}`, 'success', 'star');
          render(true);
        });
      });

      body.querySelectorAll('[data-toggle]').forEach((b) => {
        b.addEventListener('click', () => {
          sound.uiClick();
          const id = b.dataset.toggle;
          const next = new Set(state.profile.excludedUpgrades);
          if (next.has(id)) {
            next.delete(id);
          } else {
            if (ALL_UPGRADES.length - next.size <= MIN_ENABLED_UPGRADES) {
              toast(`Keep at least ${MIN_ENABLED_UPGRADES} upgrades included`, 'error', 'ban');
              return;
            }
            next.add(id);
          }
          updateProfile(state, { excludedUpgrades: [...next] });
          render(true);
        });
      });

      foot.querySelector('#codexback')?.addEventListener('click', () => { sound.uiClick(); actions.openMenu(); });
      foot.querySelector('#codexplay')?.addEventListener('click', () => { sound.uiClick(); actions.startNewRun(); });
    }

    render();
  }

  Object.assign(BZ, { openUpgradeCodex });
})();

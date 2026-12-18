/* Single-column Upgrades list with starter selection and include/exclude toggles */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    ALL_UPGRADES,
    UPGRADE_BY_ID,
    getAllMilestones,
    UPGRADE_CATEGORIES,
    MIN_ENABLED_UPGRADES,
    updateProfile,
    iconMarkup,
    escapeHtml
  } = BZ;

  function openUpgradeCodex(ctx) {
    const { dialogs, state, sound, toast, actions } = ctx;
    let activeCat = 'all';
    let query = '';

    function render(preserveScroll = false) {
      const excluded = new Set(state.profile.excludedUpgrades);
      const enabledCount = ALL_UPGRADES.length - excluded.size;
      const starterId = state.profile.starterPerk || 'random';

      const filtered = ALL_UPGRADES.filter((u) => {
        if (activeCat !== 'all' && u.category !== activeCat) return false;
        if (query) {
          const q = query.toLowerCase();
          return u.name.toLowerCase().includes(q)
            || u.summary.toLowerCase().includes(q)
            || u.detail.toLowerCase().includes(q);
        }
        return true;
      });

      const tabsHtml = UPGRADE_CATEGORIES.map((c) => `
        <button type="button" class="tabbtn ${activeCat === c.id ? 'active' : ''}" data-cat="${c.id}">
          ${escapeHtml(c.label)}
        </button>
      `).join('');

      const rowsHtml = filtered.map((u) => {
        const isExcl = excluded.has(u.id);
        const isStarter = starterId === u.id;
        const st = state.profile.upgradeStats?.[u.id];
        const pickNote = st?.picked ? ` · Picked ${st.picked}x` : '';
        const notes = getAllMilestones(u.id);
        const milestoneHtml = notes.length
          ? `<span class="menuitemdesc" style="color:var(--md-primary)">${escapeHtml(notes.join(' '))}</span>`
          : '';
        return `
          <div class="menuitem ${isExcl ? 'excluded' : ''}">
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

      const bodyHtml = `
        <div class="filterbar">
          <div class="searchbox">
            ${iconMarkup('search', 'sm')}
            <input type="search" id="codexsearch" placeholder="Search upgrades..." value="${escapeHtml(query)}" aria-label="Search upgrades">
          </div>
          <button type="button" class="btn sm ghost" id="codexenableall">Include all</button>
        </div>
        <div class="tabs">${tabsHtml}</div>
        <div class="menulist">${rowsHtml || '<div class="emptystate">No upgrades found.</div>'}</div>
      `;

      const footHtml = `
        <button type="button" class="btn tonal" id="codexback">${iconMarkup('arrowleft', 'sm')} Menu</button>
        <button type="button" class="btn primary" id="codexplay">${iconMarkup('play', 'sm')} New Game</button>
      `;

      const { body, foot } = dialogs.open({
        title: 'Upgrades',
        subtitle: `${enabledCount} of ${ALL_UPGRADES.length} included`,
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

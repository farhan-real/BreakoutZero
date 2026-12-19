/* Searchable starting upgrade picker (all 156 upgrades) */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    ALL_UPGRADES,
    UPGRADE_BY_ID,
    UPGRADE_CATEGORIES,
    updateProfile,
    saveStarterPerk,
    formatScore,
    iconMarkup,
    escapeHtml
  } = BZ;

  const RECOMMENDED_STARTER_ID = 'pierce';

  function getStarterDisplayName(starterId) {
    if (starterId === 'random_any') return 'Random any upgrade';
    if (!starterId || starterId === 'random') return 'Random starter upgrade';
    return UPGRADE_BY_ID[starterId]?.name || 'Random starter upgrade';
  }

  function openStarterPicker(ctx) {
    const { dialogs, state, sound, toast, actions } = ctx;
    let activeCat = 'all';
    let query = '';

    function selectStarter(id) {
      sound.uiClick();
      saveStarterPerk(id);
      updateProfile(state, { starterPerk: id });
      toast(`Starting upgrade saved: ${getStarterDisplayName(id)}`, 'success', 'star');
      render(true);
    }

    function render(preserveScroll = false) {
      const current = state.profile.starterPerk || 'random';
      const records = state.profile.starterRecords || {};
      const shortNum = state.settings.shortNumbers;
      const q = query.trim().toLowerCase();

      const catLabels = Object.fromEntries(UPGRADE_CATEGORIES.map((c) => [c.id, c.label.toLowerCase()]));
      const filtered = ALL_UPGRADES.filter((u) => {
        if (activeCat !== 'all' && u.category !== activeCat) return false;
        if (!q) return true;
        return u.name.toLowerCase().includes(q)
          || u.summary.toLowerCase().includes(q)
          || u.detail.toLowerCase().includes(q)
          || u.category.toLowerCase().includes(q)
          || (catLabels[u.category] || '').includes(q);
      });

      const tabsHtml = UPGRADE_CATEGORIES.map((c) => `
        <button type="button" class="tabbtn ${activeCat === c.id ? 'active' : ''}" data-cat="${c.id}">
          ${escapeHtml(c.label)}
        </button>
      `).join('');

      const recommended = UPGRADE_BY_ID[RECOMMENDED_STARTER_ID];
      const showPinned = !q && activeCat === 'all';

      const renderUpgradeRow = (u) => {
        const isSelected = current === u.id;
        const isRecommended = u.id === RECOMMENDED_STARTER_ID;
        const rec = records[u.id];
        const recBadge = rec?.highScore
          ? `<span class="badge">$${formatScore(rec.highScore, shortNum)} · Lv ${rec.maxLevel || 1}</span>`
          : '';
        return `
          <button type="button" class="menuitem ${isSelected ? 'primary' : ''}" data-pick="${u.id}">
            <span class="cardicon ${u.category}">${iconMarkup(u.icon)}</span>
            <span class="menuitembody">
              <span class="menuitemtitle">${escapeHtml(u.name)}${isRecommended ? ' <span class="badge success" style="vertical-align:middle">Recommended</span>' : ''}</span>
              <span class="menuitemdesc">${escapeHtml(u.summary)}</span>
            </span>
            <span class="menuitemend">
              ${recBadge}
              ${isSelected ? '<span class="badge primary">Selected</span>' : ''}
            </span>
          </button>
        `;
      };

      const pinnedRows = showPinned ? `
        <button type="button" class="menuitem ${current === 'random' ? 'primary' : ''}" data-pick="random">
          <span class="cardicon combo">${iconMarkup('reroll')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">Random starter upgrade</span>
            <span class="menuitemdesc">Start each run with a random starter upgrade (classic mode).</span>
          </span>
          ${current === 'random' ? '<span class="badge primary">Selected</span>' : ''}
        </button>
        <button type="button" class="menuitem ${current === 'random_any' ? 'primary' : ''}" data-pick="random_any">
          <span class="cardicon bricks">${iconMarkup('sparkles')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">Random any upgrade</span>
            <span class="menuitemdesc">Start each run with any random upgrade from the full pool.</span>
          </span>
          ${current === 'random_any' ? '<span class="badge primary">Selected</span>' : ''}
        </button>
        ${recommended ? renderUpgradeRow(recommended) : ''}
      ` : '';

      const listUpgrades = showPinned
        ? filtered.filter((u) => u.id !== RECOMMENDED_STARTER_ID)
        : filtered;

      const rowsHtml = listUpgrades.map(renderUpgradeRow).join('');

      const bodyHtml = `
        <div class="filterbar">
          <div class="searchbox">
            ${iconMarkup('search', 'sm')}
            <input type="search" id="startersearch" placeholder="Search all ${ALL_UPGRADES.length} upgrades..." value="${escapeHtml(query)}" aria-label="Search starting upgrades">
          </div>
        </div>
        <div class="tabs">${tabsHtml}</div>
        <div class="menulist">${pinnedRows}${rowsHtml || (showPinned ? '' : '<div class="emptystate">No upgrades match your search.</div>')}</div>
      `;

      const footHtml = `
        <button type="button" class="btn tonal" id="spback">${iconMarkup('arrowleft', 'sm')} Menu</button>
        <button type="button" class="btn primary" id="spplay">${iconMarkup('play', 'sm')} New Game</button>
      `;

      const { body, foot } = dialogs.open({
        title: 'Starting Upgrade',
        subtitle: `Saved: ${getStarterDisplayName(current)}`,
        icon: 'star',
        size: 'normal',
        allowClose: true,
        preserveScroll,
        bodyHtml,
        footHtml
      });

      const input = body.querySelector('#startersearch');
      input?.addEventListener('input', () => {
        query = input.value;
        render(false);
        const refreshed = dialogs.el.querySelector('#startersearch');
        if (refreshed) {
          refreshed.focus();
          refreshed.setSelectionRange(query.length, query.length);
        }
      });

      body.querySelectorAll('[data-cat]').forEach((b) => {
        b.addEventListener('click', () => {
          sound.uiClick();
          activeCat = b.dataset.cat;
          render(false);
        });
      });

      body.querySelectorAll('[data-pick]').forEach((btn) => {
        btn.addEventListener('click', () => selectStarter(btn.dataset.pick));
      });

      foot.querySelector('#spback')?.addEventListener('click', () => {
        sound.uiClick();
        actions.openMenu();
      });

      foot.querySelector('#spplay')?.addEventListener('click', () => {
        sound.uiClick();
        actions.startNewRun();
      });
    }

    render(false);
  }

  Object.assign(BZ, { getStarterDisplayName, openStarterPicker });
})();

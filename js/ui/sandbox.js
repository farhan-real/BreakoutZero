/* Single-column Creative Mode with persistent saved level and perk build */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    ALL_UPGRADES,
    createEmptyPerks,
    getAllLevels,
    loadSandboxState,
    saveSandboxState,
    iconMarkup,
    escapeHtml
  } = BZ;

  function openSandboxDialog(ctx) {
    const { dialogs, state, sound, actions } = ctx;
    const levels = getAllLevels(state.customLevels);
    const saved = loadSandboxState();
    let selectedLevelId = levels.some((l) => l.id === saved.levelId) ? saved.levelId : (levels[0]?.id || '');
    let query = '';
    const build = createEmptyPerks();
    if (saved.perks && typeof saved.perks === 'object') {
      for (const [k, v] of Object.entries(saved.perks)) {
        if (build[k] !== undefined && Number(v) > 0) build[k] = Math.min(8, Number(v));
      }
    }

    function persist() {
      const compact = {};
      for (const [k, v] of Object.entries(build)) {
        if (v > 0) compact[k] = v;
      }
      saveSandboxState({ levelId: selectedLevelId, perks: compact });
    }

    function render(preserveScroll = false) {
      const filtered = ALL_UPGRADES.filter((u) => !query || u.name.toLowerCase().includes(query.toLowerCase()));
      const totalStacks = Object.values(build).reduce((a, b) => a + b, 0);

      const lvlOptions = levels.map((l) => `
        <option value="${escapeHtml(l.id)}" ${l.id === selectedLevelId ? 'selected' : ''}>
          ${escapeHtml(l.name)} (${l.size}x${l.size})
        </option>
      `).join('');

      const rowsHtml = filtered.map((u) => `
        <div class="menuitem">
          <span class="cardicon ${u.category}">${iconMarkup(u.icon, 'sm')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">${escapeHtml(u.name)}</span>
            <span class="menuitemdesc">${escapeHtml(u.summary)}</span>
          </span>
          <span class="sandboxstepper">
            <button type="button" class="btn sm icononly ghost" data-dec="${u.id}" aria-label="Decrease ${escapeHtml(u.name)}">${iconMarkup('minus', 'sm')}</button>
            <span class="badge ${build[u.id] > 0 ? 'primary' : ''} tabular" style="min-inline-size:30px;justify-content:center">${build[u.id]}</span>
            <button type="button" class="btn sm icononly tonal" data-inc="${u.id}" aria-label="Increase ${escapeHtml(u.name)}">${iconMarkup('plus', 'sm')}</button>
          </span>
        </div>
      `).join('');

      const bodyHtml = `
        <select class="m3select" id="sblevel" aria-label="Select level">${lvlOptions}</select>
        <div class="filterbar">
          <div class="searchbox">
            ${iconMarkup('search', 'sm')}
            <input type="search" id="sbsearch" placeholder="Filter upgrades..." value="${escapeHtml(query)}" aria-label="Filter upgrades">
          </div>
          <button type="button" class="btn sm ghost" id="sbreset">Reset (${totalStacks})</button>
        </div>
        <div class="menulist">${rowsHtml}</div>
      `;

      const footHtml = `
        <button type="button" class="btn tonal" id="sbmenu">${iconMarkup('arrowleft', 'sm')} Menu</button>
        <button type="button" class="btn primary" id="sbplay">${iconMarkup('play', 'sm')} Play</button>
      `;

      const { body, foot } = dialogs.open({
        title: 'Creative Mode',
        subtitle: 'Pick any upgrades and level (saved locally)',
        icon: 'sandbox',
        size: 'normal',
        allowClose: true,
        preserveScroll,
        bodyHtml,
        footHtml
      });

      body.querySelector('#sblevel')?.addEventListener('change', (e) => {
        selectedLevelId = e.target.value;
        persist();
      });

      const inp = body.querySelector('#sbsearch');
      inp?.addEventListener('input', () => {
        query = inp.value;
        render(false);
        const ref = dialogs.el.querySelector('#sbsearch');
        if (ref) { ref.focus(); ref.setSelectionRange(query.length, query.length); }
      });

      body.querySelector('#sbreset')?.addEventListener('click', () => {
        sound.uiClick();
        Object.keys(build).forEach((k) => { build[k] = 0; });
        persist();
        render(true);
      });

      body.querySelectorAll('[data-inc]').forEach((b) => {
        b.addEventListener('click', () => {
          sound.uiClick();
          const id = b.dataset.inc;
          build[id] = Math.min(8, (build[id] || 0) + 1);
          persist();
          render(true);
        });
      });

      body.querySelectorAll('[data-dec]').forEach((b) => {
        b.addEventListener('click', () => {
          sound.uiClick();
          const id = b.dataset.dec;
          build[id] = Math.max(0, (build[id] || 0) - 1);
          persist();
          render(true);
        });
      });

      foot.querySelector('#sbmenu')?.addEventListener('click', () => { sound.uiClick(); actions.openMenu(); });
      foot.querySelector('#sbplay')?.addEventListener('click', () => {
        sound.uiClick();
        persist();
        const lvl = levels.find((l) => l.id === selectedLevelId) || levels[0];
        actions.startSandbox(lvl, { ...build });
      });
    }

    render(false);
  }

  Object.assign(BZ, { openSandboxDialog });
})();

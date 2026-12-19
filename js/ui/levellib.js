/* Single-column Levels list with pixel thumbnails, play, clone, and exclusions */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    getAllLevels,
    LEVEL_CATEGORIES,
    MIN_ENABLED_LEVELS,
    loadUiPrefs,
    saveUiPrefs,
    updateProfile,
    renderLevelThumb,
    countLevelColors,
    openLevelDetail,
    iconMarkup,
    escapeHtml
  } = BZ;

  function openLevelLibrary(ctx) {
    const { dialogs, state, sound, toast, actions } = ctx;
    let activeCat = 'all';
    let sortKey = loadUiPrefs?.().levelSort || 'category';
    let query = '';

    function render(preserveScroll = false) {
      const allLevels = getAllLevels(state.customLevels);
      const excluded = new Set(state.profile.excludedLevels);
      const enabledCount = allLevels.filter((l) => !excluded.has(l.id)).length;
      const lvlStats = state.profile.levelStats || {};

      const filtered = allLevels.filter((l) => {
        if (activeCat === 'custom' && !l.custom) return false;
        if (activeCat !== 'all' && activeCat !== 'custom' && l.category !== activeCat) return false;
        if (query) {
          const q = query.toLowerCase();
          return l.name.toLowerCase().includes(q) || l.category.toLowerCase().includes(q);
        }
        return true;
      });

      filtered.sort((a, b) => {
        if (sortKey === 'size') return (b.size - a.size) || a.name.localeCompare(b.name);
        if (sortKey === 'bricks') return (b.stats.bricks - a.stats.bricks) || a.name.localeCompare(b.name);
        if (sortKey === 'bombs') return ((b.stats.bombs || 0) - (a.stats.bombs || 0)) || a.name.localeCompare(b.name);
        if (sortKey === 'colors') return (countLevelColors(b) - countLevelColors(a)) || a.name.localeCompare(b.name);
        if (sortKey === 'clears') return ((lvlStats[b.id]?.clears || 0) - (lvlStats[a.id]?.clears || 0)) || a.name.localeCompare(b.name);
        return (a.category || '').localeCompare(b.category || '') || a.name.localeCompare(b.name);
      });

      const tabsHtml = LEVEL_CATEGORIES.map((c) => `
        <button type="button" class="tabbtn ${activeCat === c.id ? 'active' : ''}" data-cat="${c.id}">
          ${escapeHtml(c.label)}
        </button>
      `).join('');

      const rowsHtml = filtered.map((l) => {
        const isExcl = excluded.has(l.id);
        const bombTxt = l.stats.bombs ? `, ${l.stats.bombs} bomb${l.stats.bombs === 1 ? '' : 's'}` : '';
        const st = lvlStats[l.id];
        const clearTxt = st?.clears ? ` · Cleared ${st.clears}x (best ${Math.ceil(st.bestTimeMs / 1000)}s)` : '';
        return `
          <div class="menuitem ${isExcl ? 'excluded' : ''}" data-inspect="${escapeHtml(l.id)}" style="cursor:pointer">
            <canvas class="levelthumb" data-thumb="${escapeHtml(l.id)}" data-tooltip="${escapeHtml(l.name)}"></canvas>
            <span class="menuitembody">
              <span class="menuitemtitle">${escapeHtml(l.name)}</span>
              <span class="menuitemdesc">${l.size}x${l.size}, ${l.stats.bricks} bricks${bombTxt}${clearTxt}</span>
            </span>
            <span class="rowactions">
              <button type="button" class="btn sm icononly tonal" data-play="${escapeHtml(l.id)}" title="Play level">${iconMarkup('play', 'sm')}</button>
              <button type="button" class="btn sm icononly ghost" data-edit="${escapeHtml(l.id)}" title="Open in editor">${iconMarkup('editor', 'sm')}</button>
              <button type="button" class="btn sm icononly ${isExcl ? 'danger' : 'ghost'}" data-toggle="${escapeHtml(l.id)}" title="${isExcl ? 'Include level' : 'Exclude level'}">
                ${iconMarkup(isExcl ? 'ban' : 'check', 'sm')}
              </button>
            </span>
          </div>
        `;
      }).join('');

      const sortChips = [
        ['category', 'Category'], ['size', 'Size'], ['bricks', 'Bricks'],
        ['bombs', 'Bombs'], ['colors', 'Colors'], ['clears', 'Most Cleared']
      ].map(([k, lbl]) => `<button type="button" class="chip ${sortKey === k ? 'active' : ''}" data-sort="${k}">${lbl}</button>`).join('');

      const bodyHtml = `
        <div class="filterbar">
          <div class="searchbox">
            ${iconMarkup('search', 'sm')}
            <input type="search" id="lvlsearch" placeholder="Search levels..." value="${escapeHtml(query)}" aria-label="Search levels">
          </div>
          <button type="button" class="btn sm ghost" id="lvlenableall">Include all</button>
          <button type="button" class="btn sm primary" id="lvlcreate">${iconMarkup('plus', 'sm')} New</button>
        </div>
        <div class="tabs">${tabsHtml}</div>
        <div class="chiprow">${sortChips}</div>
        <div class="menulist">${rowsHtml || '<div class="emptystate">No levels found.</div>'}</div>
      `;

      const footHtml = `<button type="button" class="btn tonal" id="lvlback">${iconMarkup('arrowleft', 'sm')} Menu</button>`;

      const { body, foot } = dialogs.open({
        title: 'Levels',
        subtitle: `${enabledCount} of ${allLevels.length} included`,
        icon: 'levels',
        size: 'normal',
        allowClose: true,
        preserveScroll,
        bodyHtml,
        footHtml
      });

      const mapById = new Map(allLevels.map((l) => [l.id, l]));
      body.querySelectorAll('canvas[data-thumb]').forEach((cv) => {
        renderLevelThumb(cv, mapById.get(cv.dataset.thumb));
      });

      const input = body.querySelector('#lvlsearch');
      input.addEventListener('input', () => {
        query = input.value;
        render();
        const refreshed = dialogs.el.querySelector('#lvlsearch');
        if (refreshed) {
          refreshed.focus();
          refreshed.setSelectionRange(query.length, query.length);
        }
      });

      body.querySelectorAll('[data-cat]').forEach((b) => {
        b.addEventListener('click', () => { sound.uiClick(); activeCat = b.dataset.cat; render(); });
      });

      body.querySelector('#lvlenableall')?.addEventListener('click', () => {
        sound.uiClick();
        updateProfile(state, { excludedLevels: [] });
        toast('All levels included', 'success', 'check');
        render();
      });

      body.querySelector('#lvlcreate')?.addEventListener('click', () => {
        sound.uiClick();
        actions.openEditor();
      });

      body.querySelectorAll('[data-sort]').forEach((b) => {
        b.addEventListener('click', () => {
          sound.uiClick();
          sortKey = b.dataset.sort;
          saveUiPrefs?.({ levelSort: sortKey });
          render();
        });
      });

      body.querySelectorAll('[data-inspect]').forEach((row) => {
        row.addEventListener('click', (e) => {
          if (e.target.closest('button')) return;
          sound.uiClick();
          openLevelDetail?.(ctx, row.dataset.inspect, filtered, () => render(true));
        });
      });

      body.querySelectorAll('[data-play]').forEach((b) => {
        b.addEventListener('click', () => {
          sound.uiClick();
          const lvl = mapById.get(b.dataset.play);
          if (lvl) actions.previewLevel(lvl, 'preview');
        });
      });

      body.querySelectorAll('[data-edit]').forEach((b) => {
        b.addEventListener('click', () => {
          sound.uiClick();
          const lvl = mapById.get(b.dataset.edit);
          if (lvl) actions.openEditor(lvl);
        });
      });

      body.querySelectorAll('[data-toggle]').forEach((b) => {
        b.addEventListener('click', () => {
          sound.uiClick();
          const id = b.dataset.toggle;
          const next = new Set(state.profile.excludedLevels);
          if (next.has(id)) {
            next.delete(id);
          } else {
            if (enabledCount <= MIN_ENABLED_LEVELS) {
              toast(`Keep at least ${MIN_ENABLED_LEVELS} levels included`, 'error', 'ban');
              return;
            }
            next.add(id);
          }
          updateProfile(state, { excludedLevels: [...next] });
          render(true);
        });
      });

      foot.querySelector('#lvlback')?.addEventListener('click', () => { sound.uiClick(); actions.openMenu(); });
    }

    render();
  }

  Object.assign(BZ, { openLevelLibrary });
})();

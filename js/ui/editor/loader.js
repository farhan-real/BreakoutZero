/* Level picker dialog to load any built-in or custom level into the editor */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { getAllLevels, LEVEL_CATEGORIES, renderLevelThumb, iconMarkup, escapeHtml } = BZ;

  function openEditorLoadPicker(ctx, onPick, onCancel) {
    const { dialogs, state, sound } = ctx;
    let activeCat = 'all';
    let query = '';

    function render() {
      const allLevels = getAllLevels(state.customLevels);
      const q = query.trim().toLowerCase();
      const filtered = allLevels.filter((l) => {
        if (activeCat === 'custom' && !l.custom) return false;
        if (activeCat !== 'all' && activeCat !== 'custom' && l.category !== activeCat) return false;
        if (q) return l.name.toLowerCase().includes(q) || (l.category || '').toLowerCase().includes(q);
        return true;
      });

      const tabsHtml = LEVEL_CATEGORIES.map((c) => `
        <button type="button" class="tabbtn ${activeCat === c.id ? 'active' : ''}" data-cat="${c.id}">
          ${escapeHtml(c.label)}
        </button>
      `).join('');

      const rowsHtml = filtered.map((l) => `
        <button type="button" class="menuitem" data-pick="${escapeHtml(l.id)}">
          <canvas class="levelthumb" data-thumb="${escapeHtml(l.id)}"></canvas>
          <span class="menuitembody">
            <span class="menuitemtitle">${escapeHtml(l.name)}</span>
            <span class="menuitemdesc">${l.size}x${l.size}, ${l.stats.bricks} bricks${l.custom ? ' · Custom' : ''}</span>
          </span>
          <span class="badge">${escapeHtml(l.category || 'custom')}</span>
        </button>
      `).join('');

      const bodyHtml = `
        <div class="filterbar">
          <div class="searchbox">
            ${iconMarkup('search', 'sm')}
            <input type="search" id="edloadsearch" placeholder="Search levels..." value="${escapeHtml(query)}" aria-label="Search levels">
          </div>
        </div>
        <div class="tabs">${tabsHtml}</div>
        <div class="menulist">${rowsHtml || '<div class="emptystate">No levels found.</div>'}</div>
      `;

      const footHtml = `<button type="button" class="btn tonal" id="edloadback">${iconMarkup('arrowleft', 'sm')} Back to Editor</button>`;

      const { body, foot } = dialogs.open({
        title: 'Load Level',
        subtitle: `Pick a level to copy into the editor (${filtered.length})`,
        size: 'normal',
        allowClose: false,
        bodyHtml,
        footHtml
      });

      const byId = new Map(allLevels.map((l) => [l.id, l]));
      body.querySelectorAll('canvas[data-thumb]').forEach((cv) => renderLevelThumb(cv, byId.get(cv.dataset.thumb)));

      const input = body.querySelector('#edloadsearch');
      input?.addEventListener('input', () => {
        query = input.value;
        render();
        const refreshed = dialogs.el.querySelector('#edloadsearch');
        if (refreshed) {
          refreshed.focus();
          refreshed.setSelectionRange(query.length, query.length);
        }
      });

      body.querySelectorAll('[data-cat]').forEach((b) => {
        b.addEventListener('click', () => { sound.uiClick(); activeCat = b.dataset.cat; render(); });
      });

      body.querySelectorAll('[data-pick]').forEach((b) => {
        b.addEventListener('click', () => {
          sound.uiClick();
          const lvl = byId.get(b.dataset.pick);
          if (lvl) onPick(lvl);
        });
      });

      foot.querySelector('#edloadback')?.addEventListener('click', () => { sound.uiClick(); onCancel(); });
    }

    render();
  }

  Object.assign(BZ, { openEditorLoadPicker });
})();

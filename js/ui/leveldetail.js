/* Level Detail modal with large pixel-art preview, stats, and Prev/Next nav */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    MIN_ENABLED_LEVELS,
    getAllLevels,
    getSwatch,
    updateProfile,
    renderLevelThumb,
    iconMarkup,
    escapeHtml
  } = BZ;

  function countLevelColors(level) {
    const set = new Set();
    for (let gy = 0; gy < (level.size || 0); gy++) {
      const row = level.rows?.[gy] || '';
      for (let gx = 0; gx < (level.size || 0); gx++) {
        const sw = getSwatch(row[gx] || '.');
        if (sw && sw.special !== 'bomb') set.add(sw.hex);
      }
    }
    return set.size;
  }

  function openLevelDetail(ctx, levelId, orderedList = null, onReturn = null) {
    const { dialogs, state, sound, toast, actions } = ctx;
    const allLevels = getAllLevels(state.customLevels);
    const list = orderedList?.length ? orderedList : allLevels;
    const idx = list.findIndex((l) => l.id === levelId);
    const lvl = idx >= 0 ? list[idx] : allLevels.find((l) => l.id === levelId);
    if (!lvl) return;

    const prevLvl = idx > 0 ? list[idx - 1] : null;
    const nextLvl = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;

    const excluded = new Set(state.profile.excludedLevels);
    const isExcl = excluded.has(lvl.id);
    const enabledCount = allLevels.filter((l) => !excluded.has(l.id)).length;
    const st = state.profile.levelStats?.[lvl.id];
    const colors = countLevelColors(lvl);

    const bodyHtml = `
      <div class="detailhero">
        <div class="detailnav">
          <button type="button" class="btn ghost sm" id="ldetprev" ${prevLvl ? '' : 'disabled'}>‹ Prev</button>
          <span class="badge primary">${escapeHtml(lvl.category || 'custom')}</span>
          <button type="button" class="btn ghost sm" id="ldetnext" ${nextLvl ? '' : 'disabled'}>Next ›</button>
        </div>
        <div class="previewframe">
          <canvas id="ldetpreview" style="width:220px;height:220px;image-rendering:pixelated" aria-label="${escapeHtml(lvl.name)} preview"></canvas>
        </div>
      </div>

      <div class="statstrip">
        <span class="statpill">Size <strong>${lvl.size}×${lvl.size}</strong></span>
        <span class="statpill">Bricks <strong>${lvl.stats.bricks}</strong></span>
        <span class="statpill">Colors <strong>${colors}</strong></span>
        <span class="statpill">Bombs <strong>${lvl.stats.bombs || 0}</strong></span>
        <span class="statpill">Clears <strong>${st?.clears || 0}×</strong></span>
        ${st?.clears ? `<span class="statpill">Best <strong>${Math.ceil(st.bestTimeMs / 1000)}s · ${st.bestCatchRate || 0}%</strong></span>` : ''}
      </div>

      <div class="actionbar">
        <button type="button" class="btn primary" id="ldetplay">${iconMarkup('play', 'sm')} Play</button>
        <button type="button" class="btn tonal" id="ldetedit">${iconMarkup('editor', 'sm')} Remix in Editor</button>
        <button type="button" class="btn ${isExcl ? 'danger' : 'tonal'}" id="ldettoggle">
          ${iconMarkup(isExcl ? 'ban' : 'check', 'sm')} ${isExcl ? 'Excluded' : 'Included'}
        </button>
      </div>
    `;

    const footHtml = `<button type="button" class="btn tonal" id="ldetback">${iconMarkup('arrowleft', 'sm')} Back to Levels</button>`;

    const { body, foot } = dialogs.open({
      title: lvl.name,
      subtitle: lvl.author ? `By ${lvl.author}` : `${lvl.size}×${lvl.size} stage`,
      size: 'normal',
      allowClose: true,
      bodyHtml,
      footHtml
    });

    const cv = body.querySelector('#ldetpreview');
    if (cv) {
      renderLevelThumb(cv, lvl);
      const px = 220;
      cv.width = px;
      cv.height = px;
      const g = cv.getContext('2d');
      g.clearRect(0, 0, px, px);
      const pad = 10;
      const cell = (px - pad * 2) / lvl.size;
      const gap = Math.max(1.5, cell * 0.1);
      for (let gy = 0; gy < lvl.size; gy++) {
        const row = lvl.rows[gy] || '';
        for (let gx = 0; gx < lvl.size; gx++) {
          const sw = getSwatch(row[gx] || '.');
          if (!sw) continue;
          const bx = pad + gx * cell + gap * 0.5;
          const by = pad + gy * cell + gap * 0.5;
          const bw = Math.max(2, cell - gap);
          g.fillStyle = sw.special === 'bomb' ? '#14171f' : sw.hex;
          g.fillRect(bx, by, bw, bw);
          if (sw.special === 'bomb') {
            g.fillStyle = 'rgba(255,255,255,0.55)';
            g.beginPath();
            g.arc(bx + bw * 0.46, by + bw * 0.56, Math.max(2, bw * 0.25), 0, Math.PI * 2);
            g.fill();
          }
        }
      }
    }

    body.querySelector('#ldetprev')?.addEventListener('click', () => {
      if (!prevLvl) return;
      sound.uiClick();
      openLevelDetail(ctx, prevLvl.id, list, onReturn);
    });
    body.querySelector('#ldetnext')?.addEventListener('click', () => {
      if (!nextLvl) return;
      sound.uiClick();
      openLevelDetail(ctx, nextLvl.id, list, onReturn);
    });
    body.querySelector('#ldetplay')?.addEventListener('click', () => {
      sound.uiClick();
      actions.previewLevel(lvl, 'preview');
    });
    body.querySelector('#ldetedit')?.addEventListener('click', () => {
      sound.uiClick();
      actions.openEditor(lvl);
    });
    body.querySelector('#ldettoggle')?.addEventListener('click', () => {
      sound.uiClick();
      const next = new Set(state.profile.excludedLevels);
      if (next.has(lvl.id)) {
        next.delete(lvl.id);
      } else {
        if (enabledCount <= MIN_ENABLED_LEVELS) {
          toast(`Keep at least ${MIN_ENABLED_LEVELS} levels included`, 'error', 'ban');
          return;
        }
        next.add(lvl.id);
      }
      updateProfile(state, { excludedLevels: [...next] });
      openLevelDetail(ctx, lvl.id, list, onReturn);
    });
    foot.querySelector('#ldetback')?.addEventListener('click', () => {
      sound.uiClick();
      if (onReturn) onReturn();
    });
  }

  Object.assign(BZ, { countLevelColors, openLevelDetail });
})();

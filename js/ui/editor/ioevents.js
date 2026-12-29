/* Level editor JSON import/export and custom list event handlers */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { updateCustomLevels, exportReadableLevelJson, importLevelJson, saveUiPrefs } = BZ;

  function bindEditorIoEvents({ body, foot, jsonEl, ed, state, toast, buildCurrent, exportLevelFile, saveToLibrary, loadDraft, render, previewLevel }) {
    const on = (id, fn) => body.querySelector(`#${id}`)?.addEventListener('click', () => { fn(); });

    body.querySelector('#edname')?.addEventListener('input', (e) => {
      ed.name = e.target.value;
      jsonEl.value = exportReadableLevelJson(buildCurrent());
    });
    body.querySelector('#edauthor')?.addEventListener('input', (e) => {
      ed.author = e.target.value;
      if (ed.author.trim()) saveUiPrefs?.({ editorAuthor: ed.author.trim() });
      jsonEl.value = exportReadableLevelJson(buildCurrent());
    });
    body.querySelector('#edcat')?.addEventListener('change', (e) => {
      ed.category = e.target.value;
      jsonEl.value = exportReadableLevelJson(buildCurrent());
    });

    on('edcopy', async () => {
      try {
        await navigator.clipboard.writeText(jsonEl.value);
        toast('Level JSON copied', 'success', 'copy');
      } catch (_) {
        jsonEl.select();
        document.execCommand('copy');
        toast('Level JSON selected and copied', 'success', 'copy');
      }
    });

    on('eddl', () => exportLevelFile(buildCurrent(), jsonEl.value));

    on('edimp', () => {
      try {
        const parsed = importLevelJson(jsonEl.value);
        loadDraft(parsed);
        toast(`Imported "${parsed.name}"`, 'success', 'check');
      } catch (err) {
        toast(err.message || 'Invalid JSON', 'error', 'ban');
      }
    });

    const fileIn = body.querySelector('#edfilein');
    on('edimpfile', () => fileIn?.click());
    fileIn?.addEventListener('change', async () => {
      const f = fileIn.files?.[0];
      if (!f) return;
      try {
        const parsed = importLevelJson(await f.text());
        loadDraft(parsed);
        toast(`Loaded "${parsed.name}"`, 'success', 'check');
      } catch (err) {
        toast(err.message || 'Could not parse JSON file', 'error', 'ban');
      }
    });

    body.querySelectorAll('[data-load]').forEach((b) => {
      b.addEventListener('click', () => {
        const found = state.customLevels.find((x) => x.id === b.dataset.load);
        if (found) loadDraft(found);
      });
    });

    body.querySelectorAll('[data-export]').forEach((b) => {
      b.addEventListener('click', () => {
        const found = state.customLevels.find((x) => x.id === b.dataset.export);
        if (found) exportLevelFile(found);
      });
    });

    body.querySelectorAll('[data-del]').forEach((b) => {
      b.addEventListener('click', () => {
        updateCustomLevels(state, state.customLevels.filter((x) => x.id !== b.dataset.del));
        toast('Custom level removed', 'info', 'trash');
        render(true);
      });
    });

    foot.querySelector('#edexport')?.addEventListener('click', () => { exportLevelFile(buildCurrent(), jsonEl.value); });
    foot.querySelector('#edsave')?.addEventListener('click', () => { if (saveToLibrary()) render(true); });
    foot.querySelector('#edplay')?.addEventListener('click', () => {
      const lvl = buildCurrent();
      if (lvl.stats.bricks === 0) { toast('Add bricks before playtesting', 'error', 'ban'); return; }
      previewLevel(lvl, 'editor');
    });
  }

  Object.assign(BZ, { bindEditorIoEvents });
})();

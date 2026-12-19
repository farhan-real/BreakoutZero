/* Level editor controller (undo/redo, playtest, JSON share) */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    analyzeLevel,
    updateCustomLevels,
    createBlankGrid,
    rowsToMatrix,
    matrixToRows,
    cloneMatrix,
    paintCell,
    floodFill,
    shiftMatrix,
    resizeMatrix,
    renderEditorGrid,
    syncGridCells,
    renderEditorPalette,
    exportReadableLevelJson,
    importLevelJson,
    buildEditorMarkup,
    loadUiPrefs,
    saveUiPrefs
  } = BZ;

  let draftState = null;

  function getSavedAuthor() {
    const saved = loadUiPrefs?.().editorAuthor;
    return typeof saved === 'string' && saved.trim() ? saved.trim() : 'Player';
  }

  function createDraftFrom(seedLevel) {
    if (seedLevel) {
      const norm = analyzeLevel(seedLevel);
      return {
        id: norm.custom ? norm.id : `custom_${Date.now().toString(36)}`,
        name: norm.custom ? norm.name : `${norm.name} Remix`,
        author: norm.author || getSavedAuthor(),
        category: norm.category || 'abstract',
        matrix: rowsToMatrix(norm.rows, norm.size),
        selectedCode: 'A',
        tool: 'brush',
        mirrorX: false,
        mirrorY: false,
        undo: [],
        redo: []
      };
    }
    return {
      id: `custom_${Date.now().toString(36)}`,
      name: 'My Level',
      author: getSavedAuthor(),
      category: 'abstract',
      matrix: createBlankGrid(9),
      selectedCode: 'A',
      tool: 'brush',
      mirrorX: false,
      mirrorY: false,
      undo: [],
      redo: []
    };
  }

  function openLevelEditor(ctx, seedLevel = null) {
    const { dialogs, state, sound, toast, actions } = ctx;
    if (seedLevel || !draftState) draftState = createDraftFrom(seedLevel);
    const ed = draftState;

    const pushUndo = () => {
      ed.undo.push(cloneMatrix(ed.matrix));
      if (ed.undo.length > 40) ed.undo.shift();
      ed.redo.length = 0;
    };

    const buildCurrent = () => analyzeLevel({
      id: ed.id,
      name: ed.name.trim() || 'Untitled Level',
      author: ed.author.trim() || 'Player',
      category: ed.category,
      custom: true,
      size: ed.matrix.length,
      rows: matrixToRows(ed.matrix)
    });

    const saveToLibrary = () => {
      const lvl = buildCurrent();
      if (lvl.stats.bricks === 0) {
        toast('Place at least one brick before saving', 'error', 'ban');
        return null;
      }
      const list = [...state.customLevels];
      const idx = list.findIndex((x) => x.id === lvl.id);
      if (idx >= 0) list[idx] = lvl;
      else list.unshift(lvl);
      if (ed.author.trim()) saveUiPrefs?.({ editorAuthor: ed.author.trim() });
      updateCustomLevels(state, list);
      if (BZ.recordMetaEvent) {
        BZ.queueUnlockToasts?.(ctx, BZ.recordMetaEvent(state, 'editorSave', lvl));
      }
      toast(`Saved "${lvl.name}" to Level Library`, 'success', 'check');
      return lvl;
    };

    function render() {
      const { bodyHtml, footHtml } = buildEditorMarkup(ed, state.customLevels, exportReadableLevelJson(buildCurrent()));
      const { body, foot } = dialogs.open({
        title: 'Level Editor',
        subtitle: '32 colors available (max 10 colors per level)',
        icon: 'editor',
        size: 'full',
        allowClose: true,
        bodyHtml,
        footHtml
      });

      const gridEl = body.querySelector('#edgrid');
      const palEl = body.querySelector('#edpal');
      const palCountEl = body.querySelector('#edpalcount');
      const jsonEl = body.querySelector('#edjson');

      const refreshLive = () => {
        syncGridCells(gridEl, ed.matrix);
        renderEditorPalette(palEl, palCountEl, ed.matrix, ed.selectedCode, (code) => {
          sound.uiClick();
          ed.selectedCode = code;
          refreshLive();
        });
        jsonEl.value = exportReadableLevelJson(buildCurrent());
      };

      let strokeCode = ed.selectedCode;
      renderEditorGrid(gridEl, ed.matrix, (x, y, isStart) => {
        if (isStart) {
          strokeCode = (ed.tool === 'brush' && ed.matrix[y]?.[x] === ed.selectedCode) ? '.' : ed.selectedCode;
        }
        const snap = cloneMatrix(ed.matrix);
        const changed = ed.tool === 'fill'
          ? floodFill(ed.matrix, x, y, strokeCode)
          : paintCell(ed.matrix, x, y, strokeCode, ed.mirrorX, ed.mirrorY);
        if (changed) {
          ed.undo.push(snap);
          ed.redo.length = 0;
          refreshLive();
        }
      });

      renderEditorPalette(palEl, palCountEl, ed.matrix, ed.selectedCode, (code) => {
        sound.uiClick();
        ed.selectedCode = code;
        refreshLive();
      });

      const on = (id, fn) => body.querySelector(`#${id}`)?.addEventListener('click', () => { sound.uiClick(); fn(); });
      on('edbrush', () => { ed.tool = 'brush'; render(); });
      on('edfill', () => { ed.tool = 'fill'; render(); });
      on('edmirx', () => { ed.mirrorX = !ed.mirrorX; render(); });
      on('edmiry', () => { ed.mirrorY = !ed.mirrorY; render(); });
      on('edundo', () => {
        if (!ed.undo.length) return;
        ed.redo.push(cloneMatrix(ed.matrix));
        ed.matrix = ed.undo.pop();
        render();
      });
      on('edredo', () => {
        if (!ed.redo.length) return;
        ed.undo.push(cloneMatrix(ed.matrix));
        ed.matrix = ed.redo.pop();
        render();
      });
      on('edshl', () => { pushUndo(); ed.matrix = shiftMatrix(ed.matrix, -1, 0); render(); });
      on('edshr', () => { pushUndo(); ed.matrix = shiftMatrix(ed.matrix, 1, 0); render(); });
      on('edshu', () => { pushUndo(); ed.matrix = shiftMatrix(ed.matrix, 0, -1); render(); });
      on('edshd', () => { pushUndo(); ed.matrix = shiftMatrix(ed.matrix, 0, 1); render(); });
      on('edsizedown', () => { pushUndo(); ed.matrix = resizeMatrix(ed.matrix, ed.matrix.length - 1); render(); });
      on('edsizeup', () => { pushUndo(); ed.matrix = resizeMatrix(ed.matrix, ed.matrix.length + 1); render(); });
      on('edclear', () => { pushUndo(); ed.matrix = createBlankGrid(ed.matrix.length); render(); });
      on('ednew', () => { draftState = createDraftFrom(null); openLevelEditor(ctx); });
      const stepCustom = (dir) => {
        const list = state.customLevels;
        if (list.length < 2) return;
        const curIdx = list.findIndex((x) => x.id === ed.id);
        const nextIdx = curIdx < 0 ? 0 : (curIdx + dir + list.length) % list.length;
        draftState = createDraftFrom(list[nextIdx]);
        openLevelEditor(ctx);
      };
      on('edprev', () => stepCustom(-1));
      on('ednext', () => stepCustom(1));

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

      on('eddl', () => {
        const slug = (ed.name || 'level').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'level';
        const url = URL.createObjectURL(new Blob([jsonEl.value], { type: 'application/json' }));
        const a = Object.assign(document.createElement('a'), { href: url, download: `${slug}.json` });
        a.click();
        URL.revokeObjectURL(url);
        toast('Level JSON file exported', 'success', 'download');
      });

      on('edimp', () => {
        try { draftState = createDraftFrom(importLevelJson(jsonEl.value)); toast(`Imported "${draftState.name}"`, 'success', 'check'); openLevelEditor(ctx); }
        catch (err) { toast(err.message || 'Invalid JSON', 'error', 'ban'); }
      });

      const fileIn = body.querySelector('#edfilein');
      on('edimpfile', () => fileIn?.click());
      fileIn?.addEventListener('change', async () => {
        const f = fileIn.files?.[0];
        if (!f) return;
        try { draftState = createDraftFrom(importLevelJson(await f.text())); toast(`Loaded "${draftState.name}"`, 'success', 'check'); openLevelEditor(ctx); }
        catch (err) { toast(err.message || 'Could not parse JSON file', 'error', 'ban'); }
      });

      body.querySelectorAll('[data-load]').forEach((b) => {
        b.addEventListener('click', () => {
          sound.uiClick();
          const found = state.customLevels.find((x) => x.id === b.dataset.load);
          if (found) { draftState = createDraftFrom(found); openLevelEditor(ctx); }
        });
      });

      body.querySelectorAll('[data-del]').forEach((b) => {
        b.addEventListener('click', () => {
          sound.uiClick();
          updateCustomLevels(state, state.customLevels.filter((x) => x.id !== b.dataset.del));
          toast('Custom level removed', 'info', 'trash');
          render();
        });
      });

      foot.querySelector('#edmenu')?.addEventListener('click', () => { sound.uiClick(); actions.openMenu(); });
      foot.querySelector('#edsave')?.addEventListener('click', () => { sound.uiClick(); if (saveToLibrary()) render(); });
      foot.querySelector('#edplay')?.addEventListener('click', () => {
        sound.uiClick();
        const lvl = buildCurrent();
        if (lvl.stats.bricks === 0) { toast('Add bricks before playtesting', 'error', 'ban'); return; }
        actions.previewLevel(lvl, 'editor');
      });
    }

    render();
  }

  Object.assign(BZ, { openLevelEditor });
})();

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
    openEditorLoadPicker,
    bindEditorIoEvents,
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
    const { dialogs, state, toast, actions } = ctx;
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
      toast(`Saved "${lvl.name}" to Level Library`, 'success', 'save');
      return lvl;
    };

    const exportLevelFile = (lvl, jsonOverride = null) => {
      const slug = (lvl?.name || 'level').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'level';
      const content = jsonOverride !== null ? jsonOverride : exportReadableLevelJson(lvl);
      const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
      const a = Object.assign(document.createElement('a'), { href: url, download: `${slug}.json` });
      a.click();
      URL.revokeObjectURL(url);
      toast(`Exported "${lvl.name}"`, 'success', 'download');
    };

    function render(preserveScroll = false, restoreScroll = false) {
      const { headLeftHtml, bodyHtml, footHtml } = buildEditorMarkup(ed, state.customLevels, exportReadableLevelJson(buildCurrent()));
      const { head, body, foot } = dialogs.open({
        id: 'editor',
        title: 'Level Editor',
        subtitle: '30 colors, Bomb, Steel, Erase (max 10 colors per level)',
        icon: 'editor',
        size: 'full',
        allowClose: true,
        stackTitle: true,
        preserveScroll,
        restoreScroll,
        headLeftHtml,
        bodyHtml,
        footHtml
      });

      const gridEl = body.querySelector('#edgrid');
      const palEl = body.querySelector('#edpal');
      const palTopEl = body.querySelector('#edpaltop');
      const palBotEl = body.querySelector('#edpalbot');
      const palSelEl = body.querySelector('#edtilesel');
      const palCountEl = body.querySelector('#edpalcount');
      const jsonEl = body.querySelector('#edjson');

      const refreshLive = () => {
        syncGridCells(gridEl, ed.matrix);
        renderEditorPalette(palEl, palCountEl, ed.matrix, ed.selectedCode, (code) => {
          ed.selectedCode = code;
          refreshLive();
        }, palTopEl, palBotEl, palSelEl);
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
        ed.selectedCode = code;
        refreshLive();
      }, palTopEl, palBotEl, palSelEl);

      const on = (id, fn) => body.querySelector(`#${id}`)?.addEventListener('click', () => { fn(); });
      on('edbrush', () => { ed.tool = 'brush'; render(true); });
      on('edfill', () => { ed.tool = 'fill'; render(true); });
      on('edmirx', () => { ed.mirrorX = !ed.mirrorX; render(true); });
      on('edmiry', () => { ed.mirrorY = !ed.mirrorY; render(true); });
      on('edundo', () => {
        if (!ed.undo.length) return;
        ed.redo.push(cloneMatrix(ed.matrix));
        ed.matrix = ed.undo.pop();
        render(true);
      });
      on('edredo', () => {
        if (!ed.redo.length) return;
        ed.undo.push(cloneMatrix(ed.matrix));
        ed.matrix = ed.redo.pop();
        render(true);
      });
      on('edshl', () => { pushUndo(); ed.matrix = shiftMatrix(ed.matrix, -1, 0); render(true); });
      on('edshr', () => { pushUndo(); ed.matrix = shiftMatrix(ed.matrix, 1, 0); render(true); });
      on('edshu', () => { pushUndo(); ed.matrix = shiftMatrix(ed.matrix, 0, -1); render(true); });
      on('edshd', () => { pushUndo(); ed.matrix = shiftMatrix(ed.matrix, 0, 1); render(true); });
      on('edsizedown', () => { pushUndo(); ed.matrix = resizeMatrix(ed.matrix, ed.matrix.length - 1); render(true); });
      on('edsizeup', () => { pushUndo(); ed.matrix = resizeMatrix(ed.matrix, ed.matrix.length + 1); render(true); });
      on('edclear', () => { pushUndo(); ed.matrix = createBlankGrid(ed.matrix.length); render(true); });
      on('edloadany', () => {
        openEditorLoadPicker?.(ctx, (lvl) => {
          draftState = createDraftFrom(lvl);
          openLevelEditor(ctx);
        }, () => render(false, true));
      });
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

      head?.querySelector('#edmenu')?.addEventListener('click', () => { actions.openMenu(); });
      bindEditorIoEvents({
        body,
        foot,
        jsonEl,
        ed,
        state,
        toast,
        buildCurrent,
        exportLevelFile,
        saveToLibrary,
        loadDraft: (lvl) => { draftState = createDraftFrom(lvl); openLevelEditor(ctx); },
        render,
        previewLevel: (lvl, mode) => actions.previewLevel(lvl, mode)
      });
    }

    render();
  }

  Object.assign(BZ, { openLevelEditor });
})();

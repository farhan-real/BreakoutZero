/* Full Level Creator modal with undo/redo, symmetry, playtest, and readable JSON */

import { LEVEL_CATEGORIES } from '../../data/constants.js';
import { analyzeLevel } from '../../data/levels.js';
import { updateCustomLevels } from '../../engine/state.js';
import { iconMarkup, escapeHtml } from '../../engine/format.js';
import {
  createBlankGrid,
  rowsToMatrix,
  matrixToRows,
  cloneMatrix,
  paintCell,
  floodFill,
  shiftMatrix,
  resizeMatrix
} from './tools.js';
import { renderEditorGrid, syncGridCells, renderEditorPalette } from './gridview.js';
import { exportReadableLevelJson, importLevelJson } from './codec.js';

let draftState = null;

function createDraftFrom(seedLevel) {
  if (seedLevel) {
    const norm = analyzeLevel(seedLevel);
    return {
      id: norm.custom ? norm.id : `custom_${Date.now().toString(36)}`,
      name: norm.custom ? norm.name : `${norm.name} Remix`,
      author: norm.author || 'Player',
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
    author: 'Player',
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

export function openLevelEditor(ctx, seedLevel = null) {
  const { dialogs, state, sound, toast, actions } = ctx;
  if (seedLevel || !draftState) {
    draftState = createDraftFrom(seedLevel);
  }
  const ed = draftState;

  function pushUndo() {
    ed.undo.push(cloneMatrix(ed.matrix));
    if (ed.undo.length > 40) ed.undo.shift();
    ed.redo.length = 0;
  }

  function buildCurrentLevel() {
    return analyzeLevel({
      id: ed.id,
      name: ed.name.trim() || 'Untitled Level',
      author: ed.author.trim() || 'Player',
      category: ed.category,
      custom: true,
      size: ed.matrix.length,
      rows: matrixToRows(ed.matrix)
    });
  }

  function saveToLibrary(silent = false) {
    const lvl = buildCurrentLevel();
    if (lvl.stats.bricks === 0) {
      if (!silent) toast('Place at least one brick before saving', 'error', 'ban');
      return null;
    }
    const list = [...state.customLevels];
    const idx = list.findIndex((x) => x.id === lvl.id);
    if (idx >= 0) list[idx] = lvl;
    else list.unshift(lvl);
    updateCustomLevels(state, list);
    if (!silent) toast(`Saved "${lvl.name}" to Level Library`, 'success', 'check');
    return lvl;
  }

  function render() {
    const catOpts = LEVEL_CATEGORIES
      .filter((c) => c.id !== 'all' && c.id !== 'custom')
      .map((c) => `<option value="${c.id}" ${ed.category === c.id ? 'selected' : ''}>${escapeHtml(c.label)}</option>`)
      .join('');

    const customItems = state.customLevels.map((cl) => `
      <div class="customitem ${cl.id === ed.id ? 'active' : ''}">
        <button type="button" class="btn ghost sm" data-load="${escapeHtml(cl.id)}" style="justify-content:flex-start;flex:1">
          ${escapeHtml(cl.name)} (${cl.size}x${cl.size})
        </button>
        <button type="button" class="btn ghost sm icononly" data-del="${escapeHtml(cl.id)}" aria-label="Delete level">
          ${iconMarkup('trash', 'sm')}
        </button>
      </div>
    `).join('');

    const bodyHtml = `
      <div class="editorlayout">
        <div class="editormain">
          <div class="editortools">
            <button type="button" class="btn sm ${ed.tool === 'brush' ? 'active' : ''}" id="edbrush">${iconMarkup('editor', 'sm')} Paint</button>
            <button type="button" class="btn sm ${ed.tool === 'fill' ? 'active' : ''}" id="edfill">${iconMarkup('fill', 'sm')} Fill</button>
            <button type="button" class="btn sm ${ed.mirrorX ? 'active' : ''}" id="edmirx">${iconMarkup('mirrorx', 'sm')} Mirror X</button>
            <button type="button" class="btn sm ${ed.mirrorY ? 'active' : ''}" id="edmiry">${iconMarkup('mirrory', 'sm')} Mirror Y</button>
            <button type="button" class="btn sm icononly" id="edundo" title="Undo" ${ed.undo.length ? '' : 'disabled'}>${iconMarkup('undo', 'sm')}</button>
            <button type="button" class="btn sm icononly" id="edredo" title="Redo" ${ed.redo.length ? '' : 'disabled'}>${iconMarkup('redo', 'sm')}</button>
            <button type="button" class="btn sm icononly" id="edshl" title="Shift left">${iconMarkup('arrowleft', 'sm')}</button>
            <button type="button" class="btn sm icononly" id="edshu" title="Shift up">${iconMarkup('arrowup', 'sm')}</button>
            <button type="button" class="btn sm icononly" id="edshd" title="Shift down">${iconMarkup('arrowdown', 'sm')}</button>
            <button type="button" class="btn sm icononly" id="edshr" title="Shift right">${iconMarkup('arrowright', 'sm')}</button>
            <button type="button" class="btn sm icononly" id="edsizedown" title="Smaller grid">${iconMarkup('minus', 'sm')}</button>
            <span class="badge primary tabular">${ed.matrix.length}x${ed.matrix.length}</span>
            <button type="button" class="btn sm icononly" id="edsizeup" title="Larger grid">${iconMarkup('plus', 'sm')}</button>
            <button type="button" class="btn sm danger" id="edclear">${iconMarkup('trash', 'sm')} Clear</button>
          </div>

          <div class="editorgridwrap">
            <div class="editorgrid" id="edgrid"></div>
          </div>

          <div class="sharebox" style="inline-size:100%">
            <div class="palettehead">
              <span class="fieldlabel">Readable Level JSON (Share or Paste to Import)</span>
              <div class="btngroup">
                <button type="button" class="btn sm tonal" id="edcopy">${iconMarkup('copy', 'sm')} Copy</button>
                <button type="button" class="btn sm tonal" id="eddl">${iconMarkup('download', 'sm')} Export File</button>
                <button type="button" class="btn sm tonal" id="edimp">${iconMarkup('upload', 'sm')} Import Text</button>
                <button type="button" class="btn sm ghost" id="edimpfile">Load File</button>
                <input type="file" id="edfilein" accept="application/json,.json" class="hidden">
              </div>
            </div>
            <textarea class="textcode" id="edjson" spellcheck="false" aria-label="Level JSON">${escapeHtml(exportReadableLevelJson(buildCurrentLevel()))}</textarea>
          </div>
        </div>

        <div class="editorside">
          <div class="editorfields">
            <div class="fieldgroup wide">
              <label class="fieldlabel" for="edname">Level Name</label>
              <input class="textinput" id="edname" value="${escapeHtml(ed.name)}" maxlength="36">
            </div>
            <div class="fieldgroup">
              <label class="fieldlabel" for="edauthor">Author</label>
              <input class="textinput" id="edauthor" value="${escapeHtml(ed.author)}" maxlength="28">
            </div>
            <div class="fieldgroup">
              <label class="fieldlabel" for="edcat">Category</label>
              <select class="m3select" id="edcat">${catOpts}</select>
            </div>
          </div>

          <div class="palettesection">
            <div class="palettehead">
              <span class="fieldlabel">Curated 32-Swatch Palette</span>
              <span class="badge primary tabular" id="edpalcount">0 / 10 colors</span>
            </div>
            <div class="palettegrid" id="edpal"></div>
          </div>

          <div class="palettesection">
            <div class="palettehead">
              <span class="fieldlabel">Your Custom Levels (${state.customLevels.length})</span>
              <button type="button" class="btn sm tonal" id="ednew">${iconMarkup('plus', 'sm')} New</button>
            </div>
            <div class="customlist">${customItems || '<div class="cardsub">No saved custom levels yet.</div>'}</div>
          </div>
        </div>
      </div>
    `;

    const footHtml = `
      <button type="button" class="btn ghost" id="edmenu">${iconMarkup('menu', 'sm')} Main Menu</button>
      <button type="button" class="btn tonal" id="edsave">${iconMarkup('check', 'sm')} Save Level</button>
      <button type="button" class="btn primary" id="edplay">${iconMarkup('play', 'sm')} Playtest</button>
    `;

    const { body, foot } = dialogs.open({
      title: 'Level Creator',
      subtitle: 'Paint stages with 32 curated swatches (up to 10 colors per level) and share clean JSON',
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
      jsonEl.value = exportReadableLevelJson(buildCurrentLevel());
    };

    renderEditorGrid(gridEl, ed.matrix, (x, y) => {
      let changed = false;
      if (ed.tool === 'fill') {
        const snap = cloneMatrix(ed.matrix);
        changed = floodFill(ed.matrix, x, y, ed.selectedCode);
        if (changed) { ed.undo.push(snap); ed.redo.length = 0; }
      } else {
        const snap = cloneMatrix(ed.matrix);
        changed = paintCell(ed.matrix, x, y, ed.selectedCode, ed.mirrorX, ed.mirrorY);
        if (changed) { ed.undo.push(snap); ed.redo.length = 0; }
      }
      if (changed) refreshLive();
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

    body.querySelector('#edname')?.addEventListener('input', (e) => {
      ed.name = e.target.value;
      jsonEl.value = exportReadableLevelJson(buildCurrentLevel());
    });
    body.querySelector('#edauthor')?.addEventListener('input', (e) => {
      ed.author = e.target.value;
      jsonEl.value = exportReadableLevelJson(buildCurrentLevel());
    });
    body.querySelector('#edcat')?.addEventListener('change', (e) => {
      ed.category = e.target.value;
      jsonEl.value = exportReadableLevelJson(buildCurrentLevel());
    });

    on('edcopy', async () => {
      try {
        await navigator.clipboard.writeText(jsonEl.value);
        toast('Readable level JSON copied', 'success', 'copy');
      } catch (_) {
        jsonEl.select();
        document.execCommand('copy');
        toast('Level JSON selected and copied', 'success', 'copy');
      }
    });

    on('eddl', () => {
      const slug = (ed.name || 'level').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'level';
      const blob = new Blob([jsonEl.value], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${slug}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast('Level JSON file exported', 'success', 'download');
    });

    on('edimp', () => {
      try {
        const imported = importLevelJson(jsonEl.value);
        draftState = createDraftFrom(imported);
        toast(`Imported "${imported.name}"`, 'success', 'check');
        openLevelEditor(ctx);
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
        const imported = importLevelJson(await f.text());
        draftState = createDraftFrom(imported);
        toast(`Loaded "${imported.name}"`, 'success', 'check');
        openLevelEditor(ctx);
      } catch (err) {
        toast(err.message || 'Could not parse JSON file', 'error', 'ban');
      }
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
        const next = state.customLevels.filter((x) => x.id !== b.dataset.del);
        updateCustomLevels(state, next);
        toast('Custom level removed', 'info', 'trash');
        render();
      });
    });

    foot.querySelector('#edmenu')?.addEventListener('click', () => { sound.uiClick(); actions.openMenu(); });
    foot.querySelector('#edsave')?.addEventListener('click', () => { sound.uiClick(); if (saveToLibrary()) render(); });
    foot.querySelector('#edplay')?.addEventListener('click', () => {
      sound.uiClick();
      const lvl = buildCurrentLevel();
      if (lvl.stats.bricks === 0) {
        toast('Add bricks before playtesting', 'error', 'ban');
        return;
      }
      actions.previewLevel(lvl, 'editor');
    });
  }

  render();
}

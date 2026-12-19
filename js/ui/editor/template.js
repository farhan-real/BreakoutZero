/* Level editor modal HTML template builder */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { LEVEL_CATEGORIES, iconMarkup, escapeHtml } = BZ;

  function buildEditorMarkup(ed, customLevels, jsonText) {
    const catOpts = LEVEL_CATEGORIES
      .filter((c) => c.id !== 'all' && c.id !== 'custom')
      .map((c) => `<option value="${c.id}" ${ed.category === c.id ? 'selected' : ''}>${escapeHtml(c.label)}</option>`)
      .join('');

    const customItems = customLevels.map((cl) => `
      <div class="customitem ${cl.id === ed.id ? 'active' : ''}">
        <button type="button" class="btn ghost sm" data-load="${escapeHtml(cl.id)}" style="justify-content:flex-start;flex:1">
          ${escapeHtml(cl.name)} (${cl.size}x${cl.size})
        </button>
        <button type="button" class="btn ghost sm icononly" data-export="${escapeHtml(cl.id)}" title="Export level" aria-label="Export level">
          ${iconMarkup('download', 'sm')}
        </button>
        <button type="button" class="btn ghost sm icononly" data-del="${escapeHtml(cl.id)}" title="Delete level" aria-label="Delete level">
          ${iconMarkup('trash', 'sm')}
        </button>
      </div>
    `).join('');

    const headLeftHtml = `<button type="button" class="btn ghost sm" id="edmenu">${iconMarkup('menu', 'sm')} Menu</button>`;

    const bodyHtml = `
      <div class="editorlayout">
        <div class="editormain">
          <div class="editortoolbar">
            <div class="editortoolrow">
              <div class="toolgroup">
                <button type="button" class="btn sm ${ed.tool === 'brush' ? 'active' : ''}" id="edbrush">${iconMarkup('editor', 'sm')} Paint</button>
                <button type="button" class="btn sm ${ed.tool === 'fill' ? 'active' : ''}" id="edfill">${iconMarkup('fill', 'sm')} Fill</button>
                <button type="button" class="btn sm ${ed.mirrorX ? 'active' : ''}" id="edmirx">${iconMarkup('mirrorx', 'sm')} Mirror X</button>
                <button type="button" class="btn sm ${ed.mirrorY ? 'active' : ''}" id="edmiry">${iconMarkup('mirrory', 'sm')} Mirror Y</button>
              </div>
              <div class="toolgroup">
                <button type="button" class="btn sm icononly" id="edundo" title="Undo" ${ed.undo.length ? '' : 'disabled'}>${iconMarkup('undo', 'sm')}</button>
                <button type="button" class="btn sm icononly" id="edredo" title="Redo" ${ed.redo.length ? '' : 'disabled'}>${iconMarkup('redo', 'sm')}</button>
              </div>
            </div>
            <div class="editortoolrow">
              <div class="toolgroup">
                <span class="sortlbl">Shift</span>
                <button type="button" class="btn sm icononly" id="edshl" title="Shift left">${iconMarkup('arrowleft', 'sm')}</button>
                <button type="button" class="btn sm icononly" id="edshu" title="Shift up">${iconMarkup('arrowup', 'sm')}</button>
                <button type="button" class="btn sm icononly" id="edshd" title="Shift down">${iconMarkup('arrowdown', 'sm')}</button>
                <button type="button" class="btn sm icononly" id="edshr" title="Shift right">${iconMarkup('arrowright', 'sm')}</button>
              </div>
              <div class="toolgroup">
                <button type="button" class="btn sm tonal" id="edloadany">${iconMarkup('levels', 'sm')} Load Level</button>
                <button type="button" class="btn sm danger" id="edclear">${iconMarkup('trash', 'sm')} Clear</button>
              </div>
            </div>
          </div>

          <div class="editorgridwrap">
            <div class="editorgrid" id="edgrid"></div>
          </div>

          <div class="sharebox" style="inline-size:100%">
            <div class="palettehead">
              <span class="fieldlabel">Level Data</span>
              <div class="btngroup">
                <button type="button" class="btn sm tonal" id="edcopy">${iconMarkup('copy', 'sm')} Copy</button>
                <button type="button" class="btn sm tonal" id="eddl">${iconMarkup('download', 'sm')} Export</button>
                <button type="button" class="btn sm tonal" id="edimp">${iconMarkup('upload', 'sm')} Import Text</button>
                <button type="button" class="btn sm ghost" id="edimpfile">Load File</button>
                <input type="file" id="edfilein" accept="application/json,.json" class="hidden">
              </div>
            </div>
            <textarea class="textcode" id="edjson" spellcheck="false" aria-label="Level data">${escapeHtml(jsonText)}</textarea>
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
            <div class="edsizerow">
              <span class="fieldlabel">Grid Size</span>
              <div class="toolgroup">
                <button type="button" class="btn sm icononly" id="edsizedown" title="Smaller grid">${iconMarkup('minus', 'sm')}</button>
                <span class="badge primary tabular">${ed.matrix.length}x${ed.matrix.length}</span>
                <button type="button" class="btn sm icononly" id="edsizeup" title="Larger grid">${iconMarkup('plus', 'sm')}</button>
              </div>
            </div>
          </div>

          <div class="palettesection">
            <div class="palettehead">
              <span class="fieldlabel">Tiles</span>
              <span class="badge primary tabular" id="edpalcount">0 / 10 colors</span>
            </div>
            <div class="tileselected" id="edtilesel">
              <span class="tileswatch"></span>
              <span class="tilename">Blue</span>
            </div>
            <div class="palspecialrow" id="edpaltop"></div>
            <div class="palettegrid" id="edpal"></div>
            <div class="palspecialrow" id="edpalbot"></div>
          </div>

          <div class="palettesection">
            <div class="palettehead">
              <span class="fieldlabel">Your Custom Levels (${customLevels.length})</span>
              <div class="btngroup">
                ${customLevels.length > 1 ? `
                  <button type="button" class="btn sm ghost" id="edprev" title="Previous custom level">‹ Prev</button>
                  <button type="button" class="btn sm ghost" id="ednext" title="Next custom level">Next ›</button>
                ` : ''}
                <button type="button" class="btn sm tonal" id="ednew">${iconMarkup('plus', 'sm')} New</button>
              </div>
            </div>
            <div class="customlist">${customItems || '<div class="cardsub">No saved custom levels yet.</div>'}</div>
          </div>
        </div>
      </div>
    `;

    const footHtml = `
      <div class="toolgroup">
        <button type="button" class="btn ghost" id="edexport">${iconMarkup('download', 'sm')} Export</button>
      </div>
      <div class="toolgroup">
        <button type="button" class="btn tonal" id="edsave">${iconMarkup('save', 'sm')} Save</button>
        <button type="button" class="btn primary" id="edplay">${iconMarkup('play', 'sm')} Play</button>
      </div>
    `;

    return { headLeftHtml, bodyHtml, footHtml };
  }

  Object.assign(BZ, { buildEditorMarkup });
})();

/* Creative Sandbox Lab for testing arbitrary upgrade stacks on any stage */

import { ALL_UPGRADES, createEmptyPerks } from '../data/upgrades.js';
import { getAllLevels } from '../data/levels.js';
import { iconMarkup, escapeHtml } from '../engine/format.js';

export function openSandboxDialog(ctx) {
  const { dialogs, state, sound, actions } = ctx;
  const levels = getAllLevels(state.customLevels);
  let selectedLevelId = levels[0]?.id || '';
  let query = '';
  const build = createEmptyPerks();

  function render() {
    const filtered = ALL_UPGRADES.filter((u) => !query || u.name.toLowerCase().includes(query.toLowerCase()));
    const totalStacks = Object.values(build).reduce((a, b) => a + b, 0);

    const lvlOptions = levels.map((l) => `
      <option value="${escapeHtml(l.id)}" ${l.id === selectedLevelId ? 'selected' : ''}>
        ${escapeHtml(l.name)} (${l.size}x${l.size})
      </option>
    `).join('');

    const rowsHtml = filtered.map((u) => `
      <div class="sandboxrow">
        <div class="cardhead">
          <span class="cardicon ${u.category}" style="inline-size:34px;block-size:34px">${iconMarkup(u.icon, 'sm')}</span>
          <div>
            <div class="cardtitle" style="font-size:0.9rem">${escapeHtml(u.name)}</div>
            <div class="cardsub">${escapeHtml(u.summary)}</div>
          </div>
        </div>
        <div class="sandboxstepper">
          <button type="button" class="btn sm icononly ghost" data-dec="${u.id}" aria-label="Decrease ${escapeHtml(u.name)}">${iconMarkup('minus', 'sm')}</button>
          <span class="badge ${build[u.id] > 0 ? 'primary' : ''} tabular" style="min-inline-size:32px;justify-content:center">${build[u.id]}</span>
          <button type="button" class="btn sm icononly tonal" data-inc="${u.id}" aria-label="Increase ${escapeHtml(u.name)}">${iconMarkup('plus', 'sm')}</button>
        </div>
      </div>
    `).join('');

    const bodyHtml = `
      <div class="filterbar">
        <select class="m3select" id="sblevel" style="flex:1 1 220px" aria-label="Select level">${lvlOptions}</select>
        <div class="searchbox" style="flex:1 1 200px">
          ${iconMarkup('search', 'sm')}
          <input type="search" id="sbsearch" placeholder="Filter upgrades..." value="${escapeHtml(query)}" aria-label="Filter upgrades">
        </div>
        <button type="button" class="btn sm ghost" id="sbreset">Reset (${totalStacks})</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px">${rowsHtml}</div>
    `;

    const footHtml = `
      <button type="button" class="btn tonal" id="sbmenu">${iconMarkup('menu', 'sm')} Main Menu</button>
      <button type="button" class="btn primary" id="sbplay">${iconMarkup('play', 'sm')} Launch Sandbox</button>
    `;

    const { body, foot } = dialogs.open({
      title: 'Sandbox Lab',
      subtitle: 'Combine any upgrades and test builds on any level (unranked)',
      icon: 'sandbox',
      size: 'wide',
      allowClose: true,
      bodyHtml,
      footHtml
    });

    body.querySelector('#sblevel')?.addEventListener('change', (e) => {
      selectedLevelId = e.target.value;
    });

    const inp = body.querySelector('#sbsearch');
    inp?.addEventListener('input', () => {
      query = inp.value;
      render();
      const ref = dialogs.el.querySelector('#sbsearch');
      if (ref) { ref.focus(); ref.setSelectionRange(query.length, query.length); }
    });

    body.querySelector('#sbreset')?.addEventListener('click', () => {
      sound.uiClick();
      Object.keys(build).forEach((k) => { build[k] = 0; });
      render();
    });

    body.querySelectorAll('[data-inc]').forEach((b) => {
      b.addEventListener('click', () => {
        sound.uiClick();
        const id = b.dataset.inc;
        build[id] = Math.min(8, (build[id] || 0) + 1);
        render();
      });
    });

    body.querySelectorAll('[data-dec]').forEach((b) => {
      b.addEventListener('click', () => {
        sound.uiClick();
        const id = b.dataset.dec;
        build[id] = Math.max(0, (build[id] || 0) - 1);
        render();
      });
    });

    foot.querySelector('#sbmenu')?.addEventListener('click', () => { sound.uiClick(); actions.openMenu(); });
    foot.querySelector('#sbplay')?.addEventListener('click', () => {
      sound.uiClick();
      const lvl = levels.find((l) => l.id === selectedLevelId) || levels[0];
      actions.startSandbox(lvl, { ...build });
    });
  }

  render();
}

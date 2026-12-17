/* Level Library with thumbnail previews, playtest, clone to editor, and exclusions */

import { getAllLevels } from '../data/levels.js';
import { LEVEL_CATEGORIES, MIN_ENABLED_LEVELS } from '../data/constants.js';
import { updateProfile } from '../engine/state.js';
import { renderLevelThumb } from '../render/hudfx.js';
import { iconMarkup, escapeHtml } from '../engine/format.js';

export function openLevelLibrary(ctx) {
  const { dialogs, state, sound, toast, actions } = ctx;
  let activeCat = 'all';
  let query = '';

  function render() {
    const allLevels = getAllLevels(state.customLevels);
    const excluded = new Set(state.profile.excludedLevels);
    const enabledCount = allLevels.filter((l) => !excluded.has(l.id)).length;

    const filtered = allLevels.filter((l) => {
      if (activeCat === 'custom' && !l.custom) return false;
      if (activeCat !== 'all' && activeCat !== 'custom' && l.category !== activeCat) return false;
      if (query) {
        const q = query.toLowerCase();
        return l.name.toLowerCase().includes(q) || l.category.toLowerCase().includes(q);
      }
      return true;
    });

    const tabsHtml = LEVEL_CATEGORIES.map((c) => `
      <button type="button" class="tabbtn ${activeCat === c.id ? 'active' : ''}" data-cat="${c.id}">
        ${escapeHtml(c.label)}
      </button>
    `).join('');

    const cardsHtml = filtered.map((l) => {
      const isExcl = excluded.has(l.id);
      return `
        <div class="levelcard ${isExcl ? 'excluded' : ''}">
          <canvas class="levelthumb" data-thumb="${escapeHtml(l.id)}"></canvas>
          <div class="levelname" title="${escapeHtml(l.name)}">${escapeHtml(l.name)}</div>
          <div class="levelstats">
            <span>${l.size}x${l.size}</span>
            <span>${l.stats.bricks} bricks</span>
            ${l.stats.bombs ? `<span>${l.stats.bombs} bombs</span>` : ''}
          </div>
          <div class="levelactions">
            <button type="button" class="btn sm tonal" data-play="${escapeHtml(l.id)}" title="Play stage">${iconMarkup('play', 'sm')}</button>
            <button type="button" class="btn sm ghost" data-edit="${escapeHtml(l.id)}" title="Clone in editor">${iconMarkup('editor', 'sm')}</button>
            <button type="button" class="btn sm ${isExcl ? 'danger' : 'ghost'}" data-toggle="${escapeHtml(l.id)}" title="Include or exclude">
              ${iconMarkup(isExcl ? 'ban' : 'check', 'sm')}
            </button>
          </div>
        </div>
      `;
    }).join('');

    const bodyHtml = `
      <div class="filterbar">
        <div class="searchbox">
          ${iconMarkup('search', 'sm')}
          <input type="search" id="lvlsearch" placeholder="Search levels..." value="${escapeHtml(query)}" aria-label="Search levels">
        </div>
        <button type="button" class="btn sm ghost" id="lvlenableall">Enable All (${enabledCount}/${allLevels.length})</button>
        <button type="button" class="btn sm primary" id="lvlcreate">${iconMarkup('plus', 'sm')} Create Level</button>
      </div>
      <div class="tabs">${tabsHtml}</div>
      <div class="levelgrid">${cardsHtml || '<div class="emptystate">No levels match that filter.</div>'}</div>
    `;

    const footHtml = `<button type="button" class="btn tonal" id="lvlback">${iconMarkup('menu', 'sm')} Main Menu</button>`;

    const { body, foot } = dialogs.open({
      title: 'Level Library',
      subtitle: `${enabledCount} of ${allLevels.length} stages active in rotation`,
      icon: 'levels',
      size: 'wide',
      allowClose: true,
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
      toast('All levels enabled', 'success', 'check');
      render();
    });

    body.querySelector('#lvlcreate')?.addEventListener('click', () => {
      sound.uiClick();
      actions.openEditor();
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
            toast(`Keep at least ${MIN_ENABLED_LEVELS} levels enabled`, 'error', 'ban');
            return;
          }
          next.add(id);
        }
        updateProfile(state, { excludedLevels: [...next] });
        render();
      });
    });

    foot.querySelector('#lvlback')?.addEventListener('click', () => { sound.uiClick(); actions.openMenu(); });
  }

  render();
}

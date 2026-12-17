/* Upgrades browser with search, starter picker, and exclusion toggles */

import { ALL_UPGRADES, UPGRADE_BY_ID, getSynergies, getConflicts } from '../data/upgrades.js';
import { UPGRADE_CATEGORIES, MIN_ENABLED_UPGRADES } from '../data/constants.js';
import { updateProfile } from '../engine/state.js';
import { iconMarkup, escapeHtml } from '../engine/format.js';

export function openUpgradeCodex(ctx) {
  const { dialogs, state, sound, toast, actions } = ctx;
  let activeCat = 'all';
  let query = '';

  function render() {
    const excluded = new Set(state.profile.excludedUpgrades);
    const enabledCount = ALL_UPGRADES.length - excluded.size;
    const starterId = state.profile.starterPerk || 'random';

    const filtered = ALL_UPGRADES.filter((u) => {
      if (activeCat !== 'all' && u.category !== activeCat) return false;
      if (query) {
        const q = query.toLowerCase();
        return u.name.toLowerCase().includes(q)
          || u.summary.toLowerCase().includes(q)
          || u.detail.toLowerCase().includes(q);
      }
      return true;
    });

    const tabsHtml = UPGRADE_CATEGORIES.map((c) => `
      <button type="button" class="tabbtn ${activeCat === c.id ? 'active' : ''}" data-cat="${c.id}">
        ${escapeHtml(c.label)}
      </button>
    `).join('');

    const cardsHtml = filtered.map((u) => {
      const isExcl = excluded.has(u.id);
      const isStarter = starterId === u.id;
      const pairs = getSynergies(u.id).slice(0, 3).map((id) => UPGRADE_BY_ID[id]?.name).filter(Boolean);
      const cons = getConflicts(u.id).slice(0, 2).map((id) => UPGRADE_BY_ID[id]?.name).filter(Boolean);
      const riskBadge = u.risk === 'extreme'
        ? '<span class="badge error">High risk</span>'
        : u.risk === 'challenge'
          ? '<span class="badge warning">Combo rule</span>'
          : u.risk === 'risky'
            ? '<span class="badge tertiary">Risky</span>'
            : '<span class="badge success">Bonus</span>';

      return `
        <div class="card ${isExcl ? 'excluded' : ''}">
          <div class="cardhead">
            <span class="cardicon ${u.category}">${iconMarkup(u.icon)}</span>
            <div>
              <div class="cardtitle">${escapeHtml(u.name)}</div>
              <div class="cardsub">Max ${u.max}</div>
            </div>
            ${riskBadge}
          </div>
          <div class="cardsub">${escapeHtml(u.detail)}</div>
          ${pairs.length ? `<div class="cardsub">Pairs well with: ${escapeHtml(pairs.join(', '))}</div>` : ''}
          ${cons.length ? `<div class="cardsub">Conflicts with: ${escapeHtml(cons.join(', '))}</div>` : ''}
          <div class="codexactions">
            <button type="button" class="btn sm ${isStarter ? 'primary' : 'tonal'}" data-starter="${u.id}">
              ${iconMarkup('star', 'sm')} ${isStarter ? 'Starter' : 'Use as starter'}
            </button>
            <button type="button" class="btn sm ${isExcl ? 'danger' : 'ghost'}" data-toggle="${u.id}">
              ${iconMarkup(isExcl ? 'ban' : 'check', 'sm')} ${isExcl ? 'Excluded' : 'Included'}
            </button>
          </div>
        </div>
      `;
    }).join('');

    const bodyHtml = `
      <div class="filterbar">
        <div class="searchbox">
          ${iconMarkup('search', 'sm')}
          <input type="search" id="codexsearch" placeholder="Search upgrades..." value="${escapeHtml(query)}" aria-label="Search upgrades">
        </div>
        <button type="button" class="btn sm ${starterId === 'random' ? 'primary' : 'tonal'}" id="codexrand">
          ${iconMarkup('reroll', 'sm')} Random starter
        </button>
        <button type="button" class="btn sm ghost" id="codexenableall">Include all (${enabledCount}/${ALL_UPGRADES.length})</button>
      </div>
      <div class="tabs">${tabsHtml}</div>
      <div class="upgradegrid">${cardsHtml || '<div class="emptystate">No upgrades found.</div>'}</div>
    `;

    const footHtml = `
      <button type="button" class="btn tonal" id="codexback">${iconMarkup('menu', 'sm')} Menu</button>
      <button type="button" class="btn primary" id="codexplay">${iconMarkup('play', 'sm')} New Game</button>
    `;

    const { body, foot } = dialogs.open({
      title: 'Upgrades',
      subtitle: `${enabledCount} of ${ALL_UPGRADES.length} included in runs`,
      icon: 'upgrades',
      size: 'wide',
      allowClose: true,
      bodyHtml,
      footHtml
    });

    const input = body.querySelector('#codexsearch');
    input.addEventListener('input', () => {
      query = input.value;
      render();
      const refreshed = dialogs.el.querySelector('#codexsearch');
      if (refreshed) {
        refreshed.focus();
        refreshed.setSelectionRange(query.length, query.length);
      }
    });

    body.querySelectorAll('[data-cat]').forEach((b) => {
      b.addEventListener('click', () => { sound.uiClick(); activeCat = b.dataset.cat; render(); });
    });

    body.querySelector('#codexrand')?.addEventListener('click', () => {
      sound.uiClick();
      updateProfile(state, { starterPerk: 'random' });
      toast('Starter set to random combo perk', 'success', 'star');
      render();
    });

    body.querySelector('#codexenableall')?.addEventListener('click', () => {
      sound.uiClick();
      updateProfile(state, { excludedUpgrades: [] });
      toast('All upgrades included', 'success', 'check');
      render();
    });

    body.querySelectorAll('[data-starter]').forEach((b) => {
      b.addEventListener('click', () => {
        sound.uiClick();
        const id = b.dataset.starter;
        updateProfile(state, { starterPerk: id });
        toast(`Starter set to ${UPGRADE_BY_ID[id]?.name}`, 'success', 'star');
        render();
      });
    });

    body.querySelectorAll('[data-toggle]').forEach((b) => {
      b.addEventListener('click', () => {
        sound.uiClick();
        const id = b.dataset.toggle;
        const next = new Set(state.profile.excludedUpgrades);
        if (next.has(id)) {
          next.delete(id);
        } else {
          if (ALL_UPGRADES.length - next.size <= MIN_ENABLED_UPGRADES) {
            toast(`Keep at least ${MIN_ENABLED_UPGRADES} upgrades included`, 'error', 'ban');
            return;
          }
          next.add(id);
        }
        updateProfile(state, { excludedUpgrades: [...next] });
        render();
      });
    });

    foot.querySelector('#codexback')?.addEventListener('click', () => { sound.uiClick(); actions.openMenu(); });
    foot.querySelector('#codexplay')?.addEventListener('click', () => { sound.uiClick(); actions.startNewRun(); });
  }

  render();
}

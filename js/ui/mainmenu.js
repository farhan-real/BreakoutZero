/* Expressive Material 3 Main Menu and Run Build Inspector */

import { UPGRADE_BY_ID } from '../data/upgrades.js';
import { formatScore, iconMarkup, escapeHtml } from '../engine/format.js';
import { loadAutosave } from '../engine/storage.js';
import { getTotalLevels } from '../sim/run.js';

export function openMainMenu(ctx) {
  const { dialogs, state, actions, sound } = ctx;
  const prof = state.profile;
  const starter = prof.starterPerk === 'random'
    ? 'Random Combo Engine'
    : (UPGRADE_BY_ID[prof.starterPerk]?.name || 'Random Combo Engine');
  const hasActiveRun = Boolean(state.run && state.run.status === 'playing' && state.run.mode === 'normal');
  const autosave = !hasActiveRun ? loadAutosave() : null;

  const bodyHtml = `
    <div class="herohead">
      <div class="herobrand">Breakout Zero</div>
      <div class="herotag">High-speed roguelite brick breaker with 84 upgrades, 64 levels, and Material 3 Expressive controls.</div>
      <div class="chiprow">
        <span class="badge primary">${iconMarkup('trophy', 'sm')} Best ${formatScore(prof.highScore, state.settings.shortNumbers)}</span>
        <span class="badge">${iconMarkup('coin', 'sm')} Lifetime ${formatScore(prof.totalScore, state.settings.shortNumbers)}</span>
        <span class="badge tertiary">${iconMarkup('medal', 'sm')} ${prof.totalGoldMedals} Gold Medals</span>
      </div>
    </div>

    <div class="btngroup">
      ${hasActiveRun ? `<button type="button" class="btn primary lg" id="mnuresume">${iconMarkup('play')} Resume Run</button>` : ''}
      ${autosave ? `<button type="button" class="btn tonal lg" id="mnuautosave">${iconMarkup('play')} Resume Saved Lv ${autosave.levelIndex + 1}</button>` : ''}
      <button type="button" class="btn ${hasActiveRun ? 'tonal' : 'primary'} lg" id="mnunew">${iconMarkup('restart')} New Run</button>
    </div>

    <div class="card">
      <div class="cardhead">
        <span class="cardicon combo">${iconMarkup('flame')}</span>
        <div>
          <div class="cardtitle">Starting Upgrade: ${escapeHtml(starter)}</div>
          <div class="cardsub">Pick Random Combo Engine or lock any upgrade from the Upgrade Codex.</div>
        </div>
        <button type="button" class="btn sm tonal" id="mnuchangestarter" style="margin-inline-start:auto">Change</button>
      </div>
    </div>

    <div class="menugrid">
      <button type="button" class="card interactive" id="mnucodex">
        <div class="cardhead"><span class="cardicon">${iconMarkup('upgrades')}</span><span class="cardtitle">Upgrades</span></div>
        <div class="cardsub">Browse all 84 upgrades, inspect synergies, and exclude perks.</div>
      </button>
      <button type="button" class="card interactive" id="mnulevels">
        <div class="cardhead"><span class="cardicon alchemy">${iconMarkup('levels')}</span><span class="cardtitle">Levels</span></div>
        <div class="cardsub">Explore 64+ stages, play any level, or curate your run pool.</div>
      </button>
      <button type="button" class="card interactive" id="mnueditor">
        <div class="cardhead"><span class="cardicon boost">${iconMarkup('editor')}</span><span class="cardtitle">Level Creator</span></div>
        <div class="cardsub">Design stages with 32 curated swatches and readable JSON share.</div>
      </button>
      <button type="button" class="card interactive" id="mnusandbox">
        <div class="cardhead"><span class="cardicon physics">${iconMarkup('sandbox')}</span><span class="cardtitle">Sandbox Lab</span></div>
        <div class="cardsub">Stack any upgrades on any level to test wild synergies.</div>
      </button>
      <button type="button" class="card interactive" id="mnuhistory">
        <div class="cardhead"><span class="cardicon combo">${iconMarkup('history')}</span><span class="cardtitle">Run History</span></div>
        <div class="cardsub">Inspect your top runs, combo peaks, and lifetime statistics.</div>
      </button>
      <button type="button" class="card interactive" id="mnusettings">
        <div class="cardhead"><span class="cardicon">${iconMarkup('settings')}</span><span class="cardtitle">Settings</span></div>
        <div class="cardsub">Customize Material 3 Expressive visuals, 200fps graphics, and audio.</div>
      </button>
    </div>
  `;

  const { body } = dialogs.open({
    title: 'Main Menu',
    subtitle: 'Select a mode or jump straight back into action',
    icon: 'menu',
    size: 'normal',
    allowClose: hasActiveRun,
    bodyHtml
  });

  const bind = (id, fn) => {
    const el = body.querySelector(`#${id}`);
    if (el) el.addEventListener('click', () => { sound.uiClick(); fn(); });
  };

  bind('mnuresume', () => dialogs.close());
  bind('mnuautosave', () => actions.resumeAutosave());
  bind('mnunew', () => actions.startNewRun());
  bind('mnuchangestarter', () => actions.openCodex());
  bind('mnucodex', () => actions.openCodex());
  bind('mnulevels', () => actions.openLevelLib());
  bind('mnueditor', () => actions.openEditor());
  bind('mnusandbox', () => actions.openSandbox());
  bind('mnuhistory', () => actions.openHistory());
  bind('mnusettings', () => actions.openSettings());
}

export function openBuildInspector(ctx) {
  const { dialogs, state, actions, sound } = ctx;
  const run = state.run;
  if (!run) return;
  const owned = Object.entries(run.perks).filter(([, lvl]) => lvl > 0);
  const total = getTotalLevels(run);
  const totalTxt = total === Infinity ? 'Endless' : String(total);

  const cardsHtml = owned.length
    ? owned.map(([id, lvl]) => {
      const u = UPGRADE_BY_ID[id];
      return `
        <div class="card">
          <div class="cardhead">
            <span class="cardicon ${u.category}">${iconMarkup(u.icon)}</span>
            <div>
              <div class="cardtitle">${escapeHtml(u.name)}</div>
              <div class="cardsub">${escapeHtml(u.summary)}</div>
            </div>
            <span class="badge primary" style="margin-inline-start:auto">Lv ${lvl}</span>
          </div>
        </div>
      `;
    }).join('')
    : '<div class="emptystate">No upgrades active yet. Clear levels to build your synergy engine.</div>';

  const bodyHtml = `
    <div class="statgrid">
      <div class="stattile"><span class="statlabel">Score</span><span class="statval">${formatScore(run.score, state.settings.shortNumbers)}</span></div>
      <div class="stattile"><span class="statlabel">Combo</span><span class="statval">x${run.combo}</span></div>
      <div class="stattile"><span class="statlabel">Max Combo</span><span class="statval">x${run.stats.maxCombo}</span></div>
      <div class="stattile"><span class="statlabel">Rerolls</span><span class="statval">${run.rerolls}</span></div>
    </div>
    <div class="sectionhead">Active Build (${owned.length} Upgrades)</div>
    <div class="upgradegrid">${cardsHtml}</div>
  `;

  const footHtml = `
    <button type="button" class="btn tonal" id="inspmenu">${iconMarkup('menu', 'sm')} Main Menu</button>
    <button type="button" class="btn primary" id="inspback">${iconMarkup('play', 'sm')} Resume</button>
  `;

  const { foot } = dialogs.open({
    title: `Level ${run.levelIndex + 1} of ${totalTxt}`,
    subtitle: `${run.currentLevel?.name || 'Stage'} active build`,
    icon: 'trophy',
    size: 'wide',
    allowClose: true,
    bodyHtml,
    footHtml
  });

  foot.querySelector('#inspmenu')?.addEventListener('click', () => { sound.uiClick(); actions.openMenu(); });
  foot.querySelector('#inspback')?.addEventListener('click', () => { sound.uiClick(); dialogs.close(); });
}

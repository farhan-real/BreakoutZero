/* Medal-driven Upgrade Shop (min 1 to max 4 picks, 3 to 12+ choices) */

import { rollShopUpgrades, getUpgradeCap, UPGRADE_BY_ID } from '../data/upgrades.js';
import { evaluateMedals } from '../sim/medals.js';
import { getTotalLevels } from '../sim/run.js';
import { formatScore, iconMarkup, escapeHtml } from '../engine/format.js';
import { renderLevelThumb } from '../render/hudfx.js';

export function openUpgradeShop(ctx, onComplete) {
  const { dialogs, state, sound } = ctx;
  const run = state.run;
  const evalRes = evaluateMedals(run);

  run.stats.goldMedals += evalRes.goldCount;
  run.stats.silverMedals += evalRes.silverCount;
  run.rerolls += (run.perks.rerollstock || 0) * 2;
  sound.levelClear(evalRes.goldCount);

  let picksLeft = evalRes.picks;
  let offers = rollShopUpgrades(run.perks, state.profile.excludedUpgrades, evalRes.choices);
  const pickedIds = new Set();

  function render() {
    const total = getTotalLevels(run);
    const totalLabel = total === Infinity ? 'Endless' : String(total);

    const medalsHtml = evalRes.items.map((m) => {
      const gainTxt = m.tier === 'gold'
        ? '+3 choices, +1 pick'
        : m.tier === 'silver'
          ? '+1 choice, +1 pick'
          : 'No bonus';
      return `
        <div class="medalcard ${m.tier}">
          <span class="medalorb">${iconMarkup('medal')}</span>
          <div>
            <div class="cardtitle">${escapeHtml(m.label)}: ${escapeHtml(m.valueText)}</div>
            <div class="cardsub">${escapeHtml(gainTxt)} (${escapeHtml(m.ruleText)})</div>
          </div>
        </div>
      `;
    }).join('');

    const cardsHtml = offers.map((item) => {
      const u = item.upgrade;
      const cur = run.perks[u.id] || 0;
      const cap = getUpgradeCap(u, run.perks);
      const isPicked = pickedIds.has(u.id);
      const isMaxed = cur >= cap;
      const riskBadge = u.risk === 'extreme'
        ? '<span class="badge error">Extreme Risk</span>'
        : u.risk === 'challenge'
          ? '<span class="badge warning">Combo Rule</span>'
          : u.risk === 'risky'
            ? '<span class="badge tertiary">Risky</span>'
            : '<span class="badge success">Benefit</span>';
      const synBadge = item.synCount > 0
        ? `<span class="badge primary">Synergy x${item.synCount}</span>`
        : '';

      return `
        <button type="button"
          class="upgradecard ${isPicked || isMaxed ? 'picked' : 'pickable'} ${item.synCount > 0 ? 'synergy' : ''}"
          data-uid="${u.id}"
          ${isPicked || isMaxed ? 'disabled' : ''}>
          <div class="cardhead">
            <span class="cardicon ${u.category}">${iconMarkup(u.icon)}</span>
            <div>
              <div class="cardtitle">${escapeHtml(u.name)}</div>
              <div class="cardsub">${escapeHtml(u.summary)}</div>
            </div>
          </div>
          <div class="cardsub">${escapeHtml(u.detail)}</div>
          <div class="cardmeta">
            <span class="stackpill ${isMaxed ? 'maxed' : ''}">
              <span class="cur">${cur}</span>
              <span class="cap">${cap}</span>
            </span>
            ${riskBadge}
            ${synBadge}
          </div>
        </button>
      `;
    }).join('');

    const upcomingHtml = run.perks.clairvoyant
      ? `<div class="sectionhead">Upcoming Stages</div><div class="upcomingstrip" id="shopupcoming"></div>`
      : '';

    const ownedBadges = Object.entries(run.perks)
      .filter(([, v]) => v > 0)
      .map(([id, v]) => `<span class="badge">${escapeHtml(UPGRADE_BY_ID[id]?.name || id)} ${v}</span>`)
      .join('');

    const bodyHtml = `
      <div class="medalstrip">${medalsHtml}</div>
      <div class="shopbanner">
        <div>
          <div class="shoppicks">Choose ${picksLeft} upgrade${picksLeft > 1 ? 's' : ''} (${offers.length} options offered)</div>
          <div class="cardsub">Caught ${formatScore(run.levelCaughtCoins, state.settings.shortNumbers)} coins this stage. Total ${formatScore(run.score, state.settings.shortNumbers)}.</div>
        </div>
        <div class="btngroup">
          <button type="button" class="btn tonal sm" id="shopreroll" ${run.rerolls <= 0 ? 'disabled' : ''}>
            ${iconMarkup('reroll', 'sm')} Reroll (${run.rerolls})
          </button>
          <button type="button" class="btn ghost sm" id="shopskip">Skip Remaining</button>
        </div>
      </div>
      <div class="upgradegrid">${cardsHtml || '<div class="emptystate">No eligible upgrades remaining.</div>'}</div>
      ${upcomingHtml}
      ${ownedBadges ? `<div class="sectionhead">Current Build</div><div class="buildchips">${ownedBadges}</div>` : ''}
    `;

    const { body } = dialogs.open({
      title: `Stage ${run.levelIndex + 1} of ${totalLabel} Cleared`,
      subtitle: `${evalRes.goldCount} Gold, ${evalRes.silverCount} Silver medals earned`,
      icon: 'upgrades',
      size: 'wide',
      allowClose: false,
      bodyHtml
    });

    if (run.perks.clairvoyant) {
      const strip = body.querySelector('#shopupcoming');
      const previewCount = Math.min(5, total === Infinity ? 5 : total - (run.levelIndex + 1));
      for (let i = 1; i <= previewCount; i++) {
        const lvl = run.queue[(run.levelIndex + i) % run.queue.length];
        const wrap = document.createElement('div');
        wrap.className = 'upcomingitem';
        const cv = document.createElement('canvas');
        cv.width = 64;
        cv.height = 64;
        cv.style.width = '56px';
        cv.style.height = '56px';
        renderLevelThumb(cv, lvl);
        const lbl = document.createElement('span');
        lbl.className = 'cardsub';
        lbl.textContent = lvl.name;
        wrap.append(cv, lbl);
        strip.appendChild(wrap);
      }
    }

    body.querySelector('#shopreroll')?.addEventListener('click', () => {
      if (run.rerolls <= 0) return;
      sound.uiClick();
      run.rerolls--;
      pickedIds.clear();
      offers = rollShopUpgrades(run.perks, state.profile.excludedUpgrades, evalRes.choices);
      render();
    });

    body.querySelector('#shopskip')?.addEventListener('click', () => {
      sound.uiClick();
      dialogs.close();
      onComplete();
    });

    body.querySelectorAll('[data-uid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.uid;
        sound.uiClick();
        run.perks[id] = (run.perks[id] || 0) + 1;
        run.stats.upgradesPicked++;
        pickedIds.add(id);
        picksLeft--;
        if (picksLeft <= 0 || run.perks.chill) {
          dialogs.close();
          onComplete();
        } else {
          render();
        }
      });
    });
  }

  render();
}

/* Post-level 1-per-row upgrade picker (1 to 4 picks, 3 to 12+ choices) */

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
    const shortNum = state.settings.shortNumbers;

    const rowsHtml = offers.map((item) => {
      const u = item.upgrade;
      const cur = run.perks[u.id] || 0;
      const cap = getUpgradeCap(u, run.perks);
      const isPicked = pickedIds.has(u.id);
      const isMaxed = cur >= cap;
      const lvlTag = cur > 0 ? `Lv ${cur} -> ${cur + 1}` : `Max ${cap}`;
      const tag = u.risk === 'extreme'
        ? '<span class="badge error">High risk</span>'
        : u.risk === 'challenge'
          ? '<span class="badge warning">Combo</span>'
          : item.synCount > 0
            ? '<span class="badge primary">Pair</span>'
            : '';

      return `
        <button type="button"
          class="menuitem ${isPicked || isMaxed ? 'picked' : ''} ${item.synCount > 0 && !isPicked ? 'highlight' : ''}"
          data-uid="${u.id}"
          ${isPicked || isMaxed ? 'disabled' : ''}>
          <span class="cardicon ${u.category}">${iconMarkup(u.icon)}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">${escapeHtml(u.name)}</span>
            <span class="menuitemdesc">${escapeHtml(u.detail)}</span>
          </span>
          <span class="menuitemend">
            ${tag}
            <span class="badge">${lvlTag}</span>
          </span>
        </button>
      `;
    }).join('');

    const statsRows = evalRes.items.map((m) => {
      const bonus = m.tier === 'gold'
        ? '+1 pick, +3 choices'
        : m.tier === 'silver'
          ? '+1 pick, +1 choice'
          : 'No bonus';
      const detail = m.id === 'catch'
        ? `${m.valueText} (${run.levelCaughtCoins}/${run.levelSpawnedCoins})`
        : m.valueText;
      return `
        <div class="medalrow ${m.tier}">
          <span class="medaldot">${iconMarkup('medal', 'sm')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">${escapeHtml(m.label)}: ${escapeHtml(detail)}</span>
            <span class="menuitemdesc">${escapeHtml(bonus)}</span>
          </span>
        </div>
      `;
    }).join('');

    const upcomingHtml = run.perks.clairvoyant
      ? '<div class="sectionhead">Next Levels</div><div class="upcomingstrip" id="shopupcoming"></div>'
      : '';

    const ownedRows = Object.entries(run.perks)
      .filter(([, v]) => v > 0)
      .map(([id, v]) => `<span class="badge">${escapeHtml(UPGRADE_BY_ID[id]?.name || id)} ${v}</span>`)
      .join('');

    const bodyHtml = `
      <div class="shophead">
        <div>
          <div class="shoppicks">Pick ${picksLeft} upgrade${picksLeft > 1 ? 's' : ''}</div>
          <div class="cardsub">Caught ${formatScore(run.levelCaughtCoins, shortNum)} coins, total $${formatScore(run.score, shortNum)}</div>
        </div>
        <div class="btngroup">
          <button type="button" class="btn tonal sm" id="shopreroll" ${run.rerolls <= 0 ? 'disabled' : ''}>
            ${iconMarkup('reroll', 'sm')} Reroll (${run.rerolls})
          </button>
          <button type="button" class="btn ghost sm" id="shopskip">Skip</button>
        </div>
      </div>

      <div class="menulist">${rowsHtml || '<div class="emptystate">No upgrades available.</div>'}</div>

      <div class="sectionhead">Level Summary</div>
      <div class="menulist">${statsRows}</div>

      ${upcomingHtml}
      ${ownedRows ? `<div class="sectionhead">Current Upgrades</div><div class="buildchips">${ownedRows}</div>` : ''}
    `;

    const { body } = dialogs.open({
      title: `Level ${run.levelIndex + 1} / ${totalLabel}`,
      subtitle: `${offers.length} choices`,
      icon: 'upgrades',
      size: 'normal',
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
        cv.style.width = '48px';
        cv.style.height = '48px';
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

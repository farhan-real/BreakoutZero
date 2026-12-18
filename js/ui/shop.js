/* Post-level multi-level upgrade picker with medals breakdown and preserved scroll */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    BASE_UPGRADE_CHOICES,
    BASE_UPGRADE_PICKS,
    rollShopUpgrades,
    getUpgradeCap,
    UPGRADE_BY_ID,
    getUpgradeLevelDesc,
    getMilestoneText,
    evaluateMedals,
    getTotalLevels,
    formatScore,
    iconMarkup,
    medalIconMarkup,
    escapeHtml,
    renderLevelThumb,
    recordUpgradeShown,
    recordUpgradePicked
  } = BZ;

  function openUpgradeShop(ctx, onComplete) {
    const { dialogs, state, sound } = ctx;
    const run = state.run;
    const evalRes = evaluateMedals(run);

    run.stats.goldMedals += evalRes.goldCount;
    run.stats.silverMedals += evalRes.silverCount;
    run.rerolls += run.perks.rerollstock || 0;
    sound.levelClear(evalRes.goldCount);

    let picksLeft = evalRes.picks;
    if (!run.offersCount) run.offersCount = {};
    let offers = rollShopUpgrades(run.perks, state.profile.excludedUpgrades, evalRes.choices, run.offersCount);
    if (recordUpgradeShown) recordUpgradeShown(state, offers.map((o) => o.upgrade.id));

    function render(preserveScroll = false) {
      const total = getTotalLevels(run);
      const totalLabel = total === Infinity ? 'Endless' : String(total);
      const shortNum = state.settings.shortNumbers;

      const medalHeadline = evalRes.earnedCount === 0
        ? 'No medals earned this level'
        : evalRes.earnedCount === 1
          ? 'You earned 1 medal'
          : `You earned ${evalRes.earnedCount} medals`;

      const formulaParts = [`Base: ${BASE_UPGRADE_PICKS} pick, ${BASE_UPGRADE_CHOICES} choices`];
      if (evalRes.bonusPicks > 0 || evalRes.bonusChoices > 0) {
        formulaParts.push(`Medals: +${evalRes.bonusPicks} pick${evalRes.bonusPicks === 1 ? '' : 's'}, +${evalRes.bonusChoices} choice${evalRes.bonusChoices === 1 ? '' : 's'}`);
      }
      if (evalRes.extraChoiceBonus > 0) {
        formulaParts.push(`Extra choice: +${evalRes.extraChoiceBonus}`);
      }

      const medalCardsHtml = evalRes.items.map((m) => {
        const tierLabel = m.tier === 'gold' ? 'Gold' : m.tier === 'silver' ? 'Silver' : 'No medal';
        const gainText = m.tier === 'gold'
          ? '+1 pick, +3 choices'
          : m.tier === 'silver'
            ? '+1 pick, +1 choice'
            : 'No bonus';
        return `
          <div class="medalrow ${m.tier}">
            <span class="medaldot">${medalIconMarkup(m.tier)}</span>
            <span class="menuitembody">
              <span class="menuitemtitle">${escapeHtml(m.headline)}</span>
              <span class="menuitemdesc">${escapeHtml(gainText)} · ${escapeHtml(m.ruleText)}</span>
            </span>
            <span class="badge ${m.tier === 'gold' ? 'gold' : m.tier === 'silver' ? 'silver' : 'none'}">${tierLabel}</span>
          </div>
        `;
      }).join('');

      const rowsHtml = offers.map((item) => {
        const u = item.upgrade;
        const cur = run.perks[u.id] || 0;
        const cap = getUpgradeCap(u, run.perks);
        const isMaxed = cur >= cap;
        const nextLvl = Math.min(cap, cur + 1);
        const desc = isMaxed ? 'Max level reached.' : getUpgradeLevelDesc(u, nextLvl);
        const hasSpecial = !isMaxed && Boolean(getMilestoneText(u.id, nextLvl));
        const lvlBadge = cur > 0
          ? `<span class="badge ${isMaxed ? '' : 'primary'}">Lv ${cur} / ${cap}</span>`
          : `<span class="badge">Lv 0 / ${cap}</span>`;
        const extraTag = hasSpecial
          ? `<span class="badge gold">Lv ${nextLvl} special</span>`
          : cur > 0 && !isMaxed
            ? '<span class="badge success">Upgrade</span>'
            : u.risk === 'extreme'
              ? '<span class="badge error">High risk</span>'
              : u.risk === 'challenge'
                ? '<span class="badge warning">Combo</span>'
                : item.synCount > 0
                  ? '<span class="badge primary">Good pair</span>'
                  : '';

        return `
          <button type="button"
            class="menuitem ${isMaxed ? 'picked' : ''} ${(hasSpecial || item.synCount > 0) && !isMaxed ? 'highlight' : ''}"
            data-uid="${u.id}"
            ${isMaxed ? 'disabled' : ''}>
            <span class="cardicon ${u.category}">${iconMarkup(u.icon)}</span>
            <span class="menuitembody">
              <span class="menuitemtitle">${escapeHtml(u.name)}</span>
              <span class="menuitemdesc">${escapeHtml(desc)}</span>
            </span>
            <span class="menuitemend">
              ${extraTag}
              ${lvlBadge}
            </span>
          </button>
        `;
      }).join('');

      const upcomingHtml = run.perks.clairvoyant
        ? '<div class="sectionhead">Next Levels</div><div class="upcomingstrip" id="shopupcoming"></div>'
        : '';

      const ownedRows = Object.entries(run.perks)
        .filter(([, v]) => v > 0)
        .map(([id, v]) => {
          const u = UPGRADE_BY_ID[id];
          const cap = u ? getUpgradeCap(u, run.perks) : v;
          return `<span class="badge">${escapeHtml(u?.name || id)} ${v}/${cap}</span>`;
        })
        .join('');

      const bodyHtml = `
        <div class="shophead">
          <div>
            <div class="shoppicks">Pick ${picksLeft} upgrade${picksLeft > 1 ? 's' : ''} (${offers.length} choices)</div>
            <div class="cardsub">Caught ${formatScore(run.levelCaughtCoins, shortNum)} / ${formatScore(run.levelSpawnedCoins, shortNum)} coins · Total $${formatScore(run.score, shortNum)}</div>
          </div>
          <div class="btngroup">
            <button type="button" class="btn tonal sm" id="shopreroll" ${run.rerolls <= 0 ? 'disabled' : ''}>
              ${iconMarkup('reroll', 'sm')} Reroll (${run.rerolls})
            </button>
            <button type="button" class="btn ghost sm" id="shopskip">Skip</button>
          </div>
        </div>

        <div class="medalbox">
          <div class="medalboxhead">
            <span class="medalboxtitle">${escapeHtml(medalHeadline)}</span>
            <span class="medalformula">${escapeHtml(formulaParts.join(' · '))}</span>
          </div>
          <div class="menulist">${medalCardsHtml}</div>
        </div>

        <div class="sectionhead">Choose Your Upgrades (${picksLeft} left)</div>
        <div class="menulist">${rowsHtml || '<div class="emptystate">No upgrades available.</div>'}</div>

        ${upcomingHtml}
        ${ownedRows ? `<div class="sectionhead">Current Upgrades</div><div class="buildchips">${ownedRows}</div>` : ''}
      `;

      const { body } = dialogs.open({
        title: `Level ${run.levelIndex + 1} / ${totalLabel} Cleared`,
        subtitle: `${medalHeadline} · ${evalRes.picks} pick${evalRes.picks > 1 ? 's' : ''} from ${offers.length} choices`,
        icon: 'upgrades',
        size: 'normal',
        allowClose: false,
        preserveScroll,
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
        offers = rollShopUpgrades(run.perks, state.profile.excludedUpgrades, evalRes.choices, run.offersCount);
        if (recordUpgradeShown) recordUpgradeShown(state, offers.map((o) => o.upgrade.id));
        render(true);
      });

      body.querySelector('#shopskip')?.addEventListener('click', () => {
        sound.uiClick();
        dialogs.close();
        onComplete();
      });

      body.querySelectorAll('[data-uid]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.uid;
          const u = UPGRADE_BY_ID[id];
          if (!u) return;
          const cap = getUpgradeCap(u, run.perks);
          if ((run.perks[id] || 0) >= cap) return;
          sound.uiClick();
          run.perks[id] = (run.perks[id] || 0) + 1;
          run.stats.upgradesPicked++;
          if (recordUpgradePicked) recordUpgradePicked(state, id);
          picksLeft--;
          if (picksLeft <= 0 || run.perks.chill) {
            dialogs.close();
            onComplete();
          } else {
            render(true);
          }
        });
      });
    }

    render(false);
  }

  Object.assign(BZ, { openUpgradeShop });
})();

/* Post-level upgrade picker and medal breakdown */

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
    openUpgradeDetail,
    recordUpgradeShown,
    recordUpgradePicked
  } = BZ;

  function openUpgradeShop(ctx, onComplete) {
    const { dialogs, state, sound } = ctx;
    const run = state.run;
    const evalRes = evaluateMedals(run);

    run.stats.goldMedals += evalRes.goldCount;
    run.stats.silverMedals += evalRes.silverCount;
    run.rerolls += run.perks.extrarerolls || 0;
    sound.levelClear(evalRes.goldCount);

    let picksLeft = evalRes.picks;
    if (!run.offersCount) run.offersCount = {};
    const statsForSort = () => (state.settings.sortShopByPickRate !== false ? state.profile.upgradeStats : null);
    let offers = rollShopUpgrades(run.perks, state.profile.excludedUpgrades, evalRes.choices, run.offersCount, statsForSort(), { levelIndex: run.levelIndex });
    const trackShown = (list) => {
      if (!recordUpgradeShown) return;
      const nonMaxed = list
        .filter((o) => (run.perks[o.upgrade.id] || 0) < getUpgradeCap(o.upgrade, run.perks))
        .map((o) => o.upgrade.id);
      if (nonMaxed.length) recordUpgradeShown(state, nonMaxed);
    };
    trackShown(offers);
    if (!run.track?.wasBotUsed && BZ.recordMetaEvent) {
      BZ.queueUnlockToasts?.(ctx, BZ.recordMetaEvent(state, 'shopOpen', { choices: offers.length, picks: evalRes.picks }));
    }

    function render(preserveScroll = false, restoreScroll = false) {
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
        const tierLabel = m.tier === 'gold' ? 'Gold' : m.tier === 'silver' ? 'Silver' : 'None';
        const r = m.reward;
        const gainText = m.tier === 'none'
          ? 'No bonus'
          : `+${r.picks} pick${r.picks === 1 ? '' : 's'} · +${r.choices} choice${r.choices === 1 ? '' : 's'}`;
        return `
          <div class="medalrow ${m.tier}" data-tooltip="${escapeHtml(m.ruleText)}" data-help-tip="${escapeHtml(m.ruleText)}">
            <div class="medalrowtop">
              <span class="medaldot">${medalIconMarkup(m.tier)}</span>
              <span class="badge ${m.tier === 'gold' ? 'gold' : m.tier === 'silver' ? 'silver' : 'none'}">${tierLabel}</span>
            </div>
            <div class="medalmetric">${escapeHtml(m.headline)}</div>
            <div class="medalrule">${escapeHtml(gainText)} · ${escapeHtml(m.ruleText)}</div>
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
        const msText = !isMaxed ? getMilestoneText(u.id, nextLvl) : '';
        const hasSpecial = Boolean(msText);
        const cardTip = `${u.detail}${msText ? ` Next milestone: ${msText}` : ''}`;
        const lvlBadge = cur > 0
          ? `<span class="badge ${isMaxed ? '' : 'primary'}">${isMaxed ? `Max ${cap}` : `${cur}→${nextLvl}/${cap}`}</span>`
          : `<span class="badge">0→1/${cap}</span>`;
        const st = state.profile.upgradeStats?.[u.id];
        const isFav = state.settings.sortShopByPickRate !== false && (item.pickRate || 0) >= 0.45 && (st?.picked || 0) >= 2 && !isMaxed;
        const extraTag = hasSpecial
          ? `<span class="badge gold">Lv ${nextLvl} special</span>`
          : cur > 0 && !isMaxed
            ? '<span class="badge success">Level up</span>'
            : u.risk === 'extreme'
              ? '<span class="badge error">High risk</span>'
              : u.risk === 'challenge'
                ? '<span class="badge warning">Combo</span>'
                : item.synCount > 0
                  ? '<span class="badge primary">Synergy</span>'
                  : '';
        const favTag = isFav ? '<span class="badge gold">Favorite</span>' : '';

        return `
          <button type="button"
            class="draftcard ${u.category} ${isMaxed ? 'picked' : ''} ${(hasSpecial || item.synCount > 0) && !isMaxed ? 'highlight' : ''}"
            data-uid="${u.id}"
            data-tooltip="${escapeHtml(cardTip)}"
            ${isMaxed ? 'disabled' : ''}>
            <span class="drafttop">
              <span class="draftname">${iconMarkup(u.icon, 'sm')} <span>${escapeHtml(u.name)}</span></span>
              ${lvlBadge}
            </span>
            <span class="draftdesc">${escapeHtml(desc)}</span>
            ${extraTag || favTag ? `<span class="drafttags">${favTag}${extraTag}</span>` : ''}
          </button>
        `;
      }).join('');

      const upcomingHtml = run.perks.foresight
        ? '<div class="sectionhead">Upcoming Stages</div><div class="upcomingstrip" id="shopupcoming"></div>'
        : '';

      const ownedList = Object.entries(run.perks)
        .filter(([, v]) => v > 0)
        .map(([id, v]) => ({ u: UPGRADE_BY_ID[id], id, v }));
      const ownedRows = ownedList
        .map(({ u, id, v }) => {
          const cap = u ? getUpgradeCap(u, run.perks) : v;
          const desc = u ? getUpgradeLevelDesc(u, v) : '';
          return `<button type="button" class="badge" data-inspect-uid="${id}" data-tooltip="${escapeHtml(desc)}" style="cursor:pointer;border:1px solid var(--md-outline-var)">${escapeHtml(u?.name || id)} ${v}/${cap}</button>`;
        })
        .join('');

      const showPerfBanner = Boolean(ctx.perf?.shouldSuggest?.(state.settings));
      const perfBannerHtml = showPerfBanner ? `
        <div class="shophead" id="shopperfbanner">
          <div>
            <div class="shoppicks">Low FPS detected</div>
            <div class="cardsub">Turn on Clean visuals and lower particles to 50%?</div>
          </div>
          <div class="btngroup">
            <button type="button" class="btn primary sm" id="shopperfapply">Optimize</button>
            <button type="button" class="btn ghost sm" id="shopperfdismiss">Dismiss</button>
          </div>
        </div>
      ` : '';

      const bodyHtml = `
        ${perfBannerHtml}
        <div class="shophead">
          <div>
            <div class="shoppicks">Pick ${picksLeft} upgrade${picksLeft > 1 ? 's' : ''} from ${offers.length}</div>
            <div class="cardsub">${formatScore(run.levelCaughtCoins, shortNum)} / ${formatScore(run.levelSpawnedCoins, shortNum)} coins · $${formatScore(run.score, shortNum)}</div>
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
          <div class="medalgrid">${medalCardsHtml}</div>
        </div>

        <div class="sectionhead">Draft (${picksLeft} left)</div>
        <div class="draftgrid">${rowsHtml || '<div class="emptystate">No upgrades available.</div>'}</div>

        ${upcomingHtml}
        ${ownedRows ? `<div class="sectionhead">Current Build</div><div class="buildchips">${ownedRows}</div>` : ''}
      `;

      const { body } = dialogs.open({
        id: 'shop',
        title: `Stage ${run.levelIndex + 1} / ${totalLabel} Cleared`,
        subtitle: `${evalRes.picks} pick${evalRes.picks > 1 ? 's' : ''} · ${offers.length} choices`,
        size: 'wide',
        allowClose: true,
        closeLabel: 'Discard run',
        preserveScroll,
        restoreScroll,
        bodyHtml
      });

      if (run.perks.foresight) {
        const strip = body.querySelector('#shopupcoming');
        const previewCount = Math.min(5, total === Infinity ? 5 : total - (run.levelIndex + 1));
        for (let i = 1; i <= previewCount; i++) {
          const lvl = run.queue[(run.levelIndex + i) % run.queue.length];
          const wrap = document.createElement('div');
          wrap.className = 'upcomingitem';
          wrap.setAttribute('data-tooltip', lvl.name);
          wrap.setAttribute('data-help-tip', lvl.name);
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

      body.querySelector('#shopperfapply')?.addEventListener('click', () => {
        sound.uiClick();
        BZ.updateSettings?.(state, { cleanVisuals: true, particleDensity: 50 });
        ctx.perf?.resetSuggestion?.();
        ctx.toast?.('Performance settings applied', 'success', 'check');
        render(true);
      });

      body.querySelector('#shopperfdismiss')?.addEventListener('click', () => {
        sound.uiClick();
        ctx.perf?.dismiss?.();
        render(true);
      });

      body.querySelector('#shopreroll')?.addEventListener('click', () => {
        if (run.rerolls <= 0) return;
        sound.uiClick();
        run.rerolls--;
        if (!run.track?.wasBotUsed && BZ.recordMetaEvent) {
          BZ.queueUnlockToasts?.(ctx, BZ.recordMetaEvent(state, 'shopReroll', { run }));
        }
        offers = rollShopUpgrades(run.perks, state.profile.excludedUpgrades, evalRes.choices, run.offersCount, statsForSort(), { levelIndex: run.levelIndex });
        trackShown(offers);
    if (!run.track?.wasBotUsed && BZ.recordMetaEvent) {
      BZ.queueUnlockToasts?.(ctx, BZ.recordMetaEvent(state, 'shopOpen', { choices: offers.length, picks: evalRes.picks }));
    }
        render(true);
      });

      body.querySelector('#shopskip')?.addEventListener('click', () => {
        sound.uiClick();
        if (!run.track?.wasBotUsed && BZ.recordMetaEvent) {
          BZ.queueUnlockToasts?.(ctx, BZ.recordMetaEvent(state, 'shopSkip'));
        }
        dialogs.close();
        onComplete();
      });

      body.querySelectorAll('[data-inspect-uid]').forEach((badge) => {
        badge.addEventListener('click', () => {
          if (!openUpgradeDetail) return;
          sound.uiClick();
          const list = ownedList.map((o) => o.u).filter(Boolean);
          openUpgradeDetail(ctx, badge.dataset.inspectUid, list, () => render(false, true), { backLabel: 'Back to Shop', allowClose: false });
        });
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
          if (!run.track?.wasBotUsed && BZ.recordMetaEvent) {
            const maxed = run.perks[id] >= cap;
            BZ.queueUnlockToasts?.(ctx, BZ.recordMetaEvent(state, 'upgradePick', { id, maxed }));
          }
          picksLeft--;
          const remainingPickable = offers.filter((o) => (run.perks[o.upgrade.id] || 0) < getUpgradeCap(o.upgrade, run.perks)).length;
          if (picksLeft <= 0 || run.perks.endlesszen || remainingPickable === 0) {
            dialogs.close();
            onComplete();
          } else {
            render(true);
          }
        });
      });
    }

    ctx.reopenShop = () => render(false, true);
    render(false);
  }

  Object.assign(BZ, { openUpgradeShop });
})();

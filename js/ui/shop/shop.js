/* Post-level upgrade picker and medal breakdown */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    rollShopUpgrades,
    getUpgradeCap,
    UPGRADE_BY_ID,
    evaluateMedals,
    getTotalLevels,
    formatScore,
    iconMarkup,
    openUpgradeDetail,
    recordUpgradeShown,
    recordUpgradePicked,
    renderDraftCardHtml,
    renderBuildCardHtml,
    renderMedalBoxHtml,
    populateUpcomingStrip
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
      const unowned = list
        .filter((o) => (run.perks[o.upgrade.id] || 0) === 0)
        .map((o) => o.upgrade.id);
      if (unowned.length) recordUpgradeShown(state, unowned);
    };
    trackShown(offers);
    if (!run.track?.wasBotUsed && BZ.recordMetaEvent) {
      BZ.queueUnlockToasts?.(ctx, BZ.recordMetaEvent(state, 'shopOpen', { choices: offers.length, picks: evalRes.picks }));
    }

    function pickUpgrade(id, fromDetail = false) {
      const u = UPGRADE_BY_ID[id];
      if (!u) return;
      const cap = getUpgradeCap(u, run.perks);
      if ((run.perks[id] || 0) >= cap) return;
      sound.uiClick();
      const wasOwned = (run.perks[id] || 0) > 0;
      run.perks[id] = (run.perks[id] || 0) + 1;
      run.stats.upgradesPicked++;
      if (!wasOwned && recordUpgradePicked) recordUpgradePicked(state, id);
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
        render(!fromDetail, fromDetail);
      }
    }

    function render(preserveScroll = false, restoreScroll = false) {
      const total = getTotalLevels(run);
      const totalLabel = total === Infinity ? 'Endless' : String(total);
      const shortNum = state.settings.shortNumbers;

      const medalBoxHtml = renderMedalBoxHtml(evalRes);
      const rowsHtml = offers.map((item) => renderDraftCardHtml(item, run, state)).join('');

      const upcomingHtml = run.perks.foresight
        ? '<div class="sectionhead">Upcoming Stages</div><div class="upcomingstrip" id="shopupcoming"></div>'
        : '';

      const ownedList = Object.entries(run.perks)
        .filter(([, v]) => v > 0)
        .map(([id, v]) => ({ u: UPGRADE_BY_ID[id], id, v }));
      const ownedRows = ownedList
        .map(({ u, id, v }) => renderBuildCardHtml(u, id, v, run.perks))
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

        ${medalBoxHtml}

        <div class="sectionhead">Draft (${picksLeft} left)</div>
        <div class="draftgrid">${rowsHtml || '<div class="emptystate">No upgrades available.</div>'}</div>

        ${upcomingHtml}
        ${ownedRows ? `<div class="sectionhead">Equipped Upgrades (${ownedList.length})</div><div class="buildgrid">${ownedRows}</div>` : ''}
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
        populateUpcomingStrip(body.querySelector('#shopupcoming'), run, total);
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

      const openDraftDetail = (id) => {
        const u = UPGRADE_BY_ID[id];
        if (!u || !openUpgradeDetail) return;
        sound.uiClick();
        const cur = run.perks[id] || 0;
        const cap = getUpgradeCap(u, run.perks);
        const list = offers.map((o) => o.upgrade);
        openUpgradeDetail(ctx, id, list, () => render(false, true), {
          backLabel: 'Back to Shop',
          allowClose: false,
          currentLevel: cur,
          perks: run.perks,
          showProfileActions: false,
          pickableId: id,
          pickLabel: cur > 0 ? `Upgrade ${cur}→${cur + 1}` : `Pick ${u.name}`,
          onPick: cur < cap ? () => pickUpgrade(id, true) : null
        });
      };

      body.querySelectorAll('[data-inspect-draft]').forEach((card) => {
        card.addEventListener('click', (e) => {
          if (e.target.closest('button')) return;
          openDraftDetail(card.dataset.inspectDraft);
        });
        card.addEventListener('keydown', (e) => {
          if (e.target !== card) return;
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openDraftDetail(card.dataset.inspectDraft);
          }
        });
      });

      body.querySelectorAll('[data-inspect-uid]').forEach((card) => {
        card.addEventListener('click', () => {
          if (!openUpgradeDetail) return;
          sound.uiClick();
          const id = card.dataset.inspectUid;
          const list = ownedList.map((o) => o.u).filter(Boolean);
          openUpgradeDetail(ctx, id, list, () => render(false, true), {
            backLabel: 'Back to Shop',
            allowClose: false,
            currentLevel: run.perks[id] || 0,
            perks: run.perks,
            showProfileActions: false
          });
        });
      });

      body.querySelectorAll('[data-uid]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          pickUpgrade(btn.dataset.uid);
        });
      });
    }

    ctx.reopenShop = () => render(false, true);
    render(false);
  }

  Object.assign(BZ, { openUpgradeShop });
})();

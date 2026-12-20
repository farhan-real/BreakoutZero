/* Shared card markup for shop draft offers and equipped build lists */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    BASE_UPGRADE_CHOICES,
    BASE_UPGRADE_PICKS,
    FAV_MIN_PICKS,
    FAV_MIN_RATE,
    getUpgradeCap,
    getUpgradeLevelDesc,
    getMilestoneText,
    iconMarkup,
    medalIconMarkup,
    escapeHtml
  } = BZ;

  function renderMedalBoxHtml(evalRes) {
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

    return `
      <div class="medalbox">
        <div class="medalboxhead">
          <span class="medalboxtitle">${escapeHtml(medalHeadline)}</span>
          <span class="medalformula">${escapeHtml(formulaParts.join(' · '))}</span>
        </div>
        <div class="medalgrid">${medalCardsHtml}</div>
      </div>
    `;
  }

  function populateUpcomingStrip(strip, run, total) {
    if (!strip || !BZ.renderLevelThumb) return;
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
      BZ.renderLevelThumb(cv, lvl);
      const lbl = document.createElement('span');
      lbl.className = 'cardsub';
      lbl.textContent = lvl.name;
      wrap.append(cv, lbl);
      strip.appendChild(wrap);
    }
  }

  function renderLevelPill(cur, cap) {
    const maxed = cur >= cap;
    return `
      <span class="buildlvl">
        <span class="stackpill ${maxed ? 'maxed' : ''}">
          <span class="cur">Lv ${cur}</span>
          <span class="cap">${maxed ? 'MAX' : `/${cap}`}</span>
        </span>
      </span>
    `;
  }

  function renderDraftCardHtml(item, run, state) {
    const u = item.upgrade;
    const cur = run.perks[u.id] || 0;
    const cap = getUpgradeCap(u, run.perks);
    const isMaxed = cur >= cap;
    const nextLvl = Math.min(cap, cur + 1);
    const desc = isMaxed ? 'Max level reached.' : getUpgradeLevelDesc(u, nextLvl);
    const msText = !isMaxed ? getMilestoneText(u.id, nextLvl) : '';
    const hasSpecial = Boolean(msText);
    const lvlBadge = cur > 0
      ? `<span class="badge ${isMaxed ? '' : 'primary'}">${isMaxed ? `Max ${cap}` : `${cur}→${nextLvl}/${cap}`}</span>`
      : `<span class="badge">0→1/${cap}</span>`;
    const st = state.profile.upgradeStats?.[u.id];
    const isFav = state.settings.sortShopByPickRate !== false && (item.pickRate || 0) >= FAV_MIN_RATE && (st?.picked || 0) >= FAV_MIN_PICKS && !isMaxed;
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
    const pickLabel = isMaxed
      ? `${u.name}, maxed`
      : (cur > 0 ? `Upgrade ${u.name} to level ${nextLvl}` : `Pick ${u.name}`);

    return `
      <div class="draftcard ${u.category} ${isMaxed ? 'picked' : ''} ${(hasSpecial || item.synCount > 0) && !isMaxed ? 'highlight' : ''}">
        <button type="button" class="draftpickcover" data-uid="${u.id}" aria-label="${escapeHtml(pickLabel)}" ${isMaxed ? 'disabled' : ''}></button>
        <span class="drafttop">
          <span class="draftname">${iconMarkup(u.icon, 'sm')} <span>${escapeHtml(u.name)}</span></span>
          ${lvlBadge}
        </span>
        <span class="draftdesc">${escapeHtml(desc)}</span>
        <span class="draftfoot">
          <span class="drafttags">${favTag}${extraTag}</span>
          <button type="button" class="btn sm icononly tonal draftinfobtn" data-inspect-draft="${u.id}" title="Info" aria-label="Info for ${escapeHtml(u.name)}">${iconMarkup('info', 'sm')}</button>
        </span>
      </div>
    `;
  }

  function renderBuildCardHtml(u, id, lvl, perks, opts = {}) {
    const { showIcon = true, clickable = true } = opts;
    const cap = u ? getUpgradeCap(u, perks) : lvl;
    const desc = u ? getUpgradeLevelDesc(u, lvl) : '';
    const tag = clickable ? 'button' : 'div';
    const attrs = clickable
      ? `type="button" data-inspect-uid="${escapeHtml(id)}" aria-label="${escapeHtml(u?.name || id)} level ${lvl}. Tap for details."`
      : '';

    return `
      <${tag} class="buildcard ${u?.category || ''}${clickable ? ' interactive' : ''}" ${attrs}>
        ${showIcon && u ? `<span class="cardicon ${u.category}">${iconMarkup(u.icon, 'sm')}</span>` : ''}
        <span class="menuitembody">
          <span class="menuitemtitle">${escapeHtml(u?.name || id)}</span>
          <span class="menuitemdesc">${escapeHtml(desc)}</span>
        </span>
        ${renderLevelPill(lvl, cap)}
      </${tag}>
    `;
  }

  Object.assign(BZ, { renderLevelPill, renderDraftCardHtml, renderBuildCardHtml, renderMedalBoxHtml, populateUpcomingStrip });
})();

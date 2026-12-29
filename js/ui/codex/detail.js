/* Upgrade detail view with live preview, long description, per-level table, and metrics */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    ALL_UPGRADES,
    UPGRADE_BY_ID,
    UPGRADE_CATEGORIES,
    UPGRADE_REQUIRES,
    MIN_ENABLED_UPGRADES,
    getSynergies,
    getConflicts,
    getUpgradeLongInfo,
    getUpgradePickRate,
    updateProfile,
    startPerkPreview,
    renderDialogMoney,
    iconMarkup,
    escapeHtml
  } = BZ;

  let activePreview = null;

  function stopActivePreview() {
    if (activePreview) {
      activePreview.stop();
      activePreview = null;
    }
  }

  function renderLevelRows(info) {
    if (!info?.rows?.length) return '';
    const rows = info.rows.map((r) => {
      const cls = ['levelrow'];
      if (r.isCurrent) cls.push('current');
      if (r.isNext) cls.push('next');
      if (r.isOverclock) cls.push('overclock');
      const tags = [];
      if (r.isCurrent) tags.push('<span class="badge primary">Current</span>');
      if (r.isNext) tags.push('<span class="badge success">Next</span>');
      if (r.isOverclock) tags.push('<span class="badge gold">Overclock</span>');
      return `
        <div class="${cls.join(' ')}">
          <div class="levelrowhead">
            <span class="leveltag">Lv ${r.level}</span>
            ${tags.join('')}
          </div>
          <span class="leveldesc">${escapeHtml(r.text)}</span>
        </div>
      `;
    }).join('');
    const formulaHtml = info.formula ? `<p class="levelformula">${escapeHtml(info.formula)}</p>` : '';
    return `
      <div class="sectionhead">Per-Level Effects</div>
      ${formulaHtml}
      <div class="levellist">${rows}</div>
    `;
  }

  function openUpgradeDetail(ctx, upgradeId, orderedList = ALL_UPGRADES, onReturn = null, opts = {}) {
    const {
      backLabel = 'Back to Upgrades',
      allowClose = true,
      currentLevel = null,
      perks = null,
      showProfileActions = true,
      pickLabel = '',
      onPick = null,
      preserveScroll = false
    } = opts;
    const { dialogs, state, toast } = ctx;
    const u = UPGRADE_BY_ID[upgradeId];
    if (!u) return;

    stopActivePreview();

    const list = orderedList?.length ? orderedList : ALL_UPGRADES;
    const idx = list.findIndex((item) => item.id === upgradeId);
    const prevItem = idx > 0 ? list[idx - 1] : null;
    const nextItem = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;

    const livePerks = perks || null;
    const ownedLvl = currentLevel !== null ? currentLevel : (livePerks?.[u.id] || 0);
    const info = getUpgradeLongInfo
      ? getUpgradeLongInfo(u, ownedLvl, livePerks)
      : { desc: u.detail, notes: [], rows: [], activeCap: u.max };

    const excluded = new Set(state.profile.excludedUpgrades);
    const isExcl = excluded.has(u.id);
    const isStarter = (state.profile.starterPerk || 'random') === u.id;
    const st = state.profile.upgradeStats?.[u.id] || { shown: 0, picked: 0 };
    const shownCount = st.shown || 0;
    const pickedCount = st.picked || 0;
    const pickPct = shownCount > 0
      ? `${Math.round((getUpgradePickRate ? getUpgradePickRate(state.profile.upgradeStats, u.id) : 0) * 100)}%`
      : '—';

    const reqIds = UPGRADE_REQUIRES?.[u.id] || [];
    const synIds = (getSynergies?.(u.id) || []).filter((id) => UPGRADE_BY_ID[id]);
    const conIds = (getConflicts?.(u.id) || []).filter((id) => UPGRADE_BY_ID[id]);

    const chipLinks = (ids, cls) => ids.map((id) => {
      const target = UPGRADE_BY_ID[id];
      return `<button type="button" class="chip ${cls}" data-jump="${id}">${escapeHtml(target.name)}</button>`;
    }).join('');

    const catLabel = UPGRADE_CATEGORIES?.find((c) => c.id === u.category)?.label || u.category;
    const capText = ownedLvl > 0
      ? `Lv ${ownedLvl}/${info.activeCap || u.max}`
      : `Max Lv ${info.activeCap || u.max}`;

    const notesHtml = info.notes?.length
      ? `
        <div class="sectionhead">Rules and Notes</div>
        <ul class="detailnotes">
          ${info.notes.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}
        </ul>
      `
      : '';

    const canPickHere = Boolean(onPick && pickLabel && ownedLvl < (info.activeCap || u.max) && upgradeId === opts.pickableId);

    const bodyHtml = `
      <div class="detailhero">
        <div class="detailnav">
          <button type="button" class="btn ghost sm" id="detprev" ${prevItem ? '' : 'disabled'}>‹ Prev</button>
          <span class="badge ${u.category}">${escapeHtml(catLabel)} · ${escapeHtml(capText)}</span>
          <button type="button" class="btn ghost sm" id="detnext" ${nextItem ? '' : 'disabled'}>Next ›</button>
        </div>
        <div class="previewframe">
          <canvas id="perkpreviewcanvas" width="220" height="300" aria-label="Live preview of ${escapeHtml(u.name)}"></canvas>
          <span class="previewnote hidden" id="perkpreviewnote">Extra perks turned on for this preview.</span>
        </div>
      </div>

      <div class="sectionhead">How It Works</div>
      <p class="detaildesc">${escapeHtml(info.desc)}</p>

      ${renderLevelRows(info)}
      ${notesHtml}

      <div class="sectionhead">Shop Stats</div>
      <div class="statstrip">
        <span class="statpill">Picked <strong>${pickedCount}</strong></span>
        <span class="statpill">Offered <strong>${shownCount}</strong></span>
        <span class="statpill">Pick Rate <strong>${pickPct}</strong></span>
      </div>
      <p class="statsnote">Counts an upgrade once per run when you first take it. Level-ups after you already own it are skipped.</p>

      ${reqIds.length ? `<div class="sectionhead">Requires one of</div><div class="chiprow">${chipLinks(reqIds, '')}</div>` : ''}
      ${synIds.length ? `<div class="sectionhead">Synergies (boosted with Lucky shop)</div><div class="chiprow">${chipLinks(synIds, 'active')}</div>` : ''}
      ${conIds.length ? `<div class="sectionhead">Conflicts (reduced odds)</div><div class="chiprow">${chipLinks(conIds, '')}</div>` : ''}

      ${showProfileActions ? `
        <div class="actionbar">
          <button type="button" class="btn ${isStarter ? 'primary' : 'tonal'}" id="detstarter">
            ${iconMarkup('flame', 'sm')} ${isStarter ? 'Starter Selected' : 'Set as Starter'}
          </button>
          <button type="button" class="btn ${isExcl ? 'danger' : 'tonal'}" id="dettoggle">
            ${iconMarkup(isExcl ? 'ban' : 'check', 'sm')} ${isExcl ? 'Excluded' : 'Included in Shop'}
          </button>
        </div>
      ` : ''}
    `;

    const footHtml = `
      <button type="button" class="btn tonal" id="detback">${iconMarkup('arrowleft', 'sm')} ${escapeHtml(backLabel)}</button>
      ${canPickHere ? `<button type="button" class="btn primary" id="detpick">${iconMarkup('check', 'sm')} ${escapeHtml(pickLabel)}</button>` : ''}
    `;

    const moneyVal = opts.money !== undefined
      ? opts.money
      : (perks ? (state.run?.score || 0) : state.profile.totalScore);
    const moneyLbl = opts.money !== undefined || perks ? '' : 'Total';

    const { body, foot } = dialogs.open({
      id: 'codexdetail',
      title: u.name,
      subtitle: u.summary,
      size: 'normal',
      allowClose,
      closeLabel: backLabel,
      headRightHtml: renderDialogMoney(moneyVal, state.settings.shortNumbers, moneyLbl),
      onClose: onReturn ? () => { stopActivePreview(); onReturn(); } : null,
      preserveScroll,
      bodyHtml,
      footHtml
    });

    const cv = body.querySelector('#perkpreviewcanvas');
    if (cv && startPerkPreview) {
      activePreview = startPerkPreview(cv, u.id, state);
      if (activePreview.usedExtra) {
        body.querySelector('#perkpreviewnote')?.classList.remove('hidden');
      }
    }

    const closeCleanup = () => stopActivePreview();
    dialogs.el.addEventListener('close', closeCleanup, { once: true });

    const navOpts = { ...opts, currentLevel: livePerks ? (livePerks[prevItem?.id] || 0) : null };
    body.querySelector('#detprev')?.addEventListener('click', () => {
      if (!prevItem) return;
      openUpgradeDetail(ctx, prevItem.id, list, onReturn, { ...navOpts, currentLevel: livePerks ? (livePerks[prevItem.id] || 0) : null });
    });
    body.querySelector('#detnext')?.addEventListener('click', () => {
      if (!nextItem) return;
      openUpgradeDetail(ctx, nextItem.id, list, onReturn, { ...opts, currentLevel: livePerks ? (livePerks[nextItem.id] || 0) : null });
    });

    body.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tid = btn.dataset.jump;
        openUpgradeDetail(ctx, tid, list, onReturn, { ...opts, currentLevel: livePerks ? (livePerks[tid] || 0) : null });
      });
    });

    body.querySelector('#detstarter')?.addEventListener('click', () => {
      const nextId = state.profile.starterPerk === u.id ? 'random' : u.id;
      updateProfile(state, { starterPerk: nextId });
      toast(nextId === 'random' ? 'Starter set to random' : `Starter: ${u.name}`, 'success', 'flame');
      openUpgradeDetail(ctx, u.id, list, onReturn, { ...opts, preserveScroll: true });
    });

    body.querySelector('#dettoggle')?.addEventListener('click', () => {
      const next = new Set(state.profile.excludedUpgrades);
      if (next.has(u.id)) {
        next.delete(u.id);
      } else {
        if (ALL_UPGRADES.length - next.size <= MIN_ENABLED_UPGRADES) {
          toast(`Keep at least ${MIN_ENABLED_UPGRADES} upgrades included`, 'error', 'ban');
          return;
        }
        next.add(u.id);
      }
      updateProfile(state, { excludedUpgrades: [...next] });
      openUpgradeDetail(ctx, u.id, list, onReturn, { ...opts, preserveScroll: true });
    });

    foot.querySelector('#detpick')?.addEventListener('click', () => {
      stopActivePreview();
      onPick?.();
    });

    foot.querySelector('#detback')?.addEventListener('click', () => {
      stopActivePreview();
      if (onReturn) onReturn();
    });
  }

  Object.assign(BZ, { openUpgradeDetail, stopActivePreview });
})();

/* Upgrade detail view with live preview, milestones, and synergies */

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
    getAllMilestones,
    getUpgradePickRate,
    updateProfile,
    startPerkPreview,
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

  function openUpgradeDetail(ctx, upgradeId, orderedList = ALL_UPGRADES, onReturn = null, opts = {}) {
    const { backLabel = 'Back to Upgrades', allowClose = true } = opts;
    const { dialogs, state, sound, toast } = ctx;
    const u = UPGRADE_BY_ID[upgradeId];
    if (!u) return;

    stopActivePreview();

    const list = orderedList?.length ? orderedList : ALL_UPGRADES;
    const idx = list.findIndex((item) => item.id === upgradeId);
    const prevItem = idx > 0 ? list[idx - 1] : null;
    const nextItem = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;

    const excluded = new Set(state.profile.excludedUpgrades);
    const isExcl = excluded.has(u.id);
    const isStarter = (state.profile.starterPerk || 'random') === u.id;
    const st = state.profile.upgradeStats?.[u.id] || { shown: 0, picked: 0 };
    const pickPct = Math.round((getUpgradePickRate ? getUpgradePickRate(state.profile.upgradeStats, u.id) : 0) * 100);

    const milestones = getAllMilestones(u.id);
    const reqIds = UPGRADE_REQUIRES?.[u.id] || [];
    const synIds = (getSynergies?.(u.id) || []).filter((id) => UPGRADE_BY_ID[id]);
    const conIds = (getConflicts?.(u.id) || []).filter((id) => UPGRADE_BY_ID[id]);

    const chipLinks = (ids, cls) => ids.map((id) => {
      const target = UPGRADE_BY_ID[id];
      return `<button type="button" class="chip ${cls}" data-jump="${id}">${escapeHtml(target.name)}</button>`;
    }).join('');

    const catLabel = UPGRADE_CATEGORIES?.find((c) => c.id === u.category)?.label || u.category;

    const bodyHtml = `
      <div class="detailhero">
        <div class="detailnav">
          <button type="button" class="btn ghost sm" id="detprev" ${prevItem ? '' : 'disabled'}>‹ Prev</button>
          <span class="badge ${u.category}">${escapeHtml(catLabel)} · Max Lv ${u.max}</span>
          <button type="button" class="btn ghost sm" id="detnext" ${nextItem ? '' : 'disabled'}>Next ›</button>
        </div>
        <div class="previewframe">
          <canvas id="perkpreviewcanvas" width="220" height="300" aria-label="Live preview of ${escapeHtml(u.name)}"></canvas>
          <span class="previewnote hidden" id="perkpreviewnote">Extra perks turned on for this preview.</span>
        </div>
      </div>

      <p class="detaildesc">${escapeHtml(u.detail)}</p>

      ${milestones.length ? `
        <div class="sectionhead">Level Milestones</div>
        <div class="menulist">
          ${milestones.map((m) => `<div class="menuitem"><span class="menuitemdesc">${escapeHtml(m)}</span></div>`).join('')}
        </div>
      ` : ''}

      <div class="statstrip">
        <span class="statpill">Picked <strong>${st.picked || 0}×</strong></span>
        <span class="statpill">Offered <strong>${st.shown || 0}×</strong></span>
        <span class="statpill">Pick Rate <strong>${pickPct}%</strong></span>
      </div>

      ${reqIds.length ? `<div class="sectionhead">Requires one of</div><div class="chiprow">${chipLinks(reqIds, '')}</div>` : ''}
      ${synIds.length ? `<div class="sectionhead">Synergies (boosted odds)</div><div class="chiprow">${chipLinks(synIds, 'active')}</div>` : ''}
      ${conIds.length ? `<div class="sectionhead">Conflicts (reduced odds)</div><div class="chiprow">${chipLinks(conIds, '')}</div>` : ''}

      <div class="actionbar">
        <button type="button" class="btn ${isStarter ? 'primary' : 'tonal'}" id="detstarter">
          ${iconMarkup('star', 'sm')} ${isStarter ? 'Starter Selected' : 'Set as Starter'}
        </button>
        <button type="button" class="btn ${isExcl ? 'danger' : 'tonal'}" id="dettoggle">
          ${iconMarkup(isExcl ? 'ban' : 'check', 'sm')} ${isExcl ? 'Excluded' : 'Included in Shop'}
        </button>
      </div>
    `;

    const footHtml = `<button type="button" class="btn tonal" id="detback">${iconMarkup('arrowleft', 'sm')} ${escapeHtml(backLabel)}</button>`;

    const { body, foot } = dialogs.open({
      id: 'codexdetail',
      title: u.name,
      subtitle: u.summary,
      size: 'normal',
      allowClose,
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

    body.querySelector('#detprev')?.addEventListener('click', () => {
      if (!prevItem) return;
      sound.uiClick();
      openUpgradeDetail(ctx, prevItem.id, list, onReturn, opts);
    });
    body.querySelector('#detnext')?.addEventListener('click', () => {
      if (!nextItem) return;
      sound.uiClick();
      openUpgradeDetail(ctx, nextItem.id, list, onReturn, opts);
    });

    body.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.uiClick();
        openUpgradeDetail(ctx, btn.dataset.jump, list, onReturn, opts);
      });
    });

    body.querySelector('#detstarter')?.addEventListener('click', () => {
      sound.uiClick();
      const nextId = state.profile.starterPerk === u.id ? 'random' : u.id;
      updateProfile(state, { starterPerk: nextId });
      toast(nextId === 'random' ? 'Starter set to random' : `Starter: ${u.name}`, 'success', 'star');
      openUpgradeDetail(ctx, u.id, list, onReturn, opts);
    });

    body.querySelector('#dettoggle')?.addEventListener('click', () => {
      sound.uiClick();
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
      openUpgradeDetail(ctx, u.id, list, onReturn, opts);
    });

    foot.querySelector('#detback')?.addEventListener('click', () => {
      sound.uiClick();
      stopActivePreview();
      if (onReturn) onReturn();
    });
  }

  Object.assign(BZ, { openUpgradeDetail, stopActivePreview });
})();

/* Settings screen controller */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const {
    THEME_PRESETS,
    DEFAULT_SETTINGS,
    updateSettings,
    exportFullBackup,
    importFullBackup,
    wipeAllData,
    openConfirmDialog,
    iconMarkup,
    buildThemeTab,
    buildGraphicsTab,
    buildControlsTab,
    buildDataTab
  } = BZ;

  const SETTINGS_TABS = [
    { id: 'theme', label: 'Theme', icon: 'palette' },
    { id: 'graphics', label: 'Graphics', icon: 'bolt' },
    { id: 'controls', label: 'Controls & Audio', icon: 'sliders' },
    { id: 'data', label: 'Data', icon: 'download' }
  ];

  function openSettingsDialog(ctx, initialTab = 'theme', restoreScroll = false) {
    const { dialogs, state, toast, actions } = ctx;
    let tab = SETTINGS_TABS.some((t) => t.id === initialTab) ? initialTab : 'theme';
    const savedScrollTop = restoreScroll ? (dialogs.scrollMemo.get('settings') || 0) : 0;

    const tabNav = SETTINGS_TABS.map((t) => `
      <button type="button" class="tabbtn ${tab === t.id ? 'active' : ''}" data-tab="${t.id}">
        ${iconMarkup(t.icon, 'sm')} ${t.label}
      </button>
    `).join('');

    const { body, foot } = dialogs.open({
      id: 'settings',
      title: 'Settings',
      icon: 'settings',
      size: 'normal',
      allowClose: true,
      restoreScroll,
      bodyHtml: `<div class="tabs">${tabNav}</div><div id="setcontent" style="display:flex;flex-direction:column;gap:14px"></div>`,
      footHtml: `<button type="button" class="btn primary" id="setdone">${iconMarkup('check', 'sm')} Done</button>`
    });

    const contentEl = body.querySelector('#setcontent');
    const scroller = dialogs.el.querySelector(':scope > .dlgbody');

    function syncDependent() {
      const cur = state.settings;
      const setDisabled = (id, disabled) => {
        const inp = contentEl.querySelector(`#set_${id}`);
        if (!inp) return;
        inp.disabled = disabled;
        const row = inp.closest('.switchrow');
        if (row) {
          row.classList.toggle('disabled', disabled);
          row.style.opacity = disabled ? '0.5' : '';
          row.style.pointerEvents = disabled ? 'none' : '';
        }
      };
      const audioMuted = Number(cur.masterVolume ?? 75) === 0 || Number(cur.sfxVolume ?? 85) === 0;
      setDisabled('missedTrail', Number(cur.particleDensity ?? 100) === 0);
      setDisabled('boldCallouts', !cur.comboPopups);
      setDisabled('comboPitch', audioMuted);
    }

    function bindTabContent() {
      contentEl.querySelectorAll('[data-preset]').forEach((b) => {
        b.addEventListener('click', () => {
          const preset = THEME_PRESETS.find((t) => t.id === b.dataset.preset);
          if (!preset) return;
          updateSettings(state, {
            themeId: preset.id,
            customHue: preset.hue,
            customChroma: Math.round(preset.chroma * 100),
            surfaceMode: preset.surface,
            shapeStyle: preset.shape
          });
          if (BZ.recordMetaEvent) {
            BZ.queueUnlockToasts?.(ctx, BZ.recordMetaEvent(state, 'themeTried', preset.id));
          }
          renderContent(true);
        });
      });

      contentEl.querySelectorAll('[data-chip-key]').forEach((b) => {
        b.addEventListener('click', () => {
          updateSettings(state, { [b.dataset.chipKey]: b.dataset.chipVal });
          renderContent(true);
        });
      });

      contentEl.querySelectorAll('input.m3switch').forEach((inp) => {
        inp.addEventListener('change', () => {
          updateSettings(state, { [inp.dataset.key]: inp.checked });
          syncDependent();
        });
      });

      contentEl.querySelectorAll('input.m3slider').forEach((inp) => {
        inp.addEventListener('input', () => {
          const val = Number(inp.value);
          const key = inp.dataset.key;
          const badge = contentEl.querySelector(`#val_${key}`);
          if (key === 'targetFps') {
            const maxFps = Math.max(20, Math.round(Number(inp.max) || Number(inp.dataset.maxFps) || ctx.loop?.detectedFps || 60));
            const storedVal = val >= maxFps ? 0 : val;
            if (badge) badge.textContent = storedVal === 0 ? `${maxFps} FPS (Max)` : `${val} FPS`;
            updateSettings(state, { targetFps: storedVal });
            return;
          }
          if (badge) badge.textContent = `${val}${inp.dataset.unit || ''}`;
          const patch = { [key]: val };
          if (key === 'customHue' || key === 'customChroma') patch.themeId = 'custom';
          updateSettings(state, patch);
          syncDependent();
        });
      });

      contentEl.querySelector('#setautoplaydemo')?.addEventListener('click', () => {
        actions.startAutoplayDemo?.();
      });
      contentEl.querySelector('#setstresstest')?.addEventListener('click', () => {
        actions.startStressTest?.();
      });

      contentEl.querySelector('#setupdate')?.addEventListener('click', async (ev) => {
        if (BZ.isPwaUpdateReady?.()) {
          actions.applyUpdate?.(true);
          return;
        }
        const btn = ev.currentTarget;
        const titleEl = btn.querySelector('.menuitemtitle');
        btn.disabled = true;
        if (titleEl) titleEl.textContent = 'Checking...';
        const status = await BZ.checkForPwaUpdate?.();
        btn.disabled = false;
        if (status === 'ready') {
          toast('Update ready. Tap Reload to apply.', 'success', 'restart');
          renderContent(true);
        } else if (status === 'downloading') {
          if (titleEl) titleEl.textContent = 'Downloading update...';
          toast('Downloading update...', 'info', 'download');
          const off = BZ.onPwaUpdateReady?.(() => {
            off?.();
            if (dialogs.isOpen() && contentEl.isConnected && tab === 'data') renderContent(true);
          });
        } else if (status === 'uptodate') {
          if (titleEl) titleEl.textContent = 'Check for Updates';
          toast('You have the latest version', 'success', 'check');
        } else if (status === 'offline') {
          if (titleEl) titleEl.textContent = 'Check for Updates';
          toast('Offline. Connect to check for updates.', 'error', 'ban');
        } else {
          if (titleEl) titleEl.textContent = 'Check for Updates';
          toast('Updates are unavailable here', 'info', 'info');
        }
      });

      contentEl.querySelector('#setexport')?.addEventListener('click', () => {
        const json = exportFullBackup(state.settings, state.profile, state.customLevels);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'breakoutzero-backup.json';
        a.click();
        URL.revokeObjectURL(url);
        toast('Backup JSON downloaded', 'success', 'download');
      });

      const fileInput = contentEl.querySelector('#setfileinput');
      contentEl.querySelector('#setimport')?.addEventListener('click', () => {
        fileInput?.click();
      });
      fileInput?.addEventListener('change', async () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        try {
          const txt = await file.text();
          importFullBackup(txt);
          toast('Backup restored, reloading...', 'success', 'check');
          setTimeout(() => window.location.reload(), 650);
        } catch (err) {
          toast(err.message || 'Invalid backup file', 'error', 'ban');
        }
      });

      contentEl.querySelector('#setdefaults')?.addEventListener('click', () => {
        updateSettings(state, { ...DEFAULT_SETTINGS });
        toast('Default settings restored', 'success', 'restart');
        renderContent(true);
      });

      contentEl.querySelector('#setwipe')?.addEventListener('click', async () => {
        const ok = await openConfirmDialog(dialogs, {
          title: 'Erase All Data?',
          message: 'This will permanently delete your Breakout Zero high scores, run history, custom levels, and saved settings.',
          confirmLabel: 'Erase Everything',
          cancelLabel: 'Keep Data',
          danger: true
        });
        if (!ok) {
          openSettingsDialog(ctx, tab, true);
          return;
        }
        wipeAllData();
        window.location.reload();
      });
    }

    function renderContent(preserveScroll = false, scrollOverride = null) {
      const prevTop = scrollOverride !== null ? scrollOverride : (preserveScroll && scroller ? scroller.scrollTop : 0);
      const s = state.settings;
      contentEl.innerHTML = tab === 'theme'
        ? buildThemeTab(s)
        : tab === 'graphics'
          ? buildGraphicsTab(s, ctx.loop?.detectedFps || 60)
          : tab === 'controls'
            ? buildControlsTab(s)
            : buildDataTab(Boolean(BZ.isPwaUpdateReady?.()));
      bindTabContent();
      if (scroller && scroller.scrollTop !== prevTop) {
        scroller.scrollTop = prevTop;
      }
      if (tab === 'graphics' && !preserveScroll && scrollOverride === null) ctx.loop?.reprobe?.();
    }

    body.querySelectorAll('[data-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        if (tab === b.dataset.tab) return;
        tab = b.dataset.tab;
        body.querySelectorAll('[data-tab]').forEach((btn) => {
          btn.classList.toggle('active', btn.dataset.tab === tab);
        });
        renderContent(false);
      });
    });

    foot.querySelector('#setdone')?.addEventListener('click', () => {
      actions.openMenu();
    });

    renderContent(restoreScroll, restoreScroll ? savedScrollTop : null);
  }

  Object.assign(BZ, { openSettingsDialog });
})();

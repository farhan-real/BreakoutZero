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

  function openSettingsDialog(ctx) {
    const { dialogs, state, sound, toast, actions } = ctx;
    let tab = 'theme';

    function render(preserveScroll = false) {
      const s = state.settings;
      const tabs = [
        { id: 'theme', label: 'Theme', icon: 'palette' },
        { id: 'graphics', label: 'Graphics', icon: 'bolt' },
        { id: 'controls', label: 'Controls & Audio', icon: 'sliders' },
        { id: 'data', label: 'Data', icon: 'download' }
      ];

      const tabNav = tabs.map((t) => `
        <button type="button" class="tabbtn ${tab === t.id ? 'active' : ''}" data-tab="${t.id}">
          ${iconMarkup(t.icon, 'sm')} ${t.label}
        </button>
      `).join('');

      const content = tab === 'theme'
        ? buildThemeTab(s)
        : tab === 'graphics'
          ? buildGraphicsTab(s, ctx.loop?.detectedFps || 60)
          : tab === 'controls'
            ? buildControlsTab(s)
            : buildDataTab();

      const bodyHtml = `<div class="tabs">${tabNav}</div>${content}`;
      const footHtml = `<button type="button" class="btn primary" id="setdone">${iconMarkup('check', 'sm')} Done</button>`;

      const { body, foot } = dialogs.open({
        title: 'Settings',
        icon: 'settings',
        size: 'normal',
        allowClose: true,
        preserveScroll,
        bodyHtml,
        footHtml
      });

      body.querySelectorAll('[data-tab]').forEach((b) => {
        b.addEventListener('click', () => { sound.uiClick(); tab = b.dataset.tab; render(); });
      });

      body.querySelectorAll('[data-preset]').forEach((b) => {
        b.addEventListener('click', () => {
          sound.uiClick();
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
          render(true);
        });
      });

      body.querySelectorAll('[data-chip-key]').forEach((b) => {
        b.addEventListener('click', () => {
          sound.uiClick();
          updateSettings(state, { [b.dataset.chipKey]: b.dataset.chipVal });
          render(true);
        });
      });

      const syncDependent = () => {
        const cur = state.settings;
        const setDisabled = (id, disabled) => {
          const inp = body.querySelector(`#set_${id}`);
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
        setDisabled('uiSounds', audioMuted);
        setDisabled('comboPitch', audioMuted);
      };

      body.querySelectorAll('input.m3switch').forEach((inp) => {
        inp.addEventListener('change', () => {
          sound.uiClick();
          updateSettings(state, { [inp.dataset.key]: inp.checked });
          syncDependent();
        });
      });

      body.querySelectorAll('input.m3slider').forEach((inp) => {
        inp.addEventListener('input', () => {
          const val = Number(inp.value);
          const key = inp.dataset.key;
          const badge = body.querySelector(`#val_${key}`);
          if (key === 'targetFps') {
            const maxFps = Number(inp.dataset.maxFps) || ctx.loop?.detectedFps || 60;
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

      /* Graphics diagnostics */
      body.querySelector('#setautoplaydemo')?.addEventListener('click', () => {
        sound.uiClick();
        actions.startAutoplayDemo?.();
      });
      body.querySelector('#setstresstest')?.addEventListener('click', () => {
        sound.uiClick();
        actions.startStressTest?.();
      });

      /* Data tab handlers */
      body.querySelector('#setexport')?.addEventListener('click', () => {
        sound.uiClick();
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

      const fileInput = body.querySelector('#setfileinput');
      body.querySelector('#setimport')?.addEventListener('click', () => {
        sound.uiClick();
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

      body.querySelector('#setdefaults')?.addEventListener('click', () => {
        sound.uiClick();
        updateSettings(state, { ...DEFAULT_SETTINGS });
        toast('Default settings restored', 'success', 'restart');
        render();
      });

      body.querySelector('#setwipe')?.addEventListener('click', async () => {
        sound.uiClick();
        const ok = await openConfirmDialog(dialogs, {
          title: 'Erase All Data?',
          message: 'This will permanently delete your Breakout Zero high scores, run history, custom levels, and saved settings.',
          confirmLabel: 'Erase Everything',
          cancelLabel: 'Keep Data',
          danger: true
        });
        if (!ok) {
          openSettingsDialog(ctx);
          return;
        }
        wipeAllData();
        window.location.reload();
      });

      foot.querySelector('#setdone')?.addEventListener('click', () => {
        sound.uiClick();
        dialogs.close();
        if (!state.run) actions.openMenu();
      });
    }

    render();
  }

  Object.assign(BZ, { openSettingsDialog });
})();

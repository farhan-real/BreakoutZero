/* Settings tab HTML templates */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { THEME_PRESETS, iconMarkup, escapeHtml } = BZ;

  function switchHtml(id, title, desc, checked, disabled = false) {
    return `
      <label class="switchrow${disabled ? ' disabled' : ''}" for="set_${id}" style="${disabled ? 'opacity:0.5;pointer-events:none' : ''}">
        <span class="switchinfo">
          <span class="switchtitle">${escapeHtml(title)}</span>
          <span class="switchdesc">${escapeHtml(desc)}</span>
        </span>
        <input class="m3switch" type="checkbox" role="switch" switch id="set_${id}" data-key="${id}" ${checked ? 'checked' : ''} ${disabled ? 'disabled' : ''}>
      </label>
    `;
  }

  function sliderHtml(id, title, val, min, max, step, unit = '', extraClass = '') {
    return `
      <div class="sliderblock">
        <div class="sliderhead">
          <label class="switchtitle" for="set_${id}">${escapeHtml(title)}</label>
          <span class="badge primary tabular" id="val_${id}">${val}${unit}</span>
        </div>
        <input class="m3slider ${extraClass}" type="range" id="set_${id}" data-key="${id}" data-unit="${unit}"
          min="${min}" max="${max}" step="${step}" value="${val}">
      </div>
    `;
  }

  function chipGroupHtml(key, title, options, current) {
    return `
      <div class="sliderblock">
        <div class="switchtitle">${escapeHtml(title)}</div>
        <div class="chiprow">
          ${options.map((o) => `
            <button type="button" class="chip ${current === o.v ? 'active' : ''}" data-chip-key="${key}" data-chip-val="${o.v}">
              ${escapeHtml(o.l)}
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  function buildThemeTab(s) {
    const presets = THEME_PRESETS.map((t) => `
      <button type="button" class="themecard ${s.themeId === t.id ? 'active' : ''}" data-preset="${t.id}">
        <span class="cardtitle">${escapeHtml(t.name)}</span>
        <span class="swatches">
          ${t.swatches.map((hex) => `<span class="swatchdot" style="background:${hex}"></span>`).join('')}
        </span>
      </button>
    `).join('');

    return `
      <div class="sectionhead">Themes</div>
      <div class="themegrid">${presets}</div>
      <div class="sectionhead">Colors and Shape</div>
      <div class="settingslist">
        ${sliderHtml('customHue', 'Accent Hue', s.customHue, 0, 359, 1, ' deg', 'huebar')}
        ${sliderHtml('customChroma', 'Accent Strength', s.customChroma, 0, 22, 1, '')}
        ${chipGroupHtml('surfaceMode', 'Background', [
          { v: 'amoled', l: 'AMOLED Black' },
          { v: 'dark', l: 'Dark' },
          { v: 'light', l: 'Light' }
        ], s.surfaceMode)}
        ${chipGroupHtml('shapeStyle', 'Corner Radius', [
          { v: 'sharp', l: 'Sharp' },
          { v: 'balanced', l: 'Medium' },
          { v: 'expressive', l: 'Round' },
          { v: 'pill', l: 'Extra Round' }
        ], s.shapeStyle)}
        ${chipGroupHtml('brickStyle', 'Brick Style', [
          { v: 'solid', l: 'Solid' },
          { v: 'rounded', l: 'Rounded' },
          { v: 'outlined', l: 'Outlined' }
        ], s.brickStyle)}
        ${chipGroupHtml('motionMode', 'UI Motion', [
          { v: 'reduced', l: 'Reduced' },
          { v: 'standard', l: 'Standard' },
          { v: 'bouncy', l: 'Springy' }
        ], s.motionMode)}
        ${switchHtml('highContrast', 'High contrast borders', 'Draw stronger outlines on panels and buttons.', s.highContrast)}
        ${switchHtml('colorfulCoins', 'Brick-colored coins', 'Coins match the color of the brick that dropped them.', s.colorfulCoins)}
      </div>
    `;
  }

  function formatFpsSlider(targetFps, detectedFps = 60) {
    const maxFps = Math.max(20, Math.round(detectedFps || 60));
    const rawTarget = Number(targetFps) || 0;
    const curFps = rawTarget <= 0 || rawTarget >= maxFps ? maxFps : Math.max(20, Math.round(rawTarget));
    return {
      maxFps,
      curFps,
      badge: curFps >= maxFps ? `${maxFps} FPS (Max)` : `${curFps} FPS`,
      desc: `Top value matches your detected display rate (${maxFps} Hz). Sleeps between frames once reached to save battery.`
    };
  }

  function buildGraphicsTab(s, detectedFps = 60) {
    const fps = formatFpsSlider(s.targetFps, detectedFps);
    return `
      <div class="settingslist">
        ${switchHtml('cleanVisuals', 'Clean visuals', 'Turn off the static glitch effect.', Boolean(s.cleanVisuals))}
        ${chipGroupHtml('resolutionScale', 'Render Resolution', [
          { v: 'auto', l: 'Auto' },
          { v: '1x', l: '1x' },
          { v: '1.5x', l: '1.5x' },
          { v: '2x', l: '2x' },
          { v: 'max', l: 'Native Max' }
        ], s.resolutionScale)}
        <div class="sliderblock">
          <div class="sliderhead">
            <label class="switchtitle" for="set_targetFps">Target frame rate</label>
            <span class="badge primary tabular" id="val_targetFps">${fps.badge}</span>
          </div>
          <input class="m3slider" type="range" id="set_targetFps" data-key="targetFps" data-unit=" FPS"
            data-max-fps="${fps.maxFps}" min="20" max="${fps.maxFps}" step="1" value="${fps.curFps}">
          <span class="switchdesc" id="desc_targetFps">${fps.desc}</span>
        </div>
        ${sliderHtml('particleDensity', 'Particles', s.particleDensity, 0, 150, 10, '%')}
        ${sliderHtml('maxVisibleCoins', 'Max coins on screen', s.maxVisibleCoins, 80, 1600, 40, '')}
        ${sliderHtml('screenShake', 'Screen shake', s.screenShake, 0, 150, 5, '%')}
        ${switchHtml('comboPopups', 'Floating combo text', 'Show combo numbers and resets on the playfield.', s.comboPopups)}
        ${switchHtml('boldCallouts', 'Bold callout text', 'Draw thicker outlines around floating text.', s.boldCallouts !== false, !s.comboPopups)}
        ${switchHtml('missedTrail', 'Missed shot trails', 'Show a red line when a shot misses all bricks.', s.missedTrail, Number(s.particleDensity ?? 100) === 0)}
        ${switchHtml('paddleRails', 'Paddle guide lines', 'Show vertical lines above the paddle when needed.', s.paddleRails)}
        ${switchHtml('showFps', 'FPS counter', 'Show frame rate next to the score.', s.showFps)}
        ${switchHtml('showStats', 'Live stats', 'Show coin catch rate, time, and misses next to the score.', s.showStats)}
        ${switchHtml('shortNumbers', 'Shorten large numbers', 'Display large scores like 12.5k or 4.2M.', s.shortNumbers)}
      </div>
      <div class="sectionhead">Diagnostics</div>
      <div class="menulist">
        <button type="button" class="menuitem" id="setautoplaydemo">
          <span class="cardicon">${iconMarkup('bot', 'sm')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">Random Autoplay Demo</span>
            <span class="menuitemdesc">Watch the bot play a random stage with 10 random upgrades.</span>
          </span>
        </button>
        <button type="button" class="menuitem" id="setstresstest">
          <span class="cardicon pierce">${iconMarkup('bolt', 'sm')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">Run Stress Test</span>
            <span class="menuitemdesc">Run an auto-played test level with lots of coins and live timing bars.</span>
          </span>
        </button>
      </div>
    `;
  }

  function buildControlsTab(s) {
    return `
      <div class="settingslist">
        ${chipGroupHtml('touchMode', 'Touch steering (swipe anywhere)', [
          { v: 'direct', l: 'Direct' },
          { v: 'relative', l: 'Relative Swipe' }
        ], s.touchMode || 'direct')}
        ${switchHtml('pauseOnTouchLift', 'Pause when finger lifts', 'Pause the game when your finger is not on the screen.', s.pauseOnTouchLift !== false)}
        ${switchHtml('extraBottomSpace', 'Extra bottom space', 'Leave extra space below the paddle.', s.extraBottomSpace !== false)}
        ${sliderHtml('paddleSmoothness', 'Paddle smoothing', s.paddleSmoothness, 0, 80, 5, '%')}
        ${sliderHtml('mouseSensitivity', 'Pointer lock speed', s.mouseSensitivity, 40, 200, 10, '%')}
        ${switchHtml('pointerLock', 'Mouse pointer lock', 'Lock the cursor while playing on desktop.', s.pointerLock)}
        ${switchHtml('delayedStart', 'Delayed start', 'Wait 3 seconds before launching the ball.', s.delayedStart)}
        ${switchHtml('pauseDelay', 'Random pause delay', 'Wait a random 10 to 500 ms before manual pauses.', s.pauseDelay !== false)}
        ${switchHtml('haptics', 'Vibration feedback', 'Short haptics on hits when supported.', s.haptics)}
        ${switchHtml('autosave', 'Autosave', 'Save run progress between levels.', s.autosave)}
        ${switchHtml('confirmPrompts', 'Confirm before leaving', 'Ask before discarding a run in the shop or starting a new run.', s.confirmPrompts !== false)}
        ${switchHtml('sortShopByPickRate', 'Sort shop by favorites', 'Show your most-picked upgrades at the top of the draft.', s.sortShopByPickRate !== false)}
        ${chipGroupHtml('favoriteBoost', 'Favorite boost', [
          { v: 'off', l: 'Off' },
          { v: 'small', l: 'Small' },
          { v: 'big', l: 'Big' }
        ], s.favoriteBoost || 'small')}
        ${switchHtml('autoPlay', 'Auto-play', 'Let the computer move the paddle.', s.autoPlay)}
      </div>
      <div class="sectionhead">Audio</div>
      <div class="settingslist">
        ${sliderHtml('masterVolume', 'Master volume', s.masterVolume, 0, 100, 5, '%')}
        ${sliderHtml('sfxVolume', 'Sound effects', s.sfxVolume, 0, 100, 5, '%')}
        ${switchHtml('comboPitch', 'Combo pitch climb', 'Raise hit note pitch as your combo grows.', s.comboPitch, Number(s.masterVolume ?? 75) === 0 || Number(s.sfxVolume ?? 85) === 0)}
      </div>
    `;
  }

  function buildDataTab(updateReady = false) {
    return `
      <div class="menulist">
        <button type="button" class="menuitem" id="setupdate">
          <span class="cardicon">${iconMarkup('restart')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">${updateReady ? 'Reload to Update' : 'Check for Updates'}</span>
            <span class="menuitemdesc">${updateReady ? 'A new version is downloaded. Tap to reload now.' : 'Check if a newer version of the game is available.'}</span>
          </span>
        </button>
        <button type="button" class="menuitem" id="setexport">
          <span class="cardicon">${iconMarkup('download')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">Export Save File</span>
            <span class="menuitemdesc">Download settings, custom levels, and run history as JSON.</span>
          </span>
        </button>
        <button type="button" class="menuitem" id="setimport">
          <span class="cardicon">${iconMarkup('upload')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">Import Save File</span>
            <span class="menuitemdesc">Load a saved JSON backup file.</span>
          </span>
        </button>
        <input type="file" id="setfileinput" accept="application/json,.json" class="hidden">
        <button type="button" class="menuitem" id="setdefaults">
          <span class="cardicon">${iconMarkup('restart')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">Reset Settings</span>
            <span class="menuitemdesc">Restore visual and control settings to defaults.</span>
          </span>
        </button>
        <button type="button" class="menuitem" id="setwipe">
          <span class="cardicon pierce">${iconMarkup('trash')}</span>
          <span class="menuitembody">
            <span class="menuitemtitle">Erase All Data</span>
            <span class="menuitemdesc">Clear high scores, custom levels, and saved settings.</span>
          </span>
        </button>
      </div>
    `;
  }

  Object.assign(BZ, { formatFpsSlider, buildThemeTab, buildGraphicsTab, buildControlsTab, buildDataTab });
})();

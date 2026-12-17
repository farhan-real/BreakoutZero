/* Settings tab templates in plain human wording */

import { THEME_PRESETS } from '../data/themes.js';
import { iconMarkup, escapeHtml } from '../engine/format.js';

function switchHtml(id, title, desc, checked) {
  return `
    <label class="switchrow" for="set_${id}">
      <span class="switchinfo">
        <span class="switchtitle">${escapeHtml(title)}</span>
        <span class="switchdesc">${escapeHtml(desc)}</span>
      </span>
      <input class="m3switch" type="checkbox" id="set_${id}" data-key="${id}" ${checked ? 'checked' : ''}>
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

export function buildThemeTab(s) {
  const presets = THEME_PRESETS.map((t) => `
    <button type="button" class="themecard ${s.themeId === t.id ? 'active' : ''}" data-preset="${t.id}">
      <div class="swatches">
        ${t.swatches.map((hex) => `<span class="swatchdot" style="background:${hex}"></span>`).join('')}
      </div>
      <div class="cardtitle">${escapeHtml(t.name)}</div>
    </button>
  `).join('');

  return `
    <div class="sectionhead">Themes</div>
    <div class="themegrid">${presets}</div>
    <div class="sectionhead">Colors and Shape</div>
    <div class="settingsgrid">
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
        { v: 'expressive', l: 'Expressive' },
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
      ${switchHtml('highContrast', 'High contrast borders', 'Draw clearer outlines on panels and controls.', s.highContrast)}
      ${switchHtml('colorfulCoins', 'Brick-colored coins', 'Coins match the color of the brick that dropped them.', s.colorfulCoins)}
    </div>
  `;
}

export function buildGraphicsTab(s) {
  return `
    <div class="settingsgrid">
      ${chipGroupHtml('resolutionScale', 'Render Resolution', [
        { v: 'auto', l: 'Auto' },
        { v: '1x', l: '1x' },
        { v: '1.5x', l: '1.5x' },
        { v: '2x', l: '2x' },
        { v: 'max', l: 'Native Max' }
      ], s.resolutionScale)}
      ${sliderHtml('particleDensity', 'Particles', s.particleDensity, 0, 150, 10, '%')}
      ${sliderHtml('maxVisibleCoins', 'Max coins on screen', s.maxVisibleCoins, 80, 1600, 40, '')}
      ${sliderHtml('screenShake', 'Screen shake', s.screenShake, 0, 150, 5, '%')}
      ${switchHtml('comboPopups', 'Floating combo text', 'Show combo increases and resets on the field.', s.comboPopups)}
      ${switchHtml('missedTrail', 'Missed shot trails', 'Show a red line when a shot misses all bricks.', s.missedTrail)}
      ${switchHtml('paddleRails', 'Paddle guide lines', 'Show vertical lines above the paddle when needed.', s.paddleRails)}
      ${switchHtml('showFps', 'FPS counter', 'Show frame rate and frame time on screen.', s.showFps)}
      ${switchHtml('showStats', 'Live medal stats', 'Show time, coin catch rate, and misses.', s.showStats)}
      ${switchHtml('shortNumbers', 'Shorten large numbers', 'Display large scores like 12.5k or 4.2M.', s.shortNumbers)}
    </div>
  `;
}

export function buildControlsTab(s) {
  return `
    <div class="settingsgrid">
      ${chipGroupHtml('touchZone', 'Bottom touch area', [
        { v: 'auto', l: 'Auto Portrait' },
        { v: 'always', l: 'Always On' },
        { v: 'off', l: 'Off' }
      ], s.touchZone)}
      ${sliderHtml('touchZoneHeight', 'Touch area height', s.touchZoneHeight, 64, 150, 4, 'px')}
      ${sliderHtml('paddleSmoothness', 'Paddle smoothing', s.paddleSmoothness, 0, 80, 5, '%')}
      ${sliderHtml('mouseSensitivity', 'Pointer lock speed', s.mouseSensitivity, 40, 200, 10, '%')}
      ${switchHtml('pointerLock', 'Mouse pointer lock', 'Lock the cursor while playing on desktop.', s.pointerLock)}
      ${switchHtml('delayedStart', 'Delayed start', 'Wait 3 seconds before launching the ball.', s.delayedStart)}
      ${switchHtml('haptics', 'Vibration feedback', 'Short haptics on hits when supported.', s.haptics)}
      ${switchHtml('autosave', 'Autosave', 'Save run progress between levels.', s.autosave)}
      ${switchHtml('autoPlay', 'Auto-play', 'Let the computer move the paddle.', s.autoPlay)}
    </div>
    <div class="sectionhead">Audio</div>
    <div class="settingsgrid">
      ${sliderHtml('masterVolume', 'Master volume', s.masterVolume, 0, 100, 5, '%')}
      ${sliderHtml('sfxVolume', 'Sound effects', s.sfxVolume, 0, 100, 5, '%')}
      ${switchHtml('comboPitch', 'Combo pitch climb', 'Raise hit note pitch as your combo grows.', s.comboPitch)}
      ${switchHtml('uiSounds', 'Menu clicks', 'Play a quiet click on menu buttons.', s.uiSounds)}
    </div>
  `;
}

export function buildDataTab() {
  return `
    <div class="card">
      <div class="cardtitle">Save Data Backup</div>
      <div class="cardsub">Export or import your settings, exclusions, custom levels, and run history as JSON.</div>
      <div class="btngroup">
        <button type="button" class="btn tonal" id="setexport">${iconMarkup('download', 'sm')} Export JSON</button>
        <button type="button" class="btn tonal" id="setimport">${iconMarkup('upload', 'sm')} Import JSON</button>
        <input type="file" id="setfileinput" accept="application/json,.json" class="hidden">
      </div>
    </div>
    <div class="card">
      <div class="cardtitle">Reset</div>
      <div class="cardsub">Restore default settings or erase all saved progress.</div>
      <div class="btngroup">
        <button type="button" class="btn ghost" id="setdefaults">${iconMarkup('restart', 'sm')} Reset Settings</button>
        <button type="button" class="btn danger" id="setwipe">${iconMarkup('trash', 'sm')} Erase All Data</button>
      </div>
    </div>
  `;
}

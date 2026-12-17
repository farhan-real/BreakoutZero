/* Tab HTML builders for the customizable Material 3 Expressive settings dialog */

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
    <div class="sectionhead">Material 3 Expressive Presets</div>
    <div class="themegrid">${presets}</div>
    <div class="sectionhead">Dynamic Seed & Shape</div>
    <div class="settingsgrid">
      ${sliderHtml('customHue', 'Seed Hue', s.customHue, 0, 359, 1, ' deg', 'huebar')}
      ${sliderHtml('customChroma', 'Color Vibrance (Chroma)', s.customChroma, 0, 26, 1, '')}
      ${chipGroupHtml('surfaceMode', 'Surface Mode', [
        { v: 'amoled', l: 'AMOLED Black' },
        { v: 'dark', l: 'Tonal Dark' },
        { v: 'light', l: 'Daylight' }
      ], s.surfaceMode)}
      ${chipGroupHtml('shapeStyle', 'Corner Expressiveness', [
        { v: 'sharp', l: 'Sharp' },
        { v: 'balanced', l: 'Balanced' },
        { v: 'expressive', l: 'Expressive' },
        { v: 'pill', l: 'Pill' }
      ], s.shapeStyle)}
      ${chipGroupHtml('brickStyle', 'Brick Finish', [
        { v: 'bevel', l: 'Beveled M3' },
        { v: 'tonal', l: 'Flat Tonal' },
        { v: 'glass', l: 'Glass Gem' },
        { v: 'neon', l: 'Outline Frame' }
      ], s.brickStyle)}
      ${chipGroupHtml('motionMode', 'UI Motion', [
        { v: 'reduced', l: 'Reduced' },
        { v: 'standard', l: 'Standard' },
        { v: 'bouncy', l: 'Springy' }
      ], s.motionMode)}
      ${switchHtml('highContrast', 'High Contrast Outlines', 'Stronger borders on cards and controls.', s.highContrast)}
      ${switchHtml('colorfulCoins', 'Brick-Colored Coins', 'Coins inherit the hue of the brick they drop from.', s.colorfulCoins)}
    </div>
  `;
}

export function buildGraphicsTab(s) {
  return `
    <div class="settingsgrid">
      ${chipGroupHtml('graphicsPreset', 'Performance Preset', [
        { v: 'ultra', l: 'Ultra Visuals' },
        { v: 'balanced', l: 'Balanced' },
        { v: 'performance', l: '240fps Max' }
      ], s.graphicsPreset)}
      ${chipGroupHtml('resolutionScale', 'HiDPI Resolution Scale', [
        { v: 'auto', l: 'Auto (1440p)' },
        { v: '1x', l: '1x Fast' },
        { v: '1.5x', l: '1.5x' },
        { v: '2x', l: '2x Sharp' },
        { v: 'max', l: 'Native Max' }
      ], s.resolutionScale)}
      ${sliderHtml('particleDensity', 'Particle Density', s.particleDensity, 0, 150, 10, '%')}
      ${sliderHtml('maxVisibleCoins', 'Max Visible Coins (Cosmetic)', s.maxVisibleCoins, 80, 1600, 40, '')}
      ${sliderHtml('screenShake', 'Screen Shake Intensity', s.screenShake, 0, 150, 5, '%')}
      ${switchHtml('dynamicGlow', 'Ambient Glow Lightmap', 'GPU-upscaled real-time glow behind bricks and balls.', s.dynamicGlow)}
      ${switchHtml('comboPopups', 'Floating Combo Text', 'Show +combo and reset popups on the arena.', s.comboPopups)}
      ${switchHtml('missedTrail', 'Missed Shot Trails', 'Highlight empty volleys with a subtle red path.', s.missedTrail)}
      ${switchHtml('paddleRails', 'Paddle Vertical Rails', 'Guide lines when column perks are active.', s.paddleRails)}
      ${switchHtml('showFps', 'Live FPS & Frame Time', 'Show uncapped frame rate and ms timing.', s.showFps)}
      ${switchHtml('showStats', 'Live Medal Telemetry', 'Display Time, Catch%, and Misses on screen.', s.showStats)}
      ${switchHtml('shortNumbers', 'Shorten Large Scores', 'Format large numbers like 12.5k or 4.2M.', s.shortNumbers)}
    </div>
  `;
}

export function buildControlsTab(s) {
  return `
    <div class="settingsgrid">
      ${chipGroupHtml('touchZone', 'Mobile Touch Thumb-Zone', [
        { v: 'auto', l: 'Auto Portrait' },
        { v: 'always', l: 'Always On' },
        { v: 'off', l: 'Hidden' }
      ], s.touchZone)}
      ${sliderHtml('touchZoneHeight', 'Thumb-Zone Height', s.touchZoneHeight, 64, 150, 4, 'px')}
      ${sliderHtml('paddleSmoothness', 'Paddle Smoothing', s.paddleSmoothness, 0, 80, 5, '%')}
      ${sliderHtml('mouseSensitivity', 'Pointer Lock Sensitivity', s.mouseSensitivity, 40, 200, 10, '%')}
      ${switchHtml('pointerLock', 'Mouse Pointer Lock', 'Lock desktop cursor while playing for pure horizontal control.', s.pointerLock)}
      ${switchHtml('delayedStart', '3s Delayed Launch', 'Automatic 3 second countdown at stage start.', s.delayedStart)}
      ${switchHtml('haptics', 'Touch Haptics', 'Subtle vibration feedback on Android devices.', s.haptics)}
      ${switchHtml('autosave', 'Auto-Save Runs', 'Save progress between every stage automatically.', s.autosave)}
      ${switchHtml('autoPlay', 'Auto-Play Bot Mode', 'Let the built-in bot drive the paddle for testing.', s.autoPlay)}
    </div>
    <div class="sectionhead">Procedural Web Audio</div>
    <div class="settingsgrid">
      ${sliderHtml('masterVolume', 'Master Volume', s.masterVolume, 0, 100, 5, '%')}
      ${sliderHtml('sfxVolume', 'Game SFX Volume', s.sfxVolume, 0, 100, 5, '%')}
      ${switchHtml('comboPitch', 'Combo Pitch Scale', 'Climb musical scale harmonics as combo grows.', s.comboPitch)}
      ${switchHtml('uiSounds', 'Interface Clicks', 'Subtle audio confirmation on menu actions.', s.uiSounds)}
    </div>
  `;
}

export function buildDataTab() {
  return `
    <div class="card">
      <div class="cardtitle">Backup & Restore Full Profile</div>
      <div class="cardsub">Export settings, exclusions, custom levels, and run history as readable JSON.</div>
      <div class="btngroup">
        <button type="button" class="btn tonal" id="setexport">${iconMarkup('download', 'sm')} Download Backup JSON</button>
        <button type="button" class="btn tonal" id="setimport">${iconMarkup('upload', 'sm')} Import Backup JSON</button>
        <input type="file" id="setfileinput" accept="application/json,.json" class="hidden">
      </div>
    </div>
    <div class="card">
      <div class="cardtitle">Reset Settings or Wipe Profile</div>
      <div class="cardsub">Restore default Material 3 settings or clear all saved records completely.</div>
      <div class="btngroup">
        <button type="button" class="btn ghost" id="setdefaults">${iconMarkup('restart', 'sm')} Restore Default Settings</button>
        <button type="button" class="btn danger" id="setwipe">${iconMarkup('trash', 'sm')} Erase All Local Data</button>
      </div>
    </div>
  `;
}

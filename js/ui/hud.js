/* Zero-thrashing throttled HUD updater for score, combo, medals, and FPS */

import { MEDAL_RULES } from '../data/constants.js';
import { UPGRADE_BY_ID } from '../data/upgrades.js';
import { formatScore, iconMarkup } from '../engine/format.js';
import { getTotalLevels } from '../sim/run.js';

export class HudController {
  constructor(dom) {
    this.dom = dom;
    this.lastScore = -1;
    this.lastCombo = -1;
    this.lastLevelKey = '';
    this.lastTeleMs = 0;
    this.lastPerkKey = '';
  }

  syncTouchZone(settings) {
    const tz = this.dom.touchZone;
    if (!tz) return;
    const mode = settings.touchZone || 'auto';
    if (mode === 'off') {
      tz.classList.add('off');
    } else if (mode === 'always') {
      tz.classList.remove('off');
    } else {
      const coarse = window.matchMedia('(pointer: coarse)').matches;
      const portrait = window.innerHeight > window.innerWidth;
      const narrow = window.innerWidth <= 640;
      tz.classList.toggle('off', !((coarse || narrow) && portrait));
    }
  }

  update(run, settings, loop, nowMs) {
    if (!run) return;

    /* Score pill */
    if (run.score !== this.lastScore) {
      this.lastScore = run.score;
      this.dom.hudScoreVal.textContent = formatScore(run.score, settings.shortNumbers);
      this.dom.btnScore.classList.remove('scorekick');
      void this.dom.btnScore.offsetWidth;
      this.dom.btnScore.classList.add('scorekick');
    }

    /* Combo pill */
    if (run.combo !== this.lastCombo) {
      this.lastCombo = run.combo;
      this.dom.hudComboVal.textContent = `x${run.combo}`;
      this.dom.btnCombo.classList.toggle('hot', run.combo >= 12 && run.combo < 35);
      this.dom.btnCombo.classList.toggle('blazing', run.combo >= 35);
    }

    /* Level indicator */
    const total = getTotalLevels(run);
    const totalLabel = total === Infinity ? 'Endless' : String(total);
    const lvlKey = `${run.levelIndex}:${totalLabel}:${run.mode}`;
    if (lvlKey !== this.lastLevelKey) {
      this.lastLevelKey = lvlKey;
      this.dom.hudLevel.textContent = run.mode === 'normal'
        ? `Lv ${run.levelIndex + 1} of ${totalLabel}`
        : run.currentLevel?.name || 'Custom';
    }

    /* Bot indicator */
    this.dom.btnBot.classList.toggle('active', Boolean(settings.autoPlay));

    /* Launch prompt & countdown */
    const showPrompt = run.status === 'playing' && !run.launched && run.countdownSec <= 0;
    this.dom.stagePrompt.classList.toggle('hidden', !showPrompt);

    if (run.countdownSec > 0) {
      this.dom.countdownRing.classList.remove('hidden');
      this.dom.countdownRing.textContent = String(Math.ceil(run.countdownSec));
    } else {
      this.dom.countdownRing.classList.add('hidden');
    }

    /* Preview exit banner */
    const isPreview = run.mode === 'preview' || run.mode === 'editor';
    this.dom.previewBanner.classList.toggle('hidden', !isPreview);

    /* Active perks mini rail (only rebuild when perks change) */
    const perkKey = Object.entries(run.perks)
      .filter(([, v]) => v > 0)
      .map(([k, v]) => `${k}:${v}`)
      .join(',');
    if (perkKey !== this.lastPerkKey) {
      this.lastPerkKey = perkKey;
      const owned = Object.entries(run.perks).filter(([, v]) => v > 0);
      this.dom.activePerksRail.innerHTML = owned.slice(0, 8).map(([id, lvl]) => {
        const u = UPGRADE_BY_ID[id];
        return `<span class="perkmini">${iconMarkup(u?.icon || 'star', 'sm')}<span>${lvl}</span></span>`;
      }).join('');
    }

    /* Throttled live telemetry chips (every 120ms) */
    if (nowMs - this.lastTeleMs >= 120) {
      this.lastTeleMs = nowMs;
      const chips = [];

      if (settings.showFps) {
        chips.push(`<span class="telechip fps">${loop.fps} FPS (${loop.frameMs.toFixed(1)}ms)</span>`);
      }

      if (settings.showStats) {
        const sec = Math.ceil(run.levelTimeMs / 1000);
        const tCls = run.levelTimeMs < MEDAL_RULES.timeGoldMs
          ? 'gold'
          : run.levelTimeMs < MEDAL_RULES.timeSilverMs ? 'silver' : '';
        chips.push(`<span class="telechip ${tCls}">${iconMarkup('clock', 'sm')} ${sec}s</span>`);

        const rate = run.levelSpawnedCoins > 0 ? run.levelCaughtCoins / run.levelSpawnedCoins : 1;
        const cCls = rate >= MEDAL_RULES.catchGoldRate
          ? 'gold'
          : rate >= MEDAL_RULES.catchSilverRate ? 'silver' : '';
        chips.push(`<span class="telechip ${cCls}">${iconMarkup('coin', 'sm')} ${Math.floor(rate * 100)}%</span>`);

        const effMiss = Math.max(0, run.levelMisses - (run.perks.forgiving || 0));
        const mCls = effMiss === 0 ? 'gold' : effMiss <= MEDAL_RULES.missesSilverMax ? 'silver' : 'warn';
        chips.push(`<span class="telechip ${mCls}">${iconMarkup('target', 'sm')} ${effMiss}M</span>`);
      }

      this.dom.telemetryBar.innerHTML = chips.join('');
    }
  }
}

/* Minimal throttled HUD controller matching Breakout 71 corner layout */

import { MEDAL_RULES } from '../data/constants.js';
import { formatScore } from '../engine/format.js';
import { getTotalLevels } from '../sim/run.js';

export class HudController {
  constructor(dom) {
    this.dom = dom;
    this.lastScore = -1;
    this.lastLevelKey = '';
    this.lastStatsMs = 0;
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

    /* Score number + B71 gold flash on coin catch */
    if (run.score !== this.lastScore) {
      this.lastScore = run.score;
      this.dom.hudScoreVal.textContent = `$${formatScore(run.score, settings.shortNumbers)}`;
    }
    const recentScore = run.lastScoreMs >= 0 && (run.levelTimeMs - run.lastScoreMs) < 420;
    this.dom.btnScore.classList.toggle('scoreflash', recentScore);

    /* Top-left menu / level label */
    const total = getTotalLevels(run);
    const totalLabel = total === Infinity ? 'Endless' : String(total);
    const started = run.levelIndex > 0 || run.levelTimeMs > 0;
    const lvlKey = `${run.levelIndex}:${totalLabel}:${run.mode}:${started}`;
    if (lvlKey !== this.lastLevelKey) {
      this.lastLevelKey = lvlKey;
      if (run.mode !== 'normal') {
        this.dom.hudLevel.textContent = run.currentLevel?.name || 'Custom';
      } else {
        this.dom.hudLevel.textContent = started
          ? `Lv ${run.levelIndex + 1} / ${totalLabel}`
          : 'Menu';
      }
    }

    /* Launch prompt and countdown */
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

    /* Compact inline stats inside top-right pill (catch %, time, misses, optional FPS) */
    if (nowMs - this.lastStatsMs >= 120) {
      this.lastStatsMs = nowMs;
      const parts = [];

      if (settings.showFps) {
        parts.push(`<span class="statitem fps">${loop.fps} FPS</span>`);
      }

      if (settings.showStats) {
        const rate = run.levelSpawnedCoins > 0 ? run.levelCaughtCoins / run.levelSpawnedCoins : 1;
        const cCls = rate >= MEDAL_RULES.catchGoldRate
          ? 'great'
          : rate >= MEDAL_RULES.catchSilverRate ? 'good' : '';
        parts.push(`<span class="statitem ${cCls}">${Math.floor(rate * 100)}%</span>`);

        const sec = Math.ceil(run.levelTimeMs / 1000);
        const tCls = run.levelTimeMs < MEDAL_RULES.timeGoldMs
          ? 'great'
          : run.levelTimeMs < MEDAL_RULES.timeSilverMs ? 'good' : '';
        parts.push(`<span class="statitem ${tCls}">${sec}s</span>`);

        const effMiss = Math.max(0, run.levelMisses - (run.perks.forgiving || 0));
        const mCls = effMiss === 0 ? 'great' : effMiss <= MEDAL_RULES.missesSilverMax ? 'good' : 'warn';
        parts.push(`<span class="statitem ${mCls}">${effMiss} M</span>`);
      }

      this.dom.hudStats.innerHTML = parts.join('');
    }
  }
}

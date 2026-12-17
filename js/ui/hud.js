/* Minimal throttled HUD controller matching Breakout 71 corner layout */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { MEDAL_RULES, formatScore, getTotalLevels } = BZ;

  class HudController {
    constructor(dom) {
      this.dom = dom;
      this.lastScore = -1;
      this.lastLevelKey = '';
      this.lastStatsMs = 0;
    }

    update(run, settings, loop, nowMs, quickPaused = false) {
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

      /* Launch / pause prompt and countdown */
      const showLaunch = run.status === 'playing' && !run.launched && run.countdownSec <= 0;
      const showPaused = run.status === 'playing' && run.launched && quickPaused;
      this.dom.stagePrompt.classList.toggle('hidden', !showLaunch && !showPaused);
      if (this.dom.stagePromptText) {
        this.dom.stagePromptText.textContent = showPaused
          ? 'Paused. Tap, click, or press Space'
          : 'Swipe, click, or press Space to play';
      }

      if (run.countdownSec > 0) {
        this.dom.countdownRing.classList.remove('hidden');
        this.dom.countdownRing.textContent = String(Math.ceil(run.countdownSec));
      } else {
        this.dom.countdownRing.classList.add('hidden');
      }

      /* Preview exit banner */
      const isPreview = run.mode === 'preview' || run.mode === 'editor';
      this.dom.previewBanner.classList.toggle('hidden', !isPreview);

      /* Cleanly separated inline stats inside top-right pill */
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

  Object.assign(BZ, { HudController });
})();

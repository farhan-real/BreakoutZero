/* Minimal throttled HUD controller with compact corner layout */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { MEDAL_RULES, formatScore, getTotalLevels } = BZ;

  class HudController {
    constructor(dom) {
      this.dom = dom;
      this.lastScore = -1;
      this.lastLevelKey = '';
      this.lastStatsMs = 0;
      this.dom.btnMenu?.setAttribute('data-tooltip', 'Open main menu (M / P)');
      this.dom.btnScore?.setAttribute('data-tooltip', 'View run stats & active build (S)');
      let stressEl = document.getElementById('stresshud');
      if (!stressEl) {
        stressEl = document.createElement('div');
        stressEl.id = 'stresshud';
        stressEl.className = 'stresshud hidden';
        document.body.appendChild(stressEl);
      }
      this.stressEl = stressEl;
    }

    update(run, settings, loop, nowMs, quickPaused = false, dialogOpen = false, perf = null) {
      if (!run) return;

      /* Score number + gold flash on coin catch */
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

      /* Delayed-start or post-clear coin catch countdown */
      const winCount = run.winCountdownSec > 0 && run.winCountdownSec < 4.5 && run.coins.length > 0
        ? Math.ceil(run.winCountdownSec)
        : 0;
      const countVal = run.countdownSec > 0 ? Math.ceil(run.countdownSec) : winCount;
      if (countVal > 0) {
        this.dom.countdownRing.classList.remove('hidden');
        this.dom.countdownRing.textContent = String(countVal);
      } else {
        this.dom.countdownRing.classList.add('hidden');
      }

      if (this.dom.pauseLabel) {
        const showPause = Boolean(quickPaused && !dialogOpen && run.status === 'playing' && run.launched && countVal === 0);
        this.dom.pauseLabel.classList.toggle('hidden', !showPause);
      }

      /* Preview / Stress exit banner */
      const isPreview = run.mode === 'preview' || run.mode === 'editor' || run.mode === 'stress';
      this.dom.previewBanner.classList.toggle('hidden', !isPreview);

      /* Cleanly separated inline stats inside top-right pill */
      if (nowMs - this.lastStatsMs >= 120) {
        this.lastStatsMs = nowMs;
        const parts = [];

        if (settings.showFps || run.mode === 'stress') {
          parts.push(`<span class="statitem fps" data-tooltip="Frames per second">${loop.fps} FPS</span>`);
        }

        if (settings.showStats) {
          const rate = run.levelSpawnedCoins > 0 ? run.levelCaughtCoins / run.levelSpawnedCoins : 1;
          const cCls = rate >= MEDAL_RULES.catchGoldRate
            ? 'great'
            : rate >= MEDAL_RULES.catchSilverRate ? 'good' : '';
          parts.push(`<span class="statitem ${cCls}" data-tooltip="Coins caught — Gold > 98%, Silver > 90%">${Math.floor(rate * 100)}%</span>`);

          const sec = Math.ceil(run.levelTimeMs / 1000);
          const tCls = run.levelTimeMs < MEDAL_RULES.timeGoldMs
            ? 'great'
            : run.levelTimeMs < MEDAL_RULES.timeSilverMs ? 'good' : '';
          parts.push(`<span class="statitem ${tCls}" data-tooltip="Stage time — Gold < 25s, Silver < 45s">${sec}s</span>`);

          const effMiss = Math.max(0, run.levelMisses - (run.perks.forgiving || 0));
          const mCls = effMiss === 0 ? 'great' : effMiss <= MEDAL_RULES.missesSilverMax ? 'good' : 'warn';
          parts.push(`<span class="statitem ${mCls}" data-tooltip="Missed shots — Gold 0, Silver < 6">${effMiss} M</span>`);
        }

        this.dom.hudStats.innerHTML = parts.join('');

        if (this.stressEl) {
          const showStress = run.mode === 'stress' && perf;
          this.stressEl.classList.toggle('hidden', !showStress);
          if (showStress) {
            const totalMs = Math.max(0.1, perf.simMs + perf.renderMs);
            const simFrac = Math.min(1, perf.simMs / totalMs);
            const renFrac = Math.min(1, perf.renderMs / totalMs);
            this.stressEl.innerHTML = `
              <div>${loop.fps} FPS · ${run.coins.length} coins · ${run.pools.particles.count} particles</div>
              <div class="stressbar"><i style="width:${Math.round(simFrac * 100)}%"></i><span>Sim ${perf.simMs.toFixed(1)} ms</span></div>
              <div class="stressbar"><i style="width:${Math.round(renFrac * 100)}%"></i><span>Render ${perf.renderMs.toFixed(1)} ms</span></div>
            `;
          }
        }
      }
    }
  }

  Object.assign(BZ, { HudController });
})();

/* Corner HUD controller */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { MEDAL_RULES, formatScore, getTotalLevels } = BZ;

  class HudController {
    constructor(dom) {
      this.dom = dom;
      this.lastScore = -1;
      this.lastScoreFlash = false;
      this.lastLevelKey = '';
      this.lastCountVal = -1;
      this.lastShowPause = false;
      this.lastIsPreview = false;
      this.lastStatsHtml = '';
      this.lastStressShow = false;
      this.lastStressHtml = '';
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
      if (recentScore !== this.lastScoreFlash) {
        this.lastScoreFlash = recentScore;
        this.dom.btnScore.classList.toggle('scoreflash', recentScore);
      }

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
      if (countVal !== this.lastCountVal) {
        this.lastCountVal = countVal;
        if (countVal > 0) {
          this.dom.countdownRing.classList.remove('hidden');
          this.dom.countdownRing.textContent = String(countVal);
        } else {
          this.dom.countdownRing.classList.add('hidden');
        }
      }

      if (this.dom.pauseLabel) {
        const showPause = Boolean(quickPaused && !dialogOpen && run.status === 'playing' && run.launched && countVal === 0);
        if (showPause !== this.lastShowPause) {
          this.lastShowPause = showPause;
          this.dom.pauseLabel.classList.toggle('hidden', !showPause);
        }
      }

      /* Preview / Stress / Autoplay exit banner */
      const isPreview = run.mode === 'preview' || run.mode === 'editor' || run.mode === 'stress' || run.mode === 'autoplay';
      if (isPreview !== this.lastIsPreview) {
        this.lastIsPreview = isPreview;
        this.dom.previewBanner.classList.toggle('hidden', !isPreview);
      }

      /* Inline stats inside the top-right pill */
      if (nowMs - this.lastStatsMs >= 120) {
        this.lastStatsMs = nowMs;
        let statsHtml = '';

        if (settings.showFps || run.mode === 'stress') {
          statsHtml += `<span class="statitem fps" data-tooltip="Frames per second">${loop.fps} FPS</span>`;
        }

        if (settings.showStats) {
          const rate = run.levelSpawnedCoinCount > 0 ? run.levelCaughtCoinCount / run.levelSpawnedCoinCount : 1;
          const cCls = rate >= MEDAL_RULES.catchGoldRate
            ? 'great'
            : rate >= MEDAL_RULES.catchSilverRate ? 'good' : '';
          statsHtml += `<span class="statitem ${cCls}" data-tooltip="Coins caught: Gold > 98%, Silver > 90%">${Math.floor(rate * 100)}%</span>`;

          const sec = Math.ceil(run.levelTimeMs / 1000);
          const tCls = run.levelTimeMs < MEDAL_RULES.timeGoldMs
            ? 'great'
            : run.levelTimeMs < MEDAL_RULES.timeSilverMs ? 'good' : '';
          statsHtml += `<span class="statitem ${tCls}" data-tooltip="Stage time: Gold < ${MEDAL_RULES.timeGoldMs / 1000}s, Silver < ${MEDAL_RULES.timeSilverMs / 1000}s">${sec}s</span>`;

          const effMiss = Math.max(0, run.levelMisses - (run.perks.forgiving || 0));
          const mCls = effMiss === 0 ? 'great' : effMiss <= MEDAL_RULES.missesSilverMax ? 'good' : 'warn';
          statsHtml += `<span class="statitem ${mCls}" data-tooltip="Missed shots: Gold ${MEDAL_RULES.missesGoldMax}, Silver < ${MEDAL_RULES.missesSilverMax + 1}">${effMiss} M</span>`;
        }

        if (statsHtml !== this.lastStatsHtml) {
          this.lastStatsHtml = statsHtml;
          this.dom.hudStats.innerHTML = statsHtml;
        }

        if (this.stressEl) {
          const showStress = run.mode === 'stress' && Boolean(perf);
          if (showStress !== this.lastStressShow) {
            this.lastStressShow = showStress;
            this.stressEl.classList.toggle('hidden', !showStress);
          }
          if (showStress) {
            const totalMs = Math.max(0.1, perf.simMs + perf.renderMs);
            const simFrac = Math.min(1, perf.simMs / totalMs);
            const renFrac = Math.min(1, perf.renderMs / totalMs);
            const stressHtml = `
              <div>${loop.fps} FPS · ${run.coins.length} coins · ${run.pools.particles.count} particles</div>
              <div class="stressbar"><i style="width:${Math.round(simFrac * 100)}%"></i><span>Sim ${perf.simMs.toFixed(1)} ms</span></div>
              <div class="stressbar"><i style="width:${Math.round(renFrac * 100)}%"></i><span>Render ${perf.renderMs.toFixed(1)} ms</span></div>
            `;
            if (stressHtml !== this.lastStressHtml) {
              this.lastStressHtml = stressHtml;
              this.stressEl.innerHTML = stressHtml;
            }
          }
        }
      }
    }
  }

  Object.assign(BZ, { HudController });
})();

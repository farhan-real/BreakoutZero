/* Zero-dependency historical run distribution histograms */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { formatScore, escapeHtml } = BZ;

  function buildSingleHistogram(title, runs, extractFn, unit, currentVal, shortNum) {
    const vals = runs.map((r) => extractFn(r)).filter((v) => Number.isFinite(v));
    if (vals.length === 0) return '';

    const fmt = (v) => `${unit === '$' ? '$' : ''}${formatScore(Math.round(v), shortNum)}${unit && unit !== '$' ? unit : ''}`;
    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);

    /* When fewer than 3 distinct runs, show a crisp bar comparison of recent runs */
    if (vals.length < 3 || minV === maxV) {
      const recent = runs.slice(0, 8).reverse();
      const top = Math.max(1, ...recent.map((r) => extractFn(r) || 0));
      const bars = recent.map((r, idx) => {
        const v = extractFn(r) || 0;
        const pct = v > 0 ? Math.max(10, Math.round((v / top) * 100)) : 3;
        const isCur = idx === recent.length - 1;
        return `
          <div class="histcol ${isCur ? 'active' : ''} ${v <= 0 ? 'empty' : ''}" title="Run ${idx + 1}: ${escapeHtml(fmt(v))}">
            <div class="histtrack"><span class="histfill" style="block-size:${pct}%"></span></div>
            <span class="histlbl">${escapeHtml(fmt(v))}</span>
          </div>
        `;
      }).join('');
      return `
        <div class="histcard">
          <div class="charthead">
            <span class="charttitle">${escapeHtml(title)}</span>
            <span class="badge primary">${escapeHtml(fmt(currentVal))}</span>
          </div>
          <div class="histbars">${bars}</div>
        </div>
      `;
    }

    const bucketCount = Math.min(8, Math.max(4, vals.length));
    const useLog = (maxV - minV) > 250;
    const counts = new Array(bucketCount).fill(0);
    const bucketVals = Array.from({ length: bucketCount }, () => []);

    const toBucket = (v) => {
      const num = useLog ? Math.log(Math.max(1, v - minV + 1)) : (v - minV);
      const den = useLog ? Math.log(Math.max(2, maxV - minV + 1)) : Math.max(1, maxV - minV);
      return Math.max(0, Math.min(bucketCount - 1, Math.floor((num / den) * bucketCount)));
    };

    for (const v of vals) {
      const bi = toBucket(v);
      counts[bi]++;
      bucketVals[bi].push(v);
    }

    const maxCount = Math.max(1, ...counts);
    const curBucket = toBucket(currentVal);

    const cols = counts.map((cnt, bi) => {
      const pct = cnt > 0 ? Math.max(14, Math.round((cnt / maxCount) * 100)) : 4;
      const isCur = bi === curBucket;
      const avg = cnt > 0 ? bucketVals[bi].reduce((a, b) => a + b, 0) / cnt : 0;
      const lbl = cnt === 0 ? '' : isCur ? fmt(currentVal) : fmt(avg);
      const tip = cnt > 0
        ? `${cnt} run${cnt === 1 ? '' : 's'} around ${fmt(avg)}`
        : '0 runs';
      return `
        <div class="histcol ${isCur ? 'active' : ''} ${cnt === 0 ? 'empty' : ''}" title="${escapeHtml(tip)}">
          <div class="histtrack"><span class="histfill" style="block-size:${pct}%"></span></div>
          <span class="histlbl">${escapeHtml(lbl)}</span>
        </div>
      `;
    }).join('');

    return `
      <div class="histcard">
        <div class="charthead">
          <span class="charttitle">${escapeHtml(title)}</span>
          <span class="badge primary">${escapeHtml(fmt(currentVal))}</span>
        </div>
        <div class="histbars">${cols}</div>
      </div>
    `;
  }

  function buildRunHistogramsHtml(history, currentEntry, shortNum) {
    if (!Array.isArray(history) || history.length === 0 || !currentEntry) return '';

    const calcCatch = (r) => (r.coinsSpawned > 0 ? Math.round((r.coinsCaught / r.coinsSpawned) * 100) : 100);
    const calcBpm = (r) => (r.runTimeMs > 1000 ? Math.round((r.bricksBroken || 0) / (r.runTimeMs / 60000)) : 0);
    const calcAcc = (r) => {
      const b = r.paddleBounces || 0;
      return b > 0 ? Math.max(0, Math.round((1 - (r.misses || 0) / b) * 100)) : 100;
    };

    const cards = [
      buildSingleHistogram('Total Score', history, (r) => r.score || 0, '$', currentEntry.score || 0, shortNum),
      buildSingleHistogram('Coin Catch Rate', history, calcCatch, '%', calcCatch(currentEntry), shortNum),
      buildSingleHistogram('Best Combo', history, (r) => r.maxCombo || 1, 'x', currentEntry.maxCombo || 1, shortNum),
      buildSingleHistogram('Bricks / Minute', history, calcBpm, '', calcBpm(currentEntry), shortNum),
      buildSingleHistogram('Shot Accuracy', history, calcAcc, '%', calcAcc(currentEntry), shortNum)
    ].filter(Boolean);

    if (cards.length === 0) return '';
    return `<div class="histgrid">${cards.join('')}</div>`;
  }

  Object.assign(BZ, { buildRunHistogramsHtml });
})();

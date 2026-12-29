/* Run history comparison bars and distribution histograms */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { formatScore, escapeHtml } = BZ;

  function formatMetric(v, unit, shortNum) {
    const n = Math.round(v);
    if (unit === '$') return `$${formatScore(n, shortNum)}`;
    if (unit === 'x') return `x${formatScore(n, shortNum)}`;
    if (unit === '%') return `${n}%`;
    return formatScore(n, shortNum);
  }

  function niceStep(raw, isPct) {
    if (raw <= 0) return 1;
    if (isPct) {
      for (const s of [1, 2, 5, 10, 20, 25]) {
        if (raw <= s) return s;
      }
      return 25;
    }
    const pow = Math.pow(10, Math.floor(Math.log10(raw)));
    const f = raw / pow;
    if (f <= 1) return pow;
    if (f <= 2) return 2 * pow;
    if (f <= 5) return 5 * pow;
    return 10 * pow;
  }

  function niceLogEdge(v) {
    if (v <= 1) return Math.max(0, Math.round(v));
    const pow = Math.pow(10, Math.floor(Math.log10(v)));
    const f = v / pow;
    let snapped = 10;
    if (f <= 1.2) snapped = 1;
    else if (f <= 2.4) snapped = 2;
    else if (f <= 3.5) snapped = 3;
    else if (f <= 7) snapped = 5;
    return Math.round(snapped * pow);
  }

  function buildBinEdges(vals, unit) {
    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);
    const isPct = unit === '%';
    const targetBins = 5;

    if (isPct) {
      const step = niceStep((maxV - minV) / targetBins, true);
      const lo = Math.max(0, Math.floor(minV / step) * step);
      let hi = step === 1 ? maxV + 1 : Math.min(100, Math.ceil(maxV / step) * step);
      if (hi < maxV) hi = Math.min(100, maxV);
      const edges = [];
      for (let e = lo; e < hi && edges.length < 6; e += step) edges.push(e);
      if (edges.length === 0 || edges[edges.length - 1] < hi) edges.push(hi);
      return { edges, exclusiveLast: step === 1 };
    }

    const posMin = vals.find((v) => v > 0) !== undefined ? Math.min(...vals.filter((v) => v > 0)) : 1;
    const skewed = maxV >= 20 && (maxV / Math.max(1, posMin)) >= 10;

    if (skewed) {
      const logLo = Math.log10(Math.max(1, posMin));
      const logHi = Math.log10(Math.max(2, maxV));
      const raw = [minV];
      for (let i = 1; i < targetBins; i++) {
        const edge = niceLogEdge(Math.pow(10, logLo + ((logHi - logLo) * i) / targetBins));
        if (edge > raw[raw.length - 1] && edge < maxV) raw.push(edge);
      }
      raw.push(maxV);
      return { edges: raw, exclusiveLast: false };
    }

    const step = niceStep((maxV - minV) / targetBins, false);
    const lo = Math.floor(minV / step) * step;
    const hi = Math.max(maxV, Math.ceil(maxV / step) * step);
    const edges = [];
    for (let e = lo; e < hi && edges.length < 6; e += step) edges.push(e);
    if (edges.length === 0 || edges[edges.length - 1] < hi) edges.push(hi);
    return { edges, exclusiveLast: false };
  }

  function buildMetaLine(vals, currentVal, unit, shortNum, isHistogram) {
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    const best = Math.max(...vals);
    const parts = [];
    if (vals.length >= 2) {
      const better = vals.filter((v) => v > currentVal).length;
      const lower = vals.filter((v) => v < currentVal).length;
      if (better === 0 && lower > 0) parts.push('Best run');
      else if (better === 0 && lower === 0) parts.push('Tied');
      else parts.push(`Beats ${Math.round((lower / (vals.length - 1)) * 100)}%`);
    }
    parts.push(`Avg ${formatMetric(avg, unit, shortNum)}`);
    parts.push(`Best ${formatMetric(best, unit, shortNum)}`);
    if (isHistogram) parts.push('Bar = runs');
    return parts.join(' · ');
  }

  function buildSingleChart(title, runs, extractFn, unit, currentEntry, currentVal, shortNum) {
    const vals = runs.map((r) => extractFn(r)).filter((v) => Number.isFinite(v));
    if (vals.length === 0) return '';

    const fmt = (v) => formatMetric(v, unit, shortNum);
    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);
    const curFmt = fmt(currentVal);

    /* Recent run bars when history is small or all values are equal */
    if (vals.length <= 6 || minV === maxV) {
      const recent = runs.slice(0, 6).reverse();
      const hasCur = recent.includes(currentEntry);
      const recentVals = recent.map((r) => Math.max(0, extractFn(r) || 0));
      const scaleMax = unit === '%' ? 100 : Math.max(1, ...recentVals);
      const bars = recent.map((r, idx) => {
        const v = recentVals[idx];
        const pct = v > 0 ? Math.max(6, Math.round((v / scaleMax) * 100)) : 2;
        const isCur = hasCur ? r === currentEntry : idx === recent.length - 1;
        const lbl = isCur ? 'Now' : `R${idx + 1}`;
        const tip = isCur ? `This run: ${fmt(v)}` : `Past run ${idx + 1}: ${fmt(v)}`;
        return `
          <div class="histcol ${isCur ? 'active' : ''} ${v <= 0 ? 'empty' : ''}" data-tooltip="${escapeHtml(tip)}" data-help-tip="${escapeHtml(tip)}">
            <span class="histcnt">${escapeHtml(fmt(v))}</span>
            <div class="histtrack"><span class="histfill" style="block-size:${pct}%"></span></div>
            <span class="histlbl">${escapeHtml(lbl)}</span>
          </div>
        `;
      }).join('');
      const meta = buildMetaLine(vals, currentVal, unit, shortNum, false);
      return `
        <div class="histcard">
          <div class="charthead">
            <span class="charttitle">${escapeHtml(title)}</span>
            <span class="badge primary">${escapeHtml(curFmt)}</span>
          </div>
          <div class="histmeta">${escapeHtml(meta)}</div>
          <div class="histbars">${bars}</div>
        </div>
      `;
    }

    const { edges, exclusiveLast } = buildBinEdges(vals, unit);
    const binCount = Math.max(1, edges.length - 1);
    const counts = new Array(binCount).fill(0);

    const toBin = (v) => {
      for (let i = 0; i < binCount - 1; i++) {
        if (v < edges[i + 1]) return i;
      }
      return binCount - 1;
    };

    for (const v of vals) counts[toBin(v)]++;
    const maxCount = Math.max(1, ...counts);
    const curBin = toBin(currentVal);

    const cols = counts.map((cnt, i) => {
      const lo = edges[i];
      const hiRaw = edges[i + 1];
      const isExcl = i < binCount - 1 || exclusiveLast;
      const hiDisp = isExcl ? (hiRaw - lo > 1 ? hiRaw - 1 : lo) : hiRaw;
      const rangeText = hiDisp > lo ? `${fmt(lo)}-${fmt(hiDisp)}` : fmt(lo);
      const pct = cnt > 0 ? Math.max(10, Math.round((cnt / maxCount) * 100)) : 2;
      const isCur = i === curBin;
      const tip = `${rangeText}: ${cnt} run${cnt === 1 ? '' : 's'}${isCur ? ` (this run: ${curFmt})` : ''}`;
      return `
        <div class="histcol ${isCur ? 'active' : ''} ${cnt === 0 ? 'empty' : ''}" data-tooltip="${escapeHtml(tip)}" data-help-tip="${escapeHtml(tip)}">
          <span class="histcnt">${cnt}</span>
          <div class="histtrack"><span class="histfill" style="block-size:${pct}%"></span></div>
          <span class="histlbl">${escapeHtml(fmt(lo))}</span>
        </div>
      `;
    }).join('');

    const meta = buildMetaLine(vals, currentVal, unit, shortNum, true);
    return `
      <div class="histcard">
        <div class="charthead">
          <span class="charttitle">${escapeHtml(title)}</span>
          <span class="badge primary">${escapeHtml(curFmt)}</span>
        </div>
        <div class="histmeta">${escapeHtml(meta)}</div>
        <div class="histbars">${cols}</div>
      </div>
    `;
  }

  function buildRunHistogramsHtml(history, currentEntry, shortNum) {
    if (!Array.isArray(history) || history.length === 0 || !currentEntry) return '';

    const calcCatch = (r) => {
      if (r.coinCountSpawned > 0) return Math.floor(((r.coinCountCaught || 0) / r.coinCountSpawned) * 100);
      return r.coinsSpawned > 0 ? Math.floor((r.coinsCaught / r.coinsSpawned) * 100) : 100;
    };
    const calcBpm = (r) => (r.runTimeMs > 1000 ? Math.round((r.bricksBroken || 0) / (r.runTimeMs / 60000)) : 0);
    const calcAcc = (r) => {
      const b = r.paddleBounces || 0;
      return b > 0 ? Math.max(0, Math.round((1 - (r.misses || 0) / b) * 100)) : 100;
    };

    const cards = [
      buildSingleChart('Total Score', history, (r) => r.score || 0, '$', currentEntry, currentEntry.score || 0, shortNum),
      buildSingleChart('Coin Catch Rate', history, calcCatch, '%', currentEntry, calcCatch(currentEntry), shortNum),
      buildSingleChart('Best Combo', history, (r) => r.maxCombo || 1, 'x', currentEntry, currentEntry.maxCombo || 1, shortNum),
      buildSingleChart('Bricks / Minute', history, calcBpm, '', currentEntry, calcBpm(currentEntry), shortNum),
      buildSingleChart('Shot Accuracy', history, calcAcc, '%', currentEntry, calcAcc(currentEntry), shortNum)
    ].filter(Boolean);

    if (cards.length === 0) return '';
    return `<div class="histgrid">${cards.join('')}</div>`;
  }

  Object.assign(BZ, { buildRunHistogramsHtml });
})();

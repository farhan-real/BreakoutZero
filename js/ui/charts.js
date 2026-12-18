/* Zero-dependency SVG progression graphs and historical run distribution histograms */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { formatScore, escapeHtml } = BZ;

  function buildLevelProgressionHtml(levelHistory, shortNum) {
    if (!Array.isArray(levelHistory) || levelHistory.length === 0) return '';

    const n = levelHistory.length;
    const maxScore = Math.max(1, ...levelHistory.map((h) => h.scoreGain || 0));
    const maxCombo = Math.max(2, ...levelHistory.map((h) => h.maxCombo || 1));

    const w = 520;
    const h = 144;
    const padL = 14;
    const padR = 14;
    const padT = 22;
    const padB = 24;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const step = plotW / Math.max(1, n);
    const barW = Math.max(12, Math.min(34, step * 0.36));

    const bars = [];
    const pts = [];
    const labels = [];

    for (let i = 0; i < n; i++) {
      const row = levelHistory[i];
      const cx = padL + step * (i + 0.5);
      const bh = Math.max(3, ((row.scoreGain || 0) / maxScore) * plotH);
      const by = padT + plotH - bh;
      const cy = padT + plotH - ((row.maxCombo || 1) / maxCombo) * (plotH - 6);

      bars.push(`<rect x="${(cx - barW * 0.5).toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" class="chartbar"/>`);
      pts.push({ x: cx, y: cy, combo: row.maxCombo || 1, score: row.scoreGain || 0 });
      labels.push(`<text x="${cx.toFixed(1)}" y="${h - 6}" text-anchor="middle" class="chartaxis">L${row.level}</text>`);
    }

    const linePath = pts.length > 1
      ? `<polyline fill="none" class="chartline" points="${pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}"/>`
      : '';
    const dots = pts.map((p) => `
      <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" class="chartdot"/>
      <text x="${p.x.toFixed(1)}" y="${Math.max(11, p.y - 7).toFixed(1)}" text-anchor="middle" class="chartval">x${formatScore(p.combo, shortNum)}</text>
    `).join('');

    const tableRows = levelHistory.map((row) => {
      const medals = `${row.gold ? `${row.gold}G` : ''}${row.gold && row.silver ? ' ' : ''}${row.silver ? `${row.silver}S` : ''}` || '—';
      return `
        <tr>
          <td>L${row.level}</td>
          <td>${escapeHtml(row.name)}</td>
          <td class="num">+$${formatScore(row.scoreGain || 0, shortNum)}</td>
          <td class="num">x${formatScore(row.maxCombo || 1, shortNum)}</td>
          <td class="num">${row.catchRate}%</td>
          <td class="num">${Math.ceil((row.timeMs || 0) / 1000)}s</td>
          <td class="num">${medals}</td>
        </tr>
      `;
    }).join('');

    return `
      <div class="chartcard">
        <div class="charthead">
          <span class="charttitle">Score & Peak Combo by Level</span>
          <span class="chartlegend">
            <span class="legenditem"><i class="legdot bar"></i>Score</span>
            <span class="legenditem"><i class="legdot line"></i>Combo</span>
          </span>
        </div>
        <svg class="chartsvg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Score and combo progression by level">
          ${bars.join('')}
          ${linePath}
          ${dots}
          ${labels.join('')}
        </svg>
      </div>
      <div class="tablewrap">
        <table class="histtable">
          <thead>
            <tr>
              <th>Lv</th>
              <th>Stage</th>
              <th class="num">Earned</th>
              <th class="num">Combo</th>
              <th class="num">Coins</th>
              <th class="num">Time</th>
              <th class="num">Medals</th>
            </tr>
          </thead>
          <tbody>${tableRows}</tbody>
        </table>
      </div>
    `;
  }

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
        const pct = Math.max(10, Math.round((v / top) * 100));
        const isCur = idx === recent.length - 1;
        return `
          <div class="histcol ${isCur ? 'active' : ''}" title="Run ${idx + 1}: ${escapeHtml(fmt(v))}">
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

  Object.assign(BZ, { buildLevelProgressionHtml, buildRunHistogramsHtml });
})();

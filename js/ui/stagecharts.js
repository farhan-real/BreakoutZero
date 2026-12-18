/* Dedicated Stage Breakdown SVG charts (Score Earned and Peak Combo) and stage table */

(() => {
  const BZ = (window.BZ = window.BZ || {});
  const { formatScore, escapeHtml } = BZ;

  function pickLabelIndices(n, padL, step) {
    const set = new Set();
    if (n <= 7) {
      for (let i = 0; i < n; i++) set.add(i);
      return set;
    }
    const lastX = padL + step * (n - 0.5);
    let prevX = -999;
    for (let i = 0; i < n; i++) {
      const cx = padL + step * (i + 0.5);
      if (i === 0 || i === n - 1) {
        set.add(i);
        prevX = cx;
      } else if (cx - prevX >= 36 && lastX - cx >= 34) {
        set.add(i);
        prevX = cx;
      }
    }
    return set;
  }

  function buildScoreChartSvg(levelHistory, shortNum) {
    const n = levelHistory.length;
    const gains = levelHistory.map((r) => Math.max(0, r.scoreGain || 0));
    const maxScore = Math.max(0, ...gains);
    const maxTick = `$${formatScore(maxScore, shortNum)}`;
    const midTick = `$${formatScore(Math.round(maxScore * 0.5), shortNum)}`;

    const w = 340;
    const h = 148;
    const padL = Math.max(38, Math.min(72, Math.max(maxTick.length, midTick.length, 2) * 5.6 + 12));
    const padR = 12;
    const padT = 22;
    const padB = 24;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const baseY = padT + plotH;
    const step = plotW / Math.max(1, n);
    const barW = Math.max(4, Math.min(32, step * 0.5));
    const shown = pickLabelIndices(n, padL, step);

    const grid = [
      `<line x1="${padL.toFixed(1)}" y1="${baseY}" x2="${w - padR}" y2="${baseY}" class="chartbaseline"/>`,
      `<text x="${(padL - 6).toFixed(1)}" y="${baseY + 3}" text-anchor="end" class="charttick">$0</text>`
    ];
    if (maxScore > 0) {
      grid.push(
        `<line x1="${padL.toFixed(1)}" y1="${padT}" x2="${w - padR}" y2="${padT}" class="chartgridline"/>`,
        `<text x="${(padL - 6).toFixed(1)}" y="${padT + 3}" text-anchor="end" class="charttick">${escapeHtml(maxTick)}</text>`
      );
      if (maxScore >= 2) {
        const midY = (padT + baseY) * 0.5;
        grid.push(
          `<line x1="${padL.toFixed(1)}" y1="${midY.toFixed(1)}" x2="${w - padR}" y2="${midY.toFixed(1)}" class="chartgridline"/>`,
          `<text x="${(padL - 6).toFixed(1)}" y="${(midY + 3).toFixed(1)}" text-anchor="end" class="charttick">${escapeHtml(midTick)}</text>`
        );
      }
    }

    const bars = [];
    const vals = [];
    const xLabels = [];
    for (let i = 0; i < n; i++) {
      const val = gains[i];
      const cx = padL + step * (i + 0.5);
      const showLbl = shown.has(i);
      if (val > 0 && maxScore > 0) {
        const bh = Math.max(2, (val / maxScore) * plotH);
        const by = baseY - bh;
        bars.push(`<rect x="${(cx - barW * 0.5).toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" class="chartbar"/>`);
        if (showLbl) {
          vals.push(`<text x="${cx.toFixed(1)}" y="${Math.max(12, by - 5).toFixed(1)}" text-anchor="middle" class="chartbarval">$${escapeHtml(formatScore(val, shortNum))}</text>`);
        }
      } else if (showLbl) {
        vals.push(`<text x="${cx.toFixed(1)}" y="${(baseY - 5).toFixed(1)}" text-anchor="middle" class="charttick">$0</text>`);
      }
      if (showLbl) {
        xLabels.push(`<text x="${cx.toFixed(1)}" y="${h - 6}" text-anchor="middle" class="chartaxis">L${levelHistory[i].level}</text>`);
      }
    }

    return `
      <div class="chartcard">
        <div class="charthead">
          <span class="charttitle">Score Earned by Stage</span>
          <span class="badge primary">Max ${escapeHtml(maxTick)}</span>
        </div>
        <svg class="chartsvg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Score earned by stage">
          ${grid.join('')}
          ${bars.join('')}
          ${vals.join('')}
          ${xLabels.join('')}
        </svg>
      </div>
    `;
  }

  function buildComboChartSvg(levelHistory, shortNum) {
    const n = levelHistory.length;
    const combos = levelHistory.map((r) => Math.max(1, r.maxCombo || 1));
    const lo = Math.min(...combos);
    const hi = Math.max(...combos);
    const isFlat = hi === lo;
    const scaleMin = Math.min(1, lo);
    const hiTick = `x${formatScore(hi, shortNum)}`;
    const loTick = `x${formatScore(scaleMin, shortNum)}`;

    const w = 340;
    const h = 148;
    const padL = Math.max(38, Math.min(72, Math.max(hiTick.length, loTick.length, 2) * 5.6 + 12));
    const padR = 12;
    const padT = 22;
    const padB = 24;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const baseY = padT + plotH;
    const step = plotW / Math.max(1, n);
    const shown = pickLabelIndices(n, padL, step);

    const grid = [];
    if (isFlat) {
      const flatY = padT + plotH * 0.5;
      grid.push(
        `<line x1="${padL.toFixed(1)}" y1="${baseY}" x2="${w - padR}" y2="${baseY}" class="chartbaseline"/>`,
        `<line x1="${padL.toFixed(1)}" y1="${flatY.toFixed(1)}" x2="${w - padR}" y2="${flatY.toFixed(1)}" class="chartgridline"/>`,
        `<text x="${(padL - 6).toFixed(1)}" y="${(flatY + 3).toFixed(1)}" text-anchor="end" class="charttick">${escapeHtml(hiTick)}</text>`
      );
    } else {
      grid.push(
        `<line x1="${padL.toFixed(1)}" y1="${baseY}" x2="${w - padR}" y2="${baseY}" class="chartbaseline"/>`,
        `<text x="${(padL - 6).toFixed(1)}" y="${baseY + 3}" text-anchor="end" class="charttick">${escapeHtml(loTick)}</text>`,
        `<line x1="${padL.toFixed(1)}" y1="${padT}" x2="${w - padR}" y2="${padT}" class="chartgridline"/>`,
        `<text x="${(padL - 6).toFixed(1)}" y="${padT + 3}" text-anchor="end" class="charttick">${escapeHtml(hiTick)}</text>`
      );
      if (hi - scaleMin >= 2) {
        const midY = (padT + baseY) * 0.5;
        const midVal = Math.round((scaleMin + hi) * 0.5);
        grid.push(
          `<line x1="${padL.toFixed(1)}" y1="${midY.toFixed(1)}" x2="${w - padR}" y2="${midY.toFixed(1)}" class="chartgridline"/>`,
          `<text x="${(padL - 6).toFixed(1)}" y="${(midY + 3).toFixed(1)}" text-anchor="end" class="charttick">x${escapeHtml(formatScore(midVal, shortNum))}</text>`
        );
      }
    }

    const pts = [];
    const xLabels = [];
    for (let i = 0; i < n; i++) {
      const val = combos[i];
      const cx = padL + step * (i + 0.5);
      const cy = isFlat
        ? padT + plotH * 0.5
        : baseY - ((val - scaleMin) / (hi - scaleMin)) * plotH;
      const showLbl = shown.has(i);
      pts.push({ x: cx, y: cy, combo: val, showLbl });
      if (showLbl) {
        xLabels.push(`<text x="${cx.toFixed(1)}" y="${h - 6}" text-anchor="middle" class="chartaxis">L${levelHistory[i].level}</text>`);
      }
    }

    const ptStr = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const areaPath = !isFlat && pts.length > 1
      ? `<polygon class="chartarea" points="${pts[0].x.toFixed(1)},${baseY} ${ptStr} ${pts[pts.length - 1].x.toFixed(1)},${baseY}"/>`
      : '';
    const linePath = pts.length > 1
      ? `<polyline fill="none" class="chartline" points="${ptStr}"/>`
      : '';
    const dots = pts.map((p) => `
      <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.4" class="chartdot"/>
      ${p.showLbl ? `<text x="${p.x.toFixed(1)}" y="${Math.max(12, p.y - 7).toFixed(1)}" text-anchor="middle" class="chartval">x${escapeHtml(formatScore(p.combo, shortNum))}</text>` : ''}
    `).join('');

    return `
      <div class="chartcard">
        <div class="charthead">
          <span class="charttitle">Peak Combo by Stage</span>
          <span class="badge gold">Peak ${escapeHtml(hiTick)}</span>
        </div>
        <svg class="chartsvg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Peak combo by stage">
          ${grid.join('')}
          ${areaPath}
          ${linePath}
          ${dots}
          ${xLabels.join('')}
        </svg>
      </div>
    `;
  }

  function buildLevelProgressionHtml(levelHistory, shortNum) {
    if (!Array.isArray(levelHistory) || levelHistory.length === 0) return '';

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
      <div class="chartgrid">
        ${buildScoreChartSvg(levelHistory, shortNum)}
        ${buildComboChartSvg(levelHistory, shortNum)}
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

  Object.assign(BZ, { buildLevelProgressionHtml });
})();

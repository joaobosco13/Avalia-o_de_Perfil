/**
 * Renderizador de Gráficos SVG Nativos de Alta Precisão
 * -----------------------------------------------------
 *  1. Gráfico Polar / Radial (Rose Chart) para os 16 Constructos (0 a 100)
 *  2. Barras Horizontais Bicolores com marcador "SEU RESULTADO" (Módulo 1)
 *  3. Medidor Motivacional Segurança <-> Risco (Módulo 3)
 */

window.AssessmentCharts = (function () {
  'use strict';

  function polarToCartesian(cx, cy, r, angleDeg) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad)
    };
  }

  function describeWedge(cx, cy, innerR, outerR, startAngle, endAngle) {
    const startOuter = polarToCartesian(cx, cy, outerR, endAngle);
    const endOuter = polarToCartesian(cx, cy, outerR, startAngle);
    const startInner = polarToCartesian(cx, cy, innerR, endAngle);
    const endInner = polarToCartesian(cx, cy, innerR, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

    return [
      'M', startOuter.x.toFixed(2), startOuter.y.toFixed(2),
      'A', outerR.toFixed(2), outerR.toFixed(2), 0, largeArcFlag, 0, endOuter.x.toFixed(2), endOuter.y.toFixed(2),
      'L', endInner.x.toFixed(2), endInner.y.toFixed(2),
      'A', innerR.toFixed(2), innerR.toFixed(2), 0, largeArcFlag, 1, startInner.x.toFixed(2), startInner.y.toFixed(2),
      'Z'
    ].join(' ');
  }

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderRoseChartSVG(constructs, options = {}) {
    const size = options.size || 640;
    const cx = size / 2;
    const cy = size / 2;
    const innerR = 26;
    const maxR = 186;
    const labelR = 214;
    const total = constructs.length;
    const sliceDeg = 360 / total;
    const gapDeg = 1.4;
    const rings = [25, 50, 75, 100];

    let gridSvg = '';
    rings.forEach((pct) => {
      const r = innerR + ((maxR - innerR) * pct) / 100;
      const isOuter = pct === 100;
      gridSvg += `
        <circle
          cx="${cx}" cy="${cy}" r="${r.toFixed(2)}"
          fill="none"
          stroke="${isOuter ? '#CBD5E1' : '#E2E8F0'}"
          stroke-width="${isOuter ? '1.1' : '0.9'}"
          ${isOuter ? '' : 'stroke-dasharray="2 3"'}
        />
      `;
    });

    let spokesSvg = '';
    for (let i = 0; i < total; i++) {
      const angle = i * sliceDeg;
      const p1 = polarToCartesian(cx, cy, innerR, angle);
      const p2 = polarToCartesian(cx, cy, maxR, angle);
      spokesSvg += `
        <line
          x1="${p1.x.toFixed(2)}" y1="${p1.y.toFixed(2)}"
          x2="${p2.x.toFixed(2)}" y2="${p2.y.toFixed(2)}"
          stroke="#F1F5F9"
          stroke-width="1"
        />
      `;
    }

    const groupRanges = [
      { startIdx: 0, endIdx: 5, color: '#0F4C81' },
      { startIdx: 5, endIdx: 10, color: '#047857' },
      { startIdx: 10, endIdx: 16, color: '#C2410C' }
    ];

    let groupArcsSvg = '';
    groupRanges.forEach((g) => {
      const startA = g.startIdx * sliceDeg + 1.5;
      const endA = g.endIdx * sliceDeg - 1.5;
      const arcR = maxR + 8;
      const pStart = polarToCartesian(cx, cy, arcR, endA);
      const pEnd = polarToCartesian(cx, cy, arcR, startA);
      const largeArc = endA - startA > 180 ? 1 : 0;
      groupArcsSvg += `
        <path
          d="M ${pStart.x.toFixed(2)} ${pStart.y.toFixed(2)} A ${arcR} ${arcR} 0 ${largeArc} 0 ${pEnd.x.toFixed(2)} ${pEnd.y.toFixed(2)}"
          fill="none"
          stroke="${g.color}"
          stroke-width="2.5"
          stroke-linecap="round"
          opacity="0.32"
        />
      `;
    });

    let wedgesSvg = '';
    let labelsSvg = '';

    constructs.forEach((c, idx) => {
      const startA = idx * sliceDeg + gapDeg / 2;
      const endA = (idx + 1) * sliceDeg - gapDeg / 2;
      const midA = (startA + endA) / 2;
      const effectivePct = Math.max(c.score, 4);
      const outerR = innerR + ((maxR - innerR) * effectivePct) / 100;
      const pathD = describeWedge(cx, cy, innerR, outerR, startA, endA);

      wedgesSvg += `
        <g class="rose-slice-group" data-construct-id="${escapeXml(c.id)}" tabindex="0" role="img" aria-label="${escapeXml(c.name)}: ${escapeXml(c.scoreFormatted)} de 100">
          <path
            class="rose-wedge"
            d="${pathD}"
            fill="${c.color}"
            fill-opacity="0.88"
            stroke="#FFFFFF"
            stroke-width="1.5"
          />
        </g>
      `;

      const lp = polarToCartesian(cx, cy, labelR, midA);
      let textAnchor = 'middle';
      if (midA > 12 && midA < 168) textAnchor = 'start';
      else if (midA > 192 && midA < 348) textAnchor = 'end';

      let dyTitle = '-2';
      if (midA <= 12 || midA >= 348) dyTitle = '-8';
      else if (midA >= 168 && midA <= 192) dyTitle = '4';

      labelsSvg += `
        <g class="rose-label-group" data-construct-id="${escapeXml(c.id)}">
          <text
            x="${lp.x.toFixed(2)}"
            y="${lp.y.toFixed(2)}"
            dy="${dyTitle}"
            text-anchor="${textAnchor}"
            font-size="10.5"
            font-weight="600"
            fill="#1E293B"
            font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif"
          >${escapeXml(c.shortName)}</text>
          <text
            x="${lp.x.toFixed(2)}"
            y="${(lp.y + 12).toFixed(2)}"
            dy="${dyTitle}"
            text-anchor="${textAnchor}"
            font-size="9.5"
            font-weight="700"
            fill="${c.color}"
            font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif"
          >${escapeXml(c.scoreFormatted)}</text>
        </g>
      `;
    });

    let ringLabelsSvg = '';
    rings.forEach((pct) => {
      const r = innerR + ((maxR - innerR) * pct) / 100;
      const yPos = cy - r + 3;
      ringLabelsSvg += `
        <rect x="${cx - 11}" y="${yPos - 9}" width="22" height="12" rx="3" fill="#FFFFFF" fill-opacity="0.92" />
        <text
          x="${cx}" y="${yPos}"
          text-anchor="middle"
          font-size="8.5"
          font-weight="600"
          fill="#94A3B8"
          font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif"
        >${pct}</text>
      `;
    });

    const centerSvg = `
      <circle cx="${cx}" cy="${cy}" r="${innerR}" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.2" />
      <text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="8" font-weight="600" fill="#94A3B8" font-family="Inter, sans-serif">ESCALA</text>
      <text x="${cx}" y="${cy + 9}" text-anchor="middle" font-size="9" font-weight="700" fill="#0F172A" font-family="Inter, sans-serif">0–100</text>
    `;

    return `
      <svg
        id="rose-chart-svg"
        class="rose-chart-svg"
        viewBox="0 0 ${size} ${size}"
        width="${size}"
        height="${size}"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Gráfico radial dos 16 constructos comportamentais de 0 a 100"
      >
        <rect x="0" y="0" width="${size}" height="${size}" fill="#FFFFFF" />
        ${gridSvg}
        ${spokesSvg}
        ${groupArcsSvg}
        ${wedgesSvg}
        ${ringLabelsSvg}
        ${centerSvg}
        ${labelsSvg}
      </svg>
    `;
  }

  function renderCultureAxisBar(axis) {
    const clampedScore = Math.max(0, Math.min(100, axis.score));
    const badgeAlignClass =
      clampedScore < 16 ? 'align-left' : clampedScore > 84 ? 'align-right' : 'align-center';

    return `
      <div class="axis-block">
        <div class="axis-head">
          <h3>${axis.title} — ${axis.interpretation}</h3>
          <span class="axis-head-right">Índice <strong>${axis.scoreFormatted}</strong> / 100</span>
        </div>

        <div class="axis-poles">
          <div class="axis-pole" style="color: ${axis.leftColor}">
            <strong>${axis.leftPole}</strong>
            <small>${axis.leftPercent.toFixed(0)}%</small>
          </div>
          <span class="axis-mid-label">Equilíbrio (50)</span>
          <div class="axis-pole right" style="color: ${axis.rightColor}">
            <strong>${axis.rightPole}</strong>
            <small>${axis.rightPercent.toFixed(0)}%</small>
          </div>
        </div>

        <div class="track-stage">
          <div class="result-pointer ${badgeAlignClass}" style="left: ${clampedScore}%;">
            <div class="result-pointer-pill">SEU RESULTADO · ${axis.scoreFormatted}</div>
            <div class="result-pointer-caret"></div>
          </div>

          <div class="bicolor-rail" aria-label="${axis.leftPole} versus ${axis.rightPole}: ${axis.scoreFormatted} de 100">
            <div class="rail-left" style="background: ${axis.leftColor};"></div>
            <div class="rail-split"></div>
            <div class="rail-right" style="background: ${axis.rightColor};"></div>
            <div class="rail-thumb" style="left: ${clampedScore}%;"></div>
          </div>

          <div class="rail-ticks">
            <span>0</span>
            <span>25</span>
            <span>50</span>
            <span>75</span>
            <span>100</span>
          </div>
        </div>

        <div class="extremes-pair">
          <div class="extreme-col">
            <h4>${axis.leftPole}</h4>
            <p>${axis.leftDescription}</p>
          </div>
          <div class="extreme-col">
            <h4>${axis.rightPole}</h4>
            <p>${axis.rightDescription}</p>
          </div>
        </div>
      </div>
    `;
  }

  function renderRiskMeter(m3) {
    const pos = Math.max(0, Math.min(100, m3.score));
    const alignClass = pos < 16 ? 'align-left' : pos > 84 ? 'align-right' : 'align-center';

    return `
      <div class="risk-meter-stage">
        <div class="risk-zones">
          <span class="${m3.profileKey === 'seguranca' ? 'active-zone' : ''}">Segurança e Estrutura (0–36)</span>
          <span class="${m3.profileKey === 'equilibrado' ? 'active-zone' : ''}">Equilibrado / Risco Calculado (37–63)</span>
          <span class="${m3.profileKey === 'risco' ? 'active-zone' : ''}">Risco e Incerteza (64–100)</span>
        </div>
        <div class="track-stage">
          <div class="result-pointer ${alignClass}" style="left: ${pos}%;">
            <div class="result-pointer-pill">SEU ÍNDICE · ${m3.scoreFormatted}</div>
            <div class="result-pointer-caret"></div>
          </div>
          <div class="risk-rail">
            <div class="risk-seg-sec"></div>
            <div class="risk-seg-bal"></div>
            <div class="risk-seg-risk"></div>
            <div class="rail-thumb" style="left: ${pos}%;"></div>
          </div>
        </div>
      </div>
    `;
  }

  function bindRoseInteractivity(containerEl, constructsMap) {
    const inspector = containerEl.querySelector('#rose-tooltip');
    if (!inspector) return;

    const slices = containerEl.querySelectorAll('.rose-slice-group');
    const legendItems = containerEl.querySelectorAll('.legend-item');

    function highlight(constructId) {
      slices.forEach((el) => {
        const isTarget = el.dataset.constructId === constructId;
        el.classList.toggle('is-active', isTarget);
        el.classList.toggle('is-dimmed', Boolean(constructId) && !isTarget);
      });
      legendItems.forEach((el) => {
        el.classList.toggle('is-active', el.dataset.constructId === constructId);
      });

      if (constructId && constructsMap[constructId]) {
        const c = constructsMap[constructId];
        inspector.innerHTML = `
          <div class="inspector-top">
            <span class="swatch" style="background:${c.color}"></span>
            <strong>${c.name}</strong>
            <span style="font-size:12px;color:#64748B;">${c.groupName} · ${c.level.label}</span>
            <span class="inspector-score">${c.scoreFormatted}</span>
          </div>
          <p>${c.description}</p>
        `;
        inspector.classList.add('is-visible');
      } else {
        inspector.classList.remove('is-visible');
        inspector.textContent =
          'Passe o cursor sobre uma fatia do gráfico ou item do ranking para visualizar a definição do constructo.';
      }
    }

    slices.forEach((slice) => {
      const id = slice.dataset.constructId;
      slice.addEventListener('mouseenter', () => highlight(id));
      slice.addEventListener('focus', () => highlight(id));
      slice.addEventListener('mouseleave', () => highlight(null));
      slice.addEventListener('blur', () => highlight(null));
    });

    legendItems.forEach((item) => {
      const id = item.dataset.constructId;
      item.addEventListener('mouseenter', () => highlight(id));
      item.addEventListener('mouseleave', () => highlight(null));
    });
  }

  return {
    renderRoseChartSVG,
    renderCultureAxisBar,
    renderRiskMeter,
    bindRoseInteractivity
  };
})();

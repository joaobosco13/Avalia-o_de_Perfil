/**
 * Gerador de Relatório Completo em PDF (Formato A4 Retrato)
 * ---------------------------------------------------------
 * Estratégia dupla robusta:
 *  1. Geração direta de arquivo .pdf via jsPDF + html2canvas renderizando cada
 *     página A4 individualmente com design editorial limpo (zero cortes de
 *     gráficos ou textos, cabeçalho/rodapé consistentes com nome e data, e
 *     gráfico SVG rasterizado em alta resolução 1280px).
 *  2. Fallback automático para impressão vetorial nativa (@media print).
 */

window.AssessmentPDF = (function () {
  'use strict';

  function formatDateBR(isoString) {
    try {
      return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }).format(new Date(isoString));
    } catch {
      return new Date().toLocaleDateString('pt-BR');
    }
  }

  function sanitizeFilename(name) {
    return (
      (name || 'Participante')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 42) || 'Participante'
    );
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function svgToHighResPng(svgString, targetPx = 1280) {
    return new Promise((resolve, reject) => {
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.onload = function () {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = targetPx;
          canvas.height = targetPx;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetPx, targetPx);
          ctx.drawImage(img, 0, 0, targetPx, targetPx);
          const dataUrl = canvas.toDataURL('image/png', 1.0);
          URL.revokeObjectURL(url);
          resolve(dataUrl);
        } catch (err) {
          URL.revokeObjectURL(url);
          reject(err);
        }
      };
      img.onerror = function (err) {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }

  function buildPageChrome(pageNum, totalPages, participantName, dateStr, bodyHtml) {
    return `
      <div class="pdf-sheet" data-pdf-page="${pageNum}">
        <div class="pdf-sheet-header">
          <span><strong>Perfil &amp; Cultura</strong> · Relatório Comportamental e Cultural</span>
          <span class="tabular">${escapeHtml(participantName)} · ${escapeHtml(dateStr)}</span>
        </div>
        <div class="pdf-sheet-body">${bodyHtml}</div>
        <div class="pdf-sheet-footer">
          <span>Tendência comportamental no momento atual — uso para autoconhecimento e desenvolvimento.</span>
          <span class="tabular">Página ${pageNum} de ${totalPages}</span>
        </div>
      </div>
    `;
  }

  function buildConstructTableRows(constructsSlice) {
    return constructsSlice
      .map(
        (c) => `
          <tr>
            <td style="width: 24%; padding: 9px 10px;">
              <div class="construct-title-cell" style="font-size: 11.5px; margin-bottom: 2px;">
                <span class="swatch" style="background:${c.color}"></span>
                <span>${escapeHtml(c.name)}</span>
              </div>
              <div class="construct-group-meta" style="font-size: 10px;">${escapeHtml(c.groupName)}</div>
            </td>
            <td class="score-cell" style="width: 14%; padding: 9px 10px;">
              <div class="score-cell-num" style="font-size: 12px;">${c.scoreFormatted}</div>
              <div class="thin-bar" style="margin: 4px 0 3px;">
                <div class="thin-bar-fill" style="width:${c.score}%;background:${c.color};"></div>
              </div>
              <div class="score-cell-level" style="font-size: 9.5px;">${escapeHtml(c.level.label)}</div>
            </td>
            <td style="width: 31%; padding: 9px 10px; font-size: 10.5px;">${escapeHtml(c.description)}</td>
            <td style="width: 31%; padding: 9px 10px; font-size: 10.5px;">${escapeHtml(c.orgBenefit)}</td>
          </tr>
        `
      )
      .join('');
  }

  function buildPaginatedHtml(results, data, rosePngDataUrl) {
    const dateStr = formatDateBR(results.evaluatedAt);
    const p = results.participant;
    const totalPages = 7;

    // Página 1: Capa Editorial Executiva + Métricas + Destaques (Top 3 + 2 Desenvolvimento)
    const page1 = `
      <div style="padding-bottom: 16px; border-bottom: 2px solid #0F172A; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: flex-end; gap: 18px;">
        <div>
          <div style="font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: #0F4C81; margin-bottom: 6px;">
            Relatório Executivo de Perfil
          </div>
          <h1 style="font-size: 22px; font-weight: 800; letter-spacing: -0.025em; margin-bottom: 4px; color: #0F172A;">
            Avaliação Comportamental e Cultural
          </h1>
          <p style="font-size: 12px; color: #64748B;">
            Síntese integrada dos 4 módulos avaliados em escala padronizada de 0 a 100.
          </p>
        </div>
        <div style="min-width: 220px; border-left: 1px solid #E2E8F0; padding-left: 14px; font-size: 11px; line-height: 1.65; color: #475569;">
          <div><span style="color:#94A3B8;">Participante:</span> <strong style="color:#0F172A;">${escapeHtml(p.name)}</strong></div>
          <div><span style="color:#94A3B8;">Cargo / Área:</span> <strong style="color:#0F172A;">${escapeHtml(p.role)}</strong></div>
          ${p.email ? `<div><span style="color:#94A3B8;">E-mail:</span> <strong style="color:#0F172A;">${escapeHtml(p.email)}</strong></div>` : ''}
          <div><span style="color:#94A3B8;">Data:</span> <strong class="tabular" style="color:#0F172A;">${escapeHtml(dateStr)}</strong></div>
        </div>
      </div>

      <div class="metrics-band" style="margin-bottom: 20px;">
        <div class="metric-cell" style="padding: 13px 14px;">
          <div class="metric-label" style="font-size: 10.5px;">Cultura preferencial</div>
          <div class="metric-value is-text" style="font-size: 13.5px;">${escapeHtml(results.m1.quadrant.name.split('(')[0].trim())}</div>
          <div class="metric-meta tabular" style="font-size: 10.5px;">Eixos: ${results.m1.axes.internal_external.scoreFormatted} / ${results.m1.axes.stability_flexibility.scoreFormatted}</div>
        </div>
        <div class="metric-cell" style="padding: 13px 14px;">
          <div class="metric-label" style="font-size: 10.5px;">Média 16 constructos</div>
          <div class="metric-value" style="font-size: 18px;">${results.m2.overallAverageFormatted}</div>
          <div class="metric-meta" style="font-size: 10.5px;">Escala padronizada 0–100</div>
        </div>
        <div class="metric-cell" style="padding: 13px 14px;">
          <div class="metric-label" style="font-size: 10.5px;">Motivação e risco</div>
          <div class="metric-value" style="font-size: 18px;">${results.m3.scoreFormatted}</div>
          <div class="metric-meta" style="font-size: 10.5px;">${escapeHtml(results.m3.profile.badge)}</div>
        </div>
        <div class="metric-cell" style="padding: 13px 14px;">
          <div class="metric-label" style="font-size: 10.5px;">Índice SJT social</div>
          <div class="metric-value" style="font-size: 18px;">${results.m4.overallScoreFormatted}</div>
          <div class="metric-meta" style="font-size: 10.5px;">4 competências sociais</div>
        </div>
      </div>

      <div class="insights-columns" style="grid-template-columns: 1.15fr 0.85fr; gap: 22px; margin-bottom: 18px;">
        <div>
          <h3 class="insight-col-title" style="font-size: 13px; margin-bottom: 10px;">
            <span class="insight-col-dot" style="background: #047857;"></span>
            Top 3 maiores notas
          </h3>
          <ol class="insight-list">
            ${results.m2.top3
              .map(
                (c, i) => `
                  <li class="insight-item" style="padding: 10px 0;">
                    <div class="insight-item-top">
                      <span class="insight-item-name" style="font-size: 12.5px;">
                        <span class="swatch" style="background:${c.color}"></span>
                        ${i + 1}. ${escapeHtml(c.name)}
                      </span>
                      <span class="insight-item-score" style="color:${c.color}; font-size: 13px;">${c.scoreFormatted}</span>
                    </div>
                    <p style="font-size: 11.2px;">${escapeHtml(c.orgBenefit)}</p>
                  </li>
                `
              )
              .join('')}
          </ol>
        </div>

        <div>
          <h3 class="insight-col-title" style="font-size: 13px; margin-bottom: 10px;">
            <span class="insight-col-dot" style="background: #B45309;"></span>
            2 pontos de desenvolvimento
          </h3>
          <ul class="insight-list">
            ${results.m2.development2
              .map(
                (c) => `
                  <li class="insight-item" style="padding: 10px 0;">
                    <div class="insight-item-top">
                      <span class="insight-item-name" style="font-size: 12.5px;">
                        <span class="swatch" style="background:${c.color}"></span>
                        ${escapeHtml(c.name)}
                      </span>
                      <span class="insight-item-score" style="color:${c.color}; font-size: 13px;">${c.scoreFormatted}</span>
                    </div>
                    <p style="font-size: 11.2px;">${escapeHtml(c.developmentTip)}</p>
                  </li>
                `
              )
              .join('')}
          </ul>
        </div>
      </div>

      <div style="padding: 12px 14px; border-radius: 8px; background: #F8FAFC; border: 1px solid #E2E8F0; font-size: 10.8px; color: #475569; line-height: 1.55;">
        <strong style="color:#0F172A;">Guia de leitura:</strong> Todas as escalas estão padronizadas de 0 a 100. Notas mais altas indicam maior frequência ou intensidade da preferência declarada — nunca "certo" ou "errado". Utilize este diagnóstico em conjunto com feedbacks reais do contexto de trabalho.
      </div>
    `;

    // Página 2: Módulo 1 — Estilo de Trabalho (Cultura Organizacional)
    const page2 = `
      <div class="section-head" style="margin-bottom: 18px; padding-bottom: 12px;">
        <div>
          <div class="section-index">Módulo 01 · Cultura Organizacional</div>
          <h2 style="font-size: 18px;">Estilo de trabalho (Valores Concorrentes)</h2>
          <p style="font-size: 11.8px;">Posicionamento nos dois eixos culturais com base no modelo de Robert E. Quinn.</p>
        </div>
      </div>
      <div class="axes-list" style="gap: 20px;">
        ${window.AssessmentCharts.renderCultureAxisBar(results.m1.axes.internal_external)}
        ${window.AssessmentCharts.renderCultureAxisBar(results.m1.axes.stability_flexibility)}
      </div>
      <div class="quadrant-note" style="margin-top: 18px; padding: 14px 16px;">
        <strong style="font-size: 13.5px;">Afinidade cultural predominante: ${escapeHtml(results.m1.quadrant.name)}</strong>
        <p style="font-size: 12px;">${escapeHtml(results.m1.quadrant.summary)}</p>
      </div>
    `;

    // Página 3: Módulo 2 (Parte 1) — Gráfico Polar + Legenda Ordenada
    const page3 = `
      <div class="section-head" style="margin-bottom: 16px; padding-bottom: 10px;">
        <div>
          <div class="section-index">Módulo 02 · Perfil Comportamental (16 Constructos)</div>
          <h2 style="font-size: 18px;">Mapa radial dos 16 constructos comportamentais</h2>
          <p style="font-size: 11.8px;">Distribuição proporcional de 0 a 100 agrupada por afinidade semântica e ordenada por pontuação.</p>
        </div>
        <div class="section-score-figure">
          <strong style="font-size: 20px;">${results.m2.overallAverageFormatted}</strong>
          <span>Média geral</span>
        </div>
      </div>

      <div class="cluster-strip" style="gap: 10px; margin-bottom: 16px;">
        ${results.m2.groupAverages
          .map(
            (g) => `
              <div class="cluster-item" style="padding: 10px 12px;">
                <div class="cluster-item-left">
                  <span class="cluster-bar" style="background:${g.accent}; height: 22px;"></span>
                  <div>
                    <strong style="font-size: 11.5px;">${escapeHtml(g.name)}</strong>
                    <small style="font-size: 10px;">${g.count} constructos</small>
                  </div>
                </div>
                <span class="cluster-score" style="color:${g.accent}; font-size: 15px;">${g.averageFormatted}</span>
              </div>
            `
          )
          .join('')}
      </div>

      <div style="display: flex; gap: 18px; align-items: flex-start;">
        <div style="width: 390px; flex-shrink: 0; border: 1px solid #E2E8F0; border-radius: 10px; padding: 8px; background: #FFFFFF;">
          <img class="pdf-chart-img" src="${rosePngDataUrl}" alt="Gráfico radial dos 16 constructos" />
        </div>
        <div class="legend-column" style="flex: 1; min-width: 0; padding-left: 16px;">
          <div class="legend-head" style="margin-bottom: 8px;">
            <h3 style="font-size: 12.5px;">Ranking ordenado</h3>
            <span style="font-size: 10.5px;">Nota (0–100)</span>
          </div>
          <ol class="legend-list">
            ${results.m2.sortedDesc
              .map(
                (c, idx) => `
                  <li class="legend-item" style="padding: 4.5px 6px; font-size: 11px;">
                    <span class="legend-rank">${String(idx + 1).padStart(2, '0')}</span>
                    <span class="swatch" style="background:${c.color}"></span>
                    <span class="legend-name">${escapeHtml(c.name)}</span>
                    <span class="legend-score" style="font-size: 11.5px;">${c.scoreFormatted}</span>
                  </li>
                `
              )
              .join('')}
          </ol>
        </div>
      </div>
    `;

    // Páginas 4 e 5: Tabela Detalhada dos 16 Constructos (8 por página)
    const first8 = results.m2.sortedDesc.slice(0, 8);
    const last8 = results.m2.sortedDesc.slice(8, 16);

    const tableHeader = `
      <thead>
        <tr>
          <th style="padding: 9px 10px; font-size: 10px;">Constructo</th>
          <th style="padding: 9px 10px; font-size: 10px;">Nota (0–100)</th>
          <th style="padding: 9px 10px; font-size: 10px;">Descrição comportamental</th>
          <th style="padding: 9px 10px; font-size: 10px;">Benefício organizacional</th>
        </tr>
      </thead>
    `;

    const page4 = `
      <div class="section-head" style="margin-bottom: 14px; padding-bottom: 10px;">
        <div>
          <div class="section-index">Módulo 02 · Detalhamento (1 de 2)</div>
          <h2 style="font-size: 17px;">Descrição e benefício organizacional (Posições 1 a 8)</h2>
        </div>
      </div>
      <div class="data-table-wrap">
        <table class="data-table">
          ${tableHeader}
          <tbody>${buildConstructTableRows(first8)}</tbody>
        </table>
      </div>
    `;

    const page5 = `
      <div class="section-head" style="margin-bottom: 14px; padding-bottom: 10px;">
        <div>
          <div class="section-index">Módulo 02 · Detalhamento (2 de 2)</div>
          <h2 style="font-size: 17px;">Descrição e benefício organizacional (Posições 9 a 16)</h2>
        </div>
      </div>
      <div class="data-table-wrap">
        <table class="data-table">
          ${tableHeader}
          <tbody>${buildConstructTableRows(last8)}</tbody>
        </table>
      </div>
    `;

    // Página 6: Módulo 3 — Teste de Inferência (Motivação e Risco)
    const page6 = `
      <div class="section-head" style="margin-bottom: 16px; padding-bottom: 10px;">
        <div>
          <div class="section-index">Módulo 03 · Teste de Inferência (CRT / Motivação)</div>
          <h2 style="font-size: 18px;">Postura diante de risco e incerteza</h2>
          <p style="font-size: 11.8px;">Inclinação para autonomia e tomada de risco versus busca por segurança e previsibilidade.</p>
        </div>
        <div class="section-score-figure">
          <strong style="font-size: 20px;">${results.m3.scoreFormatted}</strong>
          <span>Índice 0–100</span>
        </div>
      </div>

      <div class="profile-headline-row" style="margin-bottom: 6px;">
        <h3 style="font-size: 16.5px;">${escapeHtml(results.m3.profile.title)}</h3>
        <span class="profile-ratio tabular" style="font-size: 11.5px;">
          Risco/autonomia: <strong>${results.m3.riskChoices}</strong> · Segurança/estrutura: <strong>${results.m3.securityChoices}</strong>
        </span>
      </div>
      <p class="profile-summary-text" style="font-size: 12.5px; margin-bottom: 18px;">${escapeHtml(results.m3.profile.summary)}</p>

      ${window.AssessmentCharts.renderRiskMeter(results.m3)}

      <div class="subdim-row" style="gap: 16px; margin-bottom: 20px;">
        ${results.m3.dimensions
          .map(
            (d) => `
              <div>
                <div class="subdim-item-top" style="font-size: 11.5px;">
                  <span>${escapeHtml(d.name)}</span>
                  <strong>${d.scoreFormatted}</strong>
                </div>
                <div class="thin-bar">
                  <div class="thin-bar-fill" style="width:${d.score}%;background:${results.m3.profile.color};"></div>
                </div>
              </div>
            `
          )
          .join('')}
      </div>

      <div class="two-col-notes" style="gap: 20px; padding-top: 16px;">
        <div class="notes-col">
          <h4 style="font-size: 12.5px; color: #047857;">Pontos fortes na tomada de decisão</h4>
          <ul style="font-size: 11.8px;">
            ${results.m3.profile.strengths.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
          </ul>
        </div>
        <div class="notes-col">
          <h4 style="font-size: 12.5px; color: #B45309;">Pontos de atenção recomendados</h4>
          <ul style="font-size: 11.8px;">
            ${results.m3.profile.watchouts.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;

    // Página 7: Módulo 4 — Teste Situacional (SJT - Habilidades Sociais) + Rodapé Ético
    const page7 = `
      <div class="section-head" style="margin-bottom: 16px; padding-bottom: 10px;">
        <div>
          <div class="section-index">Módulo 04 · Teste Situacional (SJT)</div>
          <h2 style="font-size: 18px;">Habilidades sociais e atuação em equipe</h2>
          <p style="font-size: 11.8px;">Síntese personalizada de reação a problemas complexos, feedback, cooperação e gestão de conflitos.</p>
        </div>
        <div class="section-score-figure">
          <strong style="font-size: 20px;">${results.m4.overallScoreFormatted}</strong>
          <span>Índice SJT</span>
        </div>
      </div>

      <div class="sjt-narrative" style="padding: 16px 18px; margin-bottom: 18px;">
        <h3 style="font-size: 15px;">${escapeHtml(results.m4.personalizedSynthesis.title)}</h3>
        <p style="font-size: 12px;">${escapeHtml(results.m4.personalizedSynthesis.opening)}</p>
        <p style="font-size: 12px;">${escapeHtml(results.m4.personalizedSynthesis.teamAndConflict)}</p>
        <p style="font-size: 12px;">${escapeHtml(results.m4.personalizedSynthesis.growthAngle)}</p>
      </div>

      <div class="sjt-grid" style="gap: 16px 24px; margin-bottom: 20px;">
        ${results.m4.competencies
          .map(
            (comp) => `
              <div class="sjt-item" style="padding-top: 10px;">
                <div class="sjt-item-top">
                  <h4 style="font-size: 12.8px;">${escapeHtml(comp.name)}</h4>
                  <span class="sjt-item-score" style="color:${comp.color};font-size:13.5px;">${comp.scoreFormatted}</span>
                </div>
                <div class="thin-bar">
                  <div class="thin-bar-fill" style="width:${comp.score}%;background:${comp.color};"></div>
                </div>
                <p style="font-size: 11.2px; margin-top: 6px;">${escapeHtml(comp.narrative)}</p>
              </div>
            `
          )
          .join('')}
      </div>

      <div style="padding: 12px 14px; border-radius: 8px; background: #F8FAFC; border: 1px solid #E2E8F0; font-size: 10.6px; color: #475569; line-height: 1.55;">
        ${escapeHtml(data.meta.ethicsDisclaimer)}
      </div>
    `;

    const pages = [page1, page2, page3, page4, page5, page6, page7];
    return pages
      .map((content, idx) => buildPageChrome(idx + 1, totalPages, p.name, dateStr, content))
      .join('');
  }

  /**
   * Coleta todas as regras CSS locais ativas para injetar inline no clone do html2canvas.
   * Evita re-fetch de <link rel="stylesheet"> dentro do iframe interno (previne erros de MIME/CORS).
   */
  function collectInlineCss() {
    let cssText = '';
    for (let i = 0; i < document.styleSheets.length; i++) {
      const sheet = document.styleSheets[i];
      try {
        const rules = sheet.cssRules || sheet.rules;
        if (!rules) continue;
        for (let j = 0; j < rules.length; j++) {
          cssText += rules[j].cssText + '\n';
        }
      } catch {
        // Ignora folhas cross-origin (ex.: Google Fonts)
      }
    }
    return cssText;
  }

  async function exportReportPDF(results, data, onStatus) {
    const notify = typeof onStatus === 'function' ? onStatus : () => {};
    const hasLibraries =
      typeof window.html2canvas === 'function' &&
      window.jspdf &&
      typeof window.jspdf.jsPDF === 'function';

    if (!hasLibraries) {
      notify('Abrindo visualização otimizada de impressão / PDF A4...');
      window.print();
      return { mode: 'print' };
    }

    let stagingEl = null;
    try {
      notify('Preparando gráficos em alta resolução e páginas A4...');
      const roseSvg = window.AssessmentCharts.renderRoseChartSVG(results.m2.constructs, { size: 640 });
      const rosePng = await svgToHighResPng(roseSvg, 1280);
      const inlineCss = collectInlineCss();

      stagingEl = document.createElement('div');
      stagingEl.className = 'pdf-staging-root';
      stagingEl.innerHTML = buildPaginatedHtml(results, data, rosePng);
      document.body.appendChild(stagingEl);

      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      await new Promise((r) => setTimeout(r, 120));

      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true
      });

      const pageW = pdf.internal.pageSize.getWidth(); // 210mm
      const pageH = pdf.internal.pageSize.getHeight(); // 297mm
      const marginX = 6;
      const marginY = 6;
      const maxW = pageW - marginX * 2;
      const maxH = pageH - marginY * 2;

      const sheets = stagingEl.querySelectorAll('.pdf-sheet');
      for (let i = 0; i < sheets.length; i++) {
        notify(`Renderizando página ${i + 1} de ${sheets.length}...`);
        const canvas = await window.html2canvas(sheets[i], {
          scale: 2,
          useCORS: true,
          backgroundColor: '#FFFFFF',
          logging: false,
          windowWidth: 794,
          ignoreElements: function (el) {
            return el.tagName === 'LINK' && el.getAttribute('rel') === 'stylesheet';
          },
          onclone: function (clonedDoc) {
            clonedDoc.querySelectorAll('link[rel="stylesheet"]').forEach((linkEl) => {
              linkEl.remove();
            });
            const styleEl = clonedDoc.createElement('style');
            styleEl.textContent = inlineCss;
            clonedDoc.head.appendChild(styleEl);
          }
        });

        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        let renderW = maxW;
        let renderH = (canvas.height * renderW) / canvas.width;

        if (renderH > maxH) {
          renderH = maxH;
          renderW = (canvas.width * renderH) / canvas.height;
        }

        const offsetX = (pageW - renderW) / 2;
        if (i > 0) pdf.addPage('a4', 'portrait');
        pdf.addImage(imgData, 'JPEG', offsetX, marginY, renderW, renderH, undefined, 'FAST');
      }

      const dateSlug = new Date(results.evaluatedAt).toISOString().slice(0, 10);
      const filename = `Relatorio_Perfil_${sanitizeFilename(results.participant.name)}_${dateSlug}.pdf`;
      pdf.save(filename);
      notify(`Relatório PDF gerado: ${filename}`);
      return { mode: 'download', filename };
    } catch (err) {
      console.error('Erro na geração direta de PDF; usando fallback de impressão:', err);
      notify('Usando modo nativo de impressão A4 do navegador...');
      window.print();
      return { mode: 'print-fallback', error: err };
    } finally {
      if (stagingEl && stagingEl.parentNode) {
        stagingEl.parentNode.removeChild(stagingEl);
      }
    }
  }

  /**
   * Constrói o PDF Simplificado (2 páginas A4 em linguagem acessível para qualquer público).
   */
  function buildSimplifiedPdfHtml(results) {
    const dateStr = formatDateBR(results.evaluatedAt);
    const p = results.participant;
    const simp =
      results.simplified ||
      (window.AssessmentScoring &&
        window.AssessmentScoring.buildSimplifiedReport(results.m1, results.m2, results.m3, results.m4));

    const totalPages = 2;

    const page1 = `
      <div style="padding-bottom: 14px; border-bottom: 2px solid #0F172A; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: flex-end; gap: 18px;">
        <div>
          <div style="font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: #0F4C81; margin-bottom: 5px;">
            Relatório Simplificado · Leitura Fácil
          </div>
          <h1 style="font-size: 21px; font-weight: 800; letter-spacing: -0.025em; margin-bottom: 4px; color: #0F172A;">
            Resumo Prático do Perfil Profissional
          </h1>
          <p style="font-size: 12px; color: #64748B;">
            Explicação direta de como a pessoa trabalha, área com mais afinidade e nível de maturidade.
          </p>
        </div>
        <div style="min-width: 220px; border-left: 1px solid #E2E8F0; padding-left: 14px; font-size: 11px; line-height: 1.65; color: #475569;">
          <div><span style="color:#94A3B8;">Participante:</span> <strong style="color:#0F172A;">${escapeHtml(p.name)}</strong></div>
          <div><span style="color:#94A3B8;">Cargo / Área:</span> <strong style="color:#0F172A;">${escapeHtml(p.role)}</strong></div>
          <div><span style="color:#94A3B8;">Data:</span> <strong class="tabular" style="color:#0F172A;">${escapeHtml(dateStr)}</strong></div>
        </div>
      </div>

      <div class="simple-summary-grid" style="gap: 14px; margin-bottom: 18px;">
        <div class="simple-highlight-card" style="padding: 16px 18px;">
          <div class="simple-kicker" style="font-size: 10px;">Tipo de profissional mais indicado</div>
          <div class="simple-highlight-top" style="margin-bottom: 6px;">
            <h3 style="font-size: 17px;">${escapeHtml(simp.primaryTrack.name)}</h3>
            <span class="simple-level-pill" style="background:${simp.primaryTrack.color}; font-size: 11px;">${simp.primaryTrack.scoreFormatted} / 100</span>
          </div>
          <p style="font-size: 12px; margin-bottom: 8px;">${escapeHtml(simp.primaryTrack.plainDescription)}</p>
          <div class="simple-roles-line" style="font-size: 11.2px; padding-top: 8px;">
            <strong>Cargos parecidos:</strong> ${escapeHtml(simp.primaryTrack.exampleRoles)}<br/>
            <strong>Segunda área forte:</strong> ${escapeHtml(simp.secondaryTrack.name)} (${simp.secondaryTrack.scoreFormatted})
          </div>
        </div>

        <div class="simple-highlight-card" style="padding: 16px 18px;">
          <div class="simple-kicker" style="font-size: 10px;">Nível profissional estimado</div>
          <div class="simple-highlight-top" style="margin-bottom: 6px;">
            <h3 style="font-size: 17px;">${escapeHtml(simp.seniority.level)}</h3>
            <span class="simple-level-pill" style="background:${simp.seniority.color}; font-size: 11px;">${escapeHtml(simp.seniority.badge)}</span>
          </div>
          <p style="font-size: 12px; font-weight: 600; color: #0F172A; margin-bottom: 6px;">${escapeHtml(simp.seniority.headline)}</p>
          <p style="font-size: 11.8px;">${escapeHtml(simp.seniority.explanation)}</p>
        </div>
      </div>

      <div style="margin-bottom: 18px;">
        <h2 style="font-size: 15px; font-weight: 700; margin-bottom: 10px;">Afinidade com cada tipo de trabalho</h2>
        <div class="simple-tracks-list" style="gap: 10px;">
          ${simp.tracks
            .map(
              (t, idx) => `
                <div class="simple-track-row" style="padding-bottom: 8px;">
                  <div class="simple-track-head">
                    <span class="simple-track-title" style="font-size: 12.5px;">
                      <span class="swatch" style="background:${t.color};"></span>
                      ${escapeHtml(t.name)}
                      ${idx === 0 ? `<span class="simple-track-tag" style="font-size: 10px;">Principal</span>` : ''}
                      ${idx === 1 ? `<span class="simple-track-tag" style="font-size: 10px; background:#F1F5F9; color:#475569;">Apoio</span>` : ''}
                    </span>
                    <strong class="tabular" style="font-size: 12.5px; color:${t.color};">${t.scoreFormatted} / 100</strong>
                  </div>
                  <div class="thin-bar" style="margin: 4px 0;">
                    <div class="thin-bar-fill" style="width:${t.score}%; background:${t.color};"></div>
                  </div>
                  <div class="simple-track-desc" style="font-size: 11px; margin-top: 3px;">${escapeHtml(t.plainDescription)}</div>
                </div>
              `
            )
            .join('')}
        </div>
      </div>

      <div>
        <h2 style="font-size: 15px; font-weight: 700; margin-bottom: 10px;">Como essa pessoa funciona no dia a dia</h2>
        <div class="simple-daily-grid" style="gap: 14px;">
          <div class="simple-daily-item" style="padding-top: 8px;">
            <h3 style="font-size: 12.5px;">Ambiente ideal</h3>
            <p style="font-size: 11.5px;">${escapeHtml(simp.workStyleSimple)}</p>
          </div>
          <div class="simple-daily-item" style="padding-top: 8px;">
            <h3 style="font-size: 12.5px;">Riscos e novidades</h3>
            <p style="font-size: 11.5px;">${escapeHtml(simp.riskSimple)}</p>
          </div>
          <div class="simple-daily-item" style="padding-top: 8px;">
            <h3 style="font-size: 12.5px;">Trabalho em equipe</h3>
            <p style="font-size: 11.5px;">${escapeHtml(simp.teamSimple)}</p>
          </div>
        </div>
      </div>
    `;

    const page2 = `
      <div class="section-head" style="margin-bottom: 18px; padding-bottom: 10px;">
        <div>
          <div class="section-index">Relatório Simplificado · Pontos Práticos</div>
          <h2 style="font-size: 18px;">Pontos fortes, pontos de melhoria e guia para o líder</h2>
          <p style="font-size: 11.8px;">Resumo direto para ajudar na contratação, alocação ou acompanhamento no trabalho.</p>
        </div>
      </div>

      <div class="insights-columns" style="grid-template-columns: 1.15fr 0.85fr; gap: 22px; margin-bottom: 22px;">
        <div>
          <h3 class="insight-col-title" style="font-size: 13.5px; margin-bottom: 10px;">
            <span class="insight-col-dot" style="background: #047857;"></span>
            3 pontos mais fortes no dia a dia
          </h3>
          <ol class="insight-list">
            ${simp.simpleStrengths
              .map(
                (item, idx) => `
                  <li class="insight-item" style="padding: 10px 0;">
                    <div class="insight-item-top">
                      <span class="insight-item-name" style="font-size: 12.8px;">
                        <span class="swatch" style="background:${item.color}"></span>
                        ${idx + 1}. ${escapeHtml(item.simpleLabel)}
                      </span>
                      <span class="insight-item-score" style="color:${item.color}; font-size: 13px;">${item.scoreFormatted}</span>
                    </div>
                    <p style="font-size: 11.8px;">${escapeHtml(item.text)}</p>
                  </li>
                `
              )
              .join('')}
          </ol>
        </div>

        <div>
          <h3 class="insight-col-title" style="font-size: 13.5px; margin-bottom: 10px;">
            <span class="insight-col-dot" style="background: #B45309;"></span>
            2 pontos para desenvolver
          </h3>
          <ul class="insight-list">
            ${simp.simpleImprovements
              .map(
                (item) => `
                  <li class="insight-item" style="padding: 10px 0;">
                    <div class="insight-item-top">
                      <span class="insight-item-name" style="font-size: 12.8px;">
                        <span class="swatch" style="background:${item.color}"></span>
                        ${escapeHtml(item.simpleLabel)}
                      </span>
                      <span class="insight-item-score" style="color:${item.color}; font-size: 13px;">${item.scoreFormatted}</span>
                    </div>
                    <p style="font-size: 11.8px;">${escapeHtml(item.text)}</p>
                  </li>
                `
              )
              .join('')}
          </ul>
        </div>
      </div>

      <div style="margin-bottom: 22px;">
        <h3 style="font-size: 14.5px; font-weight: 700; margin-bottom: 12px;">Guia rápido para liderança e contratação</h3>
        <div class="simple-guide-grid" style="gap: 12px;">
          <div class="simple-guide-box" style="padding: 13px 14px;">
            <h4 style="font-size: 12.5px;">Onde costuma render mais</h4>
            <p style="font-size: 11.5px;">${escapeHtml(simp.practicalGuide.whereThrives)}</p>
          </div>
          <div class="simple-guide-box" style="padding: 13px 14px;">
            <h4 style="font-size: 12.5px;">Como acompanhar melhor</h4>
            <p style="font-size: 11.5px;">${escapeHtml(simp.practicalGuide.howToManage)}</p>
          </div>
          <div class="simple-guide-box" style="padding: 13px 14px;">
            <h4 style="font-size: 12.5px;">Próximo passo de evolução</h4>
            <p style="font-size: 11.5px;">${escapeHtml(simp.practicalGuide.nextStep)}</p>
          </div>
        </div>
      </div>

      <div style="padding: 13px 15px; border-radius: 8px; background: #F8FAFC; border: 1px solid #E2E8F0; font-size: 11px; color: #475569; line-height: 1.6;">
        ${escapeHtml(simp.plainDisclaimer)}
      </div>
    `;

    return [page1, page2]
      .map((content, idx) => buildPageChrome(idx + 1, totalPages, p.name, dateStr, content))
      .join('');
  }

  async function exportSimplifiedReportPDF(results, data, onStatus) {
    const notify = typeof onStatus === 'function' ? onStatus : () => {};
    const hasLibraries =
      typeof window.html2canvas === 'function' &&
      window.jspdf &&
      typeof window.jspdf.jsPDF === 'function';

    if (!hasLibraries) {
      notify('Abrindo visualização de impressão A4...');
      window.print();
      return { mode: 'print' };
    }

    let stagingEl = null;
    try {
      notify('Preparando relatório simplificado em PDF A4...');
      const inlineCss = collectInlineCss();

      stagingEl = document.createElement('div');
      stagingEl.className = 'pdf-staging-root';
      stagingEl.innerHTML = buildSimplifiedPdfHtml(results, data);
      document.body.appendChild(stagingEl);

      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      await new Promise((r) => setTimeout(r, 100));

      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true
      });

      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const marginX = 6;
      const marginY = 6;
      const maxW = pageW - marginX * 2;
      const maxH = pageH - marginY * 2;

      const sheets = stagingEl.querySelectorAll('.pdf-sheet');
      for (let i = 0; i < sheets.length; i++) {
        notify(`Renderizando página ${i + 1} de ${sheets.length} do resumo simplificado...`);
        const canvas = await window.html2canvas(sheets[i], {
          scale: 2,
          useCORS: true,
          backgroundColor: '#FFFFFF',
          logging: false,
          windowWidth: 794,
          ignoreElements: function (el) {
            return el.tagName === 'LINK' && el.getAttribute('rel') === 'stylesheet';
          },
          onclone: function (clonedDoc) {
            clonedDoc.querySelectorAll('link[rel="stylesheet"]').forEach((linkEl) => {
              linkEl.remove();
            });
            const styleEl = clonedDoc.createElement('style');
            styleEl.textContent = inlineCss;
            clonedDoc.head.appendChild(styleEl);
          }
        });

        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        let renderW = maxW;
        let renderH = (canvas.height * renderW) / canvas.width;
        if (renderH > maxH) {
          renderH = maxH;
          renderW = (canvas.width * renderH) / canvas.height;
        }
        const offsetX = (pageW - renderW) / 2;
        if (i > 0) pdf.addPage('a4', 'portrait');
        pdf.addImage(imgData, 'JPEG', offsetX, marginY, renderW, renderH, undefined, 'FAST');
      }

      const dateSlug = new Date(results.evaluatedAt).toISOString().slice(0, 10);
      const filename = `Relatorio_Simplificado_${sanitizeFilename(results.participant.name)}_${dateSlug}.pdf`;
      pdf.save(filename);
      notify(`Relatório simplificado gerado: ${filename}`);
      return { mode: 'download', filename };
    } catch (err) {
      console.error('Erro na geração do PDF simplificado; usando fallback de impressão:', err);
      notify('Usando modo nativo de impressão A4 do navegador...');
      window.print();
      return { mode: 'print-fallback', error: err };
    } finally {
      if (stagingEl && stagingEl.parentNode) {
        stagingEl.parentNode.removeChild(stagingEl);
      }
    }
  }

  return {
    exportReportPDF,
    exportSimplifiedReportPDF,
    formatDateBR
  };
})();

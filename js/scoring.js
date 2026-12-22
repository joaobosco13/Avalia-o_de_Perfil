/**
 * Motor de Cálculo e Interpretação (Escala 0 a 100)
 * -------------------------------------------------
 * Implementa a lógica matemática transparente para todos os 4 módulos:
 *  - Reversão de itens invertidos: valor = 6 - resposta
 *  - Normalização Likert 1..5 para 0..100: ((média - 1) / 4) * 100
 *  - Perfis interpretativos dinâmicos e visão executiva (Top 3 + 2 pontos de atenção)
 */

window.AssessmentScoring = (function () {
  'use strict';

  function round2(num) {
    return Math.round((num + Number.EPSILON) * 100) / 100;
  }

  function formatScore(num) {
    return round2(num).toFixed(2);
  }

  function normalizeLikert(mean) {
    return round2(((mean - 1) / 4) * 100);
  }

  function getConstructLevel(score) {
    if (score >= 80) return { label: 'Muito Alto', badgeClass: 'level-very-high' };
    if (score >= 60) return { label: 'Alto', badgeClass: 'level-high' };
    if (score >= 40) return { label: 'Moderado', badgeClass: 'level-moderate' };
    return { label: 'Em Desenvolvimento', badgeClass: 'level-low' };
  }

  function getAxisPositionLabel(score, leftPole, rightPole) {
    if (score <= 35) return `Tendência marcante para ${leftPole}`;
    if (score <= 46) return `Tendência moderada para ${leftPole}`;
    if (score < 54) return `Equilíbrio entre ${leftPole} e ${rightPole}`;
    if (score < 65) return `Tendência moderada para ${rightPole}`;
    return `Tendência marcante para ${rightPole}`;
  }

  /* -----------------------------------------------------------------------
   * Módulo 1: Estilo de Trabalho (Cultura Organizacional)
   * ----------------------------------------------------------------------- */
  function scoreModule1(answers, data) {
    const axisBuckets = {
      internal_external: [],
      stability_flexibility: []
    };

    data.module1.items.forEach((item) => {
      const raw = Number(answers[item.id]);
      if (!raw || raw < 1 || raw > 5) return;
      const adjusted = item.reversed ? 6 - raw : raw;
      axisBuckets[item.axis].push(adjusted);
    });

    const axesResult = {};
    Object.keys(axisBuckets).forEach((axisId) => {
      const vals = axisBuckets[axisId];
      const mean = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 3;
      const score = normalizeLikert(mean);
      const axisMeta = data.module1.axes[axisId];

      axesResult[axisId] = {
        ...axisMeta,
        mean: round2(mean),
        score,
        scoreFormatted: formatScore(score),
        leftPercent: round2(100 - score),
        rightPercent: score,
        interpretation: getAxisPositionLabel(score, axisMeta.leftPole, axisMeta.rightPole)
      };
    });

    const isExternal = axesResult.internal_external.score >= 50;
    const isFlexible = axesResult.stability_flexibility.score >= 50;

    let quadrantKey = 'estruturada';
    if (!isExternal && isFlexible) quadrantKey = 'colaborativa';
    else if (isExternal && isFlexible) quadrantKey = 'inovadora';
    else if (isExternal && !isFlexible) quadrantKey = 'resultados';

    const quadrant = data.module1.quadrants[quadrantKey];

    return {
      axes: axesResult,
      quadrantKey,
      quadrant
    };
  }

  /* -----------------------------------------------------------------------
   * Módulo 2: Perfil Comportamental (16 Constructos)
   * ----------------------------------------------------------------------- */
  function scoreModule2(answers, data) {
    const groupedValues = {};
    data.module2.constructs.forEach((c) => {
      groupedValues[c.id] = [];
    });

    data.module2.items.forEach((item) => {
      const raw = Number(answers[item.id]);
      if (!raw || raw < 1 || raw > 5) return;
      const adjusted = item.reversed ? 6 - raw : raw;
      if (groupedValues[item.constructId]) {
        groupedValues[item.constructId].push(adjusted);
      }
    });

    const constructs = data.module2.constructs.map((c) => {
      const vals = groupedValues[c.id] || [];
      const mean = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 3;
      const score = normalizeLikert(mean);
      const level = getConstructLevel(score);
      const groupMeta = data.module2.groups[c.group];

      return {
        ...c,
        groupName: groupMeta.name,
        groupSoftBg: groupMeta.softBg,
        groupBorder: groupMeta.border,
        itemCount: vals.length,
        mean: round2(mean),
        score,
        scoreFormatted: formatScore(score),
        level
      };
    });

    const sortedDesc = [...constructs].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.name.localeCompare(b.name, 'pt-BR');
    });

    const sortedAsc = [...constructs].sort((a, b) => {
      if (a.score !== b.score) return a.score - b.score;
      return a.name.localeCompare(b.name, 'pt-BR');
    });

    const overallAverage = round2(
      constructs.reduce((sum, c) => sum + c.score, 0) / constructs.length
    );

    // Médias por grupo semântico
    const groupAverages = Object.keys(data.module2.groups).map((groupId) => {
      const members = constructs.filter((c) => c.group === groupId);
      const avg = round2(members.reduce((sum, c) => sum + c.score, 0) / members.length);
      return {
        ...data.module2.groups[groupId],
        average: avg,
        averageFormatted: formatScore(avg),
        count: members.length
      };
    });

    return {
      constructs,
      sortedDesc,
      top3: sortedDesc.slice(0, 3),
      development2: sortedAsc.slice(0, 2),
      overallAverage,
      overallAverageFormatted: formatScore(overallAverage),
      groupAverages
    };
  }

  /* -----------------------------------------------------------------------
   * Módulo 3: Teste de Inferência (Motivação e Risco)
   * ----------------------------------------------------------------------- */
  function scoreModule3(answers, data) {
    const weights = [];
    const dimBuckets = { autonomia: [], incerteza: [], ousadia: [] };
    let riskChoices = 0;
    let securityChoices = 0;

    data.module3.items.forEach((item) => {
      const selectedId = answers[item.id];
      const option = item.options.find((o) => o.id === selectedId);
      if (!option) return;
      weights.push(option.weight);
      if (dimBuckets[item.dimension]) {
        dimBuckets[item.dimension].push(option.weight);
      }
      if (option.orientation === 'risco') riskChoices += 1;
      else securityChoices += 1;
    });

    const score = weights.length
      ? round2(weights.reduce((a, b) => a + b, 0) / weights.length)
      : 50;

    let profileKey = 'equilibrado';
    if (score < 37) profileKey = 'seguranca';
    else if (score >= 64) profileKey = 'risco';

    const dimensions = Object.keys(dimBuckets).map((dimId) => {
      const arr = dimBuckets[dimId];
      const avg = arr.length ? round2(arr.reduce((a, b) => a + b, 0) / arr.length) : 50;
      return {
        id: dimId,
        name: data.module3.dimensions[dimId],
        score: avg,
        scoreFormatted: formatScore(avg)
      };
    });

    return {
      score,
      scoreFormatted: formatScore(score),
      profileKey,
      profile: data.module3.profiles[profileKey],
      riskChoices,
      securityChoices,
      totalItems: data.module3.items.length,
      dimensions
    };
  }

  /* -----------------------------------------------------------------------
   * Módulo 4: Teste Situacional (SJT — Habilidades Sociais)
   * ----------------------------------------------------------------------- */
  function scoreModule4(answers, data) {
    const compBuckets = {};
    Object.keys(data.module4.competencies).forEach((key) => {
      compBuckets[key] = [];
    });

    data.module4.items.forEach((item) => {
      const selectedId = answers[item.id];
      const option = item.options.find((o) => o.id === selectedId);
      if (!option) return;
      if (compBuckets[item.competency]) {
        compBuckets[item.competency].push(option.weight);
      }
    });

    const competencies = Object.keys(data.module4.competencies).map((key) => {
      const meta = data.module4.competencies[key];
      const vals = compBuckets[key];
      const score = vals.length
        ? round2(vals.reduce((a, b) => a + b, 0) / vals.length)
        : 50;
      let narrative = meta.midText;
      let tier = 'Consolidado';
      if (score >= 80) {
        narrative = meta.highText;
        tier = 'Destaque';
      } else if (score < 55) {
        narrative = meta.lowText;
        tier = 'Em Evolução';
      }

      return {
        ...meta,
        score,
        scoreFormatted: formatScore(score),
        tier,
        narrative
      };
    });

    const overallScore = round2(
      competencies.reduce((sum, c) => sum + c.score, 0) / competencies.length
    );

    const sortedComps = [...competencies].sort((a, b) => b.score - a.score);
    const strongest = sortedComps[0];
    const opportunity = sortedComps[sortedComps.length - 1];

    let overallTitle = 'Atuação Social Equilibrada e Colaborativa';
    let openingParagraph =
      'Nas situações interpessoais de trabalho avaliadas, seu padrão de resposta demonstra equilíbrio entre foco na entrega e cuidado com as relações, contribuindo de maneira construtiva para o funcionamento da equipe.';

    if (overallScore >= 82) {
      overallTitle = 'Alta Maturidade Relacional e Colaborativa';
      openingParagraph =
        'Suas escolhas nos cenários situacionais evidenciam elevada habilidade social no ambiente corporativo: você tende a combinar diálogo aberto, postura propositiva diante de impasses e forte orientação à cooperação.';
    } else if (overallScore < 58) {
      overallTitle = 'Estilo Situacional Direto / Individual';
      openingParagraph =
        'Suas respostas indicam preferência por abordagens mais independentes ou formais diante de desafios interpessoais. Investir em alinhamentos preventivos e conversas diretas tende a ampliar significativamente seu impacto em equipe.';
    }

    const personalizedSynthesis = {
      title: overallTitle,
      opening: openingParagraph,
      teamAndConflict:
        `Seu principal ponto forte situacional aparece em ${strongest.name} (${strongest.scoreFormatted} pts). ` +
        `${strongest.narrative}`,
      growthAngle:
        strongest.id !== opportunity.id
          ? `Como oportunidade de evolução prática no dia a dia, merece atenção a dimensão de ${opportunity.name} (${opportunity.scoreFormatted} pts): ${opportunity.narrative}`
          : 'Mantenha a consistência demonstrada nas quatro frentes, compartilhando boas práticas de colaboração e resolução de impasses com a equipe.'
    };

    return {
      overallScore,
      overallScoreFormatted: formatScore(overallScore),
      competencies,
      strongest,
      opportunity,
      personalizedSynthesis
    };
  }

  /* -----------------------------------------------------------------------
   * Cálculo Integrado dos 4 Módulos
   * ----------------------------------------------------------------------- */
  function evaluateAll(state, data) {
    const m1 = scoreModule1(state.answers.m1 || {}, data);
    const m2 = scoreModule2(state.answers.m2 || {}, data);
    const m3 = scoreModule3(state.answers.m3 || {}, data);
    const m4 = scoreModule4(state.answers.m4 || {}, data);

    return {
      evaluatedAt: state.completedAt || new Date().toISOString(),
      participant: {
        name: (state.participant?.name || '').trim() || 'Participante',
        email: (state.participant?.email || '').trim(),
        role: (state.participant?.role || '').trim() || 'Não informado'
      },
      m1,
      m2,
      m3,
      m4
    };
  }

  return {
    round2,
    formatScore,
    normalizeLikert,
    evaluateAll
  };
})();

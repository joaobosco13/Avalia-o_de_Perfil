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
   * Relatório Simplificado em Linguagem Acessível (Tipo Profissional + Nível)
   * ----------------------------------------------------------------------- */
  const SIMPLE_CONSTRUCT_COPY = {
    capacidade_analitica: {
      label: 'Analisar problemas com calma',
      strength: 'Olha os fatos com atenção antes de decidir e evita erros feitos na pressa.',
      tip: 'Antes de resolver algo importante, vale anotar os fatos principais para decidir com mais segurança.'
    },
    pensamento_conceitual: {
      label: 'Enxergar o todo',
      strength: 'Entende como o seu trabalho afeta o resto da empresa e liga bem as ideias.',
      tip: 'Procure entender como a sua tarefa se conecta com o trabalho dos colegas e com o resultado final.'
    },
    reflexao: {
      label: 'Pensar antes de agir',
      strength: 'Aprende com os acertos e erros do dia a dia e não costuma agir por impulso.',
      tip: 'No fim de uma tarefa difícil, tirar 2 minutos para pensar no que funcionou ajuda a evoluir rápido.'
    },
    pensamento_criativo: {
      label: 'Ter ideias novas',
      strength: 'Consegue pensar em jeitos diferentes e mais espertos de resolver problemas.',
      tip: 'Quando um problema se repetir, tente pensar em dois jeitos diferentes de fazer antes de escolher.'
    },
    planejamento_organizacao: {
      label: 'Organização e prazos',
      strength: 'Organiza bem as tarefas, mantém tudo em ordem e costuma cumprir o que combina.',
      tip: 'Fazer uma lista curta das prioridades do dia ajuda a entregar tudo no prazo sem correria.'
    },
    comunicacao: {
      label: 'Comunicação clara',
      strength: 'Explica ideias de um jeito fácil de entender, evitando confusão no dia a dia.',
      tip: 'Comece a conversa pelo ponto principal e confirme se a outra pessoa entendeu direitinho.'
    },
    consideracao_outros: {
      label: 'Cuidado com as pessoas',
      strength: 'Respeita o ritmo e o sentimento dos colegas, ajudando a manter um bom ambiente.',
      tip: 'Em momentos tensos, ouvir o lado da outra pessoa primeiro ajuda muito a destravar a conversa.'
    },
    influencia: {
      label: 'Poder de convencimento',
      strength: 'Consegue explicar bem o seu ponto de vista e fazer outras pessoas apoiarem suas ideias.',
      tip: 'Para convencer alguém, mostre de forma simples qual ganho aquela ideia traz para o trabalho dela.'
    },
    sociabilidade: {
      label: 'Facilidade para fazer contato',
      strength: 'Conversa com facilidade, se enturma rápido e cria boas relações com colegas e clientes.',
      tip: 'Puxar conversas rápidas no dia a dia com pessoas de outras áreas abre portas e facilita o trabalho.'
    },
    facilitacao: {
      label: 'Unir e conduzir grupos',
      strength: 'Ajuda a equipe a conversar bem, organizar opiniões e chegar a um acordo prático.',
      tip: 'Em conversas em grupo, ajudar a resumir o que foi combinado evita mal-entendidos.'
    },
    flexibilidade: {
      label: 'Adaptação a mudanças',
      strength: 'Lida bem com imprevistos e muda o plano sem travar quando algo sai do combinado.',
      tip: 'Quando o plano mudar de última hora, foque primeiro no que é mais urgente para resolver.'
    },
    estabilidade_emocional: {
      label: 'Calma sob pressão',
      strength: 'Mantém a cabeça fria em dias corridos, críticas ou momentos de aperto.',
      tip: 'Quando a pressão subir, respirar fundo e escolher um passo de cada vez evita desgaste.'
    },
    ambicao: {
      label: 'Vontade de crescer',
      strength: 'Busca fazer um trabalho cada vez melhor e tem interesse em assumir novos desafios.',
      tip: 'Definir uma meta simples de aprendizado a cada mês ajuda a manter o foco no crescimento.'
    },
    iniciativa: {
      label: 'Proatividade (tomar frente)',
      strength: 'Percebe o que precisa ser feito e já age, sem ficar esperando alguém mandar.',
      tip: 'Sempre que notar um problema na rotina, leve também uma sugestão simples de como resolver.'
    },
    assertividade: {
      label: 'Firmeza com respeito',
      strength: 'Sabe falar o que pensa com educação, colocar limites e resolver assuntos difíceis de frente.',
      tip: 'Não guarde incômodos para depois: fale de forma calma e direta sobre o que precisa melhorar.'
    },
    tomada_riscos: {
      label: 'Coragem para testar novidades',
      strength: 'Não tem medo de tentar caminhos novos mesmo quando não há 100% de certeza.',
      tip: 'Comece fazendo testes pequenos e seguros para ganhar confiança ao lidar com novidades.'
    }
  };

  function avgList(nums) {
    if (!nums.length) return 50;
    return round2(nums.reduce((a, b) => a + b, 0) / nums.length);
  }

  function buildSimplifiedReport(m1, m2, m3, m4) {
    const cMap = {};
    (m2?.constructs || []).forEach((c) => {
      cMap[c.id] = c.score;
    });
    const getC = (id) => (typeof cMap[id] === 'number' ? cMap[id] : 50);

    const compMap = {};
    (m4?.competencies || []).forEach((c) => {
      compMap[c.id] = c.score;
    });
    const getM4 = (id) => (typeof compMap[id] === 'number' ? compMap[id] : 50);

    const m1Ext = m1?.axes?.internal_external?.score ?? 50;
    const m1Flex = m1?.axes?.stability_flexibility?.score ?? 50;
    const m1Stability = round2(100 - m1Flex);
    const m3Score = m3?.score ?? 50;

    // 1. Afinidade com 5 grandes tipos de atuação profissional (0 a 100)
    const tracks = [
      {
        id: 'gestao_lideranca',
        name: 'Gestão e Liderança',
        shortName: 'Gestão / Liderança',
        color: '#0F4C81',
        score: avgList([
          getC('influencia'),
          getC('assertividade'),
          getC('comunicacao'),
          getC('facilitacao'),
          getC('iniciativa'),
          getC('ambicao'),
          getC('estabilidade_emocional'),
          getM4('gestao_conflitos'),
          getM4('feedback')
        ]),
        plainDescription:
          'Perfil voltado para organizar equipes, orientar pessoas, acompanhar metas e tomar frente nas decisões do dia a dia.',
        exampleRoles:
          'Líder de equipe, supervisor(a), encarregado(a), coordenador(a) ou gerente.'
      },
      {
        id: 'analista_especialista',
        name: 'Analista e Especialista',
        shortName: 'Analista / Técnico',
        color: '#0E7490',
        score: avgList([
          getC('capacidade_analitica'),
          getC('pensamento_conceitual'),
          getC('reflexao'),
          getC('planejamento_organizacao'),
          getM4('resolucao_problemas')
        ]),
        plainDescription:
          'Perfil focado em estudar problemas com calma, organizar informações, planejar com cuidado e encontrar soluções bem pensadas.',
        exampleRoles:
          'Analista administrativo, financeiro, de dados, de qualidade, planejamento ou especialista técnico.'
      },
      {
        id: 'operacao_execucao',
        name: 'Operacional e Processos',
        shortName: 'Operacional / Rotina',
        color: '#334155',
        score: avgList([
          getC('planejamento_organizacao'),
          getC('estabilidade_emocional'),
          getC('iniciativa'),
          getM4('cooperacao'),
          m1Stability
        ]),
        plainDescription:
          'Perfil voltado para manter a rotina funcionando direito, cumprir prazos, seguir padrões de qualidade e entregar trabalho firme e confiável.',
        exampleRoles:
          'Assistente operacional, logística, produção, controle de processos, administrativo ou apoio à operação.'
      },
      {
        id: 'relacionamento_comercial',
        name: 'Relacionamento e Comercial',
        shortName: 'Comercial / Atendimento',
        color: '#047857',
        score: avgList([
          getC('comunicacao'),
          getC('sociabilidade'),
          getC('consideracao_outros'),
          getC('influencia'),
          getC('facilitacao'),
          getM4('cooperacao')
        ]),
        plainDescription:
          'Perfil comunicativo e fácil de lidar com pessoas, bom para conversar com clientes, negociar acordos e manter a equipe unida.',
        exampleRoles:
          'Atendimento ao cliente, vendas, comercial, pós-venda, treinamento ou recursos humanos.'
      },
      {
        id: 'projetos_inovacao',
        name: 'Projetos e Inovação',
        shortName: 'Projetos / Inovação',
        color: '#C2410C',
        score: avgList([
          getC('pensamento_criativo'),
          getC('flexibilidade'),
          getC('tomada_riscos'),
          getC('iniciativa'),
          getC('pensamento_conceitual'),
          m1Flex,
          m3Score
        ]),
        plainDescription:
          'Perfil criativo e adaptável, que gosta de testar ideias novas, resolver imprevistos rápido e puxar melhorias e novidades.',
        exampleRoles:
          'Projetos, melhoria contínua, novos negócios, produto, marketing ou empreendedorismo.'
      }
    ].map((t) => ({ ...t, scoreFormatted: formatScore(t.score) }));

    const sortedTracks = [...tracks].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.name.localeCompare(b.name, 'pt-BR');
    });

    const primaryTrack = sortedTracks[0];
    const secondaryTrack = sortedTracks[1];

    // 2. Nível de Maturidade Profissional Estimada (Júnior / Pleno / Sênior)
    // Pondera autonomia, organização, calma sob pressão, visão do todo, comunicação e maturidade situacional (M4)
    const maturityIndex = round2(
      getC('iniciativa') * 0.14 +
        getC('planejamento_organizacao') * 0.13 +
        getC('estabilidade_emocional') * 0.13 +
        getC('comunicacao') * 0.1 +
        getC('pensamento_conceitual') * 0.1 +
        getC('assertividade') * 0.08 +
        getC('capacidade_analitica') * 0.08 +
        (m4?.overallScore ?? 50) * 0.24
    );

    let seniority = {
      level: 'Pleno',
      badge: 'Nível Pleno',
      color: '#0F4C81',
      headline: 'Autonomia no dia a dia e boa segurança na rotina',
      explanation:
        'Mostra boa autonomia para tocar as tarefas do dia a dia, resolver problemas comuns sem precisar de cobrança o tempo todo e trabalhar bem em equipe. Com mais prática em decisões difíceis, pode assumir responsabilidades maiores.',
      supervisionTip:
        'Rende melhor com metas claras, liberdade para organizar o próprio trabalho e conversas periódicas de alinhamento.'
    };

    if (maturityIndex >= 76) {
      seniority = {
        level: 'Sênior',
        badge: 'Nível Sênior',
        color: '#047857',
        headline: 'Alta maturidade, autonomia e perfil de referência',
        explanation:
          'Demonstra maturidade elevada para lidar com pressão, tomar decisões difíceis, organizar frentes complexas e ajudar colegas. Tende a atuar como referência técnica ou de liderança na equipe.',
        supervisionTip:
          'Rende melhor quando tem autonomia de verdade, desafios maiores e espaço para propor melhorias ou orientar pessoas.'
      };
    } else if (maturityIndex < 55) {
      seniority = {
        level: 'Júnior',
        badge: 'Nível Júnior',
        color: '#B45309',
        headline: 'Em formação, com bom espaço para aprender e evoluir',
        explanation:
          'Mostra perfil de quem ainda está construindo segurança e rotina profissional. Tende a evoluir rápido quando recebe orientações claras, tarefas bem explicadas e acompanhamento de perto.',
        supervisionTip:
          'Rende melhor com passo a passo bem definido, exemplos práticos e feedbacks frequentes de um líder ou colega mais experiente.'
      };
    }

    // 3. Explicações simples do dia a dia (sem jargões)
    const workStyleSimple =
      m1Flex >= 55
        ? m1Ext >= 55
          ? 'Gosta de ambientes dinâmicos, com liberdade para testar novidades e foco forte em atender clientes e trazer resultados.'
          : 'Gosta de ambientes leves e colaborativos, com flexibilidade para adaptar o trabalho junto com a equipe.'
        : m1Ext >= 55
        ? 'Trabalha melhor com metas claras, regras bem definidas e foco direto em bater objetivos e entregar resultados.'
        : 'Trabalha melhor em ambientes organizados, com rotina clara, passo a passo definido e foco em fazer tudo bem feito.';

    let riskSimple =
      'Equilibra cuidado com coragem: analisa os riscos antes de decidir, mas não trava quando precisa testar algo novo.';
    if (m3?.profileKey === 'seguranca') {
      riskSimple =
        'Prefere segurança, planejamento e previsibilidade. Antes de mudar algo, gosta de ter certeza dos passos e evitar surpresas.';
    } else if (m3?.profileKey === 'risco') {
      riskSimple =
        'Gosta de autonomia e tem coragem para encarar novidades e desafios, mesmo quando ainda não existem todas as respostas.';
    }

    let teamSimple =
      'Convive bem em equipe, ajuda os colegas quando precisa e procura resolver problemas de forma educada e prática.';
    if ((m4?.overallScore ?? 50) >= 82) {
      teamSimple =
        'Tem ótima facilidade para trabalhar em grupo: conversa de forma aberta, resolve desentendimentos com maturidade e ajuda a equipe a andar junta.';
    } else if ((m4?.overallScore ?? 50) < 58) {
      teamSimple =
        'Prefere trabalhar de forma mais independente e direta. Conversar com a equipe antes de decidir ajuda a evitar ruídos e retrabalho.';
    }

    const simpleStrengths = (m2?.top3 || []).map((c) => {
      const copy = SIMPLE_CONSTRUCT_COPY[c.id] || {
        label: c.name,
        strength: c.orgBenefit
      };
      return {
        id: c.id,
        simpleLabel: copy.label,
        technicalName: c.name,
        score: c.score,
        scoreFormatted: c.scoreFormatted,
        color: c.color,
        text: copy.strength
      };
    });

    const simpleImprovements = (m2?.development2 || []).map((c) => {
      const copy = SIMPLE_CONSTRUCT_COPY[c.id] || {
        label: c.name,
        tip: c.developmentTip
      };
      return {
        id: c.id,
        simpleLabel: copy.label,
        technicalName: c.name,
        score: c.score,
        scoreFormatted: c.scoreFormatted,
        color: c.color,
        text: copy.tip
      };
    });

    const nextStepTip = simpleImprovements[0]
      ? `Focar primeiro em "${simpleImprovements[0].simpleLabel}": ${simpleImprovements[0].text}`
      : 'Continuar praticando o acompanhamento das entregas e a troca aberta com a equipe.';

    return {
      primaryTrack,
      secondaryTrack,
      tracks: sortedTracks,
      seniority: {
        ...seniority,
        maturityIndex,
        maturityIndexFormatted: formatScore(maturityIndex)
      },
      summaryLine: `Perfil com maior afinidade para ${primaryTrack.name} (com apoio em ${secondaryTrack.name}) e maturidade comportamental compatível com nível ${seniority.level}.`,
      workStyleSimple,
      riskSimple,
      teamSimple,
      simpleStrengths,
      simpleImprovements,
      practicalGuide: {
        whereThrives: `${primaryTrack.plainDescription} Funções mais indicadas: ${primaryTrack.exampleRoles}`,
        howToManage: seniority.supervisionTip,
        nextStep: nextStepTip
      },
      plainDisclaimer:
        'Atenção: este resumo traduz o jeito de trabalhar mostrado nas respostas de hoje. O nível (Júnior, Pleno ou Sênior) indica a maturidade de comportamento e deve sempre ser avaliado junto com a experiência prática e o conhecimento técnico da pessoa.'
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
    const simplified = buildSimplifiedReport(m1, m2, m3, m4);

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
      m4,
      simplified
    };
  }

  return {
    round2,
    formatScore,
    normalizeLikert,
    buildSimplifiedReport,
    evaluateAll
  };
})();

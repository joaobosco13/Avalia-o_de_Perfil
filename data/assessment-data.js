/**
 * Base de Dados Centralizada da Plataforma de Avaliação Comportamental e Cultural
 * -----------------------------------------------------------------------------
 * Estrutura modular e facilmente editável contendo:
 *  - Metadados dos 4 módulos
 *  - Módulo 1: 10 pares bipolares (Cultura Organizacional / Valores Concorrentes)
 *  - Módulo 2: 16 constructos comportamentais + 48 itens Likert (3 por constructo, 16 invertidos)
 *  - Módulo 3: 8 dilemas de inferência (Motivação, Autonomia e Risco)
 *  - Módulo 4: 8 cenários situacionais SJT (Habilidades Sociais)
 *  - Perfis interpretativos e conjunto de dados de demonstração realista
 */

window.ASSESSMENT_DATA = {
  meta: {
    title: 'Avaliação Comportamental e Cultural',
    subtitle: 'Mapeamento Integrado de Estilo de Trabalho, Perfil Comportamental, Motivação e Habilidades Sociais',
    estimatedMinutes: '15–20 min',
    version: '1.0.0',
    confidentialityNotice:
      'Suas respostas ficam armazenadas apenas localmente no seu navegador para evitar perda de progresso. Os resultados têm finalidade exclusiva de autoconhecimento, reflexão e desenvolvimento profissional.',
    ethicsDisclaimer:
      'Nota Ética e Metodológica: Este relatório reflete tendências comportamentais, preferências de ambiente de trabalho e padrões situacionais declarados pelo participante no momento atual. Ele não constitui diagnóstico clínico, avaliação psicológica privativa ou rótulo definitivo, devendo ser interpretado como insumo para diálogo, desenvolvimento e alinhamento profissional.'
  },

  modules: [
    {
      id: 'm1',
      number: 1,
      shortTitle: 'Estilo de Trabalho',
      title: 'Estilo de Trabalho e Cultura Organizacional',
      methodology: 'Modelo de Valores Concorrentes (Robert E. Quinn) e Organizational Culture Profile',
      description:
        'Identifica suas preferências em relação ao foco organizacional (integração interna vs. diferenciação externa) e à dinâmica de operação (estabilidade e controle vs. flexibilidade e autonomia).',
      itemCount: 10,
      itemsPerPage: 5,
      estimatedTime: '3–4 min'
    },
    {
      id: 'm2',
      number: 2,
      shortTitle: 'Perfil Comportamental',
      title: 'Perfil Comportamental (16 Constructos)',
      methodology: 'Modelo Big Five desdobrado em 16 competências comportamentais',
      description:
        'Mapeia a intensidade de 16 traços comportamentais agrupados nos blocos Analítico e Estratégico, Relacional e Social, e Execução, Emoção e Risco.',
      itemCount: 48,
      itemsPerPage: 6,
      estimatedTime: '7–9 min'
    },
    {
      id: 'm3',
      number: 3,
      shortTitle: 'Motivação e Risco',
      title: 'Teste de Inferência (Motivação e Risco)',
      methodology: 'Conditional Reasoning Test (CRT) e Teoria da Motivação (McClelland / Atkinson)',
      description:
        'Avalia sua postura motivacional diante de incertezas, decisões com informação incompleta, autonomia e tolerância ao risco versus busca por previsibilidade.',
      itemCount: 8,
      itemsPerPage: 2,
      estimatedTime: '3–4 min'
    },
    {
      id: 'm4',
      number: 4,
      shortTitle: 'Habilidades Sociais',
      title: 'Teste Situacional (SJT — Habilidades Sociais)',
      methodology: 'Situational Judgement Test (SJT)',
      description:
        'Explora como você tende a reagir a cenários práticos de trabalho envolvendo problemas complexos, feedback aberto, cooperação em equipe e gestão de conflitos.',
      itemCount: 8,
      itemsPerPage: 2,
      estimatedTime: '3–4 min'
    }
  ],

  /* =========================================================================
   * MÓDULO 1: ESTILO DE TRABALHO (CULTURA ORGANIZACIONAL)
   * Escala bipolar 1 a 5:
   *   1 = Prefiro fortemente A | 2 = Prefiro moderadamente A | 3 = Equilibrado
   *   4 = Prefiro moderadamente B | 5 = Prefiro fortemente B
   * Para itens com reversed: true, aplica-se (6 - resposta).
   * Pontuação 0 = polo esquerdo; 100 = polo direito.
   * ========================================================================= */
  module1: {
    scaleLabels: [
      { value: 1, short: 'Muito A', full: 'Prefiro fortemente o cenário A' },
      { value: 2, short: 'Mais A', full: 'Prefiro moderadamente o cenário A' },
      { value: 3, short: 'Neutro', full: 'Equilibrado entre A e B' },
      { value: 4, short: 'Mais B', full: 'Prefiro moderadamente o cenário B' },
      { value: 5, short: 'Muito B', full: 'Prefiro fortemente o cenário B' }
    ],
    axes: {
      internal_external: {
        id: 'internal_external',
        title: 'Direcionamento Organizacional',
        leftPole: 'Foco Interno e Integração',
        rightPole: 'Foco Externo e Diferenciação',
        leftColor: '#0F4C81',
        rightColor: '#0D9488',
        leftDescription:
          'Prioriza coesão interna, desenvolvimento contínuo da equipe, alinhamento entre áreas, consistência operacional e cuidado com a qualidade dos processos internos.',
        rightDescription:
          'Prioriza competitividade de mercado, leitura rápida de clientes e tendências externas, diferenciação frente a concorrentes e metas orientadas a impacto externo.'
      },
      stability_flexibility: {
        id: 'stability_flexibility',
        title: 'Dinâmica Operacional e Autonomia',
        leftPole: 'Estabilidade e Controle',
        rightPole: 'Flexibilidade e Liberdade',
        leftColor: '#334155',
        rightColor: '#D97706',
        leftDescription:
          'Valoriza papéis bem definidos, previsibilidade, padrões claros de qualidade, governança estruturada e redução de variações inesperadas na rotina.',
        rightDescription:
          'Valoriza adaptabilidade rápida, autonomia para testar novos caminhos, estruturas fluidas, experimentação contínua e liberdade para ajustar rotas conforme o contexto.'
      }
    },
    quadrants: {
      colaborativa: {
        name: 'Cultura Colaborativa (Integração + Flexibilidade)',
        summary:
          'Você tende a prosperar em ambientes participativos, com forte senso de equipe, confiança mútua, desenvolvimento de pessoas e espaço para adaptar práticas em conjunto.'
      },
      inovadora: {
        name: 'Cultura Empreendedora e Inovadora (Foco Externo + Flexibilidade)',
        summary:
          'Você tende a se energizar em contextos dinâmicos, voltados para o mercado e experimentação, onde há liberdade para propor soluções inéditas e responder rápido a oportunidades.'
      },
      resultados: {
        name: 'Cultura Orientada a Resultados (Foco Externo + Estabilidade)',
        summary:
          'Você tende a render melhor em ambientes competitivos e objetivos, com metas claras de mercado, indicadores bem definidos e disciplina consistente para entregar performance.'
      },
      estruturada: {
        name: 'Cultura Estruturada e Consistente (Integração + Estabilidade)',
        summary:
          'Você tende a se destacar em ambientes organizados e previsíveis, que valorizam processos claros, confiabilidade operacional, melhoria contínua interna e segurança nas entregas.'
      }
    },
    items: [
      {
        id: 'm1_q1',
        axis: 'internal_external',
        reversed: false,
        leftText: 'Prefiro ambientes onde o principal esforço está em fortalecer a integração entre as equipes e aperfeiçoar os processos internos.',
        rightText: 'Prefiro ambientes onde o principal esforço está em superar metas de mercado e responder rapidamente às demandas dos clientes.'
      },
      {
        id: 'm1_q2',
        axis: 'stability_flexibility',
        reversed: false,
        leftText: 'Trabalho melhor quando existem procedimentos claros, critérios bem documentados e responsabilidades delimitadas.',
        rightText: 'Trabalho melhor quando tenho liberdade para redefinir métodos e adaptar minha forma de atuar conforme surgem novos desafios.'
      },
      {
        id: 'm1_q3',
        axis: 'internal_external',
        reversed: true,
        leftText: 'Sinto maior realização quando meu trabalho gera diferenciação visível frente aos concorrentes e novas oportunidades comerciais.',
        rightText: 'Sinto maior realização quando meu trabalho eleva a harmonia interna, a troca de conhecimento e a consistência da equipe.'
      },
      {
        id: 'm1_q4',
        axis: 'stability_flexibility',
        reversed: true,
        leftText: 'Acredito que a organização cresce mais quando encoraja autonomia, informalidade e testes rápidos mesmo sem todas as regras definidas.',
        rightText: 'Acredito que a organização cresce mais quando mantém disciplina operacional, previsibilidade e controle rigoroso sobre os padrões.'
      },
      {
        id: 'm1_q5',
        axis: 'internal_external',
        reversed: false,
        leftText: 'Ao avaliar o sucesso de um projeto, observo primeiro o quanto ele aprimorou nossa capacidade interna e o engajamento do time.',
        rightText: 'Ao avaliar o sucesso de um projeto, observo primeiro o impacto mensurável no cliente, na receita ou no posicionamento externo.'
      },
      {
        id: 'm1_q6',
        axis: 'stability_flexibility',
        reversed: false,
        leftText: 'Em momentos de pressão, confio mais em planos detalhados, cronogramas firmes e checkpoints bem estabelecidos.',
        rightText: 'Em momentos de pressão, confio mais na capacidade de improvisar com inteligência e reorganizar prioridades rapidamente.'
      },
      {
        id: 'm1_q7',
        axis: 'internal_external',
        reversed: false,
        leftText: 'Valorizo lideranças que investem tempo na cultura interna, no clima da equipe e na continuidade das práticas da empresa.',
        rightText: 'Valorizo lideranças que desafiam o status quo olhando para tendências externas, inovação de mercado e expansão de resultados.'
      },
      {
        id: 'm1_q8',
        axis: 'stability_flexibility',
        reversed: true,
        leftText: 'Prefiro metas abertas que me permitam escolher livremente a estratégia mais criativa para atingir o objetivo.',
        rightText: 'Prefiro diretrizes estruturadas e indicadores estáveis que deixem claro exatamente o que é esperado em cada etapa.'
      },
      {
        id: 'm1_q9',
        axis: 'internal_external',
        reversed: true,
        leftText: 'Gosto de acompanhar de perto movimentos do setor e concorrentes para ajustar entregas e ganhar vantagem competitiva.',
        rightText: 'Gosto de cuidar da saúde operacional interna, garantindo que pessoas e áreas trabalhem em perfeita sintonia.'
      },
      {
        id: 'm1_q10',
        axis: 'stability_flexibility',
        reversed: false,
        leftText: 'Sinto-me mais seguro em organizações com rotinas previsíveis, governança sólida e mudanças conduzidas gradualmente.',
        rightText: 'Sinto-me mais motivado em organizações ágeis, onde experimentar, aprender com ajustes e mudar de direção faz parte da rotina.'
      }
    ]
  },

  /* =========================================================================
   * MÓDULO 2: PERFIL COMPORTAMENTAL (16 CONSTRUCTOS — BIG FIVE DESDOBRADO)
   * Escala Likert de 1 a 5 (Discordo totalmente a Concordo totalmente)
   * 3 itens por constructo = 48 itens (16 invertidos, 1 por constructo)
   * ========================================================================= */
  module2: {
    likertLabels: [
      { value: 1, short: 'Discordo totalmente', abbrev: '1' },
      { value: 2, short: 'Discordo parcialmente', abbrev: '2' },
      { value: 3, short: 'Neutro', abbrev: '3' },
      { value: 4, short: 'Concordo parcialmente', abbrev: '4' },
      { value: 5, short: 'Concordo totalmente', abbrev: '5' }
    ],
    groups: {
      analitico: {
        id: 'analitico',
        name: 'Analítico e Estratégico',
        accent: '#0F4C81',
        softBg: '#EFF6FF',
        border: '#BFDBFE'
      },
      relacional: {
        id: 'relacional',
        name: 'Relacional e Social',
        accent: '#047857',
        softBg: '#ECFDF5',
        border: '#A7F3D0'
      },
      execucao: {
        id: 'execucao',
        name: 'Execução, Emoção e Risco',
        accent: '#C2410C',
        softBg: '#FFF7ED',
        border: '#FED7AA'
      }
    },
    constructs: [
      // Grupo 1: Analítico e Estratégico (tons azul / petróleo)
      {
        id: 'capacidade_analitica',
        name: 'Capacidade analítica',
        shortName: 'Analítica',
        group: 'analitico',
        color: '#0F4C81',
        description:
          'Habilidade de decompor problemas complexos em partes lógicas, examinar dados com rigor e fundamentar decisões em evidências objetivas.',
        orgBenefit:
          'Reduz erros de julgamento, eleva a qualidade diagnóstica em projetos críticos e sustenta decisões estratégicas com base factual.',
        developmentTip:
          'Reserve momentos estruturados para validar hipóteses com dados objetivos e listas de critérios antes de fechar decisões importantes.'
      },
      {
        id: 'pensamento_conceitual',
        name: 'Pensamento conceitual',
        shortName: 'Conceitual',
        group: 'analitico',
        color: '#1D6FA5',
        description:
          'Facilidade para enxergar o todo, conectar informações dispersas em padrões amplos e traduzir cenários complexos em modelos estratégicos claros.',
        orgBenefit:
          'Fortalece a visão de médio e longo prazo, conecta iniciativas de diferentes áreas e evita decisões isoladas sem visão sistêmica.',
        developmentTip:
          'Exercite mapear como suas entregas atuais se conectam aos objetivos mais amplos do negócio e a outras áreas da empresa.'
      },
      {
        id: 'reflexao',
        name: 'Reflexão',
        shortName: 'Reflexão',
        group: 'analitico',
        color: '#0E7490',
        description:
          'Disposição para pausar, ponderar consequências antes de agir, aprender com experiências anteriores e revisar criticamente o próprio raciocínio.',
        orgBenefit:
          'Promove aprendizado contínuo, evita retrabalho por impulsividade e traz maturidade crítica às discussões de equipe.',
        developmentTip:
          'Crie o hábito de realizar breves revisões pós-entrega (o que funcionou, o que ajustar) para transformar experiência em melhoria sistemática.'
      },
      {
        id: 'pensamento_criativo',
        name: 'Pensamento criativo',
        shortName: 'Criativo',
        group: 'analitico',
        color: '#0284C7',
        description:
          'Propensão a gerar ideias originais, questionar abordagens convencionais e combinar referências distintas para criar novas soluções.',
        orgBenefit:
          'Impulsiona a inovação de produtos e processos, destrava impasses difíceis e amplia o repertório de alternativas da organização.',
        developmentTip:
          'Ao enfrentar um problema recorrente, force-se a propor ao menos duas alternativas fora do padrão habitual antes de escolher o caminho final.'
      },
      {
        id: 'planejamento_organizacao',
        name: 'Planejamento e organização',
        shortName: 'Planejamento',
        group: 'analitico',
        color: '#1E3A5F',
        description:
          'Capacidade de estruturar prioridades, sequenciar tarefas com realismo, administrar prazos e manter recursos e informações bem ordenados.',
        orgBenefit:
          'Garante previsibilidade nas entregas, otimiza tempo e recursos e reduz gargalos operacionais no dia a dia da equipe.',
        developmentTip:
          'Adote blocos semanais de priorização com entregas-chave definidas, prazos intermediários e checkpoints visíveis de acompanhamento.'
      },

      // Grupo 2: Relacional e Social (tons verde / esmeralda)
      {
        id: 'comunicacao',
        name: 'Comunicação',
        shortName: 'Comunicação',
        group: 'relacional',
        color: '#047857',
        description:
          'Clareza, objetividade e adaptabilidade ao expressar ideias por escrito ou verbalmente, garantindo entendimento mútuo com diferentes públicos.',
        orgBenefit:
          'Minimiza ruídos entre áreas, acelera alinhamentos e aumenta a transparência em apresentações, reuniões e documentos.',
        developmentTip:
          'Estruture suas mensagens começando pela conclusão principal e valide ativamente se os pontos críticos foram compreendidos pelo interlocutor.'
      },
      {
        id: 'consideracao_outros',
        name: 'Consideração pelos outros',
        shortName: 'Consideração',
        group: 'relacional',
        color: '#10B981',
        description:
          'Sensibilidade interpessoal, empatia genuína e atenção às necessidades, perspectivas e ao bem-estar dos colegas e clientes.',
        orgBenefit:
          'Fortalece a confiança psicológica, sustenta relações saudáveis de longo prazo e favorece um clima organizacional respeitoso.',
        developmentTip:
          'Antes de responder a demandas tensas, dedique alguns segundos para reconhecer explicitamente o contexto e a perspectiva da outra pessoa.'
      },
      {
        id: 'influencia',
        name: 'Influência',
        shortName: 'Influência',
        group: 'relacional',
        color: '#059669',
        description:
          'Habilidade de argumentar de forma persuasiva, gerar adesão em torno de propostas e mobilizar pessoas mesmo sem autoridade formal direta.',
        orgBenefit:
          'Acelera a aprovação de iniciativas transversais, fortalece negociações e cria engajamento genuíno em projetos de mudança.',
        developmentTip:
          'Prepare suas propostas conectando seus argumentos diretamente aos interesses, prioridades e indicadores de quem precisa aprová-las.'
      },
      {
        id: 'sociabilidade',
        name: 'Sociabilidade',
        shortName: 'Sociabilidade',
        group: 'relacional',
        color: '#15803D',
        description:
          'Facilidade para iniciar contatos, construir redes de relacionamento amplas e se energizar em interações coletivas e ambientes colaborativos.',
        orgBenefit:
          'Constrói pontes entre departamentos, facilita a integração de novos membros e fortalece o relacionamento com parceiros e clientes.',
        developmentTip:
          'Mantenha conversas breves e intencionais com pares de outras áreas para ampliar sua rede interna e facilitar trocas futuras.'
      },
      {
        id: 'facilitacao',
        name: 'Facilitação',
        shortName: 'Facilitação',
        group: 'relacional',
        color: '#0D9488',
        description:
          'Aptidão para conduzir grupos de forma produtiva, equilibrar diferentes vozes, estimular colaboração e ajudar times a chegarem a consensos práticos.',
        orgBenefit:
          'Torna reuniões e workshops mais resolutivos, potencializa a inteligência coletiva e reduz impasses improdutivos em equipe.',
        developmentTip:
          'Em reuniões complexas, pratique sintetizar os pontos convergentes em voz alta e convidar contribuições de quem ainda não se manifestou.'
      },

      // Grupo 3: Execução, Emoção e Risco (tons âmbar / laranja / vinho)
      {
        id: 'flexibilidade',
        name: 'Flexibilidade',
        shortName: 'Flexibilidade',
        group: 'execucao',
        color: '#D97706',
        description:
          'Agilidade mental e comportamental para ajustar planos diante de imprevistos, acolher mudanças de cenário e transitar entre demandas distintas.',
        orgBenefit:
          'Mantém a equipe produtiva em contextos voláteis, facilita transições organizacionais e evita rigidez diante de novas informações.',
        developmentTip:
          'Quando prioridades mudarem, identifique rapidamente o que pode ser simplificado ou repactuado em vez de tentar manter todo o plano original.'
      },
      {
        id: 'estabilidade_emocional',
        name: 'Estabilidade emocional',
        shortName: 'Estabilidade',
        group: 'execucao',
        color: '#B45309',
        description:
          'Capacidade de manter serenidade, clareza de raciocínio e equilíbrio diante de pressão, críticas, contratempos ou cenários adversos.',
        orgBenefit:
          'Transmite segurança ao time em situações críticas, preserva a qualidade decisória sob estresse e reduz reações impulsivas.',
        developmentTip:
          'Em picos de pressão, faça uma pausa curta para separar fatos urgentes de suposições e defina o próximo passo concreto sob seu controle.'
      },
      {
        id: 'ambicao',
        name: 'Ambição',
        shortName: 'Ambição',
        group: 'execucao',
        color: '#C2410C',
        description:
          'Orientação para metas desafiadoras, desejo contínuo de superação, busca por excelência e motivação para crescer profissionalmente.',
        orgBenefit:
          'Eleva a barra de desempenho da equipe, estimula resultados acima da média e impulsiona projetos de alto impacto.',
        developmentTip:
          'Estabeleça metas trimestrais de evolução pessoal um passo além da rotina atual e acompanhe indicadores claros do seu progresso.'
      },
      {
        id: 'iniciativa',
        name: 'Iniciativa',
        shortName: 'Iniciativa',
        group: 'execucao',
        color: '#EA580C',
        description:
          'Proatividade para identificar oportunidades ou problemas antecipadamente e agir sem depender de instruções detalhadas ou cobranças constantes.',
        orgBenefit:
          'Acelera a resolução de gargalos antes que escalem, reduz a necessidade de microgestão e gera senso de dono na organização.',
        developmentTip:
          'Ao identificar um entrave na rotina, leve junto pelo menos uma proposta prática de solução pronta para ser testada.'
      },
      {
        id: 'assertividade',
        name: 'Assertividade',
        shortName: 'Assertividade',
        group: 'execucao',
        color: '#9F1239',
        description:
          'Firmeza respeitosa ao expressar opiniões, defender pontos de vista, estabelecer limites saudáveis e lidar diretamente com temas difíceis.',
        orgBenefit:
          'Previne acordos ambíguos, eleva a qualidade do debate técnico e evita o acúmulo de frustrações silenciosas na equipe.',
        developmentTip:
          'Pratique comunicar limites e discordâncias de forma direta, objetiva e respeitosa, focando sempre em fatos e impactos no trabalho.'
      },
      {
        id: 'tomada_riscos',
        name: 'Tomada de riscos',
        shortName: 'Riscos',
        group: 'execucao',
        color: '#BE123C',
        description:
          'Disposição para tomar decisões ousadas e testar caminhos novos mesmo diante de incertezas, assumindo responsabilidade por resultados não garantidos.',
        orgBenefit:
          'Permite capturar oportunidades pioneiras, destrava projetos inovadores e evita a paralisia causada pelo excesso de cautela.',
        developmentTip:
          'Comece praticando experimentos controlados de baixo impacto (pilotos rápidos) para ganhar confiança ao decidir sem 100% de certeza.'
      }
    ],

    // 48 itens intercalados (3 rondas de 16 constructos; 1 item invertido por constructo)
    items: [
      // Rodada 1 (16 itens)
      {
        id: 'm2_q01',
        constructId: 'capacidade_analitica',
        reversed: false,
        text: 'Antes de recomendar uma solução, costumo decompor o problema em causas específicas e verificar os dados disponíveis.'
      },
      {
        id: 'm2_q02',
        constructId: 'comunicacao',
        reversed: false,
        text: 'Consigo adaptar minha forma de explicar um assunto técnico para que pessoas de outras áreas compreendam com facilidade.'
      },
      {
        id: 'm2_q03',
        constructId: 'flexibilidade',
        reversed: false,
        text: 'Quando há uma mudança repentina de prioridades no trabalho, reorganizo minha rotina sem grande desgaste.'
      },
      {
        id: 'm2_q04',
        constructId: 'planejamento_organizacao',
        reversed: false,
        text: 'Mantenho minhas tarefas, prazos e prioridades estruturados de forma que raramente sou pego de surpresa por entregas.'
      },
      {
        id: 'm2_q05',
        constructId: 'consideracao_outros',
        reversed: false,
        text: 'Procuro perceber como minhas decisões e prazos impactam a carga de trabalho e o bem-estar dos colegas.'
      },
      {
        id: 'm2_q06',
        constructId: 'iniciativa',
        reversed: false,
        text: 'Quando percebo um problema recorrente na minha área, tomo a frente para propor melhorias mesmo sem ter sido solicitado.'
      },
      {
        id: 'm2_q07',
        constructId: 'pensamento_conceitual',
        reversed: false,
        text: 'Tenho facilidade para conectar informações de diferentes projetos e enxergar padrões estratégicos mais amplos.'
      },
      {
        id: 'm2_q08',
        constructId: 'influencia',
        reversed: false,
        text: 'Consigo estruturar argumentos convincentes para conquistar apoio a ideias que considero relevantes para a equipe.'
      },
      {
        id: 'm2_q09',
        constructId: 'estabilidade_emocional',
        reversed: false,
        text: 'Mesmo em dias de alta cobrança e imprevistos, consigo manter a calma e tomar decisões equilibradas.'
      },
      {
        id: 'm2_q10',
        constructId: 'reflexao',
        reversed: false,
        text: 'Costumo reservar um momento para analisar o que funcionou e o que poderia ter sido melhor após concluir uma entrega importante.'
      },
      {
        id: 'm2_q11',
        constructId: 'sociabilidade',
        reversed: false,
        text: 'Sinto facilidade e naturalidade para puxar conversa e construir novos vínculos em reuniões ou eventos corporativos.'
      },
      {
        id: 'm2_q12',
        constructId: 'ambicao',
        reversed: false,
        text: 'Busco metas profissionais exigentes que me levem a evoluir continuamente além do nível atual.'
      },
      {
        id: 'm2_q13',
        constructId: 'pensamento_criativo',
        reversed: false,
        text: 'Gosto de explorar soluções originais e combinações pouco óbvias quando os métodos tradicionais deixam de funcionar.'
      },
      {
        id: 'm2_q14',
        constructId: 'facilitacao',
        reversed: false,
        text: 'Em discussões de equipe, costumo ajudar o grupo a organizar ideias e chegar a encaminhamentos práticos em conjunto.'
      },
      {
        id: 'm2_q15',
        constructId: 'assertividade',
        reversed: false,
        text: 'Quando discordo de uma decisão importante no trabalho, expresso meu ponto de vista com clareza e respeito.'
      },
      {
        id: 'm2_q16',
        constructId: 'tomada_riscos',
        reversed: false,
        text: 'Estou disposto a testar iniciativas promissoras mesmo sabendo que o resultado final não é totalmente garantido.'
      },

      // Rodada 2 (16 itens — inclui itens invertidos alternados)
      {
        id: 'm2_q17',
        constructId: 'capacidade_analitica',
        reversed: true,
        text: 'Prefiro decidir rapidamente pela primeira impressão em vez de gastar tempo examinando detalhes ou indicadores.'
      },
      {
        id: 'm2_q18',
        constructId: 'comunicacao',
        reversed: false,
        text: 'Minhas mensagens e apresentações costumam ser claras o suficiente para evitar retrabalhos por falta de entendimento.'
      },
      {
        id: 'm2_q19',
        constructId: 'flexibilidade',
        reversed: true,
        text: 'Fico bastante desconfortável quando preciso abandonar um método já combinado para me adaptar a um novo cenário.'
      },
      {
        id: 'm2_q20',
        constructId: 'planejamento_organizacao',
        reversed: true,
        text: 'Costumo deixar a organização das minhas atividades para o último momento, lidando com as demandas conforme aparecem.'
      },
      {
        id: 'm2_q21',
        constructId: 'consideracao_outros',
        reversed: false,
        text: 'Ouço com atenção genuína quando um colega compartilha uma dificuldade, buscando apoiá-lo de maneira construtiva.'
      },
      {
        id: 'm2_q22',
        constructId: 'iniciativa',
        reversed: true,
        text: 'Geralmente prefiro aguardar orientações explícitas da liderança antes de iniciar melhorias fora do meu escopo imediato.'
      },
      {
        id: 'm2_q23',
        constructId: 'pensamento_conceitual',
        reversed: false,
        text: 'Gosto de entender como as metas da minha área se relacionam com a estratégia global da organização.'
      },
      {
        id: 'm2_q24',
        constructId: 'influencia',
        reversed: true,
        text: 'Tenho dificuldade em mobilizar outras pessoas quando preciso defender uma mudança que inicialmente gera resistência.'
      },
      {
        id: 'm2_q25',
        constructId: 'estabilidade_emocional',
        reversed: true,
        text: 'Críticas inesperadas ou contratempos relevantes costumam comprometer meu foco pelo restante do dia.'
      },
      {
        id: 'm2_q26',
        constructId: 'reflexao',
        reversed: false,
        text: 'Antes de responder a uma questão delicada, prefiro ponderar diferentes ângulos e possíveis consequências.'
      },
      {
        id: 'm2_q27',
        constructId: 'sociabilidade',
        reversed: true,
        text: 'Prefiro trabalhar isolado na maior parte do tempo e evitar interações frequentes com pessoas fora do meu círculo imediato.'
      },
      {
        id: 'm2_q28',
        constructId: 'ambicao',
        reversed: false,
        text: 'Sinto motivação extra quando assumo responsabilidades mais complexas que ampliam meu impacto na organização.'
      },
      {
        id: 'm2_q29',
        constructId: 'pensamento_criativo',
        reversed: true,
        text: 'Prefiro seguir estritamente fórmulas já testadas e raramente proponho abordagens diferentes das habituais.'
      },
      {
        id: 'm2_q30',
        constructId: 'facilitacao',
        reversed: false,
        text: 'Quando uma reunião perde o foco ou trava em opiniões opostas, consigo conduzir o grupo de volta ao objetivo comum.'
      },
      {
        id: 'm2_q31',
        constructId: 'assertividade',
        reversed: true,
        text: 'Muitas vezes prefiro evitar dizer "não" ou guardar minha discordância para não gerar qualquer desconforto momentâneo.'
      },
      {
        id: 'm2_q32',
        constructId: 'tomada_riscos',
        reversed: false,
        text: 'Sinto-me confortável em assumir riscos calculados quando o potencial de ganho ou aprendizado compensa a incerteza.'
      },

      // Rodada 3 (16 itens — fecha 3 itens por constructo com 1 invertido em cada)
      {
        id: 'm2_q33',
        constructId: 'capacidade_analitica',
        reversed: false,
        text: 'Consigo identificar rapidamente inconsistências lógicas em relatórios, planilhas ou propostas de projeto.'
      },
      {
        id: 'm2_q34',
        constructId: 'comunicacao',
        reversed: true,
        text: 'Com frequência percebo que as pessoas interpretaram minhas orientações de forma diferente do que eu pretendia dizer.'
      },
      {
        id: 'm2_q35',
        constructId: 'flexibilidade',
        reversed: false,
        text: 'Consigo alternar entre tarefas de naturezas diferentes no mesmo dia mantendo boa qualidade de entrega.'
      },
      {
        id: 'm2_q36',
        constructId: 'planejamento_organizacao',
        reversed: false,
        text: 'Antes de iniciar um projeto complexo, divido o trabalho em etapas claras com responsáveis e marcos de acompanhamento.'
      },
      {
        id: 'm2_q37',
        constructId: 'consideracao_outros',
        reversed: true,
        text: 'No foco por entregar resultados rapidamente, raramente paro para considerar como o time está se sentindo no processo.'
      },
      {
        id: 'm2_q38',
        constructId: 'iniciativa',
        reversed: false,
        text: 'Antecipo possíveis riscos ou gargalos nas minhas atividades e ajo preventivamente antes que se tornem urgências.'
      },
      {
        id: 'm2_q39',
        constructId: 'pensamento_conceitual',
        reversed: true,
        text: 'Sinto-me mais confortável lidando apenas com tarefas pontuais do que refletindo sobre cenários abstratos ou visão de futuro.'
      },
      {
        id: 'm2_q40',
        constructId: 'influencia',
        reversed: false,
        text: 'Costumo identificar os principais interesses dos envolvidos para construir acordos que façam sentido para todos.'
      },
      {
        id: 'm2_q41',
        constructId: 'estabilidade_emocional',
        reversed: false,
        text: 'Consigo separar problemas técnicos de questões pessoais, mantendo uma postura serena mesmo em conversas difíceis.'
      },
      {
        id: 'm2_q42',
        constructId: 'reflexao',
        reversed: true,
        text: 'Costumo passar direto de uma tarefa para a próxima sem dedicar tempo para revisar os aprendizados do que foi feito.'
      },
      {
        id: 'm2_q43',
        constructId: 'sociabilidade',
        reversed: false,
        text: 'Gosto de colaborar presencialmente ou em grupo e valorizo manter contato ativo com colegas de diferentes áreas.'
      },
      {
        id: 'm2_q44',
        constructId: 'ambicao',
        reversed: true,
        text: 'Sinto-me totalmente satisfeito mantendo a mesma rotina e escopo de atuação por longos períodos, sem buscar novos patamares.'
      },
      {
        id: 'm2_q45',
        constructId: 'pensamento_criativo',
        reversed: false,
        text: 'Costumo trazer novas perspectivas em sessões de brainstorm, ajudando a equipe a enxergar caminhos alternativos.'
      },
      {
        id: 'm2_q46',
        constructId: 'facilitacao',
        reversed: true,
        text: 'Em dinâmicas de grupo, prefiro apenas executar minha parte individual em vez de ajudar a coordenar as contribuições do time.'
      },
      {
        id: 'm2_q47',
        constructId: 'assertividade',
        reversed: false,
        text: 'Estabeleço limites claros sobre prazos e prioridades quando novas demandas ameaçam a qualidade do que já foi combinado.'
      },
      {
        id: 'm2_q48',
        constructId: 'tomada_riscos',
        reversed: true,
        text: 'Prefiro adiar uma decisão estratégica até ter praticamente certeza absoluta de que nenhum imprevisto poderá ocorrer.'
      }
    ]
  },

  /* =========================================================================
   * MÓDULO 3: TESTE DE INFERÊNCIA (MOTIVAÇÃO E RISCO — CRT / MCCLELLAND)
   * 8 dilemas rápidos com 4 alternativas (pesos: 100, 70, 30, 0)
   * 0 = Máxima orientação a Segurança/Previsibilidade
   * 100 = Máxima orientação a Risco/Autonomia
   * ========================================================================= */
  module3: {
    profiles: {
      seguranca: {
        id: 'seguranca',
        title: 'Orientado a Segurança e Estrutura',
        badge: 'Foco em Previsibilidade',
        rangeLabel: '0 – 36 pontos',
        color: '#0F4C81',
        summary:
          'Sua motivação tende a ser impulsionada por clareza, estabilidade, critérios objetivos e redução de exposição a perdas evitáveis. Você valoriza decisões embasadas, planos testados e ambientes onde expectativas e riscos são controlados.',
        strengths: [
          'Protege a organização contra decisões precipitadas e custos ocultos.',
          'Garante consistência, confiabilidade e alta aderência a padrões de qualidade.',
          'Identifica vulnerabilidades antecipadamente e constrói planos de contingência sólidos.'
        ],
        watchouts: [
          'Em cenários de alta ambiguidade, pode adiar decisões relevantes à espera de certeza total.',
          'Pode experimentar desconforto inicial em projetos experimentais com escopo ainda aberto.'
        ]
      },
      equilibrado: {
        id: 'equilibrado',
        title: 'Equilibrado / Risco Calculado',
        badge: 'Pragmatismo Decisório',
        rangeLabel: '37 – 63 pontos',
        color: '#0D9488',
        summary:
          'Você demonstra uma postura motivacional ponderada, combinando abertura à autonomia e à inovação com avaliação criteriosa dos impactos. Costuma testar hipóteses de forma gradual, calibrando ousadia e proteção conforme o contexto.',
        strengths: [
          'Equilibra agilidade decisória com gestão responsável de riscos.',
          'Consegue atuar bem tanto em frentes estruturadas quanto em iniciativas novas.',
          'Usa pilotos, dados parciais e aprendizados rápidos para reduzir incertezas antes de escalar.'
        ],
        watchouts: [
          'Em ambientes extremos (hiper-regulados ou altamente disruptivos), pode precisar deixar clara sua posição para acelerar consensos.',
          'Cuidado para não oscilar demais entre cautela e ousadia quando há pressão de prazo.'
        ]
      },
      risco: {
        id: 'risco',
        title: 'Orientado a Risco e Incerteza',
        badge: 'Foco em Autonomia e Ousadia',
        rangeLabel: '64 – 100 pontos',
        color: '#C2410C',
        summary:
          'Sua motivação cresce diante de desafios abertos, autonomia decisória e cenários com alto potencial de retorno ou aprendizado. Você tende a tolerar bem a ambiguidade e prefere agir e ajustar em movimento a perder oportunidades por excesso de cautela.',
        strengths: [
          'Destrava iniciativas inovadoras e toma decisões firmes mesmo com informações incompletas.',
          'Aprecia autonomia elevada e responde com energia a metas ambiciosas e cenários novos.',
          'Enxerga oportunidades de crescimento onde outros veem apenas incerteza.'
        ],
        watchouts: [
          'Pode subestimar riscos operacionais ou detalhes regulatórios quando a oportunidade parece empolgante.',
          'Beneficia-se de parcerias com perfis analíticos e estruturados para validar cenários adversos.'
        ]
      }
    },
    dimensions: {
      autonomia: 'Busca por Autonomia',
      incerteza: 'Tolerância à Incerteza',
      ousadia: 'Disposição ao Risco Estratégico'
    },
    items: [
      {
        id: 'm3_q1',
        dimension: 'ousadia',
        title: 'Escolha de Projeto Estratégico',
        scenario:
          'Você pode escolher qual iniciativa liderar no próximo semestre. Qual alternativa naturalmente atrai mais sua motivação?',
        options: [
          {
            id: 'a',
            text: 'Aprimorar um serviço já consolidado, com escopo claro, histórico confiável e risco muito baixo de falhas.',
            weight: 0,
            orientation: 'seguranca'
          },
          {
            id: 'b',
            text: 'Liderar o lançamento de uma frente inédita com alto potencial de destaque, sabendo que o caminho terá incertezas reais.',
            weight: 100,
            orientation: 'risco'
          },
          {
            id: 'c',
            text: 'Conduzir uma melhoria incremental com metas moderadas e pequenas experimentações dentro de parâmetros seguros.',
            weight: 30,
            orientation: 'seguranca'
          },
          {
            id: 'd',
            text: 'Pilotar uma iniciativa inovadora em escala reduzida primeiro, assumindo risco moderado para validar o potencial.',
            weight: 70,
            orientation: 'risco'
          }
        ]
      },
      {
        id: 'm3_q2',
        dimension: 'incerteza',
        title: 'Decisão com Informação Incompleta',
        scenario:
          'Surgiu uma oportunidade comercial vantajosa que expira em 48 horas, mas você possui apenas 70% dos dados que gostaria de analisar.',
        options: [
          {
            id: 'a',
            text: 'Avaliar os riscos críticos essenciais e avançar com a decisão, ajustando detalhes operacionais na execução.',
            weight: 70,
            orientation: 'risco'
          },
          {
            id: 'b',
            text: 'Declinar a oportunidade desta vez, pois decidir sem análise completa expõe a equipe a erros desnecessários.',
            weight: 0,
            orientation: 'seguranca'
          },
          {
            id: 'c',
            text: 'Aproveitar a janela imediatamente para garantir a vantagem competitiva, lidando com eventuais ajustes depois.',
            weight: 100,
            orientation: 'risco'
          },
          {
            id: 'd',
            text: 'Tentar estender o prazo ou reduzir ao máximo o compromisso até obter confirmações adicionais antes de assinar.',
            weight: 30,
            orientation: 'seguranca'
          }
        ]
      },
      {
        id: 'm3_q3',
        dimension: 'autonomia',
        title: 'Modelo de Remuneração e Carreira',
        scenario:
          'Ao considerar uma nova proposta profissional equivalente em propósito, qual formato mais se alinha ao seu perfil motivacional?',
        options: [
          {
            id: 'a',
            text: 'Remuneração fixa integral e plano de carreira com critérios previsíveis de progressão ao longo do tempo.',
            weight: 0,
            orientation: 'seguranca'
          },
          {
            id: 'b',
            text: 'Base fixa sólida combinada com um pequeno bônus anual atrelado a metas conservadoras da equipe.',
            weight: 30,
            orientation: 'seguranca'
          },
          {
            id: 'c',
            text: 'Fixo moderado somado a parcela variável expressiva vinculada a resultados ambiciosos e autonomia de atuação.',
            weight: 100,
            orientation: 'risco'
          },
          {
            id: 'd',
            text: 'Equilíbrio entre base fixa competitiva e premiação variável relevante por entregas diferenciadas.',
            weight: 70,
            orientation: 'risco'
          }
        ]
      },
      {
        id: 'm3_q4',
        dimension: 'autonomia',
        title: 'Escopo Aberto em Nova Função',
        scenario:
          'Você assume uma nova responsabilidade onde a diretoria define apenas o resultado desejado em 6 meses, sem especificar como chegar lá.',
        options: [
          {
            id: 'a',
            text: 'Enxerga o cenário como estimulante: desenha sua própria estratégia, testa hipóteses rapidamente e define o ritmo.',
            weight: 100,
            orientation: 'risco'
          },
          {
            id: 'b',
            text: 'Solicita rapidamente diretrizes detalhadas, aprovações formais e um roteiro claro antes de dar os primeiros passos.',
            weight: 0,
            orientation: 'seguranca'
          },
          {
            id: 'c',
            text: 'Propõe um plano inicial próprio e alinha apenas os limites principais com a liderança para atuar com liberdade.',
            weight: 70,
            orientation: 'risco'
          },
          {
            id: 'd',
            text: 'Mapeia referências anteriores da empresa e constrói um processo estruturado com validações frequentes da gestão.',
            weight: 30,
            orientation: 'seguranca'
          }
        ]
      },
      {
        id: 'm3_q5',
        dimension: 'ousadia',
        title: 'Adoção de Nova Tecnologia',
        scenario:
          'Uma nova ferramenta promete dobrar a produtividade da área, mas ainda é recente no mercado e tem poucos casos documentados.',
        options: [
          {
            id: 'a',
            text: 'Aguardar que a ferramenta amadureça e seja amplamente validada por outras empresas antes de considerar a troca.',
            weight: 0,
            orientation: 'seguranca'
          },
          {
            id: 'b',
            text: 'Rodar um teste rápido em um fluxo controlado para validar ganhos reais antes de decidir pela adoção ampla.',
            weight: 70,
            orientation: 'risco'
          },
          {
            id: 'c',
            text: 'Acompanhar estudos técnicos e relatórios de mercado por alguns meses, mantendo a ferramenta atual intacta.',
            weight: 30,
            orientation: 'seguranca'
          },
          {
            id: 'd',
            text: 'Defender a adoção pioneira já no próximo ciclo para capturar rapidamente a vantagem de produtividade.',
            weight: 100,
            orientation: 'risco'
          }
        ]
      },
      {
        id: 'm3_q6',
        dimension: 'incerteza',
        title: 'Interpretação de Mudanças no Mercado',
        scenario:
          'Quando ocorrem transformações bruscas no setor em que você atua, qual pensamento melhor representa sua reação inicial?',
        options: [
          {
            id: 'a',
            text: '“Mudanças rápidas trazem grandes riscos; o mais sensato é proteger nossas operações essenciais até a poeira baixar.”',
            weight: 0,
            orientation: 'seguranca'
          },
          {
            id: 'b',
            text: '“Momentos turbulentos abrem espaço para quem se movimenta primeiro e reescreve as regras do jogo.”',
            weight: 100,
            orientation: 'risco'
          },
          {
            id: 'c',
            text: '“É preciso cautela: vamos reforçar controles internos e observar para onde os líderes do setor estão indo.”',
            weight: 30,
            orientation: 'seguranca'
          },
          {
            id: 'd',
            text: '“Há incerteza, mas também boas brechas para testar ajustes ágeis e capturar oportunidades antes da média.”',
            weight: 70,
            orientation: 'risco'
          }
        ]
      },
      {
        id: 'm3_q7',
        dimension: 'ousadia',
        title: 'Aprendizado e Tolerância ao Erro',
        scenario:
          'Em relação ao equilíbrio entre evitar erros e experimentar ideias novas no ambiente de trabalho, com qual afirmação você mais se identifica?',
        options: [
          {
            id: 'a',
            text: 'Errar em experimentos faz parte do progresso; prefiro tentar algo ambicioso do que ficar restrito ao óbvio.',
            weight: 100,
            orientation: 'risco'
          },
          {
            id: 'b',
            text: 'O ideal é evitar falhas ao máximo seguindo práticas comprovadas que garantam entregas impecáveis.',
            weight: 0,
            orientation: 'seguranca'
          },
          {
            id: 'c',
            text: 'Aceito erros pequenos em testes bem delimitados, desde que gerem aprendizado rápido e não comprometam o todo.',
            weight: 70,
            orientation: 'risco'
          },
          {
            id: 'd',
            text: 'Inovar é válido, mas somente quando os testes prévios demonstram alta probabilidade de sucesso sem retrabalho.',
            weight: 30,
            orientation: 'seguranca'
          }
        ]
      },
      {
        id: 'm3_q8',
        dimension: 'autonomia',
        title: 'Condução de Problema Inédito',
        scenario:
          'Um cliente estratégico apresenta uma demanda fora do catálogo tradicional da empresa, exigindo uma solução sob medida em prazo curto.',
        options: [
          {
            id: 'a',
            text: 'Encaminhar imediatamente para revisão formal das áreas de processo e só avançar se houver precedente aprovado.',
            weight: 0,
            orientation: 'seguranca'
          },
          {
            id: 'b',
            text: 'Assumir a frente, desenhar uma proposta criativa sob medida e alinhar rapidamente os ajustes com o cliente.',
            weight: 100,
            orientation: 'risco'
          },
          {
            id: 'c',
            text: 'Estruturar uma versão piloto viável, validar os pontos críticos essenciais e apresentar uma resposta ágil.',
            weight: 70,
            orientation: 'risco'
          },
          {
            id: 'd',
            text: 'Adaptar minimamente uma solução já existente no portfólio para manter previsibilidade e baixo risco de execução.',
            weight: 30,
            orientation: 'seguranca'
          }
        ]
      }
    ]
  },

  /* =========================================================================
   * MÓDULO 4: TESTE SITUACIONAL (SJT — HABILIDADES SOCIAIS)
   * 8 cenários práticos em 4 competências (2 por competência)
   * Pesos transparentes: 100 (alta eficácia colaborativa/assertiva), 75, 50, 25
   * ========================================================================= */
  module4: {
    competencies: {
      resolucao_problemas: {
        id: 'resolucao_problemas',
        name: 'Resolução de Problemas Complexos',
        color: '#0F4C81',
        highText:
          'Diante de problemas multifacetados, tende a articular diferentes perspectivas técnicas, estruturar diagnóstico compartilhado e conduzir o grupo para decisões sustentáveis.',
        midText:
          'Costuma buscar soluções práticas e organizadas para impasses no trabalho, podendo ganhar ainda mais impacto ao envolver outras áreas mais cedo na investigação das causas.',
        lowText:
          'Tende a responder a problemas complexos de maneira mais individual ou reativa; estruturar alinhamentos rápidos com os envolvidos ajuda a evitar retrabalhos e soluções parciais.'
      },
      feedback: {
        id: 'feedback',
        name: 'Feedback Aberto e Construtivo',
        color: '#047857',
        highText:
          'Demonstra maturidade tanto ao oferecer quanto ao receber feedback, mantendo foco em comportamentos observáveis, escuta ativa e acordos objetivos de evolução.',
        midText:
          'Valoriza conversas de melhoria e costuma manter tom respeitoso, embora possa tornar seus feedbacks ainda mais oportunos e específicos em situações delicadas.',
        lowText:
          'Pode hesitar diante de conversas francas ou adotar postura defensiva sob crítica; praticar feedbacks baseados em fatos e impactos concretos fortalecerá a confiança mútua.'
      },
      cooperacao: {
        id: 'cooperacao',
        name: 'Cooperação e Trabalho em Equipe',
        color: '#0D9488',
        highText:
          'Atua com forte senso coletivo, compartilha informações proativamente, apoia colegas em momentos de sobrecarga e prioriza o resultado integrado da equipe.',
        midText:
          'Colabora de forma cordial e confiável quando acionado, com espaço para ampliar iniciativas proativas de troca entre pares e apoio transversal.',
        lowText:
          'Tende a concentrar esforços principalmente nas próprias entregas; ampliar a comunicação preventiva e a divisão equilibrada de responsabilidades elevará a sinergia do time.'
      },
      gestao_conflitos: {
        id: 'gestao_conflitos',
        name: 'Gestão de Conflitos',
        color: '#C2410C',
        highText:
          'Lida com atritos de forma serena e construtiva, separando pessoas de problemas, ouvindo as partes envolvidas e construindo consensos orientados a objetivos comuns.',
        midText:
          'Busca reduzir tensões e manter relações cordiais no ambiente de trabalho, podendo evoluir na mediação direta de desacordos técnicos antes que se prolonguem.',
        lowText:
          'Diante de atritos, tende a evitar a conversa direta ou escalar rapidamente a questão; desenvolver abordagens de mediação objetiva trará mais agilidade e leveza às relações.'
      }
    },
    items: [
      {
        id: 'm4_q1',
        competency: 'resolucao_problemas',
        title: 'Falha Recorrente entre Duas Áreas',
        scenario:
          'Um erro recorrente na entrega ao cliente envolve dados gerados pela sua área e processados por outro departamento. Os prazos estão apertados e há troca de acusações por e-mail.',
        options: [
          {
            id: 'a',
            text: 'Reunir evidências para comprovar que a falha ocorre no outro departamento e responder formalmente registrando sua isenção.',
            weight: 25
          },
          {
            id: 'b',
            text: 'Convidar um representante da outra área para uma breve conversa focada em mapear o fluxo de ponta a ponta e corrigir a causa raiz em conjunto.',
            weight: 100
          },
          {
            id: 'c',
            text: 'Criar uma conferência manual extra dentro da sua própria área para mitigar o erro temporariamente, sem abrir discussão com o outro time.',
            weight: 50
          },
          {
            id: 'd',
            text: 'Enviar uma proposta de ajuste por escrito para o outro departamento e sugerir uma reunião rápida caso tenham dúvidas.',
            weight: 75
          }
        ]
      },
      {
        id: 'm4_q2',
        competency: 'feedback',
        title: 'Colega com Atrasos Frequentes',
        scenario:
          'Um colega próximo, cujo trabalho antecede o seu, entregou fora do prazo nas últimas três semanas, comprometendo seu tempo de revisão final.',
        options: [
          {
            id: 'a',
            text: 'Conversar em particular de forma respeitosa, citar os impactos objetivos nos prazos recentes, ouvir eventuais bloqueios e combinar novos marcos de entrega.',
            weight: 100
          },
          {
            id: 'b',
            text: 'Absorver os atrasos trabalhando mais rápido para preservar a boa relação e evitar criar um clima constrangedor.',
            weight: 25
          },
          {
            id: 'c',
            text: 'Mandar uma mensagem rápida lembrando da importância do prazo na próxima tarefa, sem mencionar os episódios anteriores.',
            weight: 50
          },
          {
            id: 'd',
            text: 'Sinalizar o atraso de forma direta e educada, pedindo que ele avise com antecedência sempre que notar risco de estourar o prazo.',
            weight: 75
          }
        ]
      },
      {
        id: 'm4_q3',
        competency: 'cooperacao',
        title: 'Sobrecarga Inesperada no Time',
        scenario:
          'Na véspera de uma apresentação importante, um colega fica ausente por imprevisto de saúde e parte crítica do material dele ainda precisa ser finalizada. Sua própria agenda está cheia, mas gerenciável.',
        options: [
          {
            id: 'a',
            text: 'Manter foco integral nas suas entregas para não correr o risco de prejudicar sua própria parte da apresentação.',
            weight: 25
          },
          {
            id: 'b',
            text: 'Alinhar rapidamente com o time o que é prioritário, assumir parte do material crítico e coordenar a divisão do restante para garantir a entrega coletiva.',
            weight: 100
          },
          {
            id: 'c',
            text: 'Avisar a liderança sobre a ausência e aguardar a redistribuição oficial das tarefas antes de mexer no material.',
            weight: 50
          },
          {
            id: 'd',
            text: 'Oferecer ajuda para revisar e concluir os pontos principais assim que encerrar suas atividades mais urgentes do dia.',
            weight: 75
          }
        ]
      },
      {
        id: 'm4_q4',
        competency: 'gestao_conflitos',
        title: 'Divergência Intensa em Reunião',
        scenario:
          'Durante uma reunião de planejamento, dois colegas começam a interromper um ao outro com tom ríspido por discordarem sobre a prioridade de duas funcionalidades.',
        options: [
          {
            id: 'a',
            text: 'Intervir com serenidade, resumir o mérito de cada proposta e propor que o grupo avalie ambas usando critérios objetivos de impacto e esforço.',
            weight: 100
          },
          {
            id: 'b',
            text: 'Permanecer em silêncio aguardando que a discussão diminua naturalmente ou que o gestor decida sozinho.',
            weight: 25
          },
          {
            id: 'c',
            text: 'Sugerir encerrar o tema naquele momento e adiar a decisão para outra reunião quando os ânimos estiverem mais calmos.',
            weight: 50
          },
          {
            id: 'd',
            text: 'Pedir que cada um apresente seus argumentos sem interrupções por dois minutos antes de colocar a decisão em votação.',
            weight: 75
          }
        ]
      },
      {
        id: 'm4_q5',
        competency: 'feedback',
        title: 'Recebendo Crítica em Público',
        scenario:
          'Em uma reunião com gestores, um par aponta de forma um pouco brusca que uma análise feita por você deixou de considerar uma variável relevante.',
        options: [
          {
            id: 'a',
            text: 'Agradecer pelo apontamento com serenidade, reconhecer o valor da variável levantada, propor a atualização rápida da análise e alinhar detalhes após a reunião.',
            weight: 100
          },
          {
            id: 'b',
            text: 'Justificar imediatamente que aquela variável não fazia parte do escopo original para proteger sua credibilidade diante dos gestores.',
            weight: 25
          },
          {
            id: 'c',
            text: 'Concordar brevemente para encerrar o assunto e evitar prolongar a exposição na frente dos gestores.',
            weight: 50
          },
          {
            id: 'd',
            text: 'Explicar objetivamente as premissas adotadas até ali e comprometer-se a incorporar o novo dado na revisão seguinte.',
            weight: 75
          }
        ]
      },
      {
        id: 'm4_q6',
        competency: 'resolucao_problemas',
        title: 'Projeto Travado por Requisitos Contraditórios',
        scenario:
          'Você está conduzindo um projeto que precisa atender simultaneamente à área comercial (que pede agilidade máxima) e à área de conformidade (que exige etapas adicionais de validação).',
        options: [
          {
            id: 'a',
            text: 'Priorizar a demanda da área que possui maior peso político no momento e avisar a outra depois.',
            weight: 25
          },
          {
            id: 'b',
            text: 'Promover um alinhamento conjunto com ambas as áreas para distinguir o que é requisito inegociável do que pode ser entregue em fases.',
            weight: 100
          },
          {
            id: 'c',
            text: 'Escalar o impasse imediatamente para a diretoria decidir qual das duas áreas deve ceder.',
            weight: 50
          },
          {
            id: 'd',
            text: 'Desenhar uma solução intermediária por conta própria e enviar separadamente para validação de cada área.',
            weight: 75
          }
        ]
      },
      {
        id: 'm4_q7',
        competency: 'cooperacao',
        title: 'Integração de Novo Profissional',
        scenario:
          'Um novo integrante entrou na equipe em uma semana agitada e está com dificuldade para entender sistemas internos e siglas usadas nas reuniões.',
        options: [
          {
            id: 'a',
            text: 'Deixar que ele descubra aos poucos consultando a documentação disponível, já que todos passaram pelo mesmo processo.',
            weight: 25
          },
          {
            id: 'b',
            text: 'Separar 20 minutos para explicar o contexto principal, compartilhar um guia rápido dos sistemas e abrir espaço para dúvidas recorrentes.',
            weight: 100
          },
          {
            id: 'c',
            text: 'Enviar os links dos manuais internos e dizer que pode chamar caso fique totalmente bloqueado.',
            weight: 50
          },
          {
            id: 'd',
            text: 'Traduzir as siglas durante as reuniões e responder prontamente sempre que ele enviar alguma dúvida.',
            weight: 75
          }
        ]
      },
      {
        id: 'm4_q8',
        competency: 'gestao_conflitos',
        title: 'Ruído de Comunicação com Colega',
        scenario:
          'Você percebe que um colega passou a responder suas mensagens de forma fria e distante após uma mudança de escopo que você sugeriu na semana anterior.',
        options: [
          {
            id: 'a',
            text: 'Manter a comunicação estritamente formal e limitada ao mínimo necessário até a situação se resolver sozinha.',
            weight: 25
          },
          {
            id: 'b',
            text: 'Convidá-lo para uma conversa franca e acolhedora, perguntar como ele percebeu a mudança e buscar um alinhamento que respeite o trabalho de ambos.',
            weight: 100
          },
          {
            id: 'c',
            text: 'Comentar a situação com outros colegas próximos para tentar descobrir o motivo do desconforto antes de agir.',
            weight: 50
          },
          {
            id: 'd',
            text: 'Enviar uma mensagem cordial reforçando o reconhecimento ao trabalho dele e perguntando se algo precisa ser ajustado no novo escopo.',
            weight: 75
          }
        ]
      }
    ]
  },

  /* =========================================================================
   * DADOS DE EXEMPLO (MODO DEMONSTRAÇÃO / TESTE RÁPIDO)
   * Gera um perfil realista, heterogêneo e rico para validar visualmente
   * todos os gráficos, destaques (Top 3 + 2 desenvolvimento) e o PDF.
   * ========================================================================= */
  demoPreset: {
    participant: {
      name: 'Mariana Costa Almeida',
      email: 'mariana.almeida@empresaexemplo.com.br',
      role: 'Coordenadora de Estratégia e Operações'
    },
    // Módulo 1: Tendência moderada a Foco Externo (~65%) e Flexibilidade (~67.5%)
    m1: {
      m1_q1: 4,
      m1_q2: 4,
      m1_q3: 2, // reversed -> 4
      m1_q4: 2, // reversed -> 4
      m1_q5: 4,
      m1_q6: 3,
      m1_q7: 3,
      m1_q8: 2, // reversed -> 4
      m1_q9: 2, // reversed -> 4
      m1_q10: 4
    },
    // Módulo 2: Perfil realista com forças claras em Capacidade Analítica,
    // Comunicação, Pensamento Conceitual e Planejamento, e pontos de desenvolvimento
    // em Sociabilidade e Tomada de Riscos
    m2: {
      // Rodada 1
      m2_q01: 5, // capacidade_analitica (+)
      m2_q02: 5, // comunicacao (+)
      m2_q03: 4, // flexibilidade (+)
      m2_q04: 5, // planejamento_organizacao (+)
      m2_q05: 4, // consideracao_outros (+)
      m2_q06: 5, // iniciativa (+)
      m2_q07: 5, // pensamento_conceitual (+)
      m2_q08: 4, // influencia (+)
      m2_q09: 4, // estabilidade_emocional (+)
      m2_q10: 4, // reflexao (+)
      m2_q11: 2, // sociabilidade (+)
      m2_q12: 4, // ambicao (+)
      m2_q13: 4, // pensamento_criativo (+)
      m2_q14: 4, // facilitacao (+)
      m2_q15: 4, // assertividade (+)
      m2_q16: 3, // tomada_riscos (+)

      // Rodada 2
      m2_q17: 1, // capacidade_analitica (R -> 5)
      m2_q18: 5, // comunicacao (+)
      m2_q19: 2, // flexibilidade (R -> 4)
      m2_q20: 2, // planejamento_organizacao (R -> 4)
      m2_q21: 4, // consideracao_outros (+)
      m2_q22: 2, // iniciativa (R -> 4)
      m2_q23: 5, // pensamento_conceitual (+)
      m2_q24: 2, // influencia (R -> 4)
      m2_q25: 2, // estabilidade_emocional (R -> 4)
      m2_q26: 5, // reflexao (+)
      m2_q27: 4, // sociabilidade (R -> 2)
      m2_q28: 5, // ambicao (+)
      m2_q29: 2, // pensamento_criativo (R -> 4)
      m2_q30: 4, // facilitacao (+)
      m2_q31: 3, // assertividade (R -> 3)
      m2_q32: 3, // tomada_riscos (+)

      // Rodada 3
      m2_q33: 5, // capacidade_analitica (+)
      m2_q34: 2, // comunicacao (R -> 4)
      m2_q35: 4, // flexibilidade (+)
      m2_q36: 5, // planejamento_organizacao (+)
      m2_q37: 2, // consideracao_outros (R -> 4)
      m2_q38: 4, // iniciativa (+)
      m2_q39: 2, // pensamento_conceitual (R -> 4)
      m2_q40: 5, // influencia (+)
      m2_q41: 4, // estabilidade_emocional (+)
      m2_q42: 2, // reflexao (R -> 4)
      m2_q43: 3, // sociabilidade (+)
      m2_q44: 2, // ambicao (R -> 4)
      m2_q45: 4, // pensamento_criativo (+)
      m2_q46: 2, // facilitacao (R -> 4)
      m2_q47: 4, // assertividade (+)
      m2_q48: 4  // tomada_riscos (R -> 2)
    },
    // Módulo 3: Equilibrado / Risco Calculado (~57.5)
    m3: {
      m3_q1: 'd', // 70
      m3_q2: 'a', // 70
      m3_q3: 'd', // 70
      m3_q4: 'c', // 70
      m3_q5: 'b', // 70
      m3_q6: 'c', // 30
      m3_q7: 'c', // 70
      m3_q8: 'd'  // 30
    },
    // Módulo 4: SJT forte em Resolução de Problemas e Cooperação, bom em Feedback/Conflitos
    m4: {
      m4_q1: 'b', // 100
      m4_q2: 'a', // 100
      m4_q3: 'b', // 100
      m4_q4: 'd', // 75
      m4_q5: 'd', // 75
      m4_q6: 'b', // 100
      m4_q7: 'b', // 100
      m4_q8: 'd'  // 75
    }
  }
};

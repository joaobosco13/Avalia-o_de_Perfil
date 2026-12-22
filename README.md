# Plataforma de Avaliação Comportamental e Cultural

Aplicação web moderna e responsiva (SPA) em Português do Brasil para aplicação de uma **Avaliação Comportamental e de Estilo de Trabalho** composta por **4 módulos independentes**, com cálculo transparente na escala de **0 a 100**, **Dashboard Analítico interativo** e **Relatório Completo em PDF (A4 Retrato)**.

## Módulos da Avaliação

1. **Módulo 1 — Estilo de Trabalho (Cultura Organizacional)**
   - **Base teórica:** Modelo de Valores Concorrentes (Robert E. Quinn) e *Organizational Culture Profile*.
   - **Formato:** 10 pares bipolares (escala 1 a 5, com itens invertidos) avaliando os eixos *Foco Interno e Integração $\leftrightarrow$ Foco Externo e Diferenciação* e *Estabilidade e Controle $\leftrightarrow$ Flexibilidade e Liberdade*.
   - **Visualização:** Duas barras horizontais bicolores com marcador `"SEU RESULTADO"`, descrição dos extremos e leitura do quadrante cultural predominante.

2. **Módulo 2 — Perfil Comportamental (16 Constructos)**
   - **Base teórica:** Modelo *Big Five* desdobrado em 16 constructos comportamentais agrupados por paleta semântica (*Analítico e Estratégico*, *Relacional e Social* e *Execução, Emoção e Risco*).
   - **Formato:** 48 afirmações em escala Likert de 5 pontos (3 itens por constructo, sendo 1 invertido por constructo para reduzir viés de aquiescência).
   - **Fórmula transparente:**
     - Item invertido: `valor = 6 - resposta`
     - Normalização (0–100): `Nota = ((Média do constructo - 1) / 4) * 100`
   - **Visualização:** Gráfico polar/radial (*rose chart*) em SVG nativo de alta precisão + legenda lateral ordenada + tabela detalhada com descrição e benefício organizacional.

3. **Módulo 3 — Teste de Inferência (Motivação e Risco)**
   - **Base teórica:** *Conditional Reasoning Test* (CRT) e Teoria da Motivação (McClelland / Atkinson).
   - **Formato:** 8 dilemas decisórios com 4 alternativas ponderadas (`0`, `30`, `70`, `100`).
   - **Visualização:** Perfil motivacional predominante (*Orientado a Segurança e Estrutura*, *Equilibrado / Risco Calculado* ou *Orientado a Risco e Incerteza*), medidor visual e subdimensões.

4. **Módulo 4 — Teste Situacional (SJT — Habilidades Sociais)**
   - **Base teórica:** *Situational Judgement Test* (SJT).
   - **Formato:** 8 cenários práticos de equipe avaliando *Resolução de Problemas Complexos*, *Feedback Aberto*, *Cooperação* e *Gestão de Conflitos*.
   - **Visualização:** Síntese textual personalizada e indicadores individuais das 4 competências.

## Recursos Principais

- **Banco de Dados e Histórico de Relatórios:** Login com Google (`signInWithPopup`) e persistência em banco Firestore Enterprise nomeado (`avaliacao-perfil-db`), salvando respostas em andamento, avaliações concluídas e o snapshot completo de cada relatório com isolamento por usuário (`firestore.rules`).
- **Navegação por Etapas:** barra de progresso geral, indicador dos 4 módulos e validação impedindo avançar sem responder todos os itens da etapa.
- **Modo Demonstração:** botão `"Preencher com dados de exemplo"` na tela inicial para validação rápida do dashboard, salvamento no histórico e geração do relatório PDF.
- **Exportação Robusta em PDF A4 Retrato:** gera um arquivo `.pdf` paginado em 7 folhas A4 sem cortes de gráficos ou textos (com cabeçalho/rodapé, nome do participante, data e nota ética), além de suporte completo a `@media print` vetorial.

## Estrutura do Projeto

```text
├── index.html                   # Entrada da SPA
├── css/styles.css               # Design system corporativo + layout responsivo + @media print A4
├── data/assessment-data.js      # Base centralizada de perguntas, constructos e perfis (fácil de editar)
├── src/firebase-client.js       # Integração de autenticação Google e persistência no Firestore
├── js/
│   ├── firebase-bundle.js       # Bundle de navegador gerado a partir de src/firebase-client.js
│   ├── scoring.js               # Motor de cálculo (0–100) e geração de interpretações
│   ├── charts.js                # Gráfico polar SVG nativo (16 constructos), barras bicolores e medidores
│   ├── pdf-export.js            # Exportador paginado em PDF A4 (jsPDF + html2canvas + fallback print)
│   └── app.js                   # Controlador da SPA, wizard, validação e histórico de relatórios
├── firebase-blueprint.json      # Modelo de dados da coleção /assessments/{assessmentId}
├── firestore.rules              # Regras de segurança least-privilege (isolamento por ownerId)
├── tests/verify-scoring.js      # Testes automatizados de integridade e fórmulas
├── server.js                    # Servidor HTTP estático leve em Node.js
└── package.json
```

## Como Executar

```bash
# Instalar dependências e gerar o bundle do cliente
npm install
npm run build

# Iniciar o servidor local (porta padrão 8080)
npm start

# Rodar os testes de integridade e fórmulas de pontuação
npm run test:scoring
```

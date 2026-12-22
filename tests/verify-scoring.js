/**
 * Verificação Automatizada da Integridade dos Dados e Fórmulas de Pontuação
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const sandbox = { window: {} };
vm.createContext(sandbox);

const dataCode = fs.readFileSync(path.join(__dirname, '..', 'data', 'assessment-data.js'), 'utf8');
const scoringCode = fs.readFileSync(path.join(__dirname, '..', 'js', 'scoring.js'), 'utf8');

vm.runInContext(dataCode, sandbox);
vm.runInContext(scoringCode, sandbox);

const DATA = sandbox.window.ASSESSMENT_DATA;
const SCORING = sandbox.window.AssessmentScoring;

// 1. Verificar integridade da base de dados
assert.strictEqual(DATA.modules.length, 4, 'Devem existir exatamente 4 módulos');
assert.strictEqual(DATA.module1.items.length, 10, 'Módulo 1 deve ter 10 pares bipolares');
assert.strictEqual(DATA.module2.constructs.length, 16, 'Módulo 2 deve ter 16 constructos');
assert.strictEqual(DATA.module2.items.length, 48, 'Módulo 2 deve ter 48 itens Likert');
assert.strictEqual(DATA.module3.items.length, 8, 'Módulo 3 deve ter 8 dilemas');
assert.strictEqual(DATA.module4.items.length, 8, 'Módulo 4 deve ter 8 cenários SJT');

// Verificar 3 itens por constructo com exatamente 1 item invertido em cada
DATA.module2.constructs.forEach((c) => {
  const items = DATA.module2.items.filter((i) => i.constructId === c.id);
  const reversed = items.filter((i) => i.reversed);
  assert.strictEqual(items.length, 3, `Constructo ${c.id} deve ter 3 itens`);
  assert.strictEqual(reversed.length, 1, `Constructo ${c.id} deve ter 1 item invertido`);
});

// 2. Verificar fórmula de normalização e reversão
assert.strictEqual(SCORING.normalizeLikert(1), 0);
assert.strictEqual(SCORING.normalizeLikert(3), 50);
assert.strictEqual(SCORING.normalizeLikert(5), 100);
assert.strictEqual(SCORING.normalizeLikert((5 + 4 + 4) / 3), 83.33);

// 3. Testar avaliação com dados máximos (100 em todos os constructos)
const allMaxM2 = {};
DATA.module2.items.forEach((item) => {
  allMaxM2[item.id] = item.reversed ? 1 : 5;
});
const allMinM2 = {};
DATA.module2.items.forEach((item) => {
  allMinM2[item.id] = item.reversed ? 5 : 1;
});

const maxEval = SCORING.evaluateAll(
  { participant: { name: 'Teste Max' }, answers: { m1: {}, m2: allMaxM2, m3: {}, m4: {} } },
  DATA
);
maxEval.m2.constructs.forEach((c) => {
  assert.strictEqual(c.score, 100, `Esperado 100 para ${c.id}, obtido ${c.score}`);
});

const minEval = SCORING.evaluateAll(
  { participant: { name: 'Teste Min' }, answers: { m1: {}, m2: allMinM2, m3: {}, m4: {} } },
  DATA
);
minEval.m2.constructs.forEach((c) => {
  assert.strictEqual(c.score, 0, `Esperado 0 para ${c.id}, obtido ${c.score}`);
});

// 4. Testar preset de demonstração completo
const demoEval = SCORING.evaluateAll(
  {
    participant: DATA.demoPreset.participant,
    answers: {
      m1: DATA.demoPreset.m1,
      m2: DATA.demoPreset.m2,
      m3: DATA.demoPreset.m3,
      m4: DATA.demoPreset.m4
    }
  },
  DATA
);

assert.strictEqual(demoEval.m2.top3.length, 3, 'Deve retornar Top 3');
assert.strictEqual(demoEval.m2.development2.length, 2, 'Deve retornar 2 pontos de desenvolvimento');
assert.ok(demoEval.m1.axes.internal_external.score >= 0 && demoEval.m1.axes.internal_external.score <= 100);
assert.ok(demoEval.m1.axes.stability_flexibility.score >= 0 && demoEval.m1.axes.stability_flexibility.score <= 100);
assert.ok(demoEval.m3.score >= 0 && demoEval.m3.score <= 100);
assert.ok(demoEval.m4.overallScore >= 0 && demoEval.m4.overallScore <= 100);

// 5. Testar relatório simplificado (tipo profissional + nível Júnior/Pleno/Sênior)
assert.strictEqual(maxEval.simplified.seniority.level, 'Sênior', 'Máximo deve resultar em Sênior');
assert.strictEqual(minEval.simplified.seniority.level, 'Júnior', 'Mínimo deve resultar em Júnior');
assert.strictEqual(demoEval.simplified.tracks.length, 5, 'Deve avaliar 5 trilhas profissionais');
assert.ok(['Júnior', 'Pleno', 'Sênior'].includes(demoEval.simplified.seniority.level));
assert.ok(demoEval.simplified.primaryTrack.name.length > 0);
assert.strictEqual(demoEval.simplified.simpleStrengths.length, 3);
assert.strictEqual(demoEval.simplified.simpleImprovements.length, 2);

console.log('✓ Todos os testes de integridade e pontuação passaram!');
console.log('Resumo Demo:', {
  m1_ext: demoEval.m1.axes.internal_external.scoreFormatted,
  m1_flex: demoEval.m1.axes.stability_flexibility.scoreFormatted,
  m1_quadrant: demoEval.m1.quadrant.name,
  m2_avg: demoEval.m2.overallAverageFormatted,
  m2_top3: demoEval.m2.top3.map((c) => `${c.name}: ${c.scoreFormatted}`),
  m2_dev2: demoEval.m2.development2.map((c) => `${c.name}: ${c.scoreFormatted}`),
  m3_score: `${demoEval.m3.scoreFormatted} (${demoEval.m3.profile.title})`,
  m4_score: demoEval.m4.overallScoreFormatted,
  simplified_profile: `${demoEval.simplified.primaryTrack.name} (${demoEval.simplified.primaryTrack.scoreFormatted})`,
  simplified_seniority: `${demoEval.simplified.seniority.level} (${demoEval.simplified.seniority.maturityIndexFormatted})`
});

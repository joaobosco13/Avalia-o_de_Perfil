/**
 * Camada de Autenticação (Google Sign-In) e Persistência em Banco de Dados
 * -------------------------------------------------------------------------
 * Utiliza Firebase Web SDK (Auth + Firestore Enterprise nomeado) conforme
 * firebase-applet-config.json e firebase-blueprint.json.
 *
 * Modelo de Acesso:
 *  - Participantes: podem concluir a avaliação sem login; as respostas são
 *    enviadas via submissão somente-escrita (ownerId = 'candidate_submission')
 *    sem permissão de leitura, listagem, edição ou exclusão.
 *  - Avaliador autorizado (joaobosco1349@gmail.com, e-mail verificado):
 *    acesso exclusivo para visualizar resultados, histórico completo e PDF.
 */

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const EVALUATOR_EMAIL = 'joaobosco1349@gmail.com';

const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
const auth = getAuth(app);

const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write'
};

function isEvaluatorUser(user) {
  return Boolean(
    user &&
      typeof user.email === 'string' &&
      user.email.toLowerCase() === EVALUATOR_EMAIL &&
      user.emailVerified === true
  );
}

function handleFirestoreError(error, operationType, path) {
  const u = auth.currentUser;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: u ? u.uid : null,
      email: u ? u.email : null,
      emailVerified: u ? u.emailVerified : null,
      isAnonymous: u ? u.isAnonymous : null,
      tenantId: u ? u.tenantId : null,
      providerInfo:
        u && Array.isArray(u.providerData)
          ? u.providerData.map((p) => ({ providerId: p.providerId, email: p.email }))
          : []
    }
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function getStandaloneUrl() {
  const url = new URL(window.location.href);
  if (url.hostname === '127.0.0.1') {
    url.hostname = 'localhost';
  }
  return url.toString();
}

function isEmbeddedIframe() {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function normalizeLocalhostBeforeAuth() {
  const current = new URL(window.location.href);
  if (current.hostname === '127.0.0.1') {
    current.hostname = 'localhost';
    window.location.replace(current.toString());
    return true;
  }
  return false;
}

function clampString(val, maxLen) {
  return String(val == null ? '' : val).trim().slice(0, maxLen);
}

function sanitizeAnswersMap(rawAnswers) {
  const safe = { m1: {}, m2: {}, m3: {}, m4: {} };
  const limits = { m1: 10, m2: 48, m3: 8, m4: 8 };

  Object.keys(limits).forEach((modKey) => {
    const src = rawAnswers && typeof rawAnswers[modKey] === 'object' ? rawAnswers[modKey] : {};
    const entries = Object.entries(src).slice(0, limits[modKey]);
    entries.forEach(([k, v]) => {
      if (typeof k !== 'string' || k.length > 24) return;
      if (modKey === 'm1' || modKey === 'm2') {
        const num = Number(v);
        if (Number.isInteger(num) && num >= 1 && num <= 5) {
          safe[modKey][k] = num;
        }
      } else {
        const str = String(v || '').slice(0, 8);
        if (str) safe[modKey][k] = str;
      }
    });
  });

  return safe;
}

function buildEmptySummary() {
  return {
    cultureQuadrant: '',
    m1External: 0,
    m1Flexibility: 0,
    m2Average: 0,
    m3Score: 0,
    m3Profile: '',
    m4Score: 0,
    top3: '',
    development2: ''
  };
}

function buildSummaryFromResults(results) {
  if (!results) return buildEmptySummary();
  return {
    cultureQuadrant: clampString(results.m1?.quadrant?.name || '', 140),
    m1External: Number(results.m1?.axes?.internal_external?.score || 0),
    m1Flexibility: Number(results.m1?.axes?.stability_flexibility?.score || 0),
    m2Average: Number(results.m2?.overallAverage || 0),
    m3Score: Number(results.m3?.score || 0),
    m3Profile: clampString(results.m3?.profile?.title || '', 120),
    m4Score: Number(results.m4?.overallScore || 0),
    top3: clampString(
      (results.m2?.top3 || []).map((c) => `${c.name} (${c.scoreFormatted})`).join(' · '),
      240
    ),
    development2: clampString(
      (results.m2?.development2 || []).map((c) => `${c.name} (${c.scoreFormatted})`).join(' · '),
      200
    )
  };
}

function generateAssessmentId() {
  const rand = Math.random().toString(36).slice(2, 10);
  return `av_${Date.now().toString(36)}_${rand}`;
}

let currentUser = null;
let assessmentsUnsub = null;
let cachedAssessments = [];
const listeners = {
  auth: new Set(),
  assessments: new Set(),
  authFallback: new Set()
};

function emitAuth() {
  listeners.auth.forEach((fn) => {
    try {
      fn(currentUser);
    } catch (err) {
      console.error(err);
    }
  });
}

function emitAssessments() {
  listeners.assessments.forEach((fn) => {
    try {
      fn(cachedAssessments);
    } catch (err) {
      console.error(err);
    }
  });
}

function emitAuthFallback(info) {
  listeners.authFallback.forEach((fn) => {
    try {
      fn(info);
    } catch (err) {
      console.error(err);
    }
  });
}

function detachAssessmentsListener() {
  if (assessmentsUnsub) {
    assessmentsUnsub();
    assessmentsUnsub = null;
  }
}

function attachAssessmentsListener(user) {
  detachAssessmentsListener();
  if (!isEvaluatorUser(user)) {
    cachedAssessments = [];
    emitAssessments();
    return;
  }

  const colRef = collection(db, 'assessments');
  assessmentsUnsub = onSnapshot(
    colRef,
    (snapshot) => {
      const items = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        let parsedAnswers = { m1: {}, m2: {}, m3: {}, m4: {} };
        if (typeof data.answersJson === 'string' && data.answersJson.length > 0) {
          try {
            const parsed = JSON.parse(data.answersJson);
            if (parsed && typeof parsed === 'object') {
              parsedAnswers = {
                m1: parsed.m1 || {},
                m2: parsed.m2 || {},
                m3: parsed.m3 || {},
                m4: parsed.m4 || {}
              };
            }
          } catch {
            // Mantém estrutura padrão vazia se inválido
          }
        }
        items.push({ id: docSnap.id, ...data, answers: parsedAnswers });
      });
      items.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
      cachedAssessments = items;
      emitAssessments();
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, 'assessments');
    }
  );
}

onAuthStateChanged(auth, (user) => {
  currentUser = user || null;
  emitAuth();
  if (isEvaluatorUser(currentUser)) {
    attachAssessmentsListener(currentUser);
  } else {
    detachAssessmentsListener();
    cachedAssessments = [];
    emitAssessments();
  }
});

async function signInWithGoogle() {
  if (normalizeLocalhostBeforeAuth()) {
    return null;
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const cred = await signInWithPopup(auth, provider);
    emitAuthFallback(null);
    return cred.user;
  } catch (err) {
    const code = err && err.code ? err.code : '';
    const needsBrowserLink =
      isEmbeddedIframe() ||
      code === 'auth/popup-blocked' ||
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request' ||
      code === 'auth/unauthorized-domain';

    if (needsBrowserLink) {
      emitAuthFallback({
        code,
        standaloneUrl: getStandaloneUrl(),
        message:
          code === 'auth/unauthorized-domain'
            ? 'Este domínio ainda está sincronizando ou não está autorizado para o login.'
            : 'O popup de login foi bloqueado ou fechado. Abra em uma nova aba do navegador para entrar com sua conta Google.'
      });
    }
    throw err;
  }
}

async function logout() {
  detachAssessmentsListener();
  cachedAssessments = [];
  await signOut(auth);
}

/**
 * Envia uma avaliação concluída por participante (sem login) como registro
 * somente-escrita na coleção assessments para consulta exclusiva do avaliador.
 */
async function submitCandidateAssessment({ participant, answers, results, completedAt }) {
  const nowIso = new Date().toISOString();
  const id = generateAssessmentId();
  const safeAnswers = sanitizeAnswersMap(answers);
  const answeredCount = Math.min(
    74,
    Object.keys(safeAnswers.m1).length +
      Object.keys(safeAnswers.m2).length +
      Object.keys(safeAnswers.m3).length +
      Object.keys(safeAnswers.m4).length
  );
  const answersJson = JSON.stringify(safeAnswers).slice(0, 8000);
  const summary = buildSummaryFromResults(results);
  const serialized = JSON.stringify(results || {});
  const reportSnapshot = serialized.length <= 60000 ? serialized : serialized.slice(0, 60000);

  const safeName = clampString(participant?.name || '', 120) || 'Participante';
  const payload = {
    ownerId: 'candidate_submission',
    status: 'completed',
    stepIndex: 17,
    answeredCount,
    participant: {
      name: safeName,
      email: clampString(participant?.email || '', 160),
      role: clampString(participant?.role || '', 120)
    },
    answersJson,
    summary,
    reportSnapshot,
    createdAt: clampString(nowIso, 40),
    updatedAt: clampString(nowIso, 40),
    completedAt: clampString(completedAt || nowIso, 40)
  };

  const docPath = `assessments/${id}`;
  try {
    await setDoc(doc(db, 'assessments', id), payload);
    return { id, ...payload, answers: safeAnswers };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, docPath);
  }
}

/**
 * Salva ou atualiza uma avaliação como avaliador autorizado.
 */
async function saveAssessment({ assessmentId, status, stepIndex, participant, answers, results, createdAt, completedAt }) {
  let user = auth.currentUser;
  if (!user) {
    user = await signInWithGoogle();
    if (!user) {
      throw new Error('Autenticação necessária para salvar a avaliação.');
    }
  }
  if (!isEvaluatorUser(user)) {
    throw new Error('Apenas a conta do avaliador autorizado pode salvar ou gerenciar relatórios.');
  }

  const nowIso = new Date().toISOString();
  const id = assessmentId && /^[a-zA-Z0-9_-]{4,64}$/.test(assessmentId) ? assessmentId : generateAssessmentId();
  const existing = cachedAssessments.find((item) => item.id === id);

  const safeStatus = status === 'completed' ? 'completed' : 'in_progress';
  const safeStep = Number.isInteger(stepIndex) ? Math.max(0, Math.min(17, stepIndex)) : 0;
  const safeAnswers = sanitizeAnswersMap(answers);
  const answeredCount = Math.min(
    74,
    Object.keys(safeAnswers.m1).length +
      Object.keys(safeAnswers.m2).length +
      Object.keys(safeAnswers.m3).length +
      Object.keys(safeAnswers.m4).length
  );
  const answersJson = JSON.stringify(safeAnswers).slice(0, 8000);

  let reportSnapshot = '';
  let summary = buildEmptySummary();
  if (safeStatus === 'completed' && results) {
    summary = buildSummaryFromResults(results);
    const serialized = JSON.stringify(results);
    reportSnapshot = serialized.length <= 60000 ? serialized : serialized.slice(0, 60000);
  }

  const payload = {
    ownerId: existing?.ownerId || user.uid,
    status: safeStatus,
    stepIndex: safeStep,
    answeredCount,
    participant: {
      name: clampString(participant?.name || '', 120) || 'Participante',
      email: clampString(participant?.email || '', 160),
      role: clampString(participant?.role || '', 120)
    },
    answersJson,
    summary,
    reportSnapshot,
    createdAt: clampString(existing?.createdAt || createdAt || nowIso, 40),
    updatedAt: clampString(nowIso, 40),
    completedAt: safeStatus === 'completed' ? clampString(completedAt || nowIso, 40) : ''
  };

  const docPath = `assessments/${id}`;
  try {
    await setDoc(doc(db, 'assessments', id), payload);
    return { id, ...payload, answers: safeAnswers };
  } catch (err) {
    handleFirestoreError(err, existing ? OperationType.UPDATE : OperationType.CREATE, docPath);
  }
}

async function deleteAssessment(assessmentId) {
  const user = auth.currentUser;
  if (!isEvaluatorUser(user)) {
    throw new Error('Apenas o avaliador autorizado pode excluir registros.');
  }
  const docPath = `assessments/${assessmentId}`;
  try {
    await deleteDoc(doc(db, 'assessments', assessmentId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, docPath);
  }
}

window.AssessmentCloud = {
  evaluatorEmail: EVALUATOR_EMAIL,
  getUser: () => currentUser,
  isEvaluator: () => isEvaluatorUser(currentUser),
  getAssessments: () => cachedAssessments,
  isEmbeddedIframe,
  getStandaloneUrl,
  signInWithGoogle,
  logout,
  submitCandidateAssessment,
  saveAssessment,
  deleteAssessment,
  onAuthChange(cb) {
    listeners.auth.add(cb);
    cb(currentUser);
    return () => listeners.auth.delete(cb);
  },
  onAssessmentsChange(cb) {
    listeners.assessments.add(cb);
    cb(cachedAssessments);
    return () => listeners.assessments.delete(cb);
  },
  onAuthFallback(cb) {
    listeners.authFallback.add(cb);
    return () => listeners.authFallback.delete(cb);
  }
};

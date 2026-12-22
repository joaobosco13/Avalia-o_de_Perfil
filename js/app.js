/**
 * Controlador Principal da SPA — Plataforma de Avaliação Comportamental e Cultural
 * --------------------------------------------------------------------------------
 * Modelo de Acesso e Experiência:
 *  - Participantes: acessam e respondem livremente aos 4 módulos sem login.
 *    Ao finalizar, as respostas são registradas no banco (envio somente-escrita)
 *    e a tela exibe confirmação de conclusão com acesso restrito aos resultados.
 *  - Avaliador autorizado (conta Google verificada): desbloqueia o Dashboard de
 *    Resultados, o relatório em PDF A4 e o Painel do Avaliador com todas as
 *    avaliações enviadas pelos participantes.
 */

(function () {
  'use strict';

  const DATA = window.ASSESSMENT_DATA;
  const SCORING = window.AssessmentScoring;
  const CHARTS = window.AssessmentCharts;
  const PDF = window.AssessmentPDF;
  const CLOUD = window.AssessmentCloud;

  const LOCAL_DRAFT_KEY = 'perfil_cultura_draft_v2';

  const ICONS = {
    google: `
      <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.81z"/>
        <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.88-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.1A12 12 0 0 0 12 24z"/>
        <path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.37-2.28v-3.1H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.38l4-3.1z"/>
        <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4 3.1c.95-2.85 3.6-4.97 6.73-4.97z"/>
      </svg>
    `,
    download: `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
        <polyline points="7 10 12 15 17 10"/>
        <line x1="12" y1="15" x2="12" y2="3"/>
      </svg>
    `,
    printer: `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="6 9 6 2 18 2 18 9"/>
        <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
        <rect x="6" y="14" width="12" height="8"/>
      </svg>
    `,
    check: `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
    `,
    checkCircle: `
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
        <polyline points="22 4 12 14.01 9 11.01"/>
      </svg>
    `,
    lock: `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
      </svg>
    `,
    lockLg: `
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
      </svg>
    `,
    arrowLeft: `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="19" y1="12" x2="5" y2="12"/>
        <polyline points="12 19 5 12 12 5"/>
      </svg>
    `,
    arrowRight: `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="5" y1="12" x2="19" y2="12"/>
        <polyline points="12 5 19 12 12 19"/>
      </svg>
    `,
    bookmark: `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
      </svg>
    `,
    plus: `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="12" y1="5" x2="12" y2="19"/>
        <line x1="5" y1="12" x2="19" y2="12"/>
      </svg>
    `
  };

  function buildSteps() {
    const steps = [];
    DATA.modules.forEach((mod) => {
      const items =
        mod.id === 'm1'
          ? DATA.module1.items
          : mod.id === 'm2'
          ? DATA.module2.items
          : mod.id === 'm3'
          ? DATA.module3.items
          : DATA.module4.items;

      const perPage = mod.itemsPerPage;
      const totalPages = Math.ceil(items.length / perPage);

      for (let p = 0; p < totalPages; p++) {
        steps.push({
          moduleId: mod.id,
          moduleMeta: mod,
          pageIndex: p,
          totalModulePages: totalPages,
          items: items.slice(p * perPage, (p + 1) * perPage),
          globalStartIndex: p * perPage
        });
      }
    });
    return steps;
  }

  const STEPS = buildSteps();
  const TOTAL_QUESTIONS =
    DATA.module1.items.length +
    DATA.module2.items.length +
    DATA.module3.items.length +
    DATA.module4.items.length;

  function createEmptyState() {
    return {
      assessmentId: null,
      savedToCloud: false,
      savedAt: null,
      createdAt: null,
      view: 'welcome', // 'welcome' | 'assessment' | 'locked' | 'results' | 'history'
      stepIndex: 0,
      submissionState: 'idle', // 'idle' | 'submitting' | 'submitted' | 'error' | 'demo_local'
      participant: {
        name: '',
        email: '',
        role: ''
      },
      answers: {
        m1: {},
        m2: {},
        m3: {},
        m4: {}
      },
      completedAt: null,
      loadedReportSnapshot: null
    };
  }

  function loadLocalDraft() {
    try {
      const raw = window.localStorage.getItem(LOCAL_DRAFT_KEY);
      if (!raw) return createEmptyState();
      const parsed = JSON.parse(raw);
      const base = createEmptyState();
      return {
        ...base,
        assessmentId: parsed.assessmentId || null,
        savedToCloud: Boolean(parsed.savedToCloud),
        savedAt: parsed.savedAt || null,
        createdAt: parsed.createdAt || null,
        submissionState: parsed.submissionState || 'idle',
        stepIndex: Number.isInteger(parsed.stepIndex)
          ? Math.max(0, Math.min(STEPS.length - 1, parsed.stepIndex))
          : 0,
        participant: {
          name: parsed.participant?.name || '',
          email: parsed.participant?.email || '',
          role: parsed.participant?.role || ''
        },
        answers: {
          m1: { ...(parsed.answers?.m1 || {}) },
          m2: { ...(parsed.answers?.m2 || {}) },
          m3: { ...(parsed.answers?.m3 || {}) },
          m4: { ...(parsed.answers?.m4 || {}) }
        },
        completedAt: parsed.completedAt || null
      };
    } catch {
      return createEmptyState();
    }
  }

  function saveLocalDraft() {
    try {
      const payload = {
        assessmentId: state.assessmentId,
        savedToCloud: state.savedToCloud,
        savedAt: state.savedAt,
        createdAt: state.createdAt,
        submissionState: state.submissionState,
        stepIndex: state.stepIndex,
        participant: state.participant,
        answers: state.answers,
        completedAt: state.completedAt
      };
      window.localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(payload));
    } catch {
      // Ignora limitações de storage privado
    }
  }

  function clearLocalDraft() {
    try {
      window.localStorage.removeItem(LOCAL_DRAFT_KEY);
    } catch {
      // Ignora
    }
  }

  let state = loadLocalDraft();
  let currentUser = null;
  let savedAssessments = [];
  let missingItemIds = new Set();
  let isExportingPdf = false;
  let isSavingCloud = false;
  let currentResults = null;
  let activeClusterFilter = 'all';
  let activeReportMode = 'simplified'; // 'simplified' | 'complete'

  function isEvaluator() {
    return Boolean(CLOUD && typeof CLOUD.isEvaluator === 'function' && CLOUD.isEvaluator());
  }

  function countAnswered(answersObj = state.answers) {
    return (
      Object.keys(answersObj?.m1 || {}).length +
      Object.keys(answersObj?.m2 || {}).length +
      Object.keys(answersObj?.m3 || {}).length +
      Object.keys(answersObj?.m4 || {}).length
    );
  }

  function isModuleCompleted(moduleId) {
    const mod = DATA.modules.find((m) => m.id === moduleId);
    if (!mod) return false;
    return Object.keys(state.answers[moduleId] || {}).length >= mod.itemCount;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatDateTimeBR(isoString) {
    if (!isoString) return '—';
    try {
      return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(new Date(isoString));
    } catch {
      return PDF.formatDateBR(isoString);
    }
  }

  function showToast(message, options = {}) {
    const region = document.getElementById('toast-region');
    if (!region) return;
    let el = options.id ? region.querySelector(`[data-toast-id="${options.id}"]`) : null;
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast-msg';
      if (options.id) el.dataset.toastId = options.id;
      region.appendChild(el);
    }
    el.textContent = message;
    el.style.opacity = '1';
    if (el._hideTimer) clearTimeout(el._hideTimer);
    el._hideTimer = setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.22s ease';
      setTimeout(() => el.remove(), 230);
    }, options.duration || 3400);
  }

  function renderAuthFallbackBanner(info) {
    const banner = document.getElementById('auth-fallback-banner');
    if (!banner) return;
    if (!info) {
      banner.classList.add('hidden');
      banner.innerHTML = '';
      return;
    }
    banner.classList.remove('hidden');
    banner.innerHTML = `
      <div class="container auth-fallback-inner">
        <span>${escapeHtml(info.message)}</span>
        <div style="display:flex;gap:8px;align-items:center;">
          <a
            href="${escapeHtml(info.standaloneUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-primary"
          >
            Abrir no navegador
          </a>
          <button type="button" class="btn btn-ghost" id="btn-dismiss-auth-fallback">
            Fechar
          </button>
        </div>
      </div>
    `;
    const dismiss = document.getElementById('btn-dismiss-auth-fallback');
    if (dismiss) {
      dismiss.addEventListener('click', () => renderAuthFallbackBanner(null));
    }
  }

  /* =========================================================================
   * Conta do Avaliador e Persistência
   * ========================================================================= */
  async function handleGoogleSignIn() {
    if (!CLOUD) {
      showToast('Serviço de autenticação indisponível no momento.');
      return null;
    }
    try {
      const user = await CLOUD.signInWithGoogle();
      if (user) {
        if (CLOUD.isEvaluator()) {
          showToast(`Acesso de avaliador liberado (${user.email}).`);
        } else {
          showToast('Esta conta Google não tem permissão de avaliador.');
        }
      }
      return user;
    } catch (err) {
      if (err && err.code !== 'auth/popup-closed-by-user') {
        showToast('Não foi possível concluir o login com Google.');
      }
      return null;
    }
  }

  async function handleSignOut() {
    if (!CLOUD) return;
    try {
      await CLOUD.logout();
      currentResults = null;
      savedAssessments = [];
      state = createEmptyState();
      clearLocalDraft();
      showToast('Sessão encerrada com segurança.');
      render();
    } catch {
      showToast('Erro ao encerrar sessão.');
    }
  }

  async function submitCompletedCandidateAssessment(results) {
    if (!CLOUD || typeof CLOUD.submitCandidateAssessment !== 'function') {
      state.submissionState = 'error';
      saveLocalDraft();
      render();
      return false;
    }

    state.submissionState = 'submitting';
    saveLocalDraft();
    if (state.view === 'locked') renderLockedResults();

    try {
      const saved = await CLOUD.submitCandidateAssessment({
        participant: state.participant,
        answers: state.answers,
        results,
        completedAt: state.completedAt
      });
      state.assessmentId = saved.id;
      state.createdAt = saved.createdAt;
      state.savedAt = saved.updatedAt;
      state.savedToCloud = true;
      state.submissionState = 'submitted';
      saveLocalDraft();
      if (state.view === 'locked') renderLockedResults();
      showToast('Avaliação enviada e registrada com sucesso.', { id: 'candidate-submit' });
      return true;
    } catch (err) {
      console.error('Falha ao enviar avaliação do participante:', err);
      state.submissionState = 'error';
      saveLocalDraft();
      if (state.view === 'locked') renderLockedResults();
      showToast('Não foi possível registrar o envio agora. Clique em tentar novamente.');
      return false;
    }
  }

  async function persistCurrentAssessment({ status, results = null, silent = false } = {}) {
    if (!CLOUD || isSavingCloud || !isEvaluator()) return false;
    isSavingCloud = true;
    try {
      const saved = await CLOUD.saveAssessment({
        assessmentId: state.assessmentId,
        status,
        stepIndex: state.stepIndex,
        participant: state.participant,
        answers: state.answers,
        results,
        createdAt: state.createdAt,
        completedAt: state.completedAt
      });
      state.assessmentId = saved.id;
      state.createdAt = saved.createdAt;
      state.savedToCloud = true;
      state.savedAt = saved.updatedAt;
      state.submissionState = status === 'completed' ? 'submitted' : 'idle';
      saveLocalDraft();
      if (!silent) {
        showToast(
          status === 'completed'
            ? 'Relatório salvo no painel do avaliador.'
            : 'Rascunho salvo no painel do avaliador.',
          { id: 'cloud-save' }
        );
      }
      return true;
    } catch (err) {
      console.error('Falha ao salvar no banco:', err);
      if (!silent) {
        showToast('Não foi possível salvar no painel do avaliador.');
      }
      return false;
    } finally {
      isSavingCloud = false;
      renderTopNav();
      updateResultSaveBadge();
    }
  }

  function updateResultSaveBadge() {
    const badge = document.getElementById('result-save-status');
    const saveBtns = [
      document.getElementById('btn-save-cloud-result'),
      document.getElementById('btn-save-cloud-closing')
    ].filter(Boolean);

    if (badge) {
      if (state.savedToCloud) {
        badge.className = 'save-badge';
        badge.textContent = 'Salvo no painel';
      } else {
        badge.className = 'save-badge unsaved';
        badge.textContent = 'Não salvo no banco';
      }
    }

    saveBtns.forEach((btn) => {
      btn.classList.toggle('hidden', state.savedToCloud);
    });
  }

  function openSavedAssessment(record) {
    if (!isEvaluator()) {
      state.view = 'history';
      render();
      return;
    }

    let parsedSnapshot = null;
    if (record.reportSnapshot) {
      try {
        parsedSnapshot = JSON.parse(record.reportSnapshot);
      } catch {
        parsedSnapshot = null;
      }
    }

    state = {
      assessmentId: record.id,
      savedToCloud: true,
      savedAt: record.updatedAt,
      createdAt: record.createdAt,
      submissionState: record.status === 'completed' ? 'submitted' : 'idle',
      view: record.status === 'completed' ? 'results' : 'assessment',
      stepIndex: Number.isInteger(record.stepIndex) ? record.stepIndex : 0,
      participant: {
        name: record.participant?.name || '',
        email: record.participant?.email || '',
        role: record.participant?.role || ''
      },
      answers: {
        m1: { ...(record.answers?.m1 || {}) },
        m2: { ...(record.answers?.m2 || {}) },
        m3: { ...(record.answers?.m3 || {}) },
        m4: { ...(record.answers?.m4 || {}) }
      },
      completedAt: record.completedAt || record.updatedAt || null,
      loadedReportSnapshot: parsedSnapshot
    };

    activeClusterFilter = 'all';
    saveLocalDraft();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleDeleteSavedAssessment(record) {
    if (!isEvaluator()) return;
    const label = record.participant?.name || 'esta avaliação';
    const confirmed = window.confirm(
      `Deseja excluir permanentemente o registro de "${label}" do painel do avaliador?`
    );
    if (!confirmed) return;

    try {
      await CLOUD.deleteAssessment(record.id);
      if (state.assessmentId === record.id) {
        state.assessmentId = null;
        state.savedToCloud = false;
        saveLocalDraft();
      }
      showToast('Registro excluído do painel.');
    } catch {
      showToast('Não foi possível excluir o registro.');
    }
  }

  /* =========================================================================
   * Topbar e Barra de Progresso
   * ========================================================================= */
  function renderPrimaryNav() {
    const navEl = document.getElementById('primary-nav');
    if (!navEl) return;

    const isEvalActive =
      state.view === 'welcome' ||
      state.view === 'assessment' ||
      state.view === 'locked' ||
      state.view === 'results';
    const isHistoryActive = state.view === 'history';
    const evalAuth = isEvaluator();

    navEl.innerHTML = `
      <button type="button" class="nav-tab ${isEvalActive ? 'is-active' : ''}" id="tab-eval">
        Avaliação
      </button>
      <button type="button" class="nav-tab ${isHistoryActive ? 'is-active' : ''}" id="tab-history">
        ${evalAuth ? '' : ICONS.lock}
        <span>Painel do avaliador</span>
        ${evalAuth ? `<span class="nav-count">${savedAssessments.length}</span>` : ''}
      </button>
    `;

    document.getElementById('tab-eval').addEventListener('click', () => {
      if (state.view === 'history') {
        const done = countAnswered() >= TOTAL_QUESTIONS;
        state.view = done ? (isEvaluator() ? 'results' : 'locked') : 'welcome';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (state.view !== 'welcome') {
        state.view = 'welcome';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    document.getElementById('tab-history').addEventListener('click', () => {
      state.view = 'history';
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function buildAccountControlsHtml() {
    if (!currentUser) {
      return `
        <button type="button" class="btn btn-secondary" id="nav-signin-btn">
          ${ICONS.lock}
          <span>Área do avaliador</span>
        </button>
      `;
    }

    const displayName = currentUser.displayName || currentUser.email || 'Conta';
    const initials = displayName
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0] || '')
      .join('')
      .toUpperCase();

    return `
      <div class="auth-user-chip" title="${escapeHtml(currentUser.email || '')}">
        <span class="auth-avatar">
          ${
            currentUser.photoURL
              ? `<img src="${escapeHtml(currentUser.photoURL)}" alt="" referrerpolicy="no-referrer" />`
              : escapeHtml(initials)
          }
        </span>
        <span>${escapeHtml(displayName.split(' ')[0])}</span>
        ${isEvaluator() ? `<span class="evaluator-role-tag">Avaliador</span>` : ''}
      </div>
      <button type="button" class="btn btn-ghost" id="nav-signout-btn">
        Sair
      </button>
    `;
  }

  function bindAccountControls() {
    const signInBtn = document.getElementById('nav-signin-btn');
    if (signInBtn) signInBtn.addEventListener('click', handleGoogleSignIn);

    const signOutBtn = document.getElementById('nav-signout-btn');
    if (signOutBtn) signOutBtn.addEventListener('click', handleSignOut);
  }

  function renderTopNav() {
    renderPrimaryNav();

    const actionsEl = document.getElementById('nav-context-actions');
    const progressWrap = document.getElementById('global-progress-bar-wrap');

    if (state.view === 'welcome' || state.view === 'history' || state.view === 'locked') {
      progressWrap.classList.add('hidden');
      actionsEl.innerHTML = buildAccountControlsHtml();
      bindAccountControls();
      return;
    }

    if (state.view === 'assessment') {
      progressWrap.classList.remove('hidden');
      const step = STEPS[state.stepIndex];
      const answered = countAnswered();
      const pct = Math.round((answered / TOTAL_QUESTIONS) * 100);
      const remainingItems = Math.max(0, TOTAL_QUESTIONS - answered);
      const remainingMin = Math.max(1, Math.ceil((remainingItems / TOTAL_QUESTIONS) * 18));

      document.getElementById('progress-module-label').textContent =
        `Módulo ${step.moduleMeta.number} de 4 — ${step.moduleMeta.shortTitle}`;
      document.getElementById('progress-count-label').textContent =
        remainingItems === 0
          ? `${answered} de ${TOTAL_QUESTIONS} (100%) · Pronto para enviar`
          : `${answered} de ${TOTAL_QUESTIONS} (${pct}%) · ~${remainingMin} min restantes`;

      const bar = document.getElementById('global-progressbar');
      bar.setAttribute('aria-valuenow', String(pct));
      document.getElementById('global-progress-fill').style.width = `${pct}%`;

      const stepperEl = document.getElementById('module-stepper');
      stepperEl.innerHTML = DATA.modules
        .map((m) => {
          const active = m.id === step.moduleId;
          const completed = isModuleCompleted(m.id) && !active;
          return `
            <li class="crumb-item ${active ? 'is-active' : ''} ${completed ? 'is-completed' : ''}">
              <span class="crumb-dot">${completed ? ICONS.check : m.number}</span>
              <span class="crumb-label">${escapeHtml(m.shortTitle)}</span>
            </li>
          `;
        })
        .join('');

      actionsEl.innerHTML = `
        ${
          isEvaluator()
            ? `
              <button type="button" class="btn btn-secondary" id="nav-save-cloud-btn">
                ${ICONS.bookmark}
                <span>${isSavingCloud ? 'Salvando...' : 'Salvar rascunho'}</span>
              </button>
            `
            : ''
        }
        ${buildAccountControlsHtml()}
      `;
      bindAccountControls();
      const saveBtn = document.getElementById('nav-save-cloud-btn');
      if (saveBtn) {
        saveBtn.addEventListener('click', () => {
          persistCurrentAssessment({ status: 'in_progress' });
        });
      }
      return;
    }

    if (state.view === 'results' && isEvaluator()) {
      progressWrap.classList.add('hidden');
      const isSimple = activeReportMode === 'simplified';
      actionsEl.innerHTML = `
        <button type="button" class="btn btn-secondary" id="nav-retake-btn">Nova avaliação</button>
        <button type="button" class="btn btn-primary" id="nav-download-pdf-btn">
          ${ICONS.download}
          <span>${isSimple ? 'PDF simplificado' : 'PDF completo'}</span>
        </button>
        ${buildAccountControlsHtml()}
      `;
      bindAccountControls();
      document.getElementById('nav-retake-btn').addEventListener('click', confirmResetAssessment);
      document
        .getElementById('nav-download-pdf-btn')
        .addEventListener('click', isSimple ? handleSimplifiedPdfDownload : handlePdfDownload);
    }
  }

  /* =========================================================================
   * Painel do Avaliador (Acesso Restrito)
   * ========================================================================= */
  function renderUnauthorizedNoticeHtml() {
    if (!currentUser || isEvaluator()) return '';
    return `
      <div class="access-denied-strip" role="alert">
        A conta conectada (<strong>${escapeHtml(currentUser.email || '')}</strong>) não possui permissão de avaliador.
        Saia ou entre com a conta Google autorizada para visualizar os relatórios.
      </div>
    `;
  }

  function renderSavedHistoryBlock({ compact = false } = {}) {
    const wrapStyle = compact ? '' : 'style="margin-top:0;padding-top:0;border-top:none;"';

    if (!isEvaluator()) {
      return `
        <div class="lock-lane">
          <section class="lock-card" aria-labelledby="evaluator-gate-heading">
            <div class="lock-card-body">
              <div class="lock-icon-badge is-locked">${ICONS.lockLg}</div>
              <h1 id="evaluator-gate-heading">Painel do avaliador</h1>
              <p class="lock-lead">
                Os resultados individuais, gráficos comparativos e relatórios em PDF são de acesso exclusivo do avaliador autorizado.
              </p>

              ${renderUnauthorizedNoticeHtml()}

              <div class="lock-actions-row">
                <button type="button" class="btn btn-primary btn-lg" id="btn-history-signin">
                  ${ICONS.google}
                  <span>${currentUser ? 'Trocar para conta do avaliador' : 'Entrar com Google (Avaliador)'}</span>
                </button>
                ${
                  currentUser
                    ? `<button type="button" class="btn btn-secondary btn-lg" id="btn-gate-signout">Sair da conta atual</button>`
                    : ''
                }
              </div>
            </div>
          </section>
        </div>
      `;
    }

    const listToShow = compact ? savedAssessments.slice(0, 6) : savedAssessments;

    return `
      <section class="history-block" ${wrapStyle} aria-labelledby="history-heading">
        <div class="history-header">
          <div>
            <h2 id="history-heading">Avaliações recebidas e salvas (${savedAssessments.length})</h2>
            <p>Acesso exclusivo do avaliador. Clique em qualquer registro para abrir o dashboard completo e baixar o PDF.</p>
          </div>
          ${
            compact && savedAssessments.length > 6
              ? `<button type="button" class="btn btn-secondary" id="btn-see-all-history">Ver todas (${savedAssessments.length})</button>`
              : !compact
              ? `<button type="button" class="btn btn-primary" id="btn-new-from-history">${ICONS.plus}<span>Nova avaliação</span></button>`
              : ''
          }
        </div>

        ${
          listToShow.length === 0
            ? `
              <div class="empty-state-bar">
                <div>
                  <h3>Nenhuma avaliação recebida ainda</h3>
                  <p>Quando um participante concluir o teste, a avaliação aparecerá automaticamente aqui para sua consulta.</p>
                </div>
                <button type="button" class="btn btn-primary" id="btn-empty-start">Iniciar avaliação</button>
              </div>
            `
            : `
              <div class="history-table-wrap">
                <table class="history-table" id="history-table">
                  <thead>
                    <tr>
                      <th>Participante</th>
                      <th>Status</th>
                      <th>Indicadores</th>
                      <th>Recebido em</th>
                      <th style="text-align:right;">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${listToShow
                      .map((rec) => {
                        const isDone = rec.status === 'completed';
                        const isCandidateSub = rec.ownerId === 'candidate_submission';
                        const answeredCount = countAnswered(rec.answers);
                        const pct = Math.round((answeredCount / TOTAL_QUESTIONS) * 100);
                        const summaryText =
                          isDone && rec.summary
                            ? `Média 16: ${Number(rec.summary.m2Average || 0).toFixed(2)} · Risco: ${Number(
                                rec.summary.m3Score || 0
                              ).toFixed(2)} · SJT: ${Number(rec.summary.m4Score || 0).toFixed(2)}`
                            : `${answeredCount} de ${TOTAL_QUESTIONS} itens (${pct}%)`;

                        return `
                          <tr data-record-id="${escapeHtml(rec.id)}">
                            <td>
                              <div style="font-weight:600;color:var(--ink-900);">${escapeHtml(
                                rec.participant?.name || 'Participante'
                              )}</div>
                              <div style="font-size:12px;color:var(--ink-500);">${escapeHtml(
                                rec.participant?.role || rec.participant?.email || 'Cargo não informado'
                              )}</div>
                              <span class="origin-tag">${
                                isCandidateSub ? 'Enviada por participante' : 'Salva pelo avaliador'
                              }</span>
                            </td>
                            <td>
                              <span class="status-dot-label ${isDone ? '' : 'is-draft'}">
                                ${isDone ? 'Concluída' : 'Em andamento'}
                              </span>
                            </td>
                            <td class="tabular" style="font-size:12.5px;color:var(--ink-700);">
                              ${escapeHtml(summaryText)}
                            </td>
                            <td class="tabular" style="font-size:12.5px;color:var(--ink-500);white-space:nowrap;">
                              ${escapeHtml(formatDateTimeBR(rec.updatedAt))}
                            </td>
                            <td style="text-align:right;white-space:nowrap;">
                              <button
                                type="button"
                                class="btn btn-secondary"
                                data-action="open-record"
                                data-record-id="${escapeHtml(rec.id)}"
                                style="min-height:32px;padding:0 12px;font-size:12.5px;"
                              >
                                ${isDone ? 'Abrir relatório' : 'Continuar'}
                              </button>
                              <button
                                type="button"
                                class="btn btn-danger-ghost"
                                data-action="delete-record"
                                data-record-id="${escapeHtml(rec.id)}"
                              >
                                Excluir
                              </button>
                            </td>
                          </tr>
                        `;
                      })
                      .join('')}
                  </tbody>
                </table>
              </div>
            `
        }
      </section>
    `;
  }

  function bindHistoryBlockEvents() {
    const signBtn = document.getElementById('btn-history-signin');
    if (signBtn) signBtn.addEventListener('click', handleGoogleSignIn);

    const gateSignOut = document.getElementById('btn-gate-signout');
    if (gateSignOut) gateSignOut.addEventListener('click', handleSignOut);

    const seeAll = document.getElementById('btn-see-all-history');
    if (seeAll) {
      seeAll.addEventListener('click', () => {
        state.view = 'history';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    const newBtn =
      document.getElementById('btn-new-from-history') || document.getElementById('btn-empty-start');
    if (newBtn) {
      newBtn.addEventListener('click', () => {
        state = createEmptyState();
        state.view = 'assessment';
        saveLocalDraft();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    const table = document.getElementById('history-table');
    if (table) {
      table.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const recordId = btn.dataset.recordId;
        const record = savedAssessments.find((r) => r.id === recordId);
        if (!record) return;
        if (btn.dataset.action === 'open-record') {
          openSavedAssessment(record);
        } else if (btn.dataset.action === 'delete-record') {
          handleDeleteSavedAssessment(record);
        }
      });
    }
  }

  /* =========================================================================
   * Tela 1: Tela Inicial (Aberta a Participantes; Histórico apenas para Avaliador)
   * ========================================================================= */
  function renderWelcome() {
    const answered = countAnswered();
    const hasProgress = answered > 0 && answered < TOTAL_QUESTIONS;
    const isFinished = answered >= TOTAL_QUESTIONS;
    const evalAuth = isEvaluator();

    const main = document.getElementById('main-content');
    main.innerHTML = `
      <div class="container">
        <div class="home-layout">
          <section class="home-editorial" aria-labelledby="welcome-heading">
            <h1 id="welcome-heading" class="home-title">${escapeHtml(DATA.meta.title)}</h1>
            <p class="home-lead">${escapeHtml(DATA.meta.subtitle)}</p>

            <div class="home-specs" aria-label="Especificações da avaliação">
              <div class="spec-item">
                <span class="spec-label">Tempo estimado</span>
                <span class="spec-value">${escapeHtml(DATA.meta.estimatedMinutes)}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">Estrutura</span>
                <span class="spec-value">4 módulos · ${TOTAL_QUESTIONS} itens</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">Acesso aos resultados</span>
                <span class="spec-value">Restrito ao avaliador</span>
              </div>
            </div>

            <div class="modules-index-heading">Módulos avaliados</div>
            <ol class="modules-list">
              ${DATA.modules
                .map(
                  (m) => `
                    <li class="module-row">
                      <span class="module-num">${String(m.number).padStart(2, '0')}</span>
                      <div>
                        <h3>${escapeHtml(m.title)}</h3>
                        <p>${escapeHtml(m.description)}</p>
                      </div>
                      <span class="module-row-meta">${m.itemCount} itens · ${escapeHtml(m.estimatedTime)}</span>
                    </li>
                  `
                )
                .join('')}
            </ol>
          </section>

          <aside class="panel start-card" aria-labelledby="start-form-heading">
            <h2 id="start-form-heading">Identificação do participante</h2>
            <p class="start-card-desc">
              Preencha seus dados para iniciar. Não é necessário criar conta ou fazer login para responder o teste.
            </p>

            ${
              hasProgress
                ? `
                  <div class="resume-strip">
                    Rascunho em andamento: ${answered} de ${TOTAL_QUESTIONS} questões respondidas.
                  </div>
                `
                : isFinished
                ? `
                  <div class="resume-strip">
                    Avaliação concluída: todas as ${TOTAL_QUESTIONS} questões foram respondidas.
                  </div>
                `
                : ''
            }

            <form id="participant-form" novalidate>
              <div class="form-field">
                <label class="form-label" for="input-name">
                  Nome completo <span>Recomendado</span>
                </label>
                <input
                  type="text"
                  id="input-name"
                  class="form-input"
                  maxlength="120"
                  autocomplete="name"
                  placeholder="Ex.: Ana Paula Ferreira"
                  value="${escapeHtml(state.participant.name)}"
                />
              </div>

              <div class="form-field">
                <label class="form-label" for="input-email">
                  E-mail profissional <span>Opcional</span>
                </label>
                <input
                  type="email"
                  id="input-email"
                  class="form-input"
                  maxlength="160"
                  autocomplete="email"
                  placeholder="Ex.: ana.ferreira@empresa.com.br"
                  value="${escapeHtml(state.participant.email)}"
                />
              </div>

              <div class="form-field">
                <label class="form-label" for="input-role">
                  Cargo ou área <span>Opcional</span>
                </label>
                <input
                  type="text"
                  id="input-role"
                  class="form-input"
                  maxlength="120"
                  placeholder="Ex.: Gerente de Produtos"
                  value="${escapeHtml(state.participant.role)}"
                />
              </div>

              <div class="start-card-actions">
                ${
                  hasProgress
                    ? `
                      <button type="submit" class="btn btn-primary btn-lg btn-block" id="btn-start-assessment">
                        <span>Continuar avaliação (${Math.round((answered / TOTAL_QUESTIONS) * 100)}%)</span>
                        ${ICONS.arrowRight}
                      </button>
                      <button type="button" class="btn btn-secondary btn-block" id="btn-reset-welcome">
                        Recomeçar do zero
                      </button>
                    `
                    : isFinished
                    ? `
                      <button type="button" class="btn btn-primary btn-lg btn-block" id="btn-open-results-welcome">
                        <span>${evalAuth ? 'Abrir relatório de resultados' : 'Ver confirmação de envio'}</span>
                        ${ICONS.arrowRight}
                      </button>
                      <button type="button" class="btn btn-secondary btn-block" id="btn-reset-welcome">
                        Iniciar nova avaliação
                      </button>
                    `
                    : `
                      <button type="submit" class="btn btn-primary btn-lg btn-block" id="btn-start-assessment">
                        <span>Iniciar avaliação</span>
                        ${ICONS.arrowRight}
                      </button>
                    `
                }
              </div>
            </form>

            <div class="start-card-footnote">
              ${
                evalAuth
                  ? `
                    <div>
                      <button type="button" class="btn-link-quiet" id="btn-fill-demo">
                        Preencher com dados de exemplo (teste do avaliador)
                      </button>
                    </div>
                  `
                  : ''
              }
              <p class="privacy-line">
                Ao finalizar os 4 módulos, suas respostas são enviadas com confidencialidade ao avaliador responsável. A visualização do relatório é exclusiva do avaliador.
              </p>
            </div>
          </aside>
        </div>

        ${evalAuth ? renderSavedHistoryBlock({ compact: true }) : ''}
      </div>
    `;

    const nameInput = document.getElementById('input-name');
    const emailInput = document.getElementById('input-email');
    const roleInput = document.getElementById('input-role');

    function syncParticipantInputs() {
      state.participant.name = nameInput.value;
      state.participant.email = emailInput.value;
      state.participant.role = roleInput.value;
      saveLocalDraft();
    }

    [nameInput, emailInput, roleInput].forEach((inp) => {
      inp.addEventListener('input', syncParticipantInputs);
    });

    document.getElementById('participant-form').addEventListener('submit', (e) => {
      e.preventDefault();
      syncParticipantInputs();
      state.view = 'assessment';
      render();
      window.scrollTo(0, 0);
    });

    const openResBtn = document.getElementById('btn-open-results-welcome');
    if (openResBtn) {
      openResBtn.addEventListener('click', () => {
        syncParticipantInputs();
        state.view = isEvaluator() ? 'results' : 'locked';
        render();
        window.scrollTo(0, 0);
      });
    }

    const resetBtn = document.getElementById('btn-reset-welcome');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state = createEmptyState();
        clearLocalDraft();
        state.view = 'assessment';
        render();
        window.scrollTo(0, 0);
      });
    }

    const demoBtn = document.getElementById('btn-fill-demo');
    if (demoBtn && evalAuth) {
      demoBtn.addEventListener('click', () => {
        if (!isEvaluator()) return;
        const preset = DATA.demoPreset;
        state = {
          ...createEmptyState(),
          view: 'results',
          submissionState: 'idle',
          stepIndex: STEPS.length - 1,
          participant: { ...preset.participant },
          answers: {
            m1: { ...preset.m1 },
            m2: { ...preset.m2 },
            m3: { ...preset.m3 },
            m4: { ...preset.m4 }
          },
          completedAt: new Date().toISOString()
        };
        activeClusterFilter = 'all';
        saveLocalDraft();
        render();
        window.scrollTo(0, 0);
        showToast('Perfil de exemplo carregado no painel do avaliador.');
      });
    }

    if (evalAuth) {
      bindHistoryBlockEvents();
    }
  }

  function renderHistoryPage() {
    const main = document.getElementById('main-content');
    main.innerHTML = `
      <div class="container">
        ${renderSavedHistoryBlock({ compact: false })}
      </div>
    `;
    bindHistoryBlockEvents();
  }

  /* =========================================================================
   * Tela 2: Assistente de Perguntas (Aberto sem login)
   * ========================================================================= */
  function renderQuestionRow(step, item, indexInPage) {
    const modId = step.moduleId;
    const selectedVal = state.answers[modId][item.id];
    const isAnswered = selectedVal !== undefined && selectedVal !== null && selectedVal !== '';
    const isMissing = missingItemIds.has(item.id);
    const numInModule = step.globalStartIndex + indexInPage + 1;

    const statusHtml = isAnswered
      ? `<span class="question-done-check" aria-label="Respondida">${ICONS.check}</span>`
      : isMissing
      ? `<span class="question-missing-note">Resposta obrigatória</span>`
      : '';

    if (modId === 'm1') {
      return `
        <article class="question-row ${isMissing ? 'is-missing' : ''}" data-item-id="${item.id}">
          <div class="question-top-line">
            <span class="question-index">Par ${numInModule} de ${step.moduleMeta.itemCount}</span>
            <span class="question-status-slot">${statusHtml}</span>
          </div>
          <div class="bipolar-pair">
            <div class="bipolar-side">
              <span class="bipolar-tag">CENÁRIO A</span>
              <p>${escapeHtml(item.leftText)}</p>
            </div>
            <div class="bipolar-side">
              <span class="bipolar-tag">CENÁRIO B</span>
              <p>${escapeHtml(item.rightText)}</p>
            </div>
          </div>
          <div class="segmented-scale segmented-scale-bipolar" role="radiogroup" aria-label="Preferência entre cenário A e cenário B">
            ${DATA.module1.scaleLabels
              .map(
                (opt) => `
                  <button
                    type="button"
                    class="scale-btn ${Number(selectedVal) === opt.value ? 'is-selected' : ''}"
                    data-answer-item="${item.id}"
                    data-answer-value="${opt.value}"
                    role="radio"
                    aria-checked="${Number(selectedVal) === opt.value}"
                    title="${escapeHtml(opt.full)}"
                  >
                    <span class="scale-btn-num">${opt.value}</span>
                    <span class="scale-btn-text">${escapeHtml(opt.short)}</span>
                  </button>
                `
              )
              .join('')}
          </div>
        </article>
      `;
    }

    if (modId === 'm2') {
      return `
        <article class="question-row ${isMissing ? 'is-missing' : ''}" data-item-id="${item.id}">
          <div class="question-top-line">
            <span class="question-index">Afirmação ${numInModule} de ${step.moduleMeta.itemCount}</span>
            <span class="question-status-slot">${statusHtml}</span>
          </div>
          <p class="likert-text">${escapeHtml(item.text)}</p>
          <div class="segmented-scale segmented-scale-likert" role="radiogroup" aria-label="${escapeHtml(item.text)}">
            ${DATA.module2.likertLabels
              .map(
                (opt) => `
                  <button
                    type="button"
                    class="scale-btn ${Number(selectedVal) === opt.value ? 'is-selected' : ''}"
                    data-answer-item="${item.id}"
                    data-answer-value="${opt.value}"
                    role="radio"
                    aria-checked="${Number(selectedVal) === opt.value}"
                  >
                    <span class="scale-btn-num">${opt.value}</span>
                    <span class="scale-btn-text">${escapeHtml(opt.short)}</span>
                  </button>
                `
              )
              .join('')}
          </div>
        </article>
      `;
    }

    const letters = ['A', 'B', 'C', 'D'];
    const kindLabel = modId === 'm3' ? 'Dilema' : 'Cenário';
    return `
      <article class="question-row ${isMissing ? 'is-missing' : ''}" data-item-id="${item.id}">
        <div class="question-top-line">
          <span class="question-index">${kindLabel} ${numInModule} de ${step.moduleMeta.itemCount}</span>
          <span class="question-status-slot">${statusHtml}</span>
        </div>
        <h2 class="scenario-heading">${escapeHtml(item.title)}</h2>
        <p class="scenario-prompt">${escapeHtml(item.scenario)}</p>
        <div class="choice-stack" role="radiogroup" aria-label="${escapeHtml(item.title)}">
          ${item.options
            .map(
              (opt, idx) => `
                <button
                  type="button"
                  class="choice-btn ${selectedVal === opt.id ? 'is-selected' : ''}"
                  data-answer-item="${item.id}"
                  data-answer-value="${opt.id}"
                  role="radio"
                  aria-checked="${selectedVal === opt.id}"
                >
                  <span class="choice-key">${letters[idx]}</span>
                  <span>${escapeHtml(opt.text)}</span>
                </button>
              `
            )
            .join('')}
        </div>
      </article>
    `;
  }

  function renderAssessmentStep() {
    const step = STEPS[state.stepIndex];
    const isLastStep = state.stepIndex === STEPS.length - 1;
    const isFirstStep = state.stepIndex === 0;
    const evalAuth = isEvaluator();

    const main = document.getElementById('main-content');
    main.innerHTML = `
      <div class="container">
        <div class="wizard-lane">
          <header class="wizard-head">
            <div>
              <div class="wizard-step-label">Módulo ${step.moduleMeta.number} de 4 · ${escapeHtml(step.moduleMeta.methodology)}</div>
              <h1>${escapeHtml(step.moduleMeta.title)}</h1>
              <p>${escapeHtml(step.moduleMeta.description)}</p>
            </div>
            <span class="wizard-page-counter">Página ${step.pageIndex + 1} de ${step.totalModulePages}</span>
          </header>

          <div class="questions-surface" id="questions-surface">
            ${step.items.map((item, idx) => renderQuestionRow(step, item, idx)).join('')}
          </div>

          <div id="step-validation-alert" class="validation-notice ${missingItemIds.size ? '' : 'hidden'}" role="alert">
            Responda os itens destacados acima para avançar para a próxima etapa.
          </div>

          <div class="wizard-actions">
            <button type="button" class="btn btn-secondary" id="btn-prev-step">
              ${ICONS.arrowLeft}
              <span>${isFirstStep ? 'Voltar ao início' : 'Anterior'}</span>
            </button>
            <button type="button" class="btn btn-primary btn-lg" id="btn-next-step">
              <span>${isLastStep ? (evalAuth ? 'Concluir e abrir relatório' : 'Enviar avaliação') : 'Avançar'}</span>
              ${ICONS.arrowRight}
            </button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('questions-surface').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-answer-item]');
      if (!btn) return;
      const itemId = btn.dataset.answerItem;
      const rawVal = btn.dataset.answerValue;
      const value = step.moduleId === 'm1' || step.moduleId === 'm2' ? Number(rawVal) : rawVal;

      state.answers[step.moduleId][itemId] = value;
      state.loadedReportSnapshot = null;
      state.savedToCloud = false;
      state.submissionState = 'idle';
      missingItemIds.delete(itemId);
      saveLocalDraft();

      const row = btn.closest('.question-row');
      row.classList.remove('is-missing');
      row.querySelectorAll('[data-answer-item]').forEach((b) => {
        const selected = b === btn;
        b.classList.toggle('is-selected', selected);
        b.setAttribute('aria-checked', String(selected));
      });

      const slot = row.querySelector('.question-status-slot');
      if (slot) {
        slot.innerHTML = `<span class="question-done-check" aria-label="Respondida">${ICONS.check}</span>`;
      }

      if (missingItemIds.size === 0) {
        document.getElementById('step-validation-alert').classList.add('hidden');
      }
      renderTopNav();
    });

    document.getElementById('btn-prev-step').addEventListener('click', () => {
      missingItemIds.clear();
      if (isFirstStep) {
        state.view = 'welcome';
      } else {
        state.stepIndex -= 1;
      }
      saveLocalDraft();
      render();
      window.scrollTo(0, 0);
    });

    document.getElementById('btn-next-step').addEventListener('click', async () => {
      const unanswered = step.items.filter((item) => {
        const val = state.answers[step.moduleId][item.id];
        return val === undefined || val === null || val === '';
      });

      if (unanswered.length > 0) {
        missingItemIds = new Set(unanswered.map((i) => i.id));
        renderAssessmentStep();
        const firstMissingRow = document.querySelector(`[data-item-id="${unanswered[0].id}"]`);
        if (firstMissingRow) {
          firstMissingRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      missingItemIds.clear();
      if (isLastStep) {
        state.completedAt = new Date().toISOString();
        const results = SCORING.evaluateAll(state, DATA);
        activeClusterFilter = 'all';

        if (isEvaluator()) {
          state.view = 'results';
          saveLocalDraft();
          render();
          window.scrollTo(0, 0);
          await persistCurrentAssessment({ status: 'completed', results });
        } else {
          state.view = 'locked';
          state.submissionState = 'submitting';
          saveLocalDraft();
          render();
          window.scrollTo(0, 0);
          await submitCompletedCandidateAssessment(results);
        }
      } else {
        state.stepIndex += 1;
        saveLocalDraft();
        if (isEvaluator()) {
          persistCurrentAssessment({ status: 'in_progress', silent: true });
        }
        render();
        window.scrollTo(0, 0);
      }
    });
  }

  /* =========================================================================
   * Tela 2.5: Confirmação de Envio & Bloqueio de Resultados (Participante)
   * ========================================================================= */
  function renderLockedResults() {
    if (isEvaluator()) {
      state.view = 'results';
      renderResults();
      return;
    }

    const participantName = (state.participant.name || '').trim() || 'Participante';
    const participantRole = (state.participant.role || '').trim() || 'Não informado';
    const dateTimeStr = formatDateTimeBR(state.completedAt || new Date().toISOString());

    let statusBadgeHtml = '';
    if (state.submissionState === 'submitting') {
      statusBadgeHtml = `<span class="save-badge unsaved">Registrando envio...</span>`;
    } else if (state.submissionState === 'submitted') {
      statusBadgeHtml = `<span class="save-badge">Enviada ao avaliador</span>`;
    } else if (state.submissionState === 'demo_local') {
      statusBadgeHtml = `<span class="save-badge unsaved">Demonstração local</span>`;
    } else if (state.submissionState === 'error') {
      statusBadgeHtml = `<span class="save-badge unsaved">Pendente de reenvio</span>`;
    } else {
      statusBadgeHtml = `<span class="save-badge unsaved">Concluída</span>`;
    }

    const main = document.getElementById('main-content');
    main.innerHTML = `
      <div class="container">
        <div class="lock-lane">
          <section class="lock-card" aria-labelledby="locked-heading">
            <div class="lock-card-body">
              <div class="lock-icon-badge">${ICONS.checkCircle}</div>
              <h1 id="locked-heading">Avaliação concluída com sucesso</h1>
              <p class="lock-lead">
                Obrigado por completar os 4 módulos. Suas respostas foram registradas com confidencialidade.
                A visualização do dashboard de resultados e o relatório em PDF são restritos ao avaliador responsável.
              </p>

              <div class="lock-meta-grid">
                <div class="lock-meta-cell">
                  <div class="lock-meta-label">Participante</div>
                  <div class="lock-meta-value">${escapeHtml(participantName)}</div>
                </div>
                <div class="lock-meta-cell">
                  <div class="lock-meta-label">Cargo / área</div>
                  <div class="lock-meta-value">${escapeHtml(participantRole)}</div>
                </div>
                <div class="lock-meta-cell">
                  <div class="lock-meta-label">Conclusão</div>
                  <div class="lock-meta-value tabular">${escapeHtml(dateTimeStr)}</div>
                </div>
                <div class="lock-meta-cell">
                  <div class="lock-meta-label">Status</div>
                  <div class="lock-meta-value">${statusBadgeHtml}</div>
                </div>
              </div>

              ${
                state.assessmentId
                  ? `<p style="font-size:12px;color:var(--ink-500);margin-bottom:18px;">Protocolo de registro: <strong class="tabular">${escapeHtml(
                      state.assessmentId
                    )}</strong></p>`
                  : ''
              }

              <div class="lock-actions-row">
                ${
                  state.submissionState === 'error'
                    ? `<button type="button" class="btn btn-primary" id="btn-retry-submit">Tentar enviar novamente</button>`
                    : ''
                }
                <button type="button" class="btn btn-secondary" id="btn-new-candidate">
                  Iniciar nova avaliação
                </button>
              </div>
            </div>

            <div class="lock-evaluator-zone">
              <div class="lock-evaluator-head">
                ${ICONS.lock}
                <span>Acesso exclusivo do avaliador</span>
              </div>
              <p>
                Para visualizar as pontuações, gráficos e baixar o relatório em PDF desta avaliação, autentique-se com a conta Google do avaliador autorizado.
              </p>

              ${renderUnauthorizedNoticeHtml()}

              <div class="lock-actions-row">
                <button type="button" class="btn btn-primary" id="btn-unlock-evaluator">
                  ${ICONS.google}
                  <span>${currentUser ? 'Trocar para conta do avaliador' : 'Entrar como avaliador'}</span>
                </button>
                ${
                  currentUser
                    ? `<button type="button" class="btn btn-ghost" id="btn-locked-signout">Sair</button>`
                    : ''
                }
              </div>
            </div>
          </section>
        </div>
      </div>
    `;

    const retryBtn = document.getElementById('btn-retry-submit');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        const results = SCORING.evaluateAll(state, DATA);
        submitCompletedCandidateAssessment(results);
      });
    }

    document.getElementById('btn-new-candidate').addEventListener('click', () => {
      state = createEmptyState();
      clearLocalDraft();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    document.getElementById('btn-unlock-evaluator').addEventListener('click', handleGoogleSignIn);

    const signOutBtn = document.getElementById('btn-locked-signout');
    if (signOutBtn) signOutBtn.addEventListener('click', handleSignOut);
  }

  /* =========================================================================
   * Tela 3: Dashboard de Resultados Editorial (Exclusivo para Avaliador)
   * ========================================================================= */
  function buildConstructRowsHtml(constructs, filterGroup) {
    const filtered =
      filterGroup === 'all' ? constructs : constructs.filter((c) => c.group === filterGroup);

    return filtered
      .map(
        (c) => `
          <tr>
            <td style="width: 24%;">
              <div class="construct-title-cell">
                <span class="swatch" style="background:${c.color}"></span>
                <span>${escapeHtml(c.name)}</span>
              </div>
              <div class="construct-group-meta">${escapeHtml(c.groupName)}</div>
            </td>
            <td class="score-cell" style="width: 14%;">
              <div class="score-cell-num">${c.scoreFormatted}</div>
              <div class="thin-bar">
                <div class="thin-bar-fill" style="width:${c.score}%;background:${c.color};"></div>
              </div>
              <div class="score-cell-level">${escapeHtml(c.level.label)}</div>
            </td>
            <td style="width: 32%;">${escapeHtml(c.description)}</td>
            <td style="width: 30%;">${escapeHtml(c.orgBenefit)}</td>
          </tr>
        `
      )
      .join('');
  }

  function renderSimplifiedSectionsHtml(simp) {
    return `
      <div class="report-sections">
        <section class="report-section" aria-labelledby="simple-main-heading">
          <div class="section-head">
            <div>
              <div class="section-index">Leitura rápida · Linguagem simples</div>
              <h2 id="simple-main-heading">Resumo prático do perfil profissional</h2>
              <p>${escapeHtml(simp.summaryLine)}</p>
            </div>
          </div>

          <div class="simple-summary-grid">
            <div class="simple-highlight-card">
              <div class="simple-kicker">Tipo de profissional mais indicado</div>
              <div class="simple-highlight-top">
                <h3>${escapeHtml(simp.primaryTrack.name)}</h3>
                <span class="simple-level-pill tabular" style="background:${simp.primaryTrack.color};">
                  ${simp.primaryTrack.scoreFormatted} / 100
                </span>
              </div>
              <p>${escapeHtml(simp.primaryTrack.plainDescription)}</p>
              <div class="simple-roles-line">
                <div><strong>Cargos parecidos:</strong> ${escapeHtml(simp.primaryTrack.exampleRoles)}</div>
                <div style="margin-top:4px;"><strong>Segunda área forte:</strong> ${escapeHtml(simp.secondaryTrack.name)} (${simp.secondaryTrack.scoreFormatted})</div>
              </div>
            </div>

            <div class="simple-highlight-card">
              <div class="simple-kicker">Nível profissional estimado</div>
              <div class="simple-highlight-top">
                <h3>${escapeHtml(simp.seniority.level)}</h3>
                <span class="simple-level-pill" style="background:${simp.seniority.color};">
                  ${escapeHtml(simp.seniority.badge)}
                </span>
              </div>
              <p style="font-weight:600;color:var(--ink-900);">${escapeHtml(simp.seniority.headline)}</p>
              <p>${escapeHtml(simp.seniority.explanation)}</p>
            </div>
          </div>

          <h3 style="font-size:16px;font-weight:700;margin-bottom:14px;">Afinidade com cada tipo de trabalho</h3>
          <div class="simple-tracks-list">
            ${simp.tracks
              .map(
                (t, idx) => `
                  <div class="simple-track-row">
                    <div class="simple-track-head">
                      <span class="simple-track-title">
                        <span class="swatch" style="background:${t.color};"></span>
                        ${escapeHtml(t.name)}
                        ${idx === 0 ? `<span class="simple-track-tag">Principal</span>` : ''}
                        ${idx === 1 ? `<span class="simple-track-tag" style="background:var(--surface-muted);color:var(--ink-700);">Apoio</span>` : ''}
                      </span>
                      <strong class="tabular" style="font-size:14px;color:${t.color};">${t.scoreFormatted} / 100</strong>
                    </div>
                    <div class="thin-bar">
                      <div class="thin-bar-fill" style="width:${t.score}%;background:${t.color};"></div>
                    </div>
                    <p class="simple-track-desc">${escapeHtml(t.plainDescription)}</p>
                  </div>
                `
              )
              .join('')}
          </div>
        </section>

        <section class="report-section" aria-labelledby="simple-daily-heading">
          <div class="section-head">
            <div>
              <div class="section-index">No dia a dia</div>
              <h2 id="simple-daily-heading">Como essa pessoa costuma trabalhar</h2>
              <p>Tradução direta das respostas sobre ambiente de trabalho, mudanças e convivência em grupo.</p>
            </div>
          </div>

          <div class="simple-daily-grid">
            <div class="simple-daily-item">
              <h3>Ambiente em que rende melhor</h3>
              <p>${escapeHtml(simp.workStyleSimple)}</p>
            </div>
            <div class="simple-daily-item">
              <h3>Como lida com riscos e novidades</h3>
              <p>${escapeHtml(simp.riskSimple)}</p>
            </div>
            <div class="simple-daily-item">
              <h3>Como trabalha em equipe</h3>
              <p>${escapeHtml(simp.teamSimple)}</p>
            </div>
          </div>
        </section>

        <section class="report-section" aria-labelledby="simple-points-heading">
          <div class="section-head">
            <div>
              <div class="section-index">Pontos práticos</div>
              <h2 id="simple-points-heading">O que faz melhor e o que pode desenvolver</h2>
              <p>Resumo direto sem termos técnicos para apoiar feedback, contratação e acompanhamento.</p>
            </div>
          </div>

          <div class="insights-columns" style="margin-bottom:28px;">
            <div>
              <h3 class="insight-col-title">
                <span class="insight-col-dot" style="background: var(--positive);"></span>
                3 pontos mais fortes no dia a dia
              </h3>
              <ol class="insight-list">
                ${simp.simpleStrengths
                  .map(
                    (item, idx) => `
                      <li class="insight-item">
                        <div class="insight-item-top">
                          <span class="insight-item-name">
                            <span class="swatch" style="background:${item.color}"></span>
                            ${idx + 1}. ${escapeHtml(item.simpleLabel)}
                          </span>
                          <span class="insight-item-score" style="color:${item.color};">${item.scoreFormatted}</span>
                        </div>
                        <p>${escapeHtml(item.text)}</p>
                      </li>
                    `
                  )
                  .join('')}
              </ol>
            </div>

            <div>
              <h3 class="insight-col-title">
                <span class="insight-col-dot" style="background: var(--caution);"></span>
                2 pontos para desenvolver
              </h3>
              <ul class="insight-list">
                ${simp.simpleImprovements
                  .map(
                    (item) => `
                      <li class="insight-item">
                        <div class="insight-item-top">
                          <span class="insight-item-name">
                            <span class="swatch" style="background:${item.color}"></span>
                            ${escapeHtml(item.simpleLabel)}
                          </span>
                          <span class="insight-item-score" style="color:${item.color};">${item.scoreFormatted}</span>
                        </div>
                        <p>${escapeHtml(item.text)}</p>
                      </li>
                    `
                  )
                  .join('')}
              </ul>
            </div>
          </div>

          <h3 style="font-size:15.5px;font-weight:700;margin-bottom:14px;">Guia rápido para contratação e gestão</h3>
          <div class="simple-guide-grid">
            <div class="simple-guide-box">
              <h4>Onde costuma render mais</h4>
              <p>${escapeHtml(simp.practicalGuide.whereThrives)}</p>
            </div>
            <div class="simple-guide-box">
              <h4>Como acompanhar melhor</h4>
              <p>${escapeHtml(simp.practicalGuide.howToManage)}</p>
            </div>
            <div class="simple-guide-box">
              <h4>Próximo passo de evolução</h4>
              <p>${escapeHtml(simp.practicalGuide.nextStep)}</p>
            </div>
          </div>
        </section>

        <section class="report-closing" aria-label="Aviso e exportação">
          <p>${escapeHtml(simp.plainDisclaimer)}</p>
          <div class="report-header-actions no-print">
            <button
              type="button"
              class="btn btn-secondary ${state.savedToCloud ? 'hidden' : ''}"
              id="btn-save-cloud-closing"
            >
              ${ICONS.bookmark}
              <span>Salvar no painel</span>
            </button>
            <button type="button" class="btn btn-secondary" id="btn-download-pdf-closing">
              ${ICONS.download}
              <span>PDF completo (7 págs.)</span>
            </button>
            <button type="button" class="btn btn-primary" id="btn-download-simple-pdf-closing">
              ${ICONS.download}
              <span>Baixar PDF simplificado</span>
            </button>
          </div>
        </section>
      </div>
    `;
  }

  function renderResults() {
    if (!isEvaluator()) {
      state.view = 'locked';
      renderTopNav();
      renderLockedResults();
      return;
    }

    const results = state.loadedReportSnapshot || SCORING.evaluateAll(state, DATA);
    const simp =
      results.simplified || SCORING.buildSimplifiedReport(results.m1, results.m2, results.m3, results.m4);
    results.simplified = simp;
    currentResults = results;

    const dateStr = PDF.formatDateBR(results.evaluatedAt);
    const p = results.participant;
    const isSimple = activeReportMode === 'simplified';

    const constructsMap = {};
    results.m2.constructs.forEach((c) => {
      constructsMap[c.id] = c;
    });

    const roseSvg = isSimple ? '' : CHARTS.renderRoseChartSVG(results.m2.constructs, { size: 640 });

    const completeBodyHtml = isSimple
      ? ''
      : `
        <nav class="report-jump-nav no-print" aria-label="Seções do relatório">
          <a href="#sec-resumo" class="jump-link">Visão executiva</a>
          <a href="#sec-m1" class="jump-link">01. Estilo de trabalho</a>
          <a href="#sec-m2" class="jump-link">02. Perfil comportamental (16)</a>
          <a href="#sec-m3" class="jump-link">03. Motivação e risco</a>
          <a href="#sec-m4" class="jump-link">04. Habilidades sociais</a>
        </nav>

        <div class="report-sections">
          <!-- VISÃO EXECUTIVA -->
          <section class="report-section" id="sec-resumo" aria-labelledby="exec-summary-heading">
            <div class="section-head">
              <div>
                <div class="section-index">Visão executiva</div>
                <h2 id="exec-summary-heading">Síntese geral e destaques</h2>
                <p>Indicadores-chave dos quatro módulos, suas 3 maiores notas e 2 pontos prioritários de desenvolvimento.</p>
              </div>
            </div>

            <div class="metrics-band">
              <div class="metric-cell">
                <div class="metric-label">Perfil e nível estimado</div>
                <div class="metric-value is-text">${escapeHtml(simp.primaryTrack.shortName)}</div>
                <div class="metric-meta">${escapeHtml(simp.seniority.badge)} · ${simp.primaryTrack.scoreFormatted} pts</div>
              </div>
              <div class="metric-cell">
                <div class="metric-label">Média dos 16 constructos</div>
                <div class="metric-value">${results.m2.overallAverageFormatted}</div>
                <div class="metric-meta">Escala padronizada 0–100</div>
              </div>
              <div class="metric-cell">
                <div class="metric-label">Motivação e risco</div>
                <div class="metric-value">${results.m3.scoreFormatted}</div>
                <div class="metric-meta">${escapeHtml(results.m3.profile.badge)}</div>
              </div>
              <div class="metric-cell">
                <div class="metric-label">Habilidades sociais (SJT)</div>
                <div class="metric-value">${results.m4.overallScoreFormatted}</div>
                <div class="metric-meta">Destaque: ${escapeHtml(results.m4.strongest.name.split(' ')[0])}</div>
              </div>
            </div>

            <div class="insights-columns">
              <div>
                <h3 class="insight-col-title">
                  <span class="insight-col-dot" style="background: var(--positive);"></span>
                  Top 3 maiores notas
                </h3>
                <ol class="insight-list">
                  ${results.m2.top3
                    .map(
                      (c, idx) => `
                        <li class="insight-item">
                          <div class="insight-item-top">
                            <span class="insight-item-name">
                              <span class="swatch" style="background:${c.color}"></span>
                              ${idx + 1}. ${escapeHtml(c.name)}
                            </span>
                            <span class="insight-item-score" style="color:${c.color};">${c.scoreFormatted}</span>
                          </div>
                          <p>${escapeHtml(c.orgBenefit)}</p>
                        </li>
                      `
                    )
                    .join('')}
                </ol>
              </div>

              <div>
                <h3 class="insight-col-title">
                  <span class="insight-col-dot" style="background: var(--caution);"></span>
                  2 pontos de atenção / desenvolvimento
                </h3>
                <ul class="insight-list">
                  ${results.m2.development2
                    .map(
                      (c) => `
                        <li class="insight-item">
                          <div class="insight-item-top">
                            <span class="insight-item-name">
                              <span class="swatch" style="background:${c.color}"></span>
                              ${escapeHtml(c.name)}
                            </span>
                            <span class="insight-item-score" style="color:${c.color};">${c.scoreFormatted}</span>
                          </div>
                          <p>${escapeHtml(c.developmentTip)}</p>
                        </li>
                      `
                    )
                    .join('')}
                </ul>
              </div>
            </div>
          </section>

          <!-- MÓDULO 1 -->
          <section class="report-section report-section-break" id="sec-m1" aria-labelledby="m1-result-heading">
            <div class="print-only-header">
              <strong>Módulo 1 — Estilo de Trabalho (Cultura Organizacional)</strong>
              <span>${escapeHtml(p.name)} · ${escapeHtml(dateStr)}</span>
            </div>
            <div class="section-head">
              <div>
                <div class="section-index">Módulo 01 · Modelo de Valores Concorrentes</div>
                <h2 id="m1-result-heading">Estilo de trabalho e cultura organizacional</h2>
                <p>O marcador "SEU RESULTADO" posiciona a média ponderada em cada eixo bipolar de cultura.</p>
              </div>
            </div>

            <div class="axes-list">
              ${CHARTS.renderCultureAxisBar(results.m1.axes.internal_external)}
              ${CHARTS.renderCultureAxisBar(results.m1.axes.stability_flexibility)}
            </div>

            <div class="quadrant-note">
              <strong>Afinidade cultural predominante: ${escapeHtml(results.m1.quadrant.name)}</strong>
              <p>${escapeHtml(results.m1.quadrant.summary)}</p>
            </div>
          </section>

          <!-- MÓDULO 2 -->
          <section class="report-section report-section-break" id="sec-m2" aria-labelledby="m2-result-heading">
            <div class="print-only-header">
              <strong>Módulo 2 — Perfil Comportamental (16 Constructos)</strong>
              <span>${escapeHtml(p.name)} · ${escapeHtml(dateStr)}</span>
            </div>
            <div class="section-head">
              <div>
                <div class="section-index">Módulo 02 · Big Five em 16 constructos</div>
                <h2 id="m2-result-heading">Perfil comportamental</h2>
                <p>Gráfico radial proporcional de 0 a 100 agrupado por afinidade semântica, seguido pelo ranking e detalhamento.</p>
              </div>
              <div class="section-score-figure">
                <strong>${results.m2.overallAverageFormatted}</strong>
                <span>Média geral</span>
              </div>
            </div>

            <div class="cluster-strip">
              ${results.m2.groupAverages
                .map(
                  (g) => `
                    <div class="cluster-item">
                      <div class="cluster-item-left">
                        <span class="cluster-bar" style="background:${g.accent};"></span>
                        <div>
                          <strong>${escapeHtml(g.name)}</strong>
                          <small>${g.count} constructos</small>
                        </div>
                      </div>
                      <span class="cluster-score" style="color:${g.accent};">${g.averageFormatted}</span>
                    </div>
                  `
                )
                .join('')}
            </div>

            <div class="rose-grid" id="module2-result-section">
              <div class="rose-stage">
                ${roseSvg}
                <div id="rose-tooltip" class="rose-inspector">
                  Passe o cursor sobre uma fatia do gráfico ou item do ranking para visualizar a definição do constructo.
                </div>
              </div>

              <div class="legend-column">
                <div class="legend-head">
                  <h3>Ranking ordenado</h3>
                  <span>Nota (0–100)</span>
                </div>
                <ol class="legend-list">
                  ${results.m2.sortedDesc
                    .map(
                      (c, idx) => `
                        <li class="legend-item" data-construct-id="${c.id}">
                          <span class="legend-rank">${String(idx + 1).padStart(2, '0')}</span>
                          <span class="swatch" style="background:${c.color}"></span>
                          <span class="legend-name">${escapeHtml(c.name)}</span>
                          <span class="legend-score">${c.scoreFormatted}</span>
                        </li>
                      `
                    )
                    .join('')}
                </ol>
              </div>
            </div>

            <div class="table-toolbar">
              <h3>Detalhamento e benefício organizacional</h3>
              <div class="filter-pills no-print" id="cluster-filter-pills" role="tablist" aria-label="Filtrar constructos por grupo">
                <button type="button" class="filter-pill ${activeClusterFilter === 'all' ? 'is-active' : ''}" data-cluster="all">Todos (16)</button>
                <button type="button" class="filter-pill ${activeClusterFilter === 'analitico' ? 'is-active' : ''}" data-cluster="analitico">Analítico</button>
                <button type="button" class="filter-pill ${activeClusterFilter === 'relacional' ? 'is-active' : ''}" data-cluster="relacional">Relacional</button>
                <button type="button" class="filter-pill ${activeClusterFilter === 'execucao' ? 'is-active' : ''}" data-cluster="execucao">Execução</button>
              </div>
            </div>

            <div class="data-table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Constructo</th>
                    <th>Nota (0–100)</th>
                    <th>Descrição comportamental</th>
                    <th>Benefício organizacional</th>
                  </tr>
                </thead>
                <tbody id="constructs-table-body">
                  ${buildConstructRowsHtml(results.m2.sortedDesc, activeClusterFilter)}
                </tbody>
              </table>
            </div>
          </section>

          <!-- MÓDULO 3 -->
          <section class="report-section report-section-break" id="sec-m3" aria-labelledby="m3-result-heading">
            <div class="print-only-header">
              <strong>Módulo 3 — Teste de Inferência (Motivação e Risco)</strong>
              <span>${escapeHtml(p.name)} · ${escapeHtml(dateStr)}</span>
            </div>
            <div class="section-head">
              <div>
                <div class="section-index">Módulo 03 · Conditional Reasoning &amp; Motivação</div>
                <h2 id="m3-result-heading">Postura diante de risco e incerteza</h2>
                <p>Inclinação motivacional entre autonomia e exposição a risco versus busca por segurança e previsibilidade.</p>
              </div>
              <div class="section-score-figure">
                <strong>${results.m3.scoreFormatted}</strong>
                <span>Índice 0–100</span>
              </div>
            </div>

            <div class="profile-headline-row">
              <h3>${escapeHtml(results.m3.profile.title)}</h3>
              <span class="profile-ratio tabular">
                Risco/autonomia: <strong>${results.m3.riskChoices}</strong> · Segurança/estrutura: <strong>${results.m3.securityChoices}</strong>
              </span>
            </div>
            <p class="profile-summary-text">${escapeHtml(results.m3.profile.summary)}</p>

            ${CHARTS.renderRiskMeter(results.m3)}

            <div class="subdim-row">
              ${results.m3.dimensions
                .map(
                  (d) => `
                    <div>
                      <div class="subdim-item-top">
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

            <div class="two-col-notes">
              <div class="notes-col">
                <h4 style="color: var(--positive);">Pontos fortes na tomada de decisão</h4>
                <ul>
                  ${results.m3.profile.strengths.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
                </ul>
              </div>
              <div class="notes-col">
                <h4 style="color: var(--caution);">Pontos de atenção recomendados</h4>
                <ul>
                  ${results.m3.profile.watchouts.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}
                </ul>
              </div>
            </div>
          </section>

          <!-- MÓDULO 4 -->
          <section class="report-section report-section-break" id="sec-m4" aria-labelledby="m4-result-heading">
            <div class="print-only-header">
              <strong>Módulo 4 — Teste Situacional (SJT — Habilidades Sociais)</strong>
              <span>${escapeHtml(p.name)} · ${escapeHtml(dateStr)}</span>
            </div>
            <div class="section-head">
              <div>
                <div class="section-index">Módulo 04 · Situational Judgement Test (SJT)</div>
                <h2 id="m4-result-heading">Habilidades sociais e atuação em equipe</h2>
                <p>Síntese personalizada de reação a problemas complexos, feedback aberto, cooperação e gestão de conflitos.</p>
              </div>
              <div class="section-score-figure">
                <strong>${results.m4.overallScoreFormatted}</strong>
                <span>Índice SJT</span>
              </div>
            </div>

            <div class="sjt-narrative">
              <h3>${escapeHtml(results.m4.personalizedSynthesis.title)}</h3>
              <p>${escapeHtml(results.m4.personalizedSynthesis.opening)}</p>
              <p>${escapeHtml(results.m4.personalizedSynthesis.teamAndConflict)}</p>
              <p>${escapeHtml(results.m4.personalizedSynthesis.growthAngle)}</p>
            </div>

            <div class="sjt-grid">
              ${results.m4.competencies
                .map(
                  (comp) => `
                    <article class="sjt-item">
                      <div class="sjt-item-top">
                        <h4>${escapeHtml(comp.name)}</h4>
                        <span class="sjt-item-score" style="color:${comp.color};">${comp.scoreFormatted}</span>
                      </div>
                      <div class="thin-bar">
                        <div class="thin-bar-fill" style="width:${comp.score}%;background:${comp.color};"></div>
                      </div>
                      <p>${escapeHtml(comp.narrative)}</p>
                    </article>
                  `
                )
                .join('')}
            </div>
          </section>

          <!-- FECHAMENTO -->
          <section class="report-closing" aria-label="Aviso ético e exportação">
            <p>${escapeHtml(DATA.meta.ethicsDisclaimer)}</p>
            <div class="report-header-actions no-print">
              <button
                type="button"
                class="btn btn-secondary ${state.savedToCloud ? 'hidden' : ''}"
                id="btn-save-cloud-closing"
              >
                ${ICONS.bookmark}
                <span>Salvar no painel</span>
              </button>
              <button type="button" class="btn btn-secondary" id="btn-download-simple-pdf-closing">
                ${ICONS.download}
                <span>PDF simplificado</span>
              </button>
              <button type="button" class="btn btn-primary" id="btn-download-pdf-closing">
                ${ICONS.download}
                <span>Baixar PDF completo</span>
              </button>
            </div>
          </section>
        </div>
      `;

    const main = document.getElementById('main-content');
    main.innerHTML = `
      <div class="container">
        <div class="print-only-header">
          <strong>Avaliação Comportamental e Cultural — Relatório de Perfil</strong>
          <span>${escapeHtml(p.name)} · ${escapeHtml(dateStr)}</span>
        </div>

        <header class="report-header">
          <div>
            <h1>${isSimple ? 'Relatório Simplificado de Perfil' : 'Relatório de Perfil Comportamental e Cultural'}</h1>
            <div class="report-participant-line">
              <span><strong>${escapeHtml(p.name)}</strong></span>
              <span>${escapeHtml(p.role)}</span>
              ${p.email ? `<span>${escapeHtml(p.email)}</span>` : ''}
              <span class="tabular">${escapeHtml(dateStr)}</span>
              <span id="result-save-status" class="save-badge ${state.savedToCloud ? '' : 'unsaved'} no-print">
                ${state.savedToCloud ? 'Salvo no painel' : 'Não salvo no banco'}
              </span>
            </div>
          </div>

          <div class="report-header-actions no-print">
            <button
              type="button"
              class="btn btn-secondary ${state.savedToCloud ? 'hidden' : ''}"
              id="btn-save-cloud-result"
            >
              ${ICONS.bookmark}
              <span>Salvar no painel</span>
            </button>
            <button type="button" class="btn btn-ghost" id="btn-review-answers">
              Revisar respostas
            </button>
            <button type="button" class="btn btn-ghost" id="btn-print-vector">
              ${ICONS.printer}
              <span>Imprimir</span>
            </button>
            <button type="button" class="btn ${isSimple ? 'btn-primary' : 'btn-secondary'}" id="btn-download-simple-pdf-main">
              ${ICONS.download}
              <span>PDF simplificado</span>
            </button>
            <button type="button" class="btn ${isSimple ? 'btn-secondary' : 'btn-primary'}" id="btn-download-pdf-main">
              ${ICONS.download}
              <span>PDF completo</span>
            </button>
          </div>
        </header>

        <div class="report-mode-bar no-print">
          <div class="mode-switcher" id="report-mode-switcher" role="tablist" aria-label="Formato do relatório">
            <button
              type="button"
              role="tab"
              aria-selected="${isSimple}"
              class="mode-tab ${isSimple ? 'is-active' : ''}"
              data-report-mode="simplified"
            >
              Relatório simplificado (Linguagem fácil)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected="${!isSimple}"
              class="mode-tab ${!isSimple ? 'is-active' : ''}"
              data-report-mode="complete"
            >
              Relatório técnico completo (4 módulos)
            </button>
          </div>
        </div>

        ${isSimple ? renderSimplifiedSectionsHtml(simp) : completeBodyHtml}
      </div>
    `;

    const modeSwitcher = document.getElementById('report-mode-switcher');
    if (modeSwitcher) {
      modeSwitcher.addEventListener('click', (e) => {
        const tab = e.target.closest('[data-report-mode]');
        if (!tab) return;
        const nextMode = tab.dataset.reportMode;
        if (nextMode !== activeReportMode) {
          activeReportMode = nextMode;
          renderTopNav();
          renderResults();
        }
      });
    }

    if (!isSimple) {
      const m2Section = document.getElementById('module2-result-section');
      if (m2Section) {
        CHARTS.bindRoseInteractivity(m2Section, constructsMap);
      }

      const filterBar = document.getElementById('cluster-filter-pills');
      if (filterBar) {
        filterBar.addEventListener('click', (e) => {
          const pill = e.target.closest('[data-cluster]');
          if (!pill) return;
          activeClusterFilter = pill.dataset.cluster;
          filterBar.querySelectorAll('.filter-pill').forEach((pEl) => {
            pEl.classList.toggle('is-active', pEl === pill);
          });
          const tbody = document.getElementById('constructs-table-body');
          if (tbody) {
            tbody.innerHTML = buildConstructRowsHtml(results.m2.sortedDesc, activeClusterFilter);
          }
        });
      }
    }

    ['btn-save-cloud-result', 'btn-save-cloud-closing'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', () => {
          persistCurrentAssessment({ status: 'completed', results });
        });
      }
    });

    ['btn-download-pdf-main', 'btn-download-pdf-closing'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', handlePdfDownload);
    });

    ['btn-download-simple-pdf-main', 'btn-download-simple-pdf-closing'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.addEventListener('click', handleSimplifiedPdfDownload);
    });

    document.getElementById('btn-print-vector').addEventListener('click', () => window.print());
    document.getElementById('btn-review-answers').addEventListener('click', () => {
      state.view = 'assessment';
      state.stepIndex = 0;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  async function runPdfExport(kind) {
    if (!isEvaluator() || isExportingPdf || !currentResults) return;
    isExportingPdf = true;

    const btns = [
      document.getElementById('btn-download-pdf-main'),
      document.getElementById('btn-download-pdf-closing'),
      document.getElementById('btn-download-simple-pdf-main'),
      document.getElementById('btn-download-simple-pdf-closing'),
      document.getElementById('nav-download-pdf-btn')
    ].filter(Boolean);

    btns.forEach((b) => {
      b.disabled = true;
      b.dataset.origHtml = b.innerHTML;
    });

    const activeTriggerIds =
      kind === 'simplified'
        ? ['btn-download-simple-pdf-main', 'btn-download-simple-pdf-closing']
        : ['btn-download-pdf-main', 'btn-download-pdf-closing'];
    activeTriggerIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = 'Gerando PDF...';
    });

    try {
      const fn = kind === 'simplified' ? PDF.exportSimplifiedReportPDF : PDF.exportReportPDF;
      await fn(currentResults, DATA, (msg) =>
        showToast(msg, { id: 'pdf-progress', duration: 4200 })
      );
    } finally {
      isExportingPdf = false;
      btns.forEach((b) => {
        b.disabled = false;
        if (b.dataset.origHtml) b.innerHTML = b.dataset.origHtml;
      });
    }
  }

  function handlePdfDownload() {
    return runPdfExport('complete');
  }

  function handleSimplifiedPdfDownload() {
    return runPdfExport('simplified');
  }

  function confirmResetAssessment() {
    const ok = window.confirm(
      'Deseja iniciar uma nova avaliação? Os registros já enviados ou salvos permanecem no painel do avaliador.'
    );
    if (!ok) return;
    state = createEmptyState();
    clearLocalDraft();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Pronto para iniciar uma nova avaliação.');
  }

  function render() {
    document.body.classList.toggle('view-assessment', state.view === 'assessment');
    renderTopNav();
    if (state.view === 'assessment') {
      renderAssessmentStep();
    } else if (state.view === 'locked') {
      renderLockedResults();
    } else if (state.view === 'results') {
      renderResults();
    } else if (state.view === 'history') {
      renderHistoryPage();
    } else {
      renderWelcome();
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const homeBtn = document.getElementById('brand-home-btn');
    if (homeBtn) {
      homeBtn.addEventListener('click', () => {
        state.view = 'welcome';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    if (CLOUD) {
      CLOUD.onAuthChange((user) => {
        currentUser = user;
        if (!isEvaluator()) {
          currentResults = null;
          state.loadedReportSnapshot = null;
          savedAssessments = [];
        }
        // Se o avaliador acabar de autenticar na tela bloqueada, desbloqueia imediatamente o relatório
        if (state.view === 'locked' && isEvaluator() && countAnswered() >= TOTAL_QUESTIONS) {
          state.view = 'results';
          render();
          return;
        }
        // Se não for o avaliador enquanto via resultados, bloqueia imediatamente
        if (state.view === 'results' && !isEvaluator()) {
          state.view = 'locked';
          render();
          return;
        }
        renderTopNav();
        if (state.view === 'welcome' || state.view === 'history' || state.view === 'locked') {
          render();
        }
      });

      CLOUD.onAssessmentsChange((list) => {
        savedAssessments = list || [];
        renderTopNav();
        if (state.view === 'welcome' || state.view === 'history') {
          render();
        }
      });

      CLOUD.onAuthFallback((info) => {
        renderAuthFallbackBanner(info);
      });
    }

    render();
  });
})();

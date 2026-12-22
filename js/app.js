/**
 * Controlador Principal da SPA — Plataforma de Avaliação Comportamental e Cultural
 * --------------------------------------------------------------------------------
 * Arquitetura orientada às 20 Leis de UX:
 *  - Navegação previsível e sóbria (Jakob, Hick, Occam)
 *  - Alvos amplos e resposta imediata abaixo de 150ms (Fitts, Doherty)
 *  - Foco progressivo com estimativa de tempo restante (Miller, Gradiente de Meta)
 *  - Ação primária única por contexto (Von Restorff, Posição Serial, Pico-Fim)
 *  - Persistência híbrida: rascunho automático local (localStorage) + histórico
 *    autenticado em banco de dados na nuvem por conta Google.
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
      view: 'welcome', // 'welcome' | 'assessment' | 'results' | 'history'
      stepIndex: 0,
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
    }, options.duration || 3200);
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
   * Conta e Persistência
   * ========================================================================= */
  async function handleGoogleSignIn() {
    if (!CLOUD) {
      showToast('Serviço de conta indisponível no momento.');
      return null;
    }
    try {
      const user = await CLOUD.signInWithGoogle();
      if (user) {
        showToast(`Conectado como ${user.displayName || user.email}.`);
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
      state.savedToCloud = false;
      saveLocalDraft();
      showToast('Sessão encerrada.');
      if (state.view === 'history') {
        state.view = 'welcome';
      }
      render();
    } catch {
      showToast('Erro ao encerrar sessão.');
    }
  }

  async function persistCurrentAssessment({ status, results = null, silent = false } = {}) {
    if (!CLOUD || isSavingCloud) return false;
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
      saveLocalDraft();
      if (!silent) {
        showToast(
          status === 'completed'
            ? 'Relatório salvo no seu histórico.'
            : 'Progresso salvo na sua conta.',
          { id: 'cloud-save' }
        );
      }
      return true;
    } catch (err) {
      console.error('Falha ao salvar no banco:', err);
      if (!silent) {
        showToast('Entre com sua conta Google para salvar o relatório no histórico.');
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
        badge.textContent = 'Salvo na conta';
      } else {
        badge.className = 'save-badge unsaved';
        badge.textContent = 'Rascunho local';
      }
    }

    saveBtns.forEach((btn) => {
      btn.classList.toggle('hidden', state.savedToCloud);
    });
  }

  function openSavedAssessment(record) {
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
    const label = record.participant?.name || 'esta avaliação';
    const confirmed = window.confirm(
      `Deseja excluir permanentemente o registro de "${label}" do seu histórico?`
    );
    if (!confirmed) return;

    try {
      await CLOUD.deleteAssessment(record.id);
      if (state.assessmentId === record.id) {
        state.assessmentId = null;
        state.savedToCloud = false;
        saveLocalDraft();
      }
      showToast('Registro excluído do histórico.');
    } catch {
      showToast('Não foi possível excluir o registro.');
    }
  }

  /* =========================================================================
   * Topbar e Barra de Progresso (Jakob, Hick, Gradiente de Meta)
   * ========================================================================= */
  function renderPrimaryNav() {
    const navEl = document.getElementById('primary-nav');
    if (!navEl) return;

    const isEvalActive =
      state.view === 'welcome' || state.view === 'assessment' || state.view === 'results';
    const isHistoryActive = state.view === 'history';

    navEl.innerHTML = `
      <button type="button" class="nav-tab ${isEvalActive ? 'is-active' : ''}" id="tab-eval">
        Avaliação
      </button>
      <button type="button" class="nav-tab ${isHistoryActive ? 'is-active' : ''}" id="tab-history">
        Relatórios salvos
        ${currentUser ? `<span class="nav-count">${savedAssessments.length}</span>` : ''}
      </button>
    `;

    document.getElementById('tab-eval').addEventListener('click', () => {
      if (state.view === 'history') {
        state.view = countAnswered() >= TOTAL_QUESTIONS ? 'results' : 'welcome';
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
          ${ICONS.google}
          <span>Entrar com Google</span>
        </button>
      `;
    }

    const displayName = currentUser.displayName || currentUser.email || 'Minha conta';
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

    if (state.view === 'welcome' || state.view === 'history') {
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
          ? `${answered} de ${TOTAL_QUESTIONS} (100%) · Pronto para finalizar`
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
        <button type="button" class="btn btn-secondary" id="nav-save-cloud-btn">
          ${ICONS.bookmark}
          <span>${isSavingCloud ? 'Salvando...' : 'Salvar rascunho'}</span>
        </button>
        ${buildAccountControlsHtml()}
      `;
      bindAccountControls();
      document.getElementById('nav-save-cloud-btn').addEventListener('click', () => {
        persistCurrentAssessment({ status: 'in_progress' });
      });
      return;
    }

    if (state.view === 'results') {
      progressWrap.classList.add('hidden');
      actionsEl.innerHTML = `
        <button type="button" class="btn btn-secondary" id="nav-retake-btn">Nova avaliação</button>
        <button type="button" class="btn btn-primary" id="nav-download-pdf-btn">
          ${ICONS.download}
          <span>Baixar PDF</span>
        </button>
        ${buildAccountControlsHtml()}
      `;
      bindAccountControls();
      document.getElementById('nav-retake-btn').addEventListener('click', confirmResetAssessment);
      document.getElementById('nav-download-pdf-btn').addEventListener('click', handlePdfDownload);
    }
  }

  /* =========================================================================
   * Histórico de Avaliações (Tabela Editorial)
   * ========================================================================= */
  function renderSavedHistoryBlock({ compact = false } = {}) {
    const wrapStyle = compact ? '' : 'style="margin-top:0;padding-top:0;border-top:none;"';

    if (!currentUser) {
      return `
        <section class="history-block" ${wrapStyle} aria-labelledby="history-heading">
          <div class="empty-state-bar">
            <div>
              <h3 id="history-heading">Histórico de relatórios salvos</h3>
              <p>Entre com sua conta Google para arquivar respostas e relatórios e acessá-los de qualquer dispositivo.</p>
            </div>
            <button type="button" class="btn btn-secondary" id="btn-history-signin">
              ${ICONS.google}
              <span>Entrar com Google</span>
            </button>
          </div>
        </section>
      `;
    }

    const listToShow = compact ? savedAssessments.slice(0, 5) : savedAssessments;

    return `
      <section class="history-block" ${wrapStyle} aria-labelledby="history-heading">
        <div class="history-header">
          <div>
            <h2 id="history-heading">Relatórios salvos (${savedAssessments.length})</h2>
            <p>Avaliações concluídas e rascunhos vinculados com privacidade à sua conta.</p>
          </div>
          ${
            compact && savedAssessments.length > 5
              ? `<button type="button" class="btn btn-secondary" id="btn-see-all-history">Ver todos (${savedAssessments.length})</button>`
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
                  <h3>Nenhuma avaliação salva ainda</h3>
                  <p>Inicie uma nova avaliação ou teste com o perfil de exemplo e salve o relatório na sua conta.</p>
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
                      <th>Atualizado em</th>
                      <th style="text-align:right;">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${listToShow
                      .map((rec) => {
                        const isDone = rec.status === 'completed';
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
                                rec.participant?.role || 'Cargo não informado'
                              )}</div>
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
        if (currentUser) {
          state.participant.name = currentUser.displayName || '';
          state.participant.email = currentUser.email || '';
        }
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
   * Tela 1: Tela Inicial (Layout Editorial Limpo)
   * ========================================================================= */
  function renderWelcome() {
    const answered = countAnswered();
    const hasProgress = answered > 0 && answered < TOTAL_QUESTIONS;
    const isFinished = answered >= TOTAL_QUESTIONS;

    const defaultName = state.participant.name || currentUser?.displayName || '';
    const defaultEmail = state.participant.email || currentUser?.email || '';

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
                <span class="spec-label">Entrega</span>
                <span class="spec-value">Dashboard analítico e PDF A4</span>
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
            <h2 id="start-form-heading">Dados do participante</h2>
            <p class="start-card-desc">
              Opcional. Usado para identificar seu relatório no histórico salvo e no PDF.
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
                    Avaliação concluída: todas as ${TOTAL_QUESTIONS} questões preenchidas.
                  </div>
                `
                : ''
            }

            <form id="participant-form" novalidate>
              <div class="form-field">
                <label class="form-label" for="input-name">
                  Nome completo <span>Opcional</span>
                </label>
                <input
                  type="text"
                  id="input-name"
                  class="form-input"
                  maxlength="120"
                  autocomplete="name"
                  placeholder="Ex.: Ana Paula Ferreira"
                  value="${escapeHtml(defaultName)}"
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
                  value="${escapeHtml(defaultEmail)}"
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
                        <span>Abrir relatório de resultados</span>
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
              <div>
                <button type="button" class="btn-link-quiet" id="btn-fill-demo">
                  Preencher com dados de exemplo
                </button>
              </div>
              <p class="privacy-line">
                Progresso salvo automaticamente neste navegador. Ao conectar sua conta Google, os relatórios também ficam arquivados no seu histórico privado.
              </p>
            </div>
          </aside>
        </div>

        ${renderSavedHistoryBlock({ compact: true })}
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
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    const openResBtn = document.getElementById('btn-open-results-welcome');
    if (openResBtn) {
      openResBtn.addEventListener('click', () => {
        syncParticipantInputs();
        state.view = 'results';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    const resetBtn = document.getElementById('btn-reset-welcome');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        const keepParticipant = { ...state.participant };
        state = createEmptyState();
        state.participant = keepParticipant;
        state.view = 'assessment';
        saveLocalDraft();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    document.getElementById('btn-fill-demo').addEventListener('click', () => {
      const preset = DATA.demoPreset;
      state = {
        ...createEmptyState(),
        view: 'results',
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
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast('Perfil de exemplo carregado. Você pode explorar os gráficos ou baixar o PDF.');
    });

    bindHistoryBlockEvents();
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
   * Tela 2: Assistente de Perguntas (Faixa Única Focada, Lei de Fitts e Miller)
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
          <div class="segmented-scale" role="radiogroup" aria-label="Preferência entre cenário A e cenário B">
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
          <div class="segmented-scale" role="radiogroup" aria-label="${escapeHtml(item.text)}">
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
              <span>${isLastStep ? 'Concluir e gerar relatório' : 'Avançar'}</span>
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
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
        state.view = 'results';
        activeClusterFilter = 'all';
        saveLocalDraft();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (currentUser) {
          await persistCurrentAssessment({ status: 'completed', results });
        }
      } else {
        state.stepIndex += 1;
        saveLocalDraft();
        if (currentUser) {
          persistCurrentAssessment({ status: 'in_progress', silent: true });
        }
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  /* =========================================================================
   * Tela 3: Dashboard de Resultados Editorial (Pareto, Pico-Fim, Posição Serial)
   * ========================================================================= */
  function buildConstructRowsHtml(constructs, filterGroup) {
    const filtered =
      filterGroup === 'all'
        ? constructs
        : constructs.filter((c) => c.group === filterGroup);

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

  function renderResults() {
    const results = state.loadedReportSnapshot || SCORING.evaluateAll(state, DATA);
    currentResults = results;
    const dateStr = PDF.formatDateBR(results.evaluatedAt);
    const p = results.participant;

    const constructsMap = {};
    results.m2.constructs.forEach((c) => {
      constructsMap[c.id] = c;
    });

    const roseSvg = CHARTS.renderRoseChartSVG(results.m2.constructs, { size: 640 });

    const main = document.getElementById('main-content');
    main.innerHTML = `
      <div class="container">
        <div class="print-only-header">
          <strong>Avaliação Comportamental e Cultural — Relatório de Perfil</strong>
          <span>${escapeHtml(p.name)} · ${escapeHtml(dateStr)}</span>
        </div>

        <header class="report-header">
          <div>
            <h1>Relatório de Perfil Comportamental e Cultural</h1>
            <div class="report-participant-line">
              <span><strong>${escapeHtml(p.name)}</strong></span>
              <span>${escapeHtml(p.role)}</span>
              ${p.email ? `<span>${escapeHtml(p.email)}</span>` : ''}
              <span class="tabular">${escapeHtml(dateStr)}</span>
              <span id="result-save-status" class="save-badge ${state.savedToCloud ? '' : 'unsaved'} no-print">
                ${state.savedToCloud ? 'Salvo na conta' : 'Rascunho local'}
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
              <span>Salvar na conta</span>
            </button>
            <button type="button" class="btn btn-secondary" id="btn-review-answers">
              Revisar respostas
            </button>
            <button type="button" class="btn btn-ghost" id="btn-print-vector">
              ${ICONS.printer}
              <span>Imprimir</span>
            </button>
            <button type="button" class="btn btn-primary" id="btn-download-pdf-main">
              ${ICONS.download}
              <span>Baixar relatório em PDF</span>
            </button>
          </div>
        </header>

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
                <div class="metric-label">Cultura preferencial</div>
                <div class="metric-value is-text">${escapeHtml(results.m1.quadrant.name.split('(')[0].trim())}</div>
                <div class="metric-meta tabular">Externo ${results.m1.axes.internal_external.scoreFormatted} · Flex. ${results.m1.axes.stability_flexibility.scoreFormatted}</div>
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
                <p>O marcador "SEU RESULTADO" posiciona a sua média ponderada em cada eixo bipolar de cultura.</p>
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

          <!-- FECHAMENTO (Regra do Pico-Fim + Diretriz Ética) -->
          <section class="report-closing" aria-label="Aviso ético e exportação">
            <p>${escapeHtml(DATA.meta.ethicsDisclaimer)}</p>
            <div class="report-header-actions no-print">
              <button
                type="button"
                class="btn btn-secondary ${state.savedToCloud ? 'hidden' : ''}"
                id="btn-save-cloud-closing"
              >
                ${ICONS.bookmark}
                <span>Salvar na conta</span>
              </button>
              <button type="button" class="btn btn-primary" id="btn-download-pdf-closing">
                ${ICONS.download}
                <span>Baixar relatório em PDF</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    `;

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

    document.getElementById('btn-print-vector').addEventListener('click', () => window.print());
    document.getElementById('btn-review-answers').addEventListener('click', () => {
      state.view = 'assessment';
      state.stepIndex = 0;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  async function handlePdfDownload() {
    if (isExportingPdf || !currentResults) return;
    isExportingPdf = true;

    const btns = [
      document.getElementById('btn-download-pdf-main'),
      document.getElementById('btn-download-pdf-closing'),
      document.getElementById('nav-download-pdf-btn')
    ].filter(Boolean);

    btns.forEach((b) => {
      b.disabled = true;
      b.dataset.origHtml = b.innerHTML;
      b.textContent = 'Gerando PDF A4...';
    });

    try {
      await PDF.exportReportPDF(currentResults, DATA, (msg) =>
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

  function confirmResetAssessment() {
    const ok = window.confirm(
      'Deseja iniciar uma nova avaliação? Os relatórios já salvos na sua conta permanecem no histórico.'
    );
    if (!ok) return;
    state = createEmptyState();
    clearLocalDraft();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Pronto para iniciar uma nova avaliação.');
  }

  function render() {
    renderTopNav();
    if (state.view === 'assessment') {
      renderAssessmentStep();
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
        renderTopNav();
        if (state.view === 'welcome' || state.view === 'history') {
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

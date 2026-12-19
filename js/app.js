/**
 * SPEC PRO – Application Controller, Routing & Event Wiring
 */
(function (global) {
  'use strict';

  const T = global.SpecProTemplates;
  const UI = global.SpecProUI;
  const PublicViews = global.SpecProPublicViews;
  const AdminViews = global.SpecProAdminViews;
  const DB = global.SpecProDB;

  const state = {
    db: null,
    progress: null,
    mode: 'public', // 'public' | 'admin'
    retailUnlocked: false,
    adminUnlocked: false,
    authTab: 'retail',
    route: 'home',
    searchQuery: '',
    adminSearch: '',
    catalogueFilters: {
      search: '',
      mrp: 'all',
      colour: 'all',
      size: 'all',
      availability: 'all',
      sort: 'default',
      view: 'grid',
      showDiscontinued: false
    },
    moduleFilters: {
      featureSearch: '',
      objSearch: '',
      objCategory: 'all',
      faqSearch: '',
      faqCategory: 'all',
      lang: 'en'
    },
    pitchGenState: {
      profileId: 'cust-1',
      requirement: 'Hands-free phone calls',
      featureId: 'feat-2',
      lang: 'en'
    },
    quizSession: null
  };

  async function saveAndRefresh() {
    await DB.adapter.saveDatabase(state.db);
    renderAll();
  }

  async function saveProgressAndRefresh() {
    await DB.adapter.saveProgress(state.progress);
    renderAll();
  }

  function buildContext() {
    return {
      db: state.db,
      progress: state.progress,
      mode: state.mode,
      adminUnlocked: state.adminUnlocked,
      route: state.route,
      adminSearch: state.adminSearch,
      catalogueFilters: state.catalogueFilters,
      moduleFilters: state.moduleFilters,
      pitchGenState: state.pitchGenState,
      quizSession: state.quizSession,
      saveAndRefresh: saveAndRefresh,
      saveProgressAndRefresh: saveProgressAndRefresh
    };
  }

  function applyTheme() {
    const theme = (state.progress && state.progress.theme) || 'light';
    document.documentElement.setAttribute('data-theme', theme);
  }

  const DEFAULT_BRAND_SVG = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12c0-2 1.5-3.5 3.5-3.5h3c1.5 0 2.5 1 3.5 2.5 1-1.5 2-2.5 3.5-2.5h3C20.5 8.5 22 10 22 12v1a3.5 3.5 0 0 1-3.5 3.5h-2a3.5 3.5 0 0 1-3.5-3.5v-.5h-2v.5A3.5 3.5 0 0 1 7.5 16.5h-2A3.5 3.5 0 0 1 2 13v-1z"/></svg>';

  function updateHeaderMetrics() {
    const h = state.db.header || {};
    const activeCount = T.getActiveModels(state.db).length;
    const countEl = document.getElementById('topbar-model-count');
    if (countEl) countEl.textContent = String(activeCount);

    const bCount = (state.progress.bookmarks || []).length;
    const bEl = document.getElementById('topbar-bookmark-count');
    if (bEl) bEl.textContent = String(bCount);

    const brandEl = document.getElementById('topbar-brand-name');
    if (brandEl) brandEl.textContent = h.brandTitle || state.db.brand.name || 'SPEC PRO';

    const brandSubEl = document.getElementById('topbar-brand-sub');
    if (brandSubEl) {
      const subText = h.brandSubtitle !== undefined ? h.brandSubtitle : 'Retail Partner Sales Academy';
      brandSubEl.textContent = subText;
      brandSubEl.hidden = !subText;
    }

    const markEl = document.getElementById('topbar-brand-mark');
    if (markEl) {
      if (h.customLogoDataUrl) {
        markEl.innerHTML = '<img src="' + h.customLogoDataUrl + '" alt="Logo" style="width:100%;height:100%;object-fit:cover;border-radius:10px;" />';
      } else {
        markEl.innerHTML = DEFAULT_BRAND_SVG;
      }
    }

    const audioBadge = document.getElementById('topbar-audio-badge');
    if (audioBadge) {
      audioBadge.hidden = h.showAudioBadge === false;
      audioBadge.textContent = h.audioBadgeText || 'Audio-Only · No Camera';
    }

    const topCenter = document.getElementById('topbar-center');
    const mobSearchStrip = document.getElementById('mobile-search-strip');
    const deskSearchInp = document.getElementById('global-search-input');
    const mobSearchInp = document.getElementById('mobile-search-input');
    const showSearch = h.showSearch !== false;
    if (topCenter) topCenter.hidden = !showSearch;
    if (mobSearchStrip) mobSearchStrip.hidden = !showSearch;
    if (deskSearchInp && h.searchPlaceholder) deskSearchInp.placeholder = h.searchPlaceholder;
    if (mobSearchInp && h.searchPlaceholder) mobSearchInp.placeholder = h.searchPlaceholder;

    const catBtn = document.getElementById('btn-nav-catalogue');
    const catLbl = document.getElementById('topbar-catalogue-label');
    if (catBtn) catBtn.hidden = h.showCatalogueBtn === false;
    if (catLbl) catLbl.textContent = h.catalogueBtnLabel || 'Catalogue';

    const bmBtn = document.getElementById('btn-nav-bookmarks');
    if (bmBtn) bmBtn.hidden = h.showBookmarksBtn === false;

    const themeBtn = document.getElementById('btn-theme-toggle');
    if (themeBtn) themeBtn.hidden = h.showThemeToggle === false;

    const taglineEl = document.getElementById('sidebar-tagline');
    if (taglineEl) taglineEl.textContent = '"' + T.resolveTokens(state.db.homepage.tagline || state.db.brand.tagline, state.db) + '"';

    const adminBtn = document.getElementById('btn-admin-mode');
    const adminLbl = document.getElementById('admin-switch-label');
    if (adminBtn && adminLbl) {
      if (state.mode === 'admin') {
        adminBtn.classList.add('active');
        adminLbl.textContent = 'Exit Admin';
      } else {
        adminBtn.classList.remove('active');
        adminLbl.textContent = state.adminUnlocked ? 'Admin Panel' : (h.adminBtnLabel || 'Admin Mode');
      }
    }
  }

  function renderSidebar() {
    const navEl = document.getElementById('sidebar-nav');
    const progressCard = document.getElementById('sidebar-progress-card');
    if (!navEl) return;

    if (state.mode === 'admin') {
      if (progressCard) progressCard.hidden = true;
      navEl.innerHTML = '<div class="nav-group">' +
        '<div class="nav-group-title">Admin Control Center</div>' +
        '<button type="button" class="nav-item" id="btn-sidebar-exit-admin"><span class="nav-item-left"><span class="nav-num">←</span><span class="nav-label">Back to Training Portal</span></span></button>' +
        '</div>' +
        '<div class="nav-group">' +
        '<div class="nav-group-title">Management Sections</div>' +
        AdminViews.ADMIN_NAV.map(function (item, idx) {
          const active = state.route === item.id;
          return '<button type="button" class="nav-item ' + (active ? 'active' : '') + '" data-route="' + item.id + '">' +
            '<span class="nav-item-left"><span class="nav-num">' + (idx + 1) + '</span><span class="nav-label">' + T.escapeHTML(item.label.replace(/^\d+\.\s*/, '')) + '</span></span>' +
            '</button>';
        }).join('') +
        '</div>';
      return;
    }

    if (progressCard) progressCard.hidden = false;
    const navItems = (state.db.navigation || []).filter(function (n) { return n.visible !== false; });
    const modules = navItems.filter(function (n) { return n.group === 'modules'; }).sort(function (a, b) { return (a.moduleOrder || 0) - (b.moduleOrder || 0); });
    const completed = state.progress.completedModules || [];
    const doneCount = modules.filter(function (m) { return completed.indexOf(m.route) !== -1; }).length;
    const pct = modules.length ? Math.round((doneCount / modules.length) * 100) : 0;

    const pctEl = document.getElementById('sidebar-progress-pct');
    const fillEl = document.getElementById('sidebar-progress-fill');
    const metaEl = document.getElementById('sidebar-progress-meta');
    if (pctEl) pctEl.textContent = pct + '%';
    if (fillEl) fillEl.style.width = pct + '%';
    if (metaEl) metaEl.textContent = doneCount + ' of ' + modules.length + ' modules completed';

    const overview = navItems.filter(function (n) { return n.group === 'overview'; });
    const tools = navItems.filter(function (n) { return n.group === 'tools'; });
    const activeModelsCount = T.getActiveModels(state.db).length;

    function navBtnHTML(n, badgeText, numText, isDone) {
      const active = state.route === n.route;
      return '<button type="button" class="nav-item ' + (active ? 'active' : '') + ' ' + (isDone ? 'completed' : '') + '" data-route="' + T.escapeHTML(n.route) + '">' +
        '<span class="nav-item-left"><span class="nav-num">' + (isDone ? '✓' : T.escapeHTML(numText)) + '</span><span class="nav-label">' + T.escapeHTML(n.label) + '</span></span>' +
        (badgeText !== null ? '<span class="nav-badge">' + T.escapeHTML(badgeText) + '</span>' : '') +
        '</button>';
    }

    navEl.innerHTML = '<div class="nav-group"><div class="nav-group-title">Academy &amp; Catalogue</div>' +
      overview.map(function (n) {
        return navBtnHTML(n, n.route === 'catalogue' ? String(activeModelsCount) : null, n.route === 'catalogue' ? '★' : '⌂', false);
      }).join('') +
      '</div>' +
      '<div class="nav-group"><div class="nav-group-title">Training Modules (13)</div>' +
      modules.map(function (n) {
        const isDone = completed.indexOf(n.route) !== -1;
        return navBtnHTML(n, null, String(n.moduleOrder || '•'), isDone);
      }).join('') +
      '</div>' +
      '<div class="nav-group"><div class="nav-group-title">Sales Desk Tools</div>' +
      tools.map(function (n) {
        const b = n.route === 'bookmarks' ? String((state.progress.bookmarks || []).length) : null;
        return navBtnHTML(n, b, '✦', false);
      }).join('') +
      '</div>';
  }

  function renderMain() {
    const searchPanel = document.getElementById('search-results-view');
    const viewport = document.getElementById('route-viewport');
    const ctx = buildContext();

    if (state.searchQuery.trim().length > 0) {
      searchPanel.innerHTML = PublicViews.renderGlobalSearchResults(ctx, state.searchQuery);
      searchPanel.hidden = false;
      viewport.hidden = true;
      bindDynamicHandlers();
      return;
    }

    searchPanel.hidden = true;
    viewport.hidden = false;

    if (state.mode === 'admin') {
      viewport.innerHTML = AdminViews.renderRoute(state.route, ctx);
    } else {
      viewport.innerHTML = PublicViews.renderRoute(state.route, ctx);
    }

    document.querySelectorAll('.bottom-bar-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-route') === state.route);
    });

    bindDynamicHandlers();
  }

  function syncSessionAuth() {
    try {
      global.sessionStorage.setItem('specpro_retail_auth', state.retailUnlocked ? '1' : '0');
      global.sessionStorage.setItem('specpro_admin_auth', state.adminUnlocked ? '1' : '0');
    } catch (e) {}
  }

  function restoreSessionAuth() {
    try {
      state.retailUnlocked = global.sessionStorage.getItem('specpro_retail_auth') === '1';
      state.adminUnlocked = global.sessionStorage.getItem('specpro_admin_auth') === '1';
    } catch (e) {}
  }

  function updateAuthGateUI() {
    const gate = document.getElementById('auth-gate');
    const appShell = document.getElementById('app');
    const logoutBtn = document.getElementById('btn-logout');
    const requireRetail = !(state.db && state.db.settings && state.db.settings.requireRetailLogin === false);
    const needsGate = requireRetail && !state.retailUnlocked && !state.adminUnlocked;

    if (gate && appShell) {
      gate.hidden = !needsGate;
      appShell.hidden = needsGate;
    }
    if (logoutBtn) {
      logoutBtn.hidden = !(requireRetail || state.adminUnlocked);
    }

    const tabRetail = document.getElementById('tab-login-retail');
    const tabAdmin = document.getElementById('tab-login-admin');
    const titleEl = document.getElementById('auth-gate-title');
    const descEl = document.getElementById('auth-gate-desc');
    const labelEl = document.getElementById('auth-gate-label');
    const submitEl = document.getElementById('auth-gate-submit');
    if (tabRetail && tabAdmin && titleEl && descEl && labelEl && submitEl) {
      const isAdminTab = state.authTab === 'admin';
      tabRetail.classList.toggle('active', !isAdminTab);
      tabAdmin.classList.toggle('active', isAdminTab);
      tabRetail.setAttribute('aria-selected', !isAdminTab ? 'true' : 'false');
      tabAdmin.setAttribute('aria-selected', isAdminTab ? 'true' : 'false');
      titleEl.textContent = isAdminTab ? 'Admin Panel Sign In' : 'Retail Partner Sign In';
      descEl.textContent = isAdminTab
        ? 'Enter your Admin Panel password to manage products, specs, and training content.'
        : 'Enter your store retail password to access the Spec Pro Sales Academy & Product Catalogue.';
      labelEl.textContent = isAdminTab ? 'Admin Password' : 'Retail Password';
      submitEl.textContent = isAdminTab ? 'Sign In to Admin Panel' : 'Sign In to Retail Academy';
    }
  }

  function renderAll() {
    applyTheme();
    updateAuthGateUI();
    updateHeaderMetrics();
    renderSidebar();
    renderMain();
  }

  function navigateTo(route) {
    state.searchQuery = '';
    const deskSearch = document.getElementById('global-search-input');
    const mobSearch = document.getElementById('mobile-search-input');
    const clearBtn = document.getElementById('btn-clear-global-search');
    if (deskSearch) deskSearch.value = '';
    if (mobSearch) mobSearch.value = '';
    if (clearBtn) clearBtn.hidden = true;

    if (route.indexOf('admin-') === 0) {
      if (!state.adminUnlocked) {
        promptAdminUnlock(route);
        return;
      }
      state.mode = 'admin';
    } else if (state.mode === 'admin' && route.indexOf('admin-') !== 0) {
      state.mode = 'public';
    }

    state.route = route;
    closeMobileSidebar();
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function promptAdminUnlock(targetRoute) {
    UI.openModal({
      title: 'Admin Panel Login',
      sizeClass: 'modal-sm',
      bodyHTML: '<form id="admin-unlock-form">' +
        '<p class="small muted" style="margin-top:0;">Enter your Admin Panel password to unlock management controls.</p>' +
        '<div class="form-group"><label class="form-label" for="admin-pass-input">Admin Password</label><input type="password" id="admin-pass-input" class="form-control" placeholder="Enter admin password" required autofocus autocomplete="current-password" /></div>' +
        '</form>',
      buttons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: function (m) { m.close(); } },
        {
          label: 'Unlock Admin Panel',
          className: 'btn-primary',
          onClick: function (m) {
            const val = m.body.querySelector('#admin-pass-input').value;
            if (val === (state.db.settings.adminPasscode || 'specpro100cr@')) {
              state.adminUnlocked = true;
              state.retailUnlocked = true;
              syncSessionAuth();
              state.mode = 'admin';
              state.route = targetRoute || 'admin-dashboard';
              m.close();
              renderAll();
              UI.showToast('Admin Panel unlocked', 'success');
            } else {
              UI.showToast('Incorrect admin password', 'danger');
            }
          }
        }
      ],
      onOpen: function (body) {
        const form = body.querySelector('#admin-unlock-form');
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          body.parentElement.querySelector('.modal-footer .btn-primary').click();
        });
      }
    });
  }

  function closeMobileSidebar() {
    const sb = document.getElementById('sidebar');
    const bd = document.getElementById('sidebar-backdrop');
    if (sb) sb.classList.remove('open');
    if (bd) bd.hidden = true;
  }

  // -------------------- DYNAMIC EVENT BINDING --------------------
  function bindDynamicHandlers() {
    const ctx = buildContext();

    // Route triggers
    document.querySelectorAll('[data-route]').forEach(function (el) {
      if (el.dataset.boundRoute) return;
      el.dataset.boundRoute = '1';
      el.addEventListener('click', function () {
        const r = el.getAttribute('data-route');
        const openModelId = el.getAttribute('data-open-model');
        navigateTo(r);
        if (openModelId) {
          setTimeout(function () { PublicViews.openProductDetailModal(buildContext(), openModelId); }, 40);
        }
      });
    });

    const exitAdminSide = document.getElementById('btn-sidebar-exit-admin');
    if (exitAdminSide) {
      exitAdminSide.addEventListener('click', function () {
        state.mode = 'public';
        navigateTo('home');
      });
    }

    const closeGlobal = document.getElementById('btn-close-global-search');
    if (closeGlobal) {
      closeGlobal.addEventListener('click', function () {
        state.searchQuery = '';
        document.getElementById('global-search-input').value = '';
        document.getElementById('mobile-search-input').value = '';
        document.getElementById('btn-clear-global-search').hidden = true;
        renderMain();
      });
    }

    // Print
    document.querySelectorAll('.js-print-page').forEach(function (btn) {
      btn.addEventListener('click', function () { window.print(); });
    });

    // Copy
    document.querySelectorAll('.js-copy-text').forEach(function (btn) {
      btn.addEventListener('click', function () {
        UI.copyText(btn.getAttribute('data-copy') || '', 'Copied to clipboard!');
      });
    });

    // Bookmarks
    document.querySelectorAll('.js-bookmark-btn').forEach(function (btn) {
      btn.addEventListener('click', async function (e) {
        e.stopPropagation();
        const type = btn.getAttribute('data-btype');
        const id = btn.getAttribute('data-bid');
        const title = btn.getAttribute('data-btitle');
        const route = btn.getAttribute('data-broute');
        const list = state.progress.bookmarks || [];
        const idx = list.findIndex(function (b) { return b.type === type && b.id === id; });
        if (idx !== -1) {
          list.splice(idx, 1);
          UI.showToast('Bookmark removed', 'info');
        } else {
          list.push({ type: type, id: id, title: title, route: route });
          UI.showToast('Saved to My Bookmarks!', 'success');
        }
        state.progress.bookmarks = list;
        await saveProgressAndRefresh();
      });
    });

    document.querySelectorAll('.js-remove-bookmark').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        const type = btn.getAttribute('data-btype');
        const id = btn.getAttribute('data-bid');
        state.progress.bookmarks = (state.progress.bookmarks || []).filter(function (b) {
          return !(b.type === type && b.id === id);
        });
        await saveProgressAndRefresh();
      });
    });

    // Module Completion
    document.querySelectorAll('.js-toggle-module-done').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        const mod = btn.getAttribute('data-module');
        const list = state.progress.completedModules || [];
        const idx = list.indexOf(mod);
        if (idx !== -1) {
          list.splice(idx, 1);
          UI.showToast('Marked as pending', 'info');
        } else {
          list.push(mod);
          UI.showToast('Module marked complete!', 'success');
        }
        state.progress.completedModules = list;
        await saveProgressAndRefresh();
      });
    });

    // Product detail & quick edit
    document.querySelectorAll('.js-open-model').forEach(function (el) {
      el.addEventListener('click', function () {
        PublicViews.openProductDetailModal(ctx, el.getAttribute('data-id'));
      });
    });
    document.querySelectorAll('.js-quick-edit-model').forEach(function (el) {
      el.addEventListener('click', function () {
        AdminViews.openModelEditorModal(ctx, el.getAttribute('data-id'));
      });
    });
    const catAddBtn = document.getElementById('btn-catalogue-add-model');
    if (catAddBtn) {
      catAddBtn.addEventListener('click', function () { AdminViews.openModelEditorModal(ctx, null); });
    }

    // Catalogue Filters
    const catSearch = document.getElementById('cat-search');
    if (catSearch) {
      catSearch.addEventListener('input', function () {
        state.catalogueFilters.search = catSearch.value;
        renderMain();
        const f = document.getElementById('cat-search');
        if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
      });
    }
    [['cat-mrp', 'mrp'], ['cat-colour', 'colour'], ['cat-size', 'size'], ['cat-status', 'availability'], ['cat-sort', 'sort']].forEach(function (pair) {
      const el = document.getElementById(pair[0]);
      if (el) {
        el.addEventListener('change', function () {
          state.catalogueFilters[pair[1]] = el.value;
          if (pair[1] === 'availability' && el.value === 'Discontinued') {
            state.catalogueFilters.showDiscontinued = true;
          }
          renderMain();
        });
      }
    });
    document.querySelectorAll('.js-cat-view').forEach(function (b) {
      b.addEventListener('click', function () {
        state.catalogueFilters.view = b.getAttribute('data-view');
        renderMain();
      });
    });
    const catReset = document.getElementById('cat-reset-filters');
    if (catReset) {
      catReset.addEventListener('click', function () {
        state.catalogueFilters = { search: '', mrp: 'all', colour: 'all', size: 'all', availability: 'all', sort: 'default', view: state.catalogueFilters.view, showDiscontinued: true };
        renderMain();
      });
    }

    // Module search/filters
    const featSearch = document.getElementById('feat-search-input');
    if (featSearch) {
      featSearch.addEventListener('input', function () {
        state.moduleFilters.featureSearch = featSearch.value;
        renderMain();
        const f = document.getElementById('feat-search-input');
        if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
      });
    }
    const objSearch = document.getElementById('obj-search-input');
    if (objSearch) {
      objSearch.addEventListener('input', function () {
        state.moduleFilters.objSearch = objSearch.value;
        renderMain();
        const f = document.getElementById('obj-search-input');
        if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
      });
    }
    const objCat = document.getElementById('obj-cat-select');
    if (objCat) {
      objCat.addEventListener('change', function () { state.moduleFilters.objCategory = objCat.value; renderMain(); });
    }
    const faqSearch = document.getElementById('faq-search-input');
    if (faqSearch) {
      faqSearch.addEventListener('input', function () {
        state.moduleFilters.faqSearch = faqSearch.value;
        renderMain();
        const f = document.getElementById('faq-search-input');
        if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
      });
    }
    const faqCat = document.getElementById('faq-cat-select');
    if (faqCat) {
      faqCat.addEventListener('change', function () { state.moduleFilters.faqCategory = faqCat.value; renderMain(); });
    }
    document.querySelectorAll('.js-set-lang').forEach(function (b) {
      b.addEventListener('click', function () { state.moduleFilters.lang = b.getAttribute('data-lang'); renderMain(); });
    });

    // Accordion
    document.querySelectorAll('.js-accordion-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const body = btn.nextElementSibling;
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        btn.lastElementChild.textContent = expanded ? '+' : '−';
        body.hidden = expanded;
      });
    });

    document.querySelectorAll('.js-open-ask-ai').forEach(function (el) {
      el.addEventListener('click', function () {
        openAskAIModal();
      });
    });

    // Demo checklist
    document.querySelectorAll('.js-demo-step-check').forEach(function (cb) {
      cb.addEventListener('change', async function () {
        const id = cb.getAttribute('data-step-id');
        const list = state.progress.demoChecklist || [];
        const idx = list.indexOf(id);
        if (cb.checked && idx === -1) list.push(id);
        if (!cb.checked && idx !== -1) list.splice(idx, 1);
        state.progress.demoChecklist = list;
        await saveProgressAndRefresh();
      });
    });
    const resetDemoBtn = document.getElementById('btn-reset-demo-check');
    if (resetDemoBtn) {
      resetDemoBtn.addEventListener('click', async function () {
        state.progress.demoChecklist = [];
        await saveProgressAndRefresh();
      });
    }

    // Temple 5% calculator
    const templeInput = document.getElementById('temple-calc-input');
    const templeOut = document.getElementById('temple-calc-result');
    if (templeInput && templeOut) {
      templeInput.addEventListener('input', function () {
        const qty = Math.max(0, Number(templeInput.value) || 0);
        const free = Math.floor(qty * 0.05);
        templeOut.innerHTML = '<strong>' + free + '</strong> free pairs of spare temples (5% of ' + qty + ' units)';
      });
    }

    // Roleplay
    document.querySelectorAll('.js-rp-option').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        const id = btn.getAttribute('data-rp-id');
        const optIdx = Number(btn.getAttribute('data-opt-idx'));
        state.progress.roleplayAnswers = state.progress.roleplayAnswers || {};
        state.progress.roleplayAnswers[id] = optIdx;
        await saveProgressAndRefresh();
      });
    });
    document.querySelectorAll('.js-rp-reveal').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const card = btn.closest('article');
        const fb = card.querySelector('.rp-feedback');
        fb.hidden = !fb.hidden;
        btn.textContent = fb.hidden ? 'Reveal Ideal Answer' : 'Hide Ideal Answer';
      });
    });

    // Quiz
    document.querySelectorAll('.js-start-quiz').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const isDaily = btn.getAttribute('data-daily') === '1';
        const pool = (state.db.quizQuestions || []).slice();
        for (let i = pool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
        }
        const limit = isDaily ? Math.min(5, pool.length) : Math.min(Number(state.db.quizConfig.questionsPerTest || 25), pool.length);
        state.quizSession = {
          mode: isDaily ? 'daily' : 'full',
          questions: pool.slice(0, limit),
          currentIndex: 0,
          selectedIndex: null,
          score: 0,
          finished: false
        };
        renderMain();
      });
    });

    document.querySelectorAll('.js-quiz-answer').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const qs = state.quizSession;
        if (!qs || qs.selectedIndex !== null) return;
        const idx = Number(btn.getAttribute('data-idx'));
        qs.selectedIndex = idx;
        if (idx === qs.questions[qs.currentIndex].correctIndex) qs.score += 1;
        renderMain();
      });
    });

    const quizNext = document.getElementById('btn-quiz-next');
    if (quizNext) {
      quizNext.addEventListener('click', async function () {
        const qs = state.quizSession;
        if (!qs) return;
        if (qs.currentIndex + 1 < qs.questions.length) {
          qs.currentIndex += 1;
          qs.selectedIndex = null;
          renderMain();
        } else {
          qs.finished = true;
          const total = qs.questions.length;
          const pct = total ? Math.round((qs.score / total) * 100) : 0;
          const passing = Number((state.db.quizConfig && state.db.quizConfig.passingPercentage) || 80);
          state.progress.quizHistory = state.progress.quizHistory || [];
          state.progress.quizHistory.push({
            date: new Date().toISOString(),
            mode: qs.mode === 'daily' ? 'Daily 5-Question Test' : 'Product Knowledge Quiz',
            score: qs.score,
            total: total,
            pct: pct,
            passed: pct >= passing
          });
          await saveProgressAndRefresh();
        }
      });
    }

    // Pitch Generator
    const pgProf = document.getElementById('pg-profile');
    if (pgProf) pgProf.addEventListener('change', function () { state.pitchGenState.profileId = pgProf.value; renderMain(); });
    const pgReq = document.getElementById('pg-req');
    if (pgReq) pgReq.addEventListener('change', function () { state.pitchGenState.requirement = pgReq.value; renderMain(); });
    const pgFeat = document.getElementById('pg-feature');
    if (pgFeat) pgFeat.addEventListener('change', function () { state.pitchGenState.featureId = pgFeat.value; renderMain(); });
    document.querySelectorAll('.js-pg-lang').forEach(function (b) {
      b.addEventListener('click', function () { state.pitchGenState.lang = b.getAttribute('data-lang'); renderMain(); });
    });

    // -------------------- ADMIN HANDLERS --------------------
    bindAdminHandlers(ctx);
  }

  function bindAdminHandlers(ctx) {
    if (state.mode !== 'admin') return;

    // Module Heading / Subtitle editor (available across all 13 modules)
    document.querySelectorAll('.js-edit-mod-meta').forEach(function (b) {
      b.addEventListener('click', function () {
        openModuleMetaModal(b.getAttribute('data-mroute'));
      });
    });

    // 2. Content Manager
    const contentForm = document.getElementById('form-admin-content');
    if (contentForm) {
      contentForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const fd = new FormData(contentForm);
        state.db.homepage.heading = fd.get('hp_heading');
        state.db.homepage.subtitle = fd.get('hp_subtitle');
        state.db.homepage.supportingText = fd.get('hp_supporting');
        state.db.homepage.tagline = fd.get('hp_tagline');
        state.db.brand.name = fd.get('brand_name') || state.db.brand.name;
        state.db.brand.category = fd.get('brand_cat') || state.db.brand.category;
        state.db.brand.marketPresence = fd.get('brand_market') || state.db.brand.marketPresence;
        state.db.brand.credibilityNote = fd.get('brand_credibility') || '';
        state.db.brand.tagline = fd.get('hp_tagline');
        state.db.brand.positioning = fd.get('brand_pos');
        state.db.brand.coreMessage = fd.get('brand_core');
        state.db.brand.audioOnlySummary = fd.get('brand_summary');
        state.db.brand.audioOnlyNotice = fd.get('brand_notice');
        state.db.quickRef.whatIsSpecPro = fd.get('qr_what');
        state.db.quickRef.keyFeatures = String(fd.get('qr_features') || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
        state.db.quickRef.pitch20Sec = fd.get('qr_pitch');
        state.db.dosAndDonts.dos = String(fd.get('dos') || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
        state.db.dosAndDonts.donts = String(fd.get('donts') || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
        await saveAndRefresh();
        UI.showToast('Website content saved!', 'success');
      });
      const cancelBtn = document.getElementById('btn-cancel-content');
      if (cancelBtn) cancelBtn.addEventListener('click', function () { renderMain(); UI.showToast('Reverted unsaved edits', 'info'); });
      const prevBtn = document.getElementById('btn-preview-home-content');
      if (prevBtn) prevBtn.addEventListener('click', function () { navigateTo('home'); });
    }

    // Module 1 Comparison Table CRUD
    const editCompHeadersBtn = document.getElementById('btn-edit-comp-headers');
    if (editCompHeadersBtn) editCompHeadersBtn.addEventListener('click', openCompHeadersModal);
    const addCompRowBtn = document.getElementById('btn-add-comp-row');
    if (addCompRowBtn) addCompRowBtn.addEventListener('click', function () { openCompRowModal(null); });
    document.querySelectorAll('.js-edit-comp-row').forEach(function (b) {
      b.addEventListener('click', function () { openCompRowModal(Number(b.getAttribute('data-idx'))); });
    });
    document.querySelectorAll('.js-del-comp-row').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (await UI.confirmDialog('Delete Comparison Row', 'Remove this row from Module 1 comparison table?')) {
          state.db.comparisonTable.rows.splice(Number(b.getAttribute('data-idx')), 1);
          await saveAndRefresh();
        }
      });
    });

    // Demo steps CRUD (Module 4)
    const addDemoBtn = document.getElementById('btn-add-demo-step');
    if (addDemoBtn) addDemoBtn.addEventListener('click', function () { openDemoStepModal(null); });
    document.querySelectorAll('.js-edit-demo-step').forEach(function (b) {
      b.addEventListener('click', function () { openDemoStepModal(Number(b.getAttribute('data-idx'))); });
    });
    document.querySelectorAll('.js-move-demo-step').forEach(function (b) {
      b.addEventListener('click', async function () {
        const arr = state.db.demoSteps.slice().sort(function (a, c) { return a.stepNumber - c.stepNumber; });
        const i = Number(b.getAttribute('data-i'));
        const j = i + Number(b.getAttribute('data-dir'));
        if (j >= 0 && j < arr.length) {
          const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
          arr.forEach(function (s, k) { s.stepNumber = k + 1; });
          state.db.demoSteps = arr;
          await saveAndRefresh();
        }
      });
    });
    document.querySelectorAll('.js-del-demo-step').forEach(function (b) {
      b.addEventListener('click', async function () {
        const idx = Number(b.getAttribute('data-idx'));
        if (await UI.confirmDialog('Delete Demo Step', 'Permanently delete this demonstration step?')) {
          state.db.demoSteps.sort(function (a, c) { return a.stepNumber - c.stepNumber; });
          state.db.demoSteps.splice(idx, 1);
          state.db.demoSteps.forEach(function (s, i) { s.stepNumber = i + 1; });
          await saveAndRefresh();
        }
      });
    });

    // Glossary CRUD
    const addGlBtn = document.getElementById('btn-add-glossary');
    if (addGlBtn) addGlBtn.addEventListener('click', function () { openGlossaryModal(null); });
    document.querySelectorAll('.js-edit-glossary').forEach(function (b) {
      b.addEventListener('click', function () { openGlossaryModal(Number(b.getAttribute('data-idx'))); });
    });
    document.querySelectorAll('.js-del-glossary').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (await UI.confirmDialog('Delete Glossary Term', 'Remove this glossary term?')) {
          state.db.glossary.splice(Number(b.getAttribute('data-idx')), 1);
          await saveAndRefresh();
        }
      });
    });

    // 3. Catalogue Manager
    const adminCatSearch = document.getElementById('admin-cat-search');
    if (adminCatSearch) {
      adminCatSearch.addEventListener('input', function () {
        state.adminSearch = adminCatSearch.value;
        renderMain();
        const f = document.getElementById('admin-cat-search');
        if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
      });
    }
    const addModelBtn = document.getElementById('btn-admin-add-model');
    if (addModelBtn) addModelBtn.addEventListener('click', function () { AdminViews.openModelEditorModal(ctx, null); });
    document.querySelectorAll('.js-admin-edit-model').forEach(function (b) {
      b.addEventListener('click', function () { AdminViews.openModelEditorModal(ctx, b.getAttribute('data-id')); });
    });
    document.querySelectorAll('.js-admin-discontinue-model').forEach(function (b) {
      b.addEventListener('click', async function () {
        const m = state.db.models.find(function (x) { return x.id === b.getAttribute('data-id'); });
        if (m && await UI.confirmDialog('Discontinue Model', 'Archive "' + m.name + '" as Discontinued? Active model count will decrease automatically.', 'Discontinue', 'btn-primary')) {
          m.status = 'Discontinued';
          await saveAndRefresh();
          UI.showToast('Model discontinued', 'info');
        }
      });
    });
    document.querySelectorAll('.js-admin-activate-model').forEach(function (b) {
      b.addEventListener('click', async function () {
        const m = state.db.models.find(function (x) { return x.id === b.getAttribute('data-id'); });
        if (m) {
          m.status = 'Available';
          await saveAndRefresh();
          UI.showToast('Model restored to Available', 'success');
        }
      });
    });
    document.querySelectorAll('.js-admin-del-model').forEach(function (b) {
      b.addEventListener('click', async function () {
        const id = b.getAttribute('data-id');
        const m = state.db.models.find(function (x) { return x.id === id; });
        if (m && await UI.confirmDialog('Delete Model Permanently', 'Are you sure you want to permanently delete "' + m.name + '" (' + m.sku + ')? This cannot be undone.')) {
          state.db.models = state.db.models.filter(function (x) { return x.id !== id; });
          await saveAndRefresh();
          UI.showToast('Model deleted permanently', 'warning');
        }
      });
    });

    // 4. Features Manager
    const addFeatBtn = document.getElementById('btn-add-feature');
    if (addFeatBtn) addFeatBtn.addEventListener('click', function () { openFeatureModal(null); });
    document.querySelectorAll('.js-edit-feature').forEach(function (b) {
      b.addEventListener('click', function () { openFeatureModal(b.getAttribute('data-id')); });
    });
    document.querySelectorAll('.js-del-feature').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (await UI.confirmDialog('Delete Feature', 'Permanently delete this product feature?')) {
          state.db.features = state.db.features.filter(function (f) { return f.id !== b.getAttribute('data-id'); });
          await saveAndRefresh();
        }
      });
    });
    document.querySelectorAll('.js-move-feature').forEach(function (b) {
      b.addEventListener('click', async function () {
        const arr = state.db.features.slice().sort(function (a, c) { return (a.order || 0) - (c.order || 0); });
        const i = Number(b.getAttribute('data-i'));
        const j = i + Number(b.getAttribute('data-dir'));
        if (j >= 0 && j < arr.length) {
          const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
          arr.forEach(function (item, k) { item.order = k + 1; });
          state.db.features = arr;
          await saveAndRefresh();
        }
      });
    });

    // 5. Specs & Pricing
    const addSpecBtn = document.getElementById('btn-add-spec');
    if (addSpecBtn) addSpecBtn.addEventListener('click', function () { openSpecModal(null); });
    document.querySelectorAll('.js-edit-spec').forEach(function (b) {
      b.addEventListener('click', function () { openSpecModal(Number(b.getAttribute('data-idx'))); });
    });
    document.querySelectorAll('.js-del-spec').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (await UI.confirmDialog('Delete Specification', 'Remove this specification row?')) {
          state.db.specs.splice(Number(b.getAttribute('data-idx')), 1);
          await saveAndRefresh();
        }
      });
    });
    const addPriceBtn = document.getElementById('btn-add-pricing');
    if (addPriceBtn) {
      addPriceBtn.addEventListener('click', function () {
        UI.openModal({
          title: 'Add Pricing Category',
          sizeClass: 'modal-sm',
          bodyHTML: '<div class="form-group"><label class="form-label">Numeric MRP (₹)</label><input id="new-mrp-val" type="number" class="form-control" placeholder="e.g. 6999" required /></div>',
          buttons: [
            { label: 'Cancel', className: 'btn-secondary', onClick: function (m) { m.close(); } },
            {
              label: 'Add Tier',
              className: 'btn-primary',
              onClick: async function (m) {
                const v = Number(m.body.querySelector('#new-mrp-val').value);
                if (!v) return;
                state.db.pricingCategories.push({ id: AdminViews.uid('price'), label: '₹' + v.toLocaleString('en-IN'), value: v });
                await saveAndRefresh();
                m.close();
              }
            }
          ]
        });
      });
    }
    document.querySelectorAll('.js-del-pricing').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (await UI.confirmDialog('Remove MRP Tier', 'Remove this pricing category?')) {
          state.db.pricingCategories.splice(Number(b.getAttribute('data-idx')), 1);
          await saveAndRefresh();
        }
      });
    });

    // 6. Objections Manager
    const adminObjSearch = document.getElementById('admin-obj-search');
    if (adminObjSearch) {
      adminObjSearch.addEventListener('input', function () {
        state.adminSearch = adminObjSearch.value;
        renderMain();
        const f = document.getElementById('admin-obj-search');
        if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
      });
    }
    const addObjBtn = document.getElementById('btn-add-objection');
    if (addObjBtn) addObjBtn.addEventListener('click', function () { openObjectionModal(null); });
    document.querySelectorAll('.js-edit-obj').forEach(function (b) {
      b.addEventListener('click', function () { openObjectionModal(b.getAttribute('data-id')); });
    });
    document.querySelectorAll('.js-del-obj').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (await UI.confirmDialog('Delete Objection', 'Delete this customer objection?')) {
          state.db.objections = state.db.objections.filter(function (o) { return o.id !== b.getAttribute('data-id'); });
          await saveAndRefresh();
        }
      });
    });
    document.querySelectorAll('.js-move-obj').forEach(function (b) {
      b.addEventListener('click', async function () { swapArrayItem(state.db.objections, Number(b.getAttribute('data-i')), Number(b.getAttribute('data-dir'))); });
    });

    // 7. FAQ Manager
    const adminFaqSearch = document.getElementById('admin-faq-search');
    if (adminFaqSearch) {
      adminFaqSearch.addEventListener('input', function () {
        state.adminSearch = adminFaqSearch.value;
        renderMain();
        const f = document.getElementById('admin-faq-search');
        if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
      });
    }
    const addFaqBtn = document.getElementById('btn-add-faq');
    if (addFaqBtn) addFaqBtn.addEventListener('click', function () { openFAQModal(null); });
    document.querySelectorAll('.js-edit-faq').forEach(function (b) {
      b.addEventListener('click', function () { openFAQModal(b.getAttribute('data-id')); });
    });
    document.querySelectorAll('.js-del-faq').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (await UI.confirmDialog('Delete FAQ', 'Delete this FAQ item?')) {
          state.db.faqs = state.db.faqs.filter(function (f) { return f.id !== b.getAttribute('data-id'); });
          await saveAndRefresh();
        }
      });
    });
    document.querySelectorAll('.js-move-faq').forEach(function (b) {
      b.addEventListener('click', async function () { swapArrayItem(state.db.faqs, Number(b.getAttribute('data-i')), Number(b.getAttribute('data-dir'))); });
    });

    // 8. Sales Stages & Scripts Manager (Module 5)
    const addStageBtn = document.getElementById('btn-add-sales-stage');
    if (addStageBtn) addStageBtn.addEventListener('click', function () { openSalesStageModal(null); });
    document.querySelectorAll('.js-edit-stage').forEach(function (b) {
      b.addEventListener('click', function () { openSalesStageModal(Number(b.getAttribute('data-idx'))); });
    });
    document.querySelectorAll('.js-del-stage').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (await UI.confirmDialog('Delete Sales Stage', 'Delete this sales stage from Module 5?')) {
          state.db.salesStages.splice(Number(b.getAttribute('data-idx')), 1);
          await saveAndRefresh();
        }
      });
    });
    document.querySelectorAll('.js-move-stage').forEach(function (b) {
      b.addEventListener('click', async function () { swapArrayItem(state.db.salesStages, Number(b.getAttribute('data-i')), Number(b.getAttribute('data-dir'))); });
    });

    const addScrBtn = document.getElementById('btn-add-script');
    if (addScrBtn) addScrBtn.addEventListener('click', function () { openScriptModal(null); });
    document.querySelectorAll('.js-edit-script').forEach(function (b) {
      b.addEventListener('click', function () { openScriptModal(b.getAttribute('data-id')); });
    });
    document.querySelectorAll('.js-del-script').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (await UI.confirmDialog('Delete Script', 'Delete this sales script?')) {
          state.db.salesScripts = state.db.salesScripts.filter(function (s) { return s.id !== b.getAttribute('data-id'); });
          await saveAndRefresh();
        }
      });
    });

    // 9. Customer Profiles
    const addCustBtn = document.getElementById('btn-add-customer');
    if (addCustBtn) addCustBtn.addEventListener('click', function () { openCustomerModal(null); });
    document.querySelectorAll('.js-edit-cust').forEach(function (b) {
      b.addEventListener('click', function () { openCustomerModal(b.getAttribute('data-id')); });
    });
    document.querySelectorAll('.js-del-cust').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (await UI.confirmDialog('Delete Customer Profile', 'Delete this customer profile?')) {
          state.db.customerProfiles = state.db.customerProfiles.filter(function (c) { return c.id !== b.getAttribute('data-id'); });
          await saveAndRefresh();
        }
      });
    });
    document.querySelectorAll('.js-move-cust').forEach(function (b) {
      b.addEventListener('click', async function () { swapArrayItem(state.db.customerProfiles, Number(b.getAttribute('data-i')), Number(b.getAttribute('data-dir'))); });
    });

    // 10. Roleplay Manager
    const addRpBtn = document.getElementById('btn-add-roleplay');
    if (addRpBtn) addRpBtn.addEventListener('click', function () { openRoleplayModal(null); });
    document.querySelectorAll('.js-edit-rp').forEach(function (b) {
      b.addEventListener('click', function () { openRoleplayModal(b.getAttribute('data-id')); });
    });
    document.querySelectorAll('.js-del-rp').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (await UI.confirmDialog('Delete Scenario', 'Delete this roleplay scenario?')) {
          state.db.roleplays = state.db.roleplays.filter(function (r) { return r.id !== b.getAttribute('data-id'); });
          await saveAndRefresh();
        }
      });
    });

    // 11. Quiz Manager
    const quizCfgForm = document.getElementById('form-quiz-config');
    if (quizCfgForm) {
      quizCfgForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const fd = new FormData(quizCfgForm);
        state.db.quizConfig.passingPercentage = Number(fd.get('passing')) || 80;
        state.db.quizConfig.questionsPerTest = Number(fd.get('count')) || 25;
        await saveAndRefresh();
        UI.showToast('Quiz settings updated!', 'success');
      });
    }
    const addQBtn = document.getElementById('btn-add-quiz-q');
    if (addQBtn) addQBtn.addEventListener('click', function () { openQuizQModal(null); });
    document.querySelectorAll('.js-edit-q').forEach(function (b) {
      b.addEventListener('click', function () { openQuizQModal(b.getAttribute('data-id')); });
    });
    document.querySelectorAll('.js-del-q').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (await UI.confirmDialog('Delete Question', 'Delete this quiz question?')) {
          state.db.quizQuestions = state.db.quizQuestions.filter(function (q) { return q.id !== b.getAttribute('data-id'); });
          await saveAndRefresh();
        }
      });
    });

    // 12. Warranty Manager (Module 9)
    const warForm = document.getElementById('form-admin-warranty');
    if (warForm) {
      warForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const fd = new FormData(warForm);
        state.db.warranty.technicalWarranty = fd.get('tech');
        state.db.warranty.frameWarranty = fd.get('frame');
        state.db.warranty.chargingMethod = fd.get('method');
        state.db.warranty.chargingTime = fd.get('time');
        state.db.brand.supportContact = fd.get('supportContact');
        state.db.warranty.templeSupportTitle = fd.get('templeTitle');
        state.db.warranty.templeSupportSummary = fd.get('templeSummary');
        state.db.warranty.templeSupportWarning = fd.get('templeWarning');
        if (!state.db.moduleMeta['module-warranty']) state.db.moduleMeta['module-warranty'] = {};
        state.db.moduleMeta['module-warranty'].note = fd.get('warrantyNote') || '';
        await saveAndRefresh();
        UI.showToast('Warranty & support details saved!', 'success');
      });
    }
    const addTierBtn = document.getElementById('btn-add-temple-tier');
    if (addTierBtn) addTierBtn.addEventListener('click', function () { openTempleTierModal(null); });
    document.querySelectorAll('.js-edit-temple-tier').forEach(function (b) {
      b.addEventListener('click', function () { openTempleTierModal(Number(b.getAttribute('data-idx'))); });
    });
    document.querySelectorAll('.js-del-temple-tier').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (await UI.confirmDialog('Delete Tier', 'Delete this temple support tier?')) {
          state.db.warranty.templeTiers.splice(Number(b.getAttribute('data-idx')), 1);
          await saveAndRefresh();
        }
      });
    });
    const addCompStepBtn = document.getElementById('btn-add-complaint-step');
    if (addCompStepBtn) addCompStepBtn.addEventListener('click', function () { openComplaintStepModal(null); });
    document.querySelectorAll('.js-edit-complaint-step').forEach(function (b) {
      b.addEventListener('click', function () { openComplaintStepModal(Number(b.getAttribute('data-idx'))); });
    });
    document.querySelectorAll('.js-del-complaint-step').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (await UI.confirmDialog('Delete SOP Step', 'Delete this complaint-handling SOP step?')) {
          state.db.warranty.complaintSteps.splice(Number(b.getAttribute('data-idx')), 1);
          await saveAndRefresh();
        }
      });
    });
    document.querySelectorAll('.js-move-complaint-step').forEach(function (b) {
      b.addEventListener('click', async function () { swapArrayItem(state.db.warranty.complaintSteps, Number(b.getAttribute('data-i')), Number(b.getAttribute('data-dir'))); });
    });

    // 15. Header, Navigation & Homepage Manager
    const headerForm = document.getElementById('form-admin-header');
    if (headerForm) {
      headerForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const fd = new FormData(headerForm);
        if (!state.db.header) state.db.header = {};
        state.db.header.brandTitle = String(fd.get('brandTitle') || 'SPEC PRO').trim();
        state.db.header.brandSubtitle = String(fd.get('brandSubtitle') || '').trim();
        state.db.header.audioBadgeText = String(fd.get('audioBadgeText') || 'Audio-Only · No Camera').trim();
        state.db.header.catalogueBtnLabel = String(fd.get('catalogueBtnLabel') || 'Catalogue').trim();
        state.db.header.searchPlaceholder = String(fd.get('searchPlaceholder') || '').trim();
        state.db.header.adminBtnLabel = String(fd.get('adminBtnLabel') || 'Admin Mode').trim();
        state.db.header.showAudioBadge = !!fd.get('showAudioBadge');
        state.db.header.showSearch = !!fd.get('showSearch');
        state.db.header.showCatalogueBtn = !!fd.get('showCatalogueBtn');
        state.db.header.showBookmarksBtn = !!fd.get('showBookmarksBtn');
        state.db.header.showThemeToggle = !!fd.get('showThemeToggle');
        await saveAndRefresh();
        UI.showToast('Header settings saved!', 'success');
      });
    }
    const headerLogoInp = document.getElementById('header-logo-upload');
    if (headerLogoInp) {
      headerLogoInp.addEventListener('change', async function () {
        if (headerLogoInp.files && headerLogoInp.files[0]) {
          if (!state.db.header) state.db.header = {};
          state.db.header.customLogoDataUrl = await UI.readImageFileAsDataURL(headerLogoInp.files[0], 256);
          await saveAndRefresh();
          UI.showToast('Header logo updated!', 'success');
        }
      });
    }
    const clearLogoBtn = document.getElementById('btn-clear-header-logo');
    if (clearLogoBtn) {
      clearLogoBtn.addEventListener('click', async function () {
        if (state.db.header) state.db.header.customLogoDataUrl = '';
        await saveAndRefresh();
        UI.showToast('Default header icon restored', 'info');
      });
    }

    document.querySelectorAll('.js-hp-sec-vis').forEach(function (cb) {
      cb.addEventListener('change', async function () {
        const s = state.db.homepage.sections.find(function (x) { return x.id === cb.getAttribute('data-id'); });
        if (s) { s.visible = cb.checked; await saveAndRefresh(); }
      });
    });
    document.querySelectorAll('.js-move-hp-sec').forEach(function (b) {
      b.addEventListener('click', async function () {
        const arr = state.db.homepage.sections.slice().sort(function (a, c) { return a.order - c.order; });
        const i = Number(b.getAttribute('data-i'));
        const j = i + Number(b.getAttribute('data-dir'));
        if (j >= 0 && j < arr.length) {
          const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
          arr.forEach(function (s, k) { s.order = k + 1; });
          state.db.homepage.sections = arr;
          await saveAndRefresh();
        }
      });
    });
    document.querySelectorAll('.js-toggle-featured').forEach(function (cb) {
      cb.addEventListener('change', async function () {
        const id = cb.getAttribute('data-id');
        let list = state.db.homepage.featuredModelIds || [];
        if (cb.checked && list.indexOf(id) === -1) list.push(id);
        if (!cb.checked) list = list.filter(function (x) { return x !== id; });
        state.db.homepage.featuredModelIds = list;
        await saveAndRefresh();
      });
    });
    const saveNavBtn = document.getElementById('btn-save-nav-labels');
    if (saveNavBtn) {
      saveNavBtn.addEventListener('click', async function () {
        const labels = document.querySelectorAll('.js-nav-label');
        const vis = document.querySelectorAll('.js-nav-vis');
        for (let i = 0; i < state.db.navigation.length; i++) {
          const item = state.db.navigation[i];
          const newLabel = labels[i].value.trim();
          const newVis = vis[i].checked;
          if (item.essential && !newVis && item.visible !== false) {
            const ok = await UI.confirmDialog('Hide Essential Section?', '"' + item.label + '" is an essential training/catalogue section. Hide it anyway?');
            if (!ok) { vis[i].checked = true; continue; }
          }
          if (newLabel) item.label = newLabel;
          item.visible = newVis;
        }
        await saveAndRefresh();
        UI.showToast('Navigation updated!', 'success');
      });
    }

    // Save all changes directly into folder file (js/default-data.js)
    document.querySelectorAll('.js-save-folder-file').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        // Also capture any unsaved inputs on the Settings form if currently open
        const openSetForm = document.getElementById('form-admin-settings');
        if (openSetForm) {
          const fd = new FormData(openSetForm);
          state.db.settings.storeName = fd.get('storeName');
          state.db.settings.requireRetailLogin = !!fd.get('requireRetailLogin');
          const newRetail = String(fd.get('retailPasscode') || '').trim();
          const newAdmin = String(fd.get('passcode') || '').trim();
          if (newRetail) state.db.settings.retailPasscode = newRetail;
          if (newAdmin) state.db.settings.adminPasscode = newAdmin;
        }
        const res = await DB.adapter.exportFolderFileJS(state.db);
        if (res.method === 'picker') {
          UI.showToast('Saved js/default-data.js (v' + res.version + ')! Chrome & Edge will now load these changes.', 'success');
        } else if (res.method === 'download') {
          UI.showToast('Downloaded default-data.js (v' + res.version + ') to Downloads! Copy & replace js/default-data.js in your folder.', 'success');
        }
      });
    });

    // 14. Backup & Restore
    const expBtn = document.getElementById('btn-export-json');
    if (expBtn) {
      expBtn.addEventListener('click', function () {
        const json = DB.adapter.exportJSON(state.db);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'spec-pro-academy-backup-' + new Date().toISOString().slice(0, 10) + '.json';
        a.click();
        URL.revokeObjectURL(url);
        UI.showToast('JSON backup exported!', 'success');
      });
    }
    const impBtn = document.getElementById('btn-import-json');
    if (impBtn) {
      impBtn.addEventListener('click', async function () {
        const fileInput = document.getElementById('input-import-json');
        if (!fileInput.files || !fileInput.files[0]) {
          UI.showToast('Please select a JSON backup file first.', 'warning');
          return;
        }
        const text = await fileInput.files[0].text();
        const check = DB.adapter.validateImport(text);
        if (!check.valid) {
          UI.showToast(check.error, 'danger');
          return;
        }
        const ok = await UI.confirmDialog(
          'Restore JSON Backup',
          'Found ' + check.data.models.length + ' models, ' + check.data.objections.length + ' objections, and ' + check.data.quizQuestions.length + ' quiz questions. Replace current portal data?',
          'Restore Backup',
          'btn-primary'
        );
        if (ok) {
          state.db = check.data;
          await saveAndRefresh();
          UI.showToast('Backup restored successfully!', 'success');
        }
      });
    }
    const resetDefBtn = document.getElementById('btn-reset-defaults');
    if (resetDefBtn) {
      resetDefBtn.addEventListener('click', async function () {
        const ok = await UI.confirmDialog('Reset All Content to Defaults?', 'This will permanently erase custom models, images, and edits and restore the original verified Spec Pro Brand Information Sheet defaults.');
        if (ok) {
          state.db = await DB.adapter.resetDatabase();
          renderAll();
          UI.showToast('Portal reset to verified defaults', 'warning');
        }
      });
    }

    // 15. Settings
    document.querySelectorAll('.js-toggle-pass-vis').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const inp = document.getElementById(btn.getAttribute('data-target'));
        if (!inp) return;
        const isHidden = inp.type === 'password';
        inp.type = isHidden ? 'text' : 'password';
        btn.textContent = isHidden ? 'Hide' : 'Show';
      });
    });
    const setForm = document.getElementById('form-admin-settings');
    if (setForm) {
      setForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        const fd = new FormData(setForm);
        state.db.settings.storeName = fd.get('storeName');
        state.db.settings.requireRetailLogin = !!fd.get('requireRetailLogin');
        const newRetail = String(fd.get('retailPasscode') || '').trim();
        const newAdmin = String(fd.get('passcode') || '').trim();
        if (newRetail) state.db.settings.retailPasscode = newRetail;
        if (newAdmin) state.db.settings.adminPasscode = newAdmin;
        await saveAndRefresh();
        UI.showToast('Login & portal settings saved!', 'success');
      });
    }
  }

  // -------------------- ADMIN CRUD MODALS --------------------
  async function swapArrayItem(arr, i, dir) {
    const j = i + dir;
    if (j < 0 || j >= arr.length) return;
    const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    await saveAndRefresh();
  }

  function openModuleMetaModal(mRoute) {
    if (!state.db.moduleMeta) state.db.moduleMeta = {};
    const meta = Object.assign({ eyebrow: '', title: '', subtitle: '' }, state.db.moduleMeta[mRoute] || {});
    const isSpecs = mRoute === 'module-specs';
    UI.openModal({
      title: 'Edit Module Heading & Subtitle',
      bodyHTML: '<form id="f-mod-meta">' +
        '<div class="form-group"><label class="form-label">Eyebrow Label</label><input name="eyebrow" class="form-control" value="' + T.escapeHTML(meta.eyebrow) + '" /></div>' +
        '<div class="form-group"><label class="form-label">Module Title *</label><input name="title" class="form-control" value="' + T.escapeHTML(meta.title) + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Module Subtitle</label><textarea name="subtitle" class="form-control">' + T.escapeHTML(meta.subtitle) + '</textarea></div>' +
        (isSpecs ? '<div class="form-group"><label class="form-label">Pricing Verification Notice</label><textarea name="notice" class="form-control">' + T.escapeHTML(meta.notice || '') + '</textarea></div>' : '') +
        '</form>',
      buttons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: function (m) { m.close(); } },
        {
          label: 'Save Heading', className: 'btn-primary', onClick: async function (m) {
            const f = m.body.querySelector('#f-mod-meta'); if (!f.reportValidity()) return;
            const fd = new FormData(f);
            meta.eyebrow = fd.get('eyebrow');
            meta.title = fd.get('title');
            meta.subtitle = fd.get('subtitle');
            if (isSpecs) meta.notice = fd.get('notice');
            state.db.moduleMeta[mRoute] = meta;
            await saveAndRefresh(); m.close();
            UI.showToast('Module heading saved!', 'success');
          }
        }
      ]
    });
  }

  function openCompHeadersModal() {
    const comp = state.db.comparisonTable;
    UI.openModal({
      title: 'Edit Comparison Table Headers',
      bodyHTML: '<form id="f-comp-h">' +
        '<div class="form-group"><label class="form-label">Section Title *</label><input name="title" class="form-control" value="' + T.escapeHTML(comp.title) + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Spec Pro Column Header *</label><input name="sp" class="form-control" value="' + T.escapeHTML(comp.specProHeader) + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Comparison Column Header *</label><input name="comp" class="form-control" value="' + T.escapeHTML(comp.competitorHeader) + '" required /></div>' +
        '</form>',
      buttons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: function (m) { m.close(); } },
        {
          label: 'Save Headers', className: 'btn-primary', onClick: async function (m) {
            const f = m.body.querySelector('#f-comp-h'); if (!f.reportValidity()) return;
            const fd = new FormData(f);
            comp.title = fd.get('title'); comp.specProHeader = fd.get('sp'); comp.competitorHeader = fd.get('comp');
            await saveAndRefresh(); m.close();
          }
        }
      ]
    });
  }

  function openCompRowModal(idx) {
    const isEdit = idx !== null;
    const item = isEdit ? Object.assign({}, state.db.comparisonTable.rows[idx]) : { aspect: '', specPro: '', competitor: '' };
    UI.openModal({
      title: isEdit ? 'Edit Comparison Row' : 'Add Comparison Row',
      bodyHTML: '<form id="f-comp-r">' +
        '<div class="form-group"><label class="form-label">Comparison Point *</label><input name="aspect" class="form-control" value="' + T.escapeHTML(item.aspect) + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Spec Pro Details *</label><textarea name="specPro" class="form-control" required>' + T.escapeHTML(item.specPro) + '</textarea></div>' +
        '<div class="form-group"><label class="form-label">Camera-Enabled Smart Glasses *</label><textarea name="competitor" class="form-control" required>' + T.escapeHTML(item.competitor) + '</textarea></div>' +
        '</form>',
      buttons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: function (m) { m.close(); } },
        {
          label: 'Save Row', className: 'btn-primary', onClick: async function (m) {
            const f = m.body.querySelector('#f-comp-r'); if (!f.reportValidity()) return;
            const fd = new FormData(f);
            item.aspect = fd.get('aspect'); item.specPro = fd.get('specPro'); item.competitor = fd.get('competitor');
            if (isEdit) state.db.comparisonTable.rows[idx] = item; else state.db.comparisonTable.rows.push(item);
            await saveAndRefresh(); m.close();
          }
        }
      ]
    });
  }

  function openSalesStageModal(idx) {
    const isEdit = idx !== null;
    const item = isEdit ? JSON.parse(JSON.stringify(state.db.salesStages[idx])) : {
      id: AdminViews.uid('stage'), code: '', title: '', guidance: '', questions: [], closingStatements: [], englishScript: '', hindiScript: ''
    };
    UI.openModal({
      title: isEdit ? ('Edit Sales Stage: ' + item.title) : 'Add Sales Stage',
      sizeClass: 'modal-lg',
      bodyHTML: '<form id="f-stage"><div class="form-grid">' +
        '<div class="form-group"><label class="form-label">Stage Code *</label><input name="code" class="form-control" value="' + T.escapeHTML(item.code) + '" placeholder="e.g. A" required /></div>' +
        '<div class="form-group"><label class="form-label">Stage Title *</label><input name="title" class="form-control" value="' + T.escapeHTML(item.title) + '" required /></div>' +
        '<div class="form-group full"><label class="form-label">Guidance *</label><textarea name="guidance" class="form-control" required>' + T.escapeHTML(item.guidance) + '</textarea></div>' +
        '<div class="form-group"><label class="form-label">Bullet Questions (optional, one per line)</label><textarea name="questions" class="form-control">' + T.escapeHTML((item.questions || []).join('\n')) + '</textarea></div>' +
        '<div class="form-group"><label class="form-label">Closing Statements (optional, one per line)</label><textarea name="closing" class="form-control">' + T.escapeHTML((item.closingStatements || []).join('\n')) + '</textarea></div>' +
        '<div class="form-group full"><label class="form-label">English Script (optional)</label><textarea name="en" class="form-control">' + T.escapeHTML(item.englishScript || '') + '</textarea></div>' +
        '<div class="form-group full"><label class="form-label">Hindi Script (optional)</label><textarea name="hi" class="form-control">' + T.escapeHTML(item.hindiScript || '') + '</textarea></div>' +
        '</div></form>',
      buttons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: function (m) { m.close(); } },
        {
          label: 'Save Stage', className: 'btn-primary', onClick: async function (m) {
            const f = m.body.querySelector('#f-stage'); if (!f.reportValidity()) return;
            const fd = new FormData(f);
            item.code = fd.get('code'); item.title = fd.get('title'); item.guidance = fd.get('guidance');
            const qs = String(fd.get('questions') || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
            const cs = String(fd.get('closing') || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
            item.questions = qs.length ? qs : undefined;
            item.closingStatements = cs.length ? cs : undefined;
            item.englishScript = fd.get('en') || '';
            item.hindiScript = fd.get('hi') || '';
            if (isEdit) state.db.salesStages[idx] = item; else state.db.salesStages.push(item);
            await saveAndRefresh(); m.close();
          }
        }
      ]
    });
  }

  function openTempleTierModal(idx) {
    const isEdit = idx !== null;
    const item = isEdit ? Object.assign({}, state.db.warranty.templeTiers[idx]) : { orderQty: 100, freePairs: 5 };
    UI.openModal({
      title: isEdit ? 'Edit Temple Support Tier' : 'Add Temple Support Tier',
      sizeClass: 'modal-sm',
      bodyHTML: '<form id="f-tier">' +
        '<div class="form-group"><label class="form-label">Eligible Order Quantity *</label><input name="qty" type="number" min="1" class="form-control" value="' + item.orderQty + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Free Spare Temple Pairs *</label><input name="pairs" type="number" min="0" class="form-control" value="' + item.freePairs + '" required /></div>' +
        '</form>',
      buttons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: function (m) { m.close(); } },
        {
          label: 'Save Tier', className: 'btn-primary', onClick: async function (m) {
            const f = m.body.querySelector('#f-tier'); if (!f.reportValidity()) return;
            const fd = new FormData(f);
            const tier = { orderQty: Number(fd.get('qty')), freePairs: Number(fd.get('pairs')) };
            if (isEdit) state.db.warranty.templeTiers[idx] = tier; else state.db.warranty.templeTiers.push(tier);
            await saveAndRefresh(); m.close();
          }
        }
      ]
    });
  }

  function openComplaintStepModal(idx) {
    const isEdit = idx !== null;
    const item = isEdit ? Object.assign({}, state.db.warranty.complaintSteps[idx]) : { title: '', detail: '' };
    UI.openModal({
      title: isEdit ? 'Edit Complaint SOP Step' : 'Add Complaint SOP Step',
      bodyHTML: '<form id="f-cstep">' +
        '<div class="form-group"><label class="form-label">Step Title *</label><input name="title" class="form-control" value="' + T.escapeHTML(item.title) + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Instructions *</label><textarea name="detail" class="form-control" required>' + T.escapeHTML(item.detail) + '</textarea></div>' +
        '</form>',
      buttons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: function (m) { m.close(); } },
        {
          label: 'Save Step', className: 'btn-primary', onClick: async function (m) {
            const f = m.body.querySelector('#f-cstep'); if (!f.reportValidity()) return;
            const fd = new FormData(f);
            item.title = fd.get('title'); item.detail = fd.get('detail');
            if (isEdit) state.db.warranty.complaintSteps[idx] = item; else state.db.warranty.complaintSteps.push(item);
            await saveAndRefresh(); m.close();
          }
        }
      ]
    });
  }

  function openDemoStepModal(idx) {
    state.db.demoSteps.sort(function (a, c) { return a.stepNumber - c.stepNumber; });
    const isEdit = idx !== null;
    const item = isEdit ? Object.assign({}, state.db.demoSteps[idx]) : { id: AdminViews.uid('step'), stepNumber: state.db.demoSteps.length + 1, title: '', instruction: '' };
    UI.openModal({
      title: isEdit ? 'Edit Demo Step' : 'Add Demo Step',
      bodyHTML: '<form id="f-demo"><div class="form-group"><label class="form-label">Step Title *</label><input name="title" class="form-control" value="' + T.escapeHTML(item.title) + '" required /></div><div class="form-group"><label class="form-label">Instruction *</label><textarea name="instruction" class="form-control" required>' + T.escapeHTML(item.instruction) + '</textarea></div></form>',
      buttons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: function (m) { m.close(); } },
        {
          label: 'Save', className: 'btn-primary', onClick: async function (m) {
            const f = m.body.querySelector('#f-demo'); if (!f.reportValidity()) return;
            const fd = new FormData(f);
            item.title = fd.get('title'); item.instruction = fd.get('instruction');
            if (isEdit) state.db.demoSteps[idx] = item; else state.db.demoSteps.push(item);
            await saveAndRefresh(); m.close();
          }
        }
      ]
    });
  }

  function openGlossaryModal(idx) {
    const isEdit = idx !== null;
    const item = isEdit ? Object.assign({}, state.db.glossary[idx]) : { id: AdminViews.uid('gl'), term: '', definition: '' };
    UI.openModal({
      title: isEdit ? 'Edit Glossary Term' : 'Add Glossary Term',
      bodyHTML: '<form id="f-gl"><div class="form-group"><label class="form-label">Term *</label><input name="term" class="form-control" value="' + T.escapeHTML(item.term) + '" required /></div><div class="form-group"><label class="form-label">Definition *</label><textarea name="definition" class="form-control" required>' + T.escapeHTML(item.definition) + '</textarea></div></form>',
      buttons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: function (m) { m.close(); } },
        {
          label: 'Save', className: 'btn-primary', onClick: async function (m) {
            const f = m.body.querySelector('#f-gl'); if (!f.reportValidity()) return;
            const fd = new FormData(f);
            item.term = fd.get('term'); item.definition = fd.get('definition');
            if (isEdit) state.db.glossary[idx] = item; else state.db.glossary.push(item);
            await saveAndRefresh(); m.close();
          }
        }
      ]
    });
  }

  function openFeatureModal(id) {
    const existing = id ? state.db.features.find(function (f) { return f.id === id; }) : null;
    const item = existing ? JSON.parse(JSON.stringify(existing)) : {
      id: AdminViews.uid('feat'), name: '', whatIsIt: '', howItWorks: '', customerBenefit: '', howToExplain: '', howToDemonstrate: '', image: '', videoUrl: '', order: state.db.features.length + 1
    };
    UI.openModal({
      title: existing ? ('Edit Feature: ' + item.name) : 'Add Product Feature',
      sizeClass: 'modal-lg',
      bodyHTML: '<form id="f-feat"><div class="form-grid">' +
        '<div class="form-group full"><label class="form-label">Feature Name *</label><input name="name" class="form-control" value="' + T.escapeHTML(item.name) + '" required /></div>' +
        '<div class="form-group full"><label class="form-label">A. What is it? *</label><textarea name="whatIsIt" class="form-control" required>' + T.escapeHTML(item.whatIsIt) + '</textarea></div>' +
        '<div class="form-group full"><label class="form-label">B. How does it work?</label><textarea name="howItWorks" class="form-control">' + T.escapeHTML(item.howItWorks) + '</textarea></div>' +
        '<div class="form-group full"><label class="form-label">C. Customer Benefit</label><textarea name="customerBenefit" class="form-control">' + T.escapeHTML(item.customerBenefit) + '</textarea></div>' +
        '<div class="form-group full"><label class="form-label">D. How to Explain</label><textarea name="howToExplain" class="form-control">' + T.escapeHTML(item.howToExplain) + '</textarea></div>' +
        '<div class="form-group full"><label class="form-label">E. How to Demonstrate</label><textarea name="howToDemonstrate" class="form-control">' + T.escapeHTML(item.howToDemonstrate) + '</textarea></div>' +
        '<div class="form-group"><label class="form-label">Demonstration Video URL (optional)</label><input name="videoUrl" class="form-control" value="' + T.escapeHTML(item.videoUrl || '') + '" placeholder="https://..." /></div>' +
        '<div class="form-group"><label class="form-label">Feature Image (optional)</label><input type="file" id="feat-img-input" accept="image/*" class="form-control" /></div>' +
        '</div></form>',
      buttons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: function (m) { m.close(); } },
        {
          label: 'Save Feature', className: 'btn-primary', onClick: async function (m) {
            const f = m.body.querySelector('#f-feat'); if (!f.reportValidity()) return;
            const fd = new FormData(f);
            item.name = fd.get('name'); item.whatIsIt = fd.get('whatIsIt'); item.howItWorks = fd.get('howItWorks');
            item.customerBenefit = fd.get('customerBenefit'); item.howToExplain = fd.get('howToExplain'); item.howToDemonstrate = fd.get('howToDemonstrate');
            item.videoUrl = fd.get('videoUrl');
            if (existing) {
              const i = state.db.features.findIndex(function (x) { return x.id === item.id; });
              state.db.features[i] = item;
            } else {
              state.db.features.push(item);
            }
            await saveAndRefresh(); m.close();
            UI.showToast('Feature saved!', 'success');
          }
        }
      ],
      onOpen: function (body) {
        const fileInp = body.querySelector('#feat-img-input');
        fileInp.addEventListener('change', async function () {
          if (fileInp.files && fileInp.files[0]) item.image = await UI.readImageFileAsDataURL(fileInp.files[0]);
        });
      }
    });
  }

  function openSpecModal(idx) {
    const isEdit = idx !== null;
    const item = isEdit ? Object.assign({}, state.db.specs[idx]) : { id: 'spec_' + Date.now().toString(36), label: '', value: '', category: 'General', showInQuickRef: false };
    UI.openModal({
      title: isEdit ? ('Edit Specification: ' + item.label) : 'Add Central Specification',
      bodyHTML: '<form id="f-spec">' +
        '<div class="form-group"><label class="form-label">Specification Key (token id)</label><input name="id" class="form-control" value="' + T.escapeHTML(item.id) + '" ' + (isEdit ? 'readonly' : 'required') + ' /></div>' +
        '<div class="form-group"><label class="form-label">Label *</label><input name="label" class="form-control" value="' + T.escapeHTML(item.label) + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Verified Value *</label><input name="value" class="form-control" value="' + T.escapeHTML(item.value) + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Category</label><input name="category" class="form-control" value="' + T.escapeHTML(item.category) + '" /></div>' +
        '</form>',
      buttons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: function (m) { m.close(); } },
        {
          label: 'Save Specification', className: 'btn-primary', onClick: async function (m) {
            const f = m.body.querySelector('#f-spec'); if (!f.reportValidity()) return;
            const fd = new FormData(f);
            item.id = String(fd.get('id')).trim().replace(/[^a-zA-Z0-9_]/g, '_');
            item.label = fd.get('label'); item.value = fd.get('value'); item.category = fd.get('category') || 'General';
            if (isEdit) state.db.specs[idx] = item; else state.db.specs.push(item);
            await saveAndRefresh(); m.close();
            UI.showToast('Central specification updated across portal!', 'success');
          }
        }
      ]
    });
  }

  function openObjectionModal(id) {
    const existing = id ? state.db.objections.find(function (o) { return o.id === id; }) : null;
    const item = existing ? Object.assign({}, existing) : {
      id: AdminViews.uid('obj'), category: 'General', question: '', concern: '', response: '', responseHi: '', demonstrate: '', whatNotToSay: ''
    };
    UI.openModal({
      title: existing ? 'Edit Customer Objection' : 'Add Customer Objection',
      sizeClass: 'modal-lg',
      bodyHTML: '<form id="f-obj"><div class="form-grid">' +
        '<div class="form-group"><label class="form-label">Category *</label><input name="category" class="form-control" value="' + T.escapeHTML(item.category) + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Customer Question *</label><input name="question" class="form-control" value="' + T.escapeHTML(item.question) + '" required /></div>' +
        '<div class="form-group full"><label class="form-label">Underlying Concern</label><input name="concern" class="form-control" value="' + T.escapeHTML(item.concern) + '" /></div>' +
        '<div class="form-group full"><label class="form-label">Recommended Response (English) *</label><textarea name="response" class="form-control" required>' + T.escapeHTML(item.response) + '</textarea></div>' +
        '<div class="form-group full"><label class="form-label">Recommended Response (Hindi / Hinglish)</label><textarea name="responseHi" class="form-control">' + T.escapeHTML(item.responseHi || '') + '</textarea></div>' +
        '<div class="form-group"><label class="form-label">What to Demonstrate</label><textarea name="demonstrate" class="form-control">' + T.escapeHTML(item.demonstrate) + '</textarea></div>' +
        '<div class="form-group"><label class="form-label">What NOT to Say</label><textarea name="whatNotToSay" class="form-control">' + T.escapeHTML(item.whatNotToSay) + '</textarea></div>' +
        '</div></form>',
      buttons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: function (m) { m.close(); } },
        {
          label: 'Save Objection', className: 'btn-primary', onClick: async function (m) {
            const f = m.body.querySelector('#f-obj'); if (!f.reportValidity()) return;
            const fd = new FormData(f);
            item.category = fd.get('category'); item.question = fd.get('question'); item.concern = fd.get('concern');
            item.response = fd.get('response'); item.responseHi = fd.get('responseHi');
            item.demonstrate = fd.get('demonstrate'); item.whatNotToSay = fd.get('whatNotToSay');
            if (existing) {
              const i = state.db.objections.findIndex(function (x) { return x.id === item.id; });
              state.db.objections[i] = item;
            } else {
              state.db.objections.unshift(item);
            }
            await saveAndRefresh(); m.close();
          }
        }
      ]
    });
  }

  function openFAQModal(id) {
    const existing = id ? state.db.faqs.find(function (f) { return f.id === id; }) : null;
    const item = existing ? Object.assign({}, existing) : { id: AdminViews.uid('faq'), category: 'General', question: '', answer: '' };
    UI.openModal({
      title: existing ? 'Edit FAQ' : 'Add FAQ',
      bodyHTML: '<form id="f-faq"><div class="form-group"><label class="form-label">Category</label><input name="category" class="form-control" value="' + T.escapeHTML(item.category) + '" /></div>' +
        '<div class="form-group"><label class="form-label">Question *</label><input name="question" class="form-control" value="' + T.escapeHTML(item.question) + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Answer *</label><textarea name="answer" class="form-control" required>' + T.escapeHTML(item.answer) + '</textarea></div></form>',
      buttons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: function (m) { m.close(); } },
        {
          label: 'Save FAQ', className: 'btn-primary', onClick: async function (m) {
            const f = m.body.querySelector('#f-faq'); if (!f.reportValidity()) return;
            const fd = new FormData(f);
            item.category = fd.get('category') || 'General'; item.question = fd.get('question'); item.answer = fd.get('answer');
            if (existing) {
              const i = state.db.faqs.findIndex(function (x) { return x.id === item.id; });
              state.db.faqs[i] = item;
            } else { state.db.faqs.push(item); }
            await saveAndRefresh(); m.close();
          }
        }
      ]
    });
  }

  function openScriptModal(id) {
    const existing = id ? state.db.salesScripts.find(function (s) { return s.id === id; }) : null;
    const item = existing ? Object.assign({}, existing) : { id: AdminViews.uid('script'), category: 'Opening', customerType: 'All Customers', title: '', english: '', hindi: '' };
    UI.openModal({
      title: existing ? 'Edit Sales Script' : 'Add Sales Script',
      sizeClass: 'modal-lg',
      bodyHTML: '<form id="f-scr"><div class="form-grid">' +
        '<div class="form-group"><label class="form-label">Category</label><select name="category" class="form-control">' +
        ['Opening', 'Discovery', 'Feature Explanation', 'Customer-Specific', 'Closing', 'Promotional'].map(function (c) { return '<option ' + (item.category === c ? 'selected' : '') + '>' + c + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="form-group"><label class="form-label">Customer Category</label><input name="customerType" class="form-control" value="' + T.escapeHTML(item.customerType) + '" /></div>' +
        '<div class="form-group full"><label class="form-label">Script Title *</label><input name="title" class="form-control" value="' + T.escapeHTML(item.title) + '" required /></div>' +
        '<div class="form-group full"><label class="form-label">English Script *</label><textarea name="english" class="form-control" required>' + T.escapeHTML(item.english) + '</textarea></div>' +
        '<div class="form-group full"><label class="form-label">Hindi Script</label><textarea name="hindi" class="form-control">' + T.escapeHTML(item.hindi) + '</textarea></div>' +
        '</div></form>',
      buttons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: function (m) { m.close(); } },
        {
          label: 'Save Script', className: 'btn-primary', onClick: async function (m) {
            const f = m.body.querySelector('#f-scr'); if (!f.reportValidity()) return;
            const fd = new FormData(f);
            item.category = fd.get('category'); item.customerType = fd.get('customerType'); item.title = fd.get('title');
            item.english = fd.get('english'); item.hindi = fd.get('hindi');
            if (existing) {
              const i = state.db.salesScripts.findIndex(function (x) { return x.id === item.id; });
              state.db.salesScripts[i] = item;
            } else { state.db.salesScripts.push(item); }
            await saveAndRefresh(); m.close();
          }
        }
      ]
    });
  }

  function openCustomerModal(id) {
    const existing = id ? state.db.customerProfiles.find(function (c) { return c.id === id; }) : null;
    const item = existing ? JSON.parse(JSON.stringify(existing)) : {
      id: AdminViews.uid('cust'), type: '', needs: '', motivations: '', relevantFeatures: [], suggestedPitch: '', demoApproach: '', possibleObjections: []
    };
    UI.openModal({
      title: existing ? 'Edit Customer Profile' : 'Add Customer Profile',
      sizeClass: 'modal-lg',
      bodyHTML: '<form id="f-cust"><div class="form-grid">' +
        '<div class="form-group full"><label class="form-label">Customer Category *</label><input name="type" class="form-control" value="' + T.escapeHTML(item.type) + '" required /></div>' +
        '<div class="form-group full"><label class="form-label">Needs *</label><textarea name="needs" class="form-control" required>' + T.escapeHTML(item.needs) + '</textarea></div>' +
        '<div class="form-group full"><label class="form-label">Buying Motivations</label><textarea name="motivations" class="form-control">' + T.escapeHTML(item.motivations) + '</textarea></div>' +
        '<div class="form-group full"><label class="form-label">Relevant Features (comma separated)</label><input name="features" class="form-control" value="' + T.escapeHTML((item.relevantFeatures || []).join(', ')) + '" /></div>' +
        '<div class="form-group full"><label class="form-label">Suggested Sales Pitch</label><textarea name="pitch" class="form-control">' + T.escapeHTML(item.suggestedPitch) + '</textarea></div>' +
        '<div class="form-group full"><label class="form-label">Recommended Demonstration</label><textarea name="demo" class="form-control">' + T.escapeHTML(item.demoApproach) + '</textarea></div>' +
        '<div class="form-group full"><label class="form-label">Potential Objections (comma separated)</label><input name="objections" class="form-control" value="' + T.escapeHTML((item.possibleObjections || []).join(', ')) + '" /></div>' +
        '</div></form>',
      buttons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: function (m) { m.close(); } },
        {
          label: 'Save Profile', className: 'btn-primary', onClick: async function (m) {
            const f = m.body.querySelector('#f-cust'); if (!f.reportValidity()) return;
            const fd = new FormData(f);
            item.type = fd.get('type'); item.needs = fd.get('needs'); item.motivations = fd.get('motivations');
            item.relevantFeatures = String(fd.get('features') || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
            item.suggestedPitch = fd.get('pitch'); item.demoApproach = fd.get('demo');
            item.possibleObjections = String(fd.get('objections') || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
            if (existing) {
              const i = state.db.customerProfiles.findIndex(function (x) { return x.id === item.id; });
              state.db.customerProfiles[i] = item;
            } else { state.db.customerProfiles.push(item); }
            await saveAndRefresh(); m.close();
          }
        }
      ]
    });
  }

  function openRoleplayModal(id) {
    const existing = id ? state.db.roleplays.find(function (r) { return r.id === id; }) : null;
    const item = existing ? JSON.parse(JSON.stringify(existing)) : {
      id: AdminViews.uid('rp'), title: '', customerStatement: '', options: ['', '', ''], bestOptionIndex: 0, idealAnswer: '', explanation: '', salesTip: ''
    };
    UI.openModal({
      title: existing ? 'Edit Roleplay Scenario' : 'Add Roleplay Scenario',
      sizeClass: 'modal-lg',
      bodyHTML: '<form id="f-rp"><div class="form-grid">' +
        '<div class="form-group full"><label class="form-label">Scenario Title *</label><input name="title" class="form-control" value="' + T.escapeHTML(item.title) + '" required /></div>' +
        '<div class="form-group full"><label class="form-label">Customer Statement *</label><textarea name="statement" class="form-control" required>' + T.escapeHTML(item.customerStatement) + '</textarea></div>' +
        '<div class="form-group full"><label class="form-label">Option A</label><input name="opt0" class="form-control" value="' + T.escapeHTML(item.options[0] || '') + '" required /></div>' +
        '<div class="form-group full"><label class="form-label">Option B</label><input name="opt1" class="form-control" value="' + T.escapeHTML(item.options[1] || '') + '" required /></div>' +
        '<div class="form-group full"><label class="form-label">Option C</label><input name="opt2" class="form-control" value="' + T.escapeHTML(item.options[2] || '') + '" required /></div>' +
        '<div class="form-group"><label class="form-label">Best Option</label><select name="best" class="form-control"><option value="0" ' + (item.bestOptionIndex === 0 ? 'selected' : '') + '>Option A</option><option value="1" ' + (item.bestOptionIndex === 1 ? 'selected' : '') + '>Option B</option><option value="2" ' + (item.bestOptionIndex === 2 ? 'selected' : '') + '>Option C</option></select></div>' +
        '<div class="form-group full"><label class="form-label">Ideal Answer *</label><textarea name="ideal" class="form-control" required>' + T.escapeHTML(item.idealAnswer) + '</textarea></div>' +
        '<div class="form-group"><label class="form-label">Explanation</label><textarea name="explanation" class="form-control">' + T.escapeHTML(item.explanation) + '</textarea></div>' +
        '<div class="form-group"><label class="form-label">Sales Tip</label><textarea name="tip" class="form-control">' + T.escapeHTML(item.salesTip) + '</textarea></div>' +
        '</div></form>',
      buttons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: function (m) { m.close(); } },
        {
          label: 'Save Scenario', className: 'btn-primary', onClick: async function (m) {
            const f = m.body.querySelector('#f-rp'); if (!f.reportValidity()) return;
            const fd = new FormData(f);
            item.title = fd.get('title'); item.customerStatement = fd.get('statement');
            item.options = [fd.get('opt0'), fd.get('opt1'), fd.get('opt2')];
            item.bestOptionIndex = Number(fd.get('best')) || 0;
            item.idealAnswer = fd.get('ideal'); item.explanation = fd.get('explanation'); item.salesTip = fd.get('tip');
            if (existing) {
              const i = state.db.roleplays.findIndex(function (x) { return x.id === item.id; });
              state.db.roleplays[i] = item;
            } else { state.db.roleplays.push(item); }
            await saveAndRefresh(); m.close();
          }
        }
      ]
    });
  }

  function openQuizQModal(id) {
    const existing = id ? state.db.quizQuestions.find(function (q) { return q.id === id; }) : null;
    const item = existing ? JSON.parse(JSON.stringify(existing)) : {
      id: AdminViews.uid('q'), category: 'Product Category', difficulty: 'Easy', question: '', options: ['', '', '', ''], correctIndex: 0, explanation: ''
    };
    UI.openModal({
      title: existing ? 'Edit Quiz Question' : 'Add Quiz Question',
      sizeClass: 'modal-lg',
      bodyHTML: '<form id="f-quiz"><div class="form-grid">' +
        '<div class="form-group"><label class="form-label">Category</label><input name="category" class="form-control" value="' + T.escapeHTML(item.category) + '" /></div>' +
        '<div class="form-group"><label class="form-label">Difficulty</label><select name="difficulty" class="form-control">' + ['Easy', 'Medium', 'Hard'].map(function (d) { return '<option ' + (item.difficulty === d ? 'selected' : '') + '>' + d + '</option>'; }).join('') + '</select></div>' +
        '<div class="form-group full"><label class="form-label">Question *</label><textarea name="question" class="form-control" required>' + T.escapeHTML(item.question) + '</textarea></div>' +
        [0, 1, 2, 3].map(function (i) {
          return '<div class="form-group"><label class="form-label">Option ' + String.fromCharCode(65 + i) + ' *</label><input name="opt' + i + '" class="form-control" value="' + T.escapeHTML(item.options[i] || '') + '" required /></div>';
        }).join('') +
        '<div class="form-group"><label class="form-label">Correct Answer</label><select name="correct" class="form-control">' +
        [0, 1, 2, 3].map(function (i) { return '<option value="' + i + '" ' + (item.correctIndex === i ? 'selected' : '') + '>Option ' + String.fromCharCode(65 + i) + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="form-group full"><label class="form-label">Explanation *</label><textarea name="explanation" class="form-control" required>' + T.escapeHTML(item.explanation) + '</textarea></div>' +
        '</div></form>',
      buttons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: function (m) { m.close(); } },
        {
          label: 'Save Question', className: 'btn-primary', onClick: async function (m) {
            const f = m.body.querySelector('#f-quiz'); if (!f.reportValidity()) return;
            const fd = new FormData(f);
            item.category = fd.get('category') || 'General';
            item.difficulty = fd.get('difficulty') || 'Easy';
            item.question = fd.get('question');
            item.options = [fd.get('opt0'), fd.get('opt1'), fd.get('opt2'), fd.get('opt3')];
            item.correctIndex = Number(fd.get('correct')) || 0;
            item.explanation = fd.get('explanation');
            if (existing) {
              const i = state.db.quizQuestions.findIndex(function (x) { return x.id === item.id; });
              state.db.quizQuestions[i] = item;
            } else { state.db.quizQuestions.push(item); }
            await saveAndRefresh(); m.close();
          }
        }
      ]
    });
  }

  // -------------------- INITIALIZATION --------------------
  async function init() {
    state.db = await DB.adapter.loadDatabase();
    state.progress = await DB.adapter.loadProgress();
    restoreSessionAuth();

    // Two-Login Portal Gate Events
    const tabRetail = document.getElementById('tab-login-retail');
    const tabAdmin = document.getElementById('tab-login-admin');
    const gateForm = document.getElementById('auth-gate-form');
    const gateErr = document.getElementById('auth-gate-error');
    const gatePass = document.getElementById('auth-gate-password');

    if (tabRetail && tabAdmin) {
      tabRetail.addEventListener('click', function () {
        state.authTab = 'retail';
        if (gateErr) gateErr.hidden = true;
        if (gatePass) { gatePass.value = ''; gatePass.focus(); }
        updateAuthGateUI();
      });
      tabAdmin.addEventListener('click', function () {
        state.authTab = 'admin';
        if (gateErr) gateErr.hidden = true;
        if (gatePass) { gatePass.value = ''; gatePass.focus(); }
        updateAuthGateUI();
      });
    }

    if (gateForm) {
      gateForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const entered = gatePass ? gatePass.value : '';
        const retailPass = state.db.settings.retailPasscode || 'retail2026';
        const adminPass = state.db.settings.adminPasscode || 'specpro100cr@';

        if (state.authTab === 'admin') {
          if (entered === adminPass) {
            state.adminUnlocked = true;
            state.retailUnlocked = true;
            syncSessionAuth();
            state.mode = 'admin';
            state.route = 'admin-dashboard';
            if (gatePass) gatePass.value = '';
            if (gateErr) gateErr.hidden = true;
            renderAll();
            UI.showToast('Signed in to Admin Panel', 'success');
          } else {
            if (gateErr) { gateErr.textContent = 'Incorrect Admin Panel password.'; gateErr.hidden = false; }
          }
        } else {
          if (entered === retailPass) {
            state.retailUnlocked = true;
            state.adminUnlocked = false;
            syncSessionAuth();
            state.mode = 'public';
            state.route = 'home';
            if (gatePass) gatePass.value = '';
            if (gateErr) gateErr.hidden = true;
            renderAll();
            UI.showToast('Signed in to Retail Partner Academy', 'success');
          } else {
            if (gateErr) { gateErr.textContent = 'Incorrect Retail password.'; gateErr.hidden = false; }
          }
        }
      });
    }

    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function () {
        state.retailUnlocked = false;
        state.adminUnlocked = false;
        state.mode = 'public';
        state.route = 'home';
        state.authTab = 'retail';
        syncSessionAuth();
        renderAll();
        UI.showToast('Signed out', 'info');
      });
    }

    // Global shell events
    document.getElementById('brand-home-link').addEventListener('click', function (e) {
      e.preventDefault();
      navigateTo('home');
    });

    document.getElementById('btn-admin-mode').addEventListener('click', function () {
      if (state.mode === 'admin') {
        state.mode = 'public';
        navigateTo('home');
      } else if (state.adminUnlocked) {
        state.mode = 'admin';
        navigateTo('admin-dashboard');
      } else {
        promptAdminUnlock('admin-dashboard');
      }
    });

    document.getElementById('btn-theme-toggle').addEventListener('click', async function () {
      state.progress.theme = state.progress.theme === 'dark' ? 'light' : 'dark';
      await saveProgressAndRefresh();
    });

    function handleSearchInput(val) {
      state.searchQuery = val;
      const clearBtn = document.getElementById('btn-clear-global-search');
      if (clearBtn) clearBtn.hidden = !val;
      renderMain();
    }

    const deskSearch = document.getElementById('global-search-input');
    const mobSearch = document.getElementById('mobile-search-input');
    deskSearch.addEventListener('input', function () {
      mobSearch.value = deskSearch.value;
      handleSearchInput(deskSearch.value);
    });
    mobSearch.addEventListener('input', function () {
      deskSearch.value = mobSearch.value;
      handleSearchInput(mobSearch.value);
    });
    document.getElementById('btn-clear-global-search').addEventListener('click', function () {
      deskSearch.value = ''; mobSearch.value = '';
      handleSearchInput('');
    });

    // Mobile drawer
    document.getElementById('btn-mobile-menu').addEventListener('click', function () {
      document.getElementById('sidebar').classList.add('open');
      document.getElementById('sidebar-backdrop').hidden = false;
    });
    document.getElementById('btn-close-sidebar').addEventListener('click', closeMobileSidebar);
    document.getElementById('sidebar-backdrop').addEventListener('click', closeMobileSidebar);

    function appendAskAIWelcome() {
      const box = document.getElementById('ask-ai-messages');
      if (!box) return;
      box.innerHTML = '';
      const msg = document.createElement('div');
      msg.className = 'ask-ai-msg bot';
      msg.innerHTML =
        '<div class="ask-ai-msg-title">Hello! I am Spec Pro AI</div>' +
        '<p class="ask-ai-msg-body">Ask me anything about our ' + T.getActiveModels(state.db).length +
        ' models, MRPs, Clear/Rx lenses, battery, IPX5, 5% Temple Support, warranty, demo steps, or customer objections. Every answer comes strictly from the information stored in this portal.</p>';
      box.appendChild(msg);
    }

    function openAskAIModal() {
      const root = document.getElementById('ask-ai-root');
      const box = document.getElementById('ask-ai-messages');
      if (!root) return;
      if (box && box.children.length === 0) appendAskAIWelcome();
      root.hidden = false;
      const inp = document.getElementById('ask-ai-input');
      if (inp) inp.focus();
    }

    function closeAskAIModal() {
      const root = document.getElementById('ask-ai-root');
      if (root) root.hidden = true;
    }

    function handleAskAISubmit(questionText) {
      const q = String(questionText || '').trim();
      if (!q || !global.SpecProAI) return;
      const box = document.getElementById('ask-ai-messages');
      if (!box) return;

      const userBubble = document.createElement('div');
      userBubble.className = 'ask-ai-msg user';
      userBubble.textContent = q;
      box.appendChild(userBubble);

      const res = global.SpecProAI.ask(q, state.db);
      const botBubble = document.createElement('div');
      botBubble.className = 'ask-ai-msg bot';

      const titleEl = document.createElement('div');
      titleEl.className = 'ask-ai-msg-title';
      titleEl.textContent = res.title || 'Spec Pro AI';
      botBubble.appendChild(titleEl);

      if (res.modelCard) {
        const m = res.modelCard;
        const mini = document.createElement('div');
        mini.className = 'ask-ai-model-mini';
        const imgSrc = UI.getModelPrimaryImage(m);
        const mrpTxt = m.mrp ? ('₹' + Number(m.mrp).toLocaleString('en-IN')) : (m.priceCategory || '');
        mini.innerHTML =
          '<img src="' + imgSrc + '" alt="' + T.escapeHTML(m.name) + '" />' +
          '<div style="flex:1;">' +
          '<strong>' + T.escapeHTML(m.name) + '</strong> · <span class="badge badge-blue">' + T.escapeHTML(m.sku) + '</span>' +
          '<div class="small muted">' + T.escapeHTML(mrpTxt) + ' · ' + T.escapeHTML((m.colours || []).map(function (c) { return c.name; }).join(', ')) + '</div>' +
          '</div>';
        const viewBtn = document.createElement('button');
        viewBtn.type = 'button';
        viewBtn.className = 'btn btn-primary btn-sm';
        viewBtn.textContent = 'View Model';
        viewBtn.addEventListener('click', function () {
          closeAskAIModal();
          PV.openProductDetailModal(getCtx(), m.id);
        });
        mini.appendChild(viewBtn);
        botBubble.appendChild(mini);
      }

      const bodyEl = document.createElement('p');
      bodyEl.className = 'ask-ai-msg-body';
      bodyEl.textContent = res.answer || '';
      botBubble.appendChild(bodyEl);

      const actionsEl = document.createElement('div');
      actionsEl.className = 'ask-ai-msg-actions';

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn btn-secondary btn-sm';
      copyBtn.textContent = 'Copy Answer';
      copyBtn.addEventListener('click', function () {
        UI.copyText((res.title ? res.title + '\n\n' : '') + (res.answer || ''), 'Answer copied!');
      });
      actionsEl.appendChild(copyBtn);

      (res.links || []).forEach(function (lnk) {
        const jBtn = document.createElement('button');
        jBtn.type = 'button';
        jBtn.className = 'btn btn-ghost btn-sm';
        jBtn.textContent = lnk.label + ' →';
        jBtn.addEventListener('click', function () {
          closeAskAIModal();
          state.mode = 'public';
          navigateTo(lnk.route);
        });
        actionsEl.appendChild(jBtn);
      });

      botBubble.appendChild(actionsEl);
      box.appendChild(botBubble);
      box.scrollTop = box.scrollHeight;
    }

    const askAiBtn = document.getElementById('btn-ask-ai');
    if (askAiBtn) askAiBtn.addEventListener('click', openAskAIModal);

    const askAiClose = document.getElementById('ask-ai-close-btn');
    if (askAiClose) askAiClose.addEventListener('click', closeAskAIModal);

    const askAiRoot = document.getElementById('ask-ai-root');
    if (askAiRoot) {
      askAiRoot.addEventListener('click', function (e) {
        if (e.target === askAiRoot) closeAskAIModal();
      });
    }

    const askAiClear = document.getElementById('ask-ai-clear-btn');
    if (askAiClear) askAiClear.addEventListener('click', appendAskAIWelcome);

    const askAiForm = document.getElementById('ask-ai-form');
    if (askAiForm) {
      askAiForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const inp = document.getElementById('ask-ai-input');
        const val = inp ? inp.value : '';
        if (!val.trim()) return;
        inp.value = '';
        handleAskAISubmit(val);
      });
    }

    document.querySelectorAll('#ask-ai-chips .ask-chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        const q = chip.getAttribute('data-q');
        handleAskAISubmit(q);
      });
    });

    // Modal close
    document.getElementById('modal-close-btn').addEventListener('click', UI.closeModal);
    document.getElementById('modal-root').addEventListener('click', function (e) {
      if (e.target === e.currentTarget) UI.closeModal();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        deskSearch.focus();
      }
      if (e.key === 'Escape') {
        UI.closeModal();
        closeAskAIModal();
      }
    });

    renderAll();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);

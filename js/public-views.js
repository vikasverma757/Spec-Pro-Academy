/**
 * SPEC PRO – Public Training Academy & Product Catalogue Views
 */
(function (global) {
  'use strict';

  const T = global.SpecProTemplates;
  const UI = global.SpecProUI;

  function isBookmarked(progress, type, id) {
    return (progress.bookmarks || []).some(function (b) {
      return b.type === type && b.id === id;
    });
  }

  function isModuleCompleted(progress, route) {
    return (progress.completedModules || []).indexOf(route) !== -1;
  }

  function renderModuleFooterNav(ctx, currentRoute) {
    const modules = (ctx.db.navigation || []).filter(function (n) {
      return n.group === 'modules' && n.visible !== false;
    }).sort(function (a, b) { return (a.moduleOrder || 0) - (b.moduleOrder || 0); });
    const idx = modules.findIndex(function (m) { return m.route === currentRoute; });
    const prev = idx > 0 ? modules[idx - 1] : null;
    const next = idx >= 0 && idx < modules.length - 1 ? modules[idx + 1] : null;
    const done = isModuleCompleted(ctx.progress, currentRoute);

    return '<div class="card mt-3 no-print flex justify-between items-center flex-wrap gap-2">' +
      '<div class="flex gap-1 flex-wrap">' +
      (prev ? '<button type="button" class="btn btn-secondary" data-route="' + T.escapeHTML(prev.route) + '">← ' + T.escapeHTML(prev.label) + '</button>' : '') +
      '</div>' +
      '<div class="flex gap-1 flex-wrap">' +
      '<button type="button" class="btn ' + (done ? 'btn-success' : 'btn-primary') + ' js-toggle-module-done" data-module="' + T.escapeHTML(currentRoute) + '">' +
      (done ? '✓ Module Completed' : 'Mark Module Complete') +
      '</button>' +
      (next ? '<button type="button" class="btn btn-secondary" data-route="' + T.escapeHTML(next.route) + '">' + T.escapeHTML(next.label) + ' →</button>' : '') +
      '</div>' +
      '</div>';
  }

  const MODULE_ADMIN_MAP = {
    'module-intro': 'admin-content',
    'module-specs': 'admin-specs',
    'module-features': 'admin-features',
    'module-demo': 'admin-demo',
    'module-sell': 'admin-scripts',
    'module-customers': 'admin-customers',
    'module-objections': 'admin-objections',
    'module-faq': 'admin-faq',
    'module-warranty': 'admin-warranty',
    'module-dos-donts': 'admin-content',
    'module-roleplay': 'admin-roleplay',
    'module-quiz': 'admin-quiz',
    'module-quickref': 'admin-content'
  };

  function renderModuleHeader(ctx, eyebrow, title, subtitle, currentRoute) {
    const done = isModuleCompleted(ctx.progress, currentRoute);
    const meta = (ctx.db.moduleMeta && ctx.db.moduleMeta[currentRoute]) || {};
    const finalEyebrow = meta.eyebrow || eyebrow;
    const finalTitle = meta.title || title;
    const finalSubtitle = meta.subtitle !== undefined ? meta.subtitle : subtitle;
    const adminRoute = MODULE_ADMIN_MAP[currentRoute] || 'admin-modules';

    return '<div class="page-header">' +
      '<div>' +
      '<div class="page-eyebrow">' + T.formatResolved(finalEyebrow, ctx.db) + '</div>' +
      '<h1 class="page-title">' + T.formatResolved(finalTitle, ctx.db) + '</h1>' +
      (finalSubtitle ? '<p class="page-subtitle">' + T.formatResolved(finalSubtitle, ctx.db) + '</p>' : '') +
      '</div>' +
      '<div class="flex gap-1 no-print flex-wrap">' +
      (ctx.adminUnlocked ? '<button type="button" class="btn btn-secondary btn-sm" data-route="' + adminRoute + '">✎ Edit Module in Admin</button>' : '') +
      '<button type="button" class="btn btn-secondary btn-sm js-print-page">Print / Save PDF</button>' +
      '<button type="button" class="btn btn-sm ' + (done ? 'btn-success' : 'btn-primary') + ' js-toggle-module-done" data-module="' + T.escapeHTML(currentRoute) + '">' +
      (done ? '✓ Completed' : 'Mark Complete') +
      '</button>' +
      '</div>' +
      '</div>';
  }

  // -------------------- 1. HOMEPAGE --------------------
  function renderHome(ctx) {
    const db = ctx.db;
    const activeModels = T.getActiveModels(db);
    const modules = (db.navigation || []).filter(function (n) { return n.group === 'modules' && n.visible !== false; });
    const doneCount = modules.filter(function (m) { return isModuleCompleted(ctx.progress, m.route); }).length;
    const pct = modules.length ? Math.round((doneCount / modules.length) * 100) : 0;
    const specMap = T.getSpecMap(db);
    const featuredIds = db.homepage.featuredModelIds || [];
    let featuredModels = activeModels.filter(function (m) { return featuredIds.indexOf(m.id) !== -1 || m.featured; });
    if (!featuredModels.length) featuredModels = activeModels.slice(0, 4);

    const sections = (db.homepage.sections || []).slice().sort(function (a, b) { return a.order - b.order; });
    let html = '';

    sections.forEach(function (sec) {
      if (!sec.visible) return;

      if (sec.id === 'hero') {
        html += '<section class="hero-banner">' +
          '<div>' +
          '<div class="hero-eyebrow">SPEC PRO · SMART AUDIO EYEWEAR</div>' +
          '<h1 class="hero-title">' + T.formatResolved(db.homepage.heading, db) + '</h1>' +
          '<div class="hero-subtitle">' + T.formatResolved(db.homepage.subtitle, db) + '</div>' +
          '<p class="hero-desc">' + T.formatResolved(db.homepage.supportingText, db) + '</p>' +
          '<div class="hero-tagline">"' + T.formatResolved(db.homepage.tagline || db.brand.tagline, db) + '"</div>' +
          '<div class="hero-actions">' +
          '<button type="button" class="btn btn-primary btn-lg" data-route="module-intro">Start Training →</button>' +
          '<button type="button" class="btn btn-outline-light btn-lg" data-route="catalogue">Explore Product Catalogue (' + activeModels.length + ')</button>' +
          '</div>' +
          '</div>' +
          '<div class="hero-stats-panel">' +
          '<div class="hero-stat"><div class="hero-stat-val">' + activeModels.length + '</div><div class="hero-stat-lbl">Active Smart Eyewear Models</div></div>' +
          '<div class="hero-stat"><div class="hero-stat-val">' + pct + '%</div><div class="hero-stat-lbl">Training Progress (' + doneCount + '/' + modules.length + ')</div></div>' +
          '<div class="hero-stat"><div class="hero-stat-val">' + T.escapeHTML(specMap.battery_backup || 'Up to 5 hours') + '</div><div class="hero-stat-lbl">Battery Backup (~30m charge)</div></div>' +
          '<div class="hero-stat"><div class="hero-stat-val">No Camera</div><div class="hero-stat-lbl">100% Audio-Only Smart Glasses</div></div>' +
          '</div>' +
          '</section>';
      }

      if (sec.id === 'highlights') {
        html += '<section class="mb-3">' +
          '<div class="callout callout-warning">' +
          '<div class="callout-title">Key Accuracy Rule: Audio-Only Smart Glasses</div>' +
          '<div>' + T.formatResolved(db.brand.audioOnlyNotice, db) + '</div>' +
          '</div>' +
          '<div class="grid-4">' +
          '<div class="kpi-card"><div class="kpi-val">' + T.escapeHTML(specMap.battery_backup || 'Up to 5 hours') + '</div><div class="kpi-label">Battery Backup (' + T.escapeHTML(specMap.charging_time || '~30 min') + ' magnetic charge)</div></div>' +
          '<div class="kpi-card"><div class="kpi-val">' + T.escapeHTML((specMap.water_resistance || 'IPX5').split(' ')[0]) + '</div><div class="kpi-label">Water Resistance (Not waterproof)</div></div>' +
          '<div class="kpi-card"><div class="kpi-val">' + activeModels.length + ' / ' + activeModels.length + '</div><div class="kpi-label">Prescription Lens Compatible Models</div></div>' +
          '<div class="kpi-card"><div class="kpi-val">' + T.escapeHTML(db.warranty.technicalWarranty) + ' / ' + T.escapeHTML(db.warranty.frameWarranty) + '</div><div class="kpi-label">Technical / Frame Warranty</div></div>' +
          '</div>' +
          '</section>';
      }

      if (sec.id === 'featured') {
        html += '<section class="mb-3">' +
          '<div class="flex justify-between items-center mb-1 flex-wrap gap-1">' +
          '<h2 style="margin:0;font-size:1.25rem;">Recommended Starter Collection (8 Models · 2 Per MRP)</h2>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-route="catalogue">View All ' + activeModels.length + ' Models →</button>' +
          '</div>' +
          '<div class="grid-auto">' +
          featuredModels.slice(0, 8).map(function (m) { return renderProductCard(ctx, m); }).join('') +
          '</div>' +
          '</section>';
      }

      if (sec.id === 'quick_access') {
        html += '<section class="mb-3">' +
          '<h2 style="margin:0 0 0.75rem;font-size:1.25rem;">Quick Sales Desk Shortcuts</h2>' +
          '<div class="grid-4">' +
          '<div class="card card-hover" style="cursor:pointer" data-route="module-objections"><span class="badge badge-blue mb-1">' + db.objections.length + ' Objections</span><h3 style="margin:0.25rem 0;">Objection Handling</h3><p class="muted small" style="margin:0;">Instant verified answers in English &amp; Hindi.</p></div>' +
          '<div class="card card-hover" style="cursor:pointer" data-route="pitch-gen"><span class="badge badge-blue mb-1">Interactive Tool</span><h3 style="margin:0.25rem 0;">Sales Pitch Generator</h3><p class="muted small" style="margin:0;">Build a tailored customer pitch in seconds.</p></div>' +
          '<div class="card card-hover" style="cursor:pointer" data-route="module-quickref"><span class="badge badge-blue mb-1">One-Screen Sheet</span><h3 style="margin:0.25rem 0;">Quick Reference Guide</h3><p class="muted small" style="margin:0;">Specs, 20-sec pitch &amp; print-ready sheet.</p></div>' +
          '<div class="card card-hover" style="cursor:pointer" data-route="daily-test"><span class="badge badge-blue mb-1">5 Questions</span><h3 style="margin:0.25rem 0;">Daily Knowledge Test</h3><p class="muted small" style="margin:0;">Quick daily refresher for store staff.</p></div>' +
          '<div class="card card-hover js-open-ask-ai" style="cursor:pointer;border-color:var(--accent);"><span class="badge badge-blue mb-1">Instant Answers</span><h3 style="margin:0.25rem 0;">Ask Spec Pro AI</h3><p class="muted small" style="margin:0;">Ask any model, MRP, spec, or objection question.</p></div>' +
          '</div>' +
          '</section>';
      }

      if (sec.id === 'modules_overview') {
        html += '<section class="mb-3">' +
          '<h2 style="margin:0 0 0.75rem;font-size:1.25rem;">Training Academy Curriculum (' + modules.length + ' Modules)</h2>' +
          '<div class="grid-3">' +
          modules.map(function (m) {
            const done = isModuleCompleted(ctx.progress, m.route);
            return '<div class="card card-hover" style="cursor:pointer" data-route="' + T.escapeHTML(m.route) + '">' +
              '<div class="flex justify-between items-center mb-1">' +
              '<span class="badge ' + (done ? 'badge-success' : 'badge-neutral') + '">' + (done ? '✓ Completed' : 'Pending') + '</span>' +
              '</div>' +
              '<div style="font-weight:700;">' + T.escapeHTML(m.label) + '</div>' +
              '</div>';
          }).join('') +
          '</div>' +
          '</section>';
      }
    });

    return html;
  }

  // -------------------- 2. PRODUCT CATALOGUE --------------------
  function renderProductCard(ctx, m) {
    const imgSrc = UI.getModelPrimaryImage(m);
    const saved = isBookmarked(ctx.progress, 'model', m.id);
    const priceText = m.mrp ? ('₹' + Number(m.mrp).toLocaleString('en-IN')) : 'Verify MRP in price list';
    const colours = (m.colours || []).map(function (c) {
      return '<span class="swatch-dot" style="background:' + T.escapeHTML(c.hex || '#111827') + '" title="' + T.escapeHTML(c.name) + '"></span>';
    }).join('');

    return '<article class="product-card" data-model-id="' + T.escapeHTML(m.id) + '">' +
      '<div class="product-card-img js-open-model" data-id="' + T.escapeHTML(m.id) + '">' +
      '<div class="product-status-badge">' + UI.statusBadgeHTML(m.status) + '</div>' +
      '<button type="button" class="product-bookmark-btn js-bookmark-btn ' + (saved ? 'saved' : '') + '" ' +
      'data-btype="model" data-bid="' + T.escapeHTML(m.id) + '" data-btitle="' + T.escapeHTML(m.name + ' (' + m.sku + ')') + '" data-broute="catalogue" title="Bookmark model">' +
      (saved ? '★' : '☆') + '</button>' +
      '<img src="' + imgSrc + '" alt="' + T.escapeHTML(m.name) + '" />' +
      '</div>' +
      '<div class="product-card-body">' +
      '<div class="product-sku">' + T.escapeHTML(m.sku || m.modelCode) + '</div>' +
      '<h3 class="product-title js-open-model" data-id="' + T.escapeHTML(m.id) + '">' + T.escapeHTML(m.name) + '</h3>' +
      '<div class="product-price">' + T.escapeHTML(priceText) + '</div>' +
      '<div class="small muted">' + T.escapeHTML(m.priceCategory || '') + '</div>' +
      '<div class="swatch-row">' + colours + '<span class="small muted">' + T.escapeHTML((m.colours || []).map(function (c) { return c.name; }).join(', ') || 'Black') + '</span></div>' +
      '<div class="small muted">Sizes: ' + T.escapeHTML((m.sizes || []).join(', ') || 'Standard Fit') + ' · ' + T.escapeHTML(m.frameMaterial || 'Premium Acetate') + '</div>' +
      '<p class="small" style="margin:0.25rem 0 0;color:var(--text-secondary);">' + T.escapeHTML((m.description || '').slice(0, 110)) + ((m.description || '').length > 110 ? '…' : '') + '</p>' +
      '<div class="product-card-footer">' +
      '<button type="button" class="btn btn-primary btn-sm js-open-model" data-id="' + T.escapeHTML(m.id) + '">View Details</button>' +
      (ctx.adminUnlocked ? '<button type="button" class="btn btn-secondary btn-sm js-quick-edit-model" data-id="' + T.escapeHTML(m.id) + '">Edit</button>' : '<span class="small muted">Rx Ready</span>') +
      '</div>' +
      '</div>' +
      '</article>';
  }

  function renderCatalogue(ctx) {
    const db = ctx.db;
    const state = ctx.catalogueFilters;
    const activeCount = T.getActiveModels(db).length;

    const allColours = new Set();
    const allSizes = new Set();
    (db.models || []).forEach(function (m) {
      (m.colours || []).forEach(function (c) { if (c.name) allColours.add(c.name); });
      (m.sizes || []).forEach(function (s) { if (s) allSizes.add(s); });
    });

    let filtered = (db.models || []).filter(function (m) {
      if (!state.showDiscontinued && m.status === 'Discontinued') return false;
      if (state.search) {
        const q = state.search.toLowerCase();
        const hay = ((m.name || '') + ' ' + (m.sku || '') + ' ' + (m.modelCode || '') + ' ' + (m.description || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      if (state.mrp !== 'all') {
        if (state.mrp === 'unassigned') {
          if (m.mrp) return false;
        } else {
          if (String(m.mrp || '') !== state.mrp && (m.priceCategory || '').indexOf(state.mrp) === -1) return false;
        }
      }
      if (state.colour !== 'all') {
        const hasCol = (m.colours || []).some(function (c) { return c.name === state.colour; });
        if (!hasCol) return false;
      }
      if (state.size !== 'all') {
        if ((m.sizes || []).indexOf(state.size) === -1) return false;
      }
      if (state.availability !== 'all') {
        if (m.status !== state.availability) return false;
      }
      return true;
    });

    if (state.sort === 'az') {
      filtered.sort(function (a, b) { return (a.name || '').localeCompare(b.name || ''); });
    } else if (state.sort === 'za') {
      filtered.sort(function (a, b) { return (b.name || '').localeCompare(a.name || ''); });
    } else if (state.sort === 'price-asc') {
      filtered.sort(function (a, b) { return (Number(a.mrp) || 999999) - (Number(b.mrp) || 999999); });
    } else if (state.sort === 'price-desc') {
      filtered.sort(function (a, b) { return (Number(b.mrp) || 0) - (Number(a.mrp) || 0); });
    }

    return '<div class="page-header">' +
      '<div>' +
      '<div class="page-eyebrow">Official Collection</div>' +
      '<h1 class="page-title">SPEC PRO PRODUCT CATALOGUE</h1>' +
      '<p class="page-subtitle">Showing <strong>' + filtered.length + '</strong> models (<strong>' + activeCount + '</strong> active models in collection). All active models are audio-only (no camera) and support prescription lenses.</p>' +
      '</div>' +
      '<div class="flex gap-1 no-print flex-wrap">' +
      '<button type="button" class="btn btn-secondary btn-sm js-print-page">Print / Save PDF</button>' +
      (ctx.adminUnlocked ? '<button type="button" class="btn btn-primary btn-sm" id="btn-catalogue-add-model">+ ADD NEW MODEL</button>' : '') +
      '</div>' +
      '</div>' +

      '<div class="filter-bar no-print">' +
      '<input type="search" id="cat-search" class="form-control" placeholder="Search model name or SKU..." value="' + T.escapeHTML(state.search) + '" />' +
      '<select id="cat-mrp" class="form-control">' +
      '<option value="all">All MRP Segments</option>' +
      (db.pricingCategories || []).map(function (p) {
        return '<option value="' + p.value + '" ' + (state.mrp === String(p.value) ? 'selected' : '') + '>' + T.escapeHTML(p.label) + '</option>';
      }).join('') +
      '<option value="unassigned" ' + (state.mrp === 'unassigned' ? 'selected' : '') + '>Verify / Unassigned MRP</option>' +
      '</select>' +
      '<select id="cat-colour" class="form-control">' +
      '<option value="all">All Colours</option>' +
      Array.from(allColours).map(function (c) {
        return '<option value="' + T.escapeHTML(c) + '" ' + (state.colour === c ? 'selected' : '') + '>' + T.escapeHTML(c) + '</option>';
      }).join('') +
      '</select>' +
      '<select id="cat-size" class="form-control">' +
      '<option value="all">All Sizes</option>' +
      Array.from(allSizes).map(function (s) {
        return '<option value="' + T.escapeHTML(s) + '" ' + (state.size === s ? 'selected' : '') + '>' + T.escapeHTML(s) + '</option>';
      }).join('') +
      '</select>' +
      '<select id="cat-status" class="form-control">' +
      '<option value="all">All Statuses</option>' +
      ['Available', 'New Arrival', 'Out of Stock', 'Discontinued'].map(function (st) {
        return '<option value="' + st + '" ' + (state.availability === st ? 'selected' : '') + '>' + st + '</option>';
      }).join('') +
      '</select>' +
      '<select id="cat-sort" class="form-control">' +
      '<option value="default" ' + (state.sort === 'default' ? 'selected' : '') + '>Sort: Default Order</option>' +
      '<option value="az" ' + (state.sort === 'az' ? 'selected' : '') + '>Name: A → Z</option>' +
      '<option value="za" ' + (state.sort === 'za' ? 'selected' : '') + '>Name: Z → A</option>' +
      '<option value="price-asc" ' + (state.sort === 'price-asc' ? 'selected' : '') + '>Price: Low → High</option>' +
      '<option value="price-desc" ' + (state.sort === 'price-desc' ? 'selected' : '') + '>Price: High → Low</option>' +
      '</select>' +
      '<div class="seg-tabs">' +
      '<button type="button" class="seg-tab ' + (state.view === 'grid' ? 'active' : '') + ' js-cat-view" data-view="grid">Grid</button>' +
      '<button type="button" class="seg-tab ' + (state.view === 'list' ? 'active' : '') + ' js-cat-view" data-view="list">List</button>' +
      '</div>' +
      '<button type="button" id="cat-reset-filters" class="btn btn-ghost btn-sm">View All</button>' +
      '</div>' +

      (filtered.length
        ? '<div class="' + (state.view === 'list' ? 'catalogue-list' : 'grid-auto') + '">' +
          filtered.map(function (m) { return renderProductCard(ctx, m); }).join('') +
          '</div>'
        : '<div class="card"><p class="muted" style="margin:0;">No models match the selected filters. Click <strong>View All</strong> to clear filters.</p></div>');
  }

  function openProductDetailModal(ctx, modelId) {
    const model = (ctx.db.models || []).find(function (m) { return m.id === modelId; });
    if (!model) return;
    const gallery = [];
    if (Array.isArray(model.images)) {
      model.images.forEach(function (src) { if (src) gallery.push(src); });
    }
    (model.colours || []).forEach(function (c) {
      if (c.image && gallery.indexOf(c.image) === -1) gallery.push(c.image);
    });
    if (!gallery.length) gallery.push(UI.getModelPrimaryImage(model));

    const dims = model.dimensions || {};
    const bodyHTML = '<div class="grid-2">' +
      '<div>' +
      '<div class="card" style="display:grid;place-items:center;min-height:220px;background:#ffffff;">' +
      '<img id="modal-model-main-img" src="' + gallery[0] + '" alt="' + T.escapeHTML(model.name) + '" style="max-height:210px;object-fit:contain;" />' +
      '</div>' +
      '<div class="gallery-thumbs">' +
      gallery.map(function (src, idx) {
        return '<button type="button" class="gallery-thumb ' + (idx === 0 ? 'active' : '') + ' js-modal-thumb" data-src="' + src + '"><img src="' + src + '" alt="Gallery ' + (idx + 1) + '"/></button>';
      }).join('') +
      '</div>' +
      '<div class="mt-2">' +
      '<div class="small muted mb-1">Available Colours (click swatch to preview):</div>' +
      '<div class="flex gap-1 flex-wrap">' +
      (model.colours || []).map(function (c) {
        const preview = c.image || UI.getEyewearPlaceholderSVG(c.hex, model.sku);
        return '<button type="button" class="btn btn-secondary btn-sm js-swatch-preview" data-src="' + preview + '">' +
          '<span class="swatch-dot" style="background:' + T.escapeHTML(c.hex || '#111827') + '"></span> ' + T.escapeHTML(c.name) +
          '</button>';
      }).join('') +
      '</div>' +
      '</div>' +
      '</div>' +
      '<div>' +
      '<div class="flex items-center gap-1 mb-1">' + UI.statusBadgeHTML(model.status) + '<span class="badge badge-blue">' + T.escapeHTML(model.sku) + '</span></div>' +
      '<h3 style="margin:0.25rem 0;">' + T.escapeHTML(model.name) + '</h3>' +
      '<div style="font-size:1.25rem;font-weight:800;color:var(--accent);margin:0.4rem 0;">' +
      (model.mrp ? ('MRP ₹' + Number(model.mrp).toLocaleString('en-IN')) : 'MRP: Verify in latest price list') +
      (model.sellingPrice ? (' <span class="small muted">(Selling: ₹' + Number(model.sellingPrice).toLocaleString('en-IN') + ')</span>') : '') +
      '</div>' +
      '<div class="small muted mb-2">Category: ' + T.escapeHTML(model.priceCategory || T.getPricingList(ctx.db)) + '</div>' +
      '<p>' + T.escapeHTML(model.description) + '</p>' +
      '<div class="table-wrap mt-2"><table>' +
      '<tr><th>Model Code / SKU</th><td>' + T.escapeHTML((model.modelCode || '-') + ' / ' + (model.sku || '-')) + '</td></tr>' +
      '<tr><th>Frame Material</th><td>' + T.escapeHTML(model.frameMaterial || 'Premium Acetate') + '</td></tr>' +
      '<tr><th>Available Sizes</th><td>' + T.escapeHTML((model.sizes || []).join(', ') || 'Verify with catalogue') + '</td></tr>' +
      '<tr><th>Dimensions (mm)</th><td>Lens: ' + T.escapeHTML(dims.lensWidth || 'Verify') + ' | Bridge: ' + T.escapeHTML(dims.bridgeWidth || 'Verify') + ' | Temple: ' + T.escapeHTML(dims.templeLength || 'Verify') + ' | Total: ' + T.escapeHTML(dims.totalWidth || 'Verify') + (dims.other ? (' (' + T.escapeHTML(dims.other) + ')') : '') + '</td></tr>' +
      '<tr><th>Special Features</th><td>' + T.escapeHTML(model.specialFeatures || 'Bluetooth audio, calling, music, Spec Touch, Siri/Google Assistant, IPX5') + '</td></tr>' +
      '<tr><th>Prescription Lenses</th><td>Supported (Optical power compatible)</td></tr>' +
      '<tr><th>Notes</th><td>' + T.escapeHTML(model.notes || 'Please verify with the latest Spec Pro product catalogue or official support.') + '</td></tr>' +
      '</table></div>' +
      '</div>' +
      '</div>';

    UI.openModal({
      title: model.name + ' — Specifications & Details',
      sizeClass: 'modal-lg',
      bodyHTML: bodyHTML,
      buttons: [
        { label: 'Close', className: 'btn-secondary', onClick: function (m) { m.close(); } }
      ],
      onOpen: function (body) {
        body.querySelectorAll('.js-modal-thumb, .js-swatch-preview').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const img = body.querySelector('#modal-model-main-img');
            if (img) img.src = btn.getAttribute('data-src');
            body.querySelectorAll('.js-modal-thumb').forEach(function (t) { t.classList.remove('active'); });
            if (btn.classList.contains('js-modal-thumb')) btn.classList.add('active');
          });
        });
      }
    });
  }

  // -------------------- 3. TRAINING MODULES 1–13 --------------------
  function renderModuleIntro(ctx) {
    const db = ctx.db;
    const activeCount = T.getActiveModels(db).length;
    return renderModuleHeader(ctx, 'Module 1 of 13', 'Introduction to Spec Pro', 'Understand the brand positioning and how to describe Spec Pro simply to customers.', 'module-intro') +
      '<div class="card mb-2">' +
      '<div class="grid-3 mb-2">' +
      '<div class="feature-subbox"><div class="feature-subbox-label">Brand &amp; Category</div><strong>' + T.escapeHTML(db.brand.name) + '</strong><br><span class="small muted">' + T.escapeHTML(db.brand.category) + '</span></div>' +
      '<div class="feature-subbox"><div class="feature-subbox-label">Current Collection</div><strong>' + activeCount + ' Active Models</strong><br><span class="small muted">Market Presence: ' + T.escapeHTML(db.brand.marketPresence) + '</span></div>' +
      '<div class="feature-subbox"><div class="feature-subbox-label">Brand Positioning</div><strong>' + T.escapeHTML(db.brand.positioning) + '</strong></div>' +
      '</div>' +
      '<h3>Core Brand Message</h3>' +
      '<div class="callout"><strong>"' + T.formatResolved(db.brand.coreMessage, db) + '"</strong></div>' +
      '<p>' + T.formatResolved(db.brand.audioOnlySummary, db) + '</p>' +
      '<p class="small muted">' + T.formatResolved(db.brand.credibilityNote, db) + '</p>' +
      '</div>' +

      '<div class="callout callout-danger">' +
      '<div class="callout-title">CRITICAL PRODUCT RULE: AUDIO-ONLY SMART GLASSES</div>' +
      '<p style="margin:0;">' + T.formatResolved(db.brand.audioOnlyNotice, db) + '</p>' +
      '</div>' +

      '<div class="card">' +
      '<h3 style="margin-top:0;">' + T.formatResolved((db.comparisonTable && db.comparisonTable.title) || 'Audio-Only Smart Glasses vs. Camera-Enabled Smart Glasses', db) + '</h3>' +
      '<div class="table-wrap"><table>' +
      '<thead><tr><th>Comparison Point</th><th>' + T.formatResolved((db.comparisonTable && db.comparisonTable.specProHeader) || 'Spec Pro (Audio-Only Smart Glasses)', db) + '</th><th>' + T.formatResolved((db.comparisonTable && db.comparisonTable.competitorHeader) || 'Camera-Enabled Smart Glasses', db) + '</th></tr></thead>' +
      '<tbody>' +
      ((db.comparisonTable && db.comparisonTable.rows) || []).map(function (r) {
        return '<tr><td><strong>' + T.formatResolved(r.aspect, db) + '</strong></td><td>' + T.formatResolved(r.specPro, db) + '</td><td>' + T.formatResolved(r.competitor, db) + '</td></tr>';
      }).join('') +
      '</tbody>' +
      '</table></div>' +
      '</div>' +
      renderModuleFooterNav(ctx, 'module-intro');
  }

  function renderModuleSpecs(ctx) {
    const db = ctx.db;
    const specs = db.specs || [];
    const pricing = db.pricingCategories || [];

    const specsNotice = (db.moduleMeta && db.moduleMeta['module-specs'] && db.moduleMeta['module-specs'].notice) || 'Always check the latest product catalogue and model-wise pricing before quoting a customer.';
    return renderModuleHeader(ctx, 'Module 2 of 13', 'Know Your Product – Specifications', 'All specifications are dynamically synced from the central Spec Pro database.', 'module-specs') +
      '<div class="callout callout-warning">' +
      '<div class="callout-title">Pricing Verification Reminder</div>' +
      '<div>' + T.formatResolved(specsNotice, db) + '</div>' +
      '</div>' +
      '<div class="grid-4 mb-2">' +
      pricing.map(function (p, i) {
        return '<div class="kpi-card"><div class="kpi-label">Pricing Tier ' + (i + 1) + '</div><div class="kpi-val">' + T.escapeHTML(p.label) + '</div></div>';
      }).join('') +
      '</div>' +
      '<div class="card">' +
      '<h3 style="margin-top:0;">Verified Product Specification Sheet</h3>' +
      '<div class="table-wrap"><table>' +
      '<thead><tr><th>Specification</th><th>Verified Details</th><th>Category</th></tr></thead>' +
      '<tbody>' +
      specs.map(function (s) {
        return '<tr><td><strong>' + T.escapeHTML(s.label) + '</strong></td><td>' + T.formatResolved(s.value, db) + '</td><td><span class="badge badge-neutral">' + T.escapeHTML(s.category) + '</span></td></tr>';
      }).join('') +
      '</tbody>' +
      '</table></div>' +
      '</div>' +
      renderModuleFooterNav(ctx, 'module-specs');
  }

  function renderModuleFeatures(ctx) {
    const db = ctx.db;
    const features = (db.features || []).slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    const q = (ctx.moduleFilters.featureSearch || '').toLowerCase();
    const filtered = features.filter(function (f) {
      if (!q) return true;
      return (f.name + ' ' + f.whatIsIt + ' ' + f.customerBenefit).toLowerCase().indexOf(q) !== -1;
    });

    return renderModuleHeader(ctx, 'Module 3 of 13', 'Understand Every Product Feature', 'Learn what each feature is, how it works, its customer benefit, how to explain it, and how to demonstrate it.', 'module-features') +
      '<div class="filter-bar no-print">' +
      '<input type="search" id="feat-search-input" class="form-control" placeholder="Filter 15+ product features..." value="' + T.escapeHTML(ctx.moduleFilters.featureSearch || '') + '" />' +
      '<span class="small muted">Showing ' + filtered.length + ' of ' + features.length + ' features</span>' +
      '</div>' +
      filtered.map(function (f, idx) {
        const saved = isBookmarked(ctx.progress, 'feature', f.id);
        return '<article class="card mb-2">' +
          '<div class="flex justify-between items-center flex-wrap gap-1">' +
          '<h3 style="margin:0;">' + (idx + 1) + '. ' + T.escapeHTML(f.name) + '</h3>' +
          UI.renderBookmarkBtn('feature', f.id, f.name, 'module-features', saved) +
          '</div>' +
          (f.image ? '<div class="mt-1"><img src="' + f.image + '" alt="' + T.escapeHTML(f.name) + '" style="max-height:180px;border-radius:10px;"/></div>' : '') +
          (f.videoUrl ? '<div class="mt-1"><a href="' + T.escapeHTML(f.videoUrl) + '" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">▶ Watch Demonstration Video</a></div>' : '') +
          '<div class="feature-block-grid">' +
          '<div class="feature-subbox"><div class="feature-subbox-label">A. What is it?</div><div>' + T.formatResolved(f.whatIsIt, db) + '</div></div>' +
          '<div class="feature-subbox"><div class="feature-subbox-label">B. How does it work?</div><div>' + T.formatResolved(f.howItWorks, db) + '</div></div>' +
          '<div class="feature-subbox"><div class="feature-subbox-label">C. Customer Benefit</div><div>' + T.formatResolved(f.customerBenefit, db) + '</div></div>' +
          '<div class="feature-subbox"><div class="feature-subbox-label">D. How to Explain</div><div>' + T.formatResolved(f.howToExplain, db) + '</div></div>' +
          '<div class="feature-subbox"><div class="feature-subbox-label">E. How to Demonstrate</div><div>' + T.formatResolved(f.howToDemonstrate, db) + '</div></div>' +
          '</div>' +
          '</article>';
      }).join('') +
      renderModuleFooterNav(ctx, 'module-features');
  }

  function renderModuleDemo(ctx) {
    const db = ctx.db;
    const steps = (db.demoSteps || []).slice().sort(function (a, b) { return a.stepNumber - b.stepNumber; });
    const checked = ctx.progress.demoChecklist || [];
    const doneCount = steps.filter(function (s) { return checked.indexOf(s.id) !== -1; }).length;
    const pct = steps.length ? Math.round((doneCount / steps.length) * 100) : 0;

    return renderModuleHeader(ctx, 'Module 4 of 13', 'Product Demonstration Guide', 'Follow this 9-step interactive checklist with every walk-in customer.', 'module-demo') +
      '<div class="card mb-2">' +
      '<div class="flex justify-between items-center flex-wrap gap-1 mb-1">' +
      '<strong>Demonstration Checklist Progress: ' + doneCount + ' / ' + steps.length + ' (' + pct + '%)</strong>' +
      '<button type="button" id="btn-reset-demo-check" class="btn btn-ghost btn-sm no-print">Reset Checklist</button>' +
      '</div>' +
      '<div class="progress-track" style="background:var(--bg-surface-2);"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
      '</div>' +
      steps.map(function (st) {
        const isDone = checked.indexOf(st.id) !== -1;
        return '<label class="step-row ' + (isDone ? 'done' : '') + '" style="cursor:pointer;">' +
          '<input type="checkbox" class="step-check js-demo-step-check" data-step-id="' + T.escapeHTML(st.id) + '" ' + (isDone ? 'checked' : '') + ' />' +
          '<div>' +
          '<div style="font-weight:800;">STEP ' + st.stepNumber + ': ' + T.escapeHTML(st.title) + '</div>' +
          '<div style="color:var(--text-secondary);margin-top:0.2rem;">' + T.formatResolved(st.instruction, db) + '</div>' +
          '</div>' +
          '</label>';
      }).join('') +
      renderModuleFooterNav(ctx, 'module-demo');
  }

  function renderModuleSell(ctx) {
    const db = ctx.db;
    const lang = ctx.moduleFilters.lang || 'en';
    const stages = db.salesStages || [];
    const scripts = db.salesScripts || [];

    return renderModuleHeader(ctx, 'Module 5 of 13', 'How to Sell Spec Pro', 'Consultative, zero-pressure sales stages with English and Hindi scripts.', 'module-sell') +
      '<div class="flex justify-between items-center mb-2 flex-wrap gap-1 no-print">' +
      '<span class="small muted">Select script language:</span>' +
      '<div class="seg-tabs">' +
      '<button type="button" class="seg-tab ' + (lang === 'en' ? 'active' : '') + ' js-set-lang" data-lang="en">English</button>' +
      '<button type="button" class="seg-tab ' + (lang === 'hi' ? 'active' : '') + ' js-set-lang" data-lang="hi">Hindi (Hinglish)</button>' +
      '<button type="button" class="seg-tab ' + (lang === 'both' ? 'active' : '') + ' js-set-lang" data-lang="both">Both</button>' +
      '</div>' +
      '</div>' +
      '<div class="grid-2 mb-3">' +
      stages.map(function (st) {
        let extra = '';
        if (st.questions) {
          extra += '<ul style="margin:0.5rem 0 0;padding-left:1.2rem;">' + st.questions.map(function (q) { return '<li>' + T.formatResolved(q, db) + '</li>'; }).join('') + '</ul>';
        }
        if (st.closingStatements) {
          extra += '<ul style="margin:0.5rem 0 0;padding-left:1.2rem;">' + st.closingStatements.map(function (q) { return '<li>"' + T.formatResolved(q, db) + '"</li>'; }).join('') + '</ul>';
        }
        let scriptBlock = '';
        if (st.englishScript && (lang === 'en' || lang === 'both')) {
          scriptBlock += '<div class="feature-subbox mt-1"><div class="feature-subbox-label">English Script</div>' + T.formatResolved(st.englishScript, db) + '</div>';
        }
        if (st.hindiScript && (lang === 'hi' || lang === 'both')) {
          scriptBlock += '<div class="feature-subbox mt-1"><div class="feature-subbox-label">Hindi Script</div>' + T.formatResolved(st.hindiScript, db) + '</div>';
        }
        return '<div class="card">' +
          '<span class="badge badge-blue mb-1">Stage ' + T.escapeHTML(st.code) + '</span>' +
          '<h3 style="margin:0.25rem 0;">' + T.escapeHTML(st.title) + '</h3>' +
          '<p class="small muted">' + T.formatResolved(st.guidance, db) + '</p>' +
          extra + scriptBlock +
          '</div>';
      }).join('') +
      '</div>' +

      '<h2 style="margin:0 0 0.75rem;">Ready-to-Use Sales Scripts</h2>' +
      '<div class="grid-2">' +
      scripts.map(function (sc) {
        const saved = isBookmarked(ctx.progress, 'script', sc.id);
        const textToCopy = lang === 'hi' ? T.resolveTokens(sc.hindi, db) : T.resolveTokens(sc.english, db);
        return '<div class="card">' +
          '<div class="flex justify-between items-center flex-wrap gap-1 mb-1">' +
          '<div><span class="badge badge-blue">' + T.escapeHTML(sc.category) + '</span> <span class="badge badge-neutral">' + T.escapeHTML(sc.customerType) + '</span></div>' +
          '<div class="flex gap-1">' +
          '<button type="button" class="btn btn-secondary btn-sm js-copy-text" data-copy="' + T.escapeHTML(textToCopy) + '">Copy</button>' +
          UI.renderBookmarkBtn('script', sc.id, sc.title, 'module-sell', saved) +
          '</div>' +
          '</div>' +
          '<h4 style="margin:0.25rem 0;">' + T.escapeHTML(sc.title) + '</h4>' +
          ((lang === 'en' || lang === 'both') ? '<p style="margin:0.35rem 0;"><strong>EN:</strong> ' + T.formatResolved(sc.english, db) + '</p>' : '') +
          ((lang === 'hi' || lang === 'both') ? '<p style="margin:0.35rem 0;color:var(--text-secondary);"><strong>HI:</strong> ' + T.formatResolved(sc.hindi, db) + '</p>' : '') +
          '</div>';
      }).join('') +
      '</div>' +
      renderModuleFooterNav(ctx, 'module-sell');
  }

  function renderModuleCustomers(ctx) {
    const db = ctx.db;
    const profiles = db.customerProfiles || [];
    return renderModuleHeader(ctx, 'Module 6 of 13', 'Identify Your Customer', 'Tailor your pitch and live demo to each customer profile.', 'module-customers') +
      '<div class="grid-2">' +
      profiles.map(function (p) {
        return '<article class="card">' +
          '<h3 style="margin-top:0;color:var(--accent);">' + T.escapeHTML(p.type) + '</h3>' +
          '<div class="mb-1"><strong>Customer Needs:</strong> ' + T.formatResolved(p.needs, db) + '</div>' +
          '<div class="mb-1"><strong>Buying Motivations:</strong> ' + T.formatResolved(p.motivations, db) + '</div>' +
          '<div class="mb-1"><strong>Relevant Features:</strong> ' +
          (p.relevantFeatures || []).map(function (rf) { return '<span class="badge badge-blue" style="margin:2px;">' + T.escapeHTML(rf) + '</span>'; }).join('') +
          '</div>' +
          '<div class="feature-subbox mt-1"><div class="feature-subbox-label">Suggested Sales Pitch</div>' + T.formatResolved(p.suggestedPitch, db) + '</div>' +
          '<div class="feature-subbox mt-1"><div class="feature-subbox-label">Best Demo Approach</div>' + T.formatResolved(p.demoApproach, db) + '</div>' +
          '<div class="mt-1 small"><strong>Possible Objections:</strong> ' + T.escapeHTML((p.possibleObjections || []).join(' • ')) + '</div>' +
          '</article>';
      }).join('') +
      '</div>' +
      renderModuleFooterNav(ctx, 'module-customers');
  }

  function renderModuleObjections(ctx) {
    const db = ctx.db;
    const objections = db.objections || [];
    const q = (ctx.moduleFilters.objSearch || '').toLowerCase();
    const cat = ctx.moduleFilters.objCategory || 'all';
    const lang = ctx.moduleFilters.lang || 'en';
    const cats = Array.from(new Set(objections.map(function (o) { return o.category || 'General'; })));

    const filtered = objections.filter(function (o) {
      if (cat !== 'all' && o.category !== cat) return false;
      if (!q) return true;
      return ((o.question || '') + ' ' + (o.concern || '') + ' ' + (o.response || '') + ' ' + (o.responseHi || '')).toLowerCase().indexOf(q) !== -1;
    });

    return renderModuleHeader(ctx, 'Module 7 of 13', 'Customer Objection Handling', 'Searchable library of verified, conversational responses. Never invent technical claims.', 'module-objections') +
      '<div class="filter-bar no-print">' +
      '<input type="search" id="obj-search-input" class="form-control" placeholder="Search customer question or keyword (e.g. waterproof, camera, Ray-Ban, driving)..." value="' + T.escapeHTML(ctx.moduleFilters.objSearch || '') + '" />' +
      '<select id="obj-cat-select" class="form-control">' +
      '<option value="all">All Categories (' + objections.length + ')</option>' +
      cats.map(function (c) { return '<option value="' + T.escapeHTML(c) + '" ' + (cat === c ? 'selected' : '') + '>' + T.escapeHTML(c) + '</option>'; }).join('') +
      '</select>' +
      '<div class="seg-tabs">' +
      '<button type="button" class="seg-tab ' + (lang === 'en' ? 'active' : '') + ' js-set-lang" data-lang="en">EN</button>' +
      '<button type="button" class="seg-tab ' + (lang === 'hi' ? 'active' : '') + ' js-set-lang" data-lang="hi">HI</button>' +
      '<button type="button" class="seg-tab ' + (lang === 'both' ? 'active' : '') + ' js-set-lang" data-lang="both">Both</button>' +
      '</div>' +
      '</div>' +
      '<p class="small muted mb-2">Showing ' + filtered.length + ' of ' + objections.length + ' objections</p>' +
      filtered.map(function (o, idx) {
        const saved = isBookmarked(ctx.progress, 'objection', o.id);
        return '<article class="card mb-2">' +
          '<div class="flex justify-between items-center flex-wrap gap-1 mb-1">' +
          '<span class="badge badge-blue">' + T.escapeHTML(o.category || 'General') + '</span>' +
          UI.renderBookmarkBtn('objection', o.id, o.question, 'module-objections', saved) +
          '</div>' +
          '<h3 style="margin:0.25rem 0 0.65rem;">' + (idx + 1) + '. "' + T.escapeHTML(o.question) + '"</h3>' +
          '<div class="feature-block-grid">' +
          '<div class="feature-subbox"><div class="feature-subbox-label">Underlying Concern</div>' + T.formatResolved(o.concern, db) + '</div>' +
          '<div class="feature-subbox"><div class="feature-subbox-label">Recommended Response</div>' +
          ((lang === 'en' || lang === 'both') ? '<div>' + T.formatResolved(o.response, db) + '</div>' : '') +
          ((lang === 'hi' || lang === 'both') && o.responseHi ? '<div class="mt-1 small muted"><strong>Hindi:</strong> ' + T.formatResolved(o.responseHi, db) + '</div>' : '') +
          '</div>' +
          '<div class="feature-subbox"><div class="feature-subbox-label">What to Demonstrate</div>' + T.formatResolved(o.demonstrate, db) + '</div>' +
          '<div class="feature-subbox" style="background:var(--danger-soft);"><div class="feature-subbox-label" style="color:var(--danger);">What NOT to Say</div>' + T.formatResolved(o.whatNotToSay, db) + '</div>' +
          '</div>' +
          '</article>';
      }).join('') +
      renderModuleFooterNav(ctx, 'module-objections');
  }

  function renderModuleFAQ(ctx) {
    const db = ctx.db;
    const faqs = db.faqs || [];
    const q = (ctx.moduleFilters.faqSearch || '').toLowerCase();
    const cat = ctx.moduleFilters.faqCategory || 'all';
    const cats = Array.from(new Set(faqs.map(function (f) { return f.category || 'General'; })));
    const filtered = faqs.filter(function (f) {
      if (cat !== 'all' && f.category !== cat) return false;
      if (!q) return true;
      return ((f.question || '') + ' ' + (f.answer || '')).toLowerCase().indexOf(q) !== -1;
    });

    return renderModuleHeader(ctx, 'Module 8 of 13', 'Frequently Asked Questions', 'Expandable quick-answer library for common customer questions.', 'module-faq') +
      '<div class="filter-bar no-print">' +
      '<input type="search" id="faq-search-input" class="form-control" placeholder="Search FAQs..." value="' + T.escapeHTML(ctx.moduleFilters.faqSearch || '') + '" />' +
      '<select id="faq-cat-select" class="form-control">' +
      '<option value="all">All Categories (' + faqs.length + ')</option>' +
      cats.map(function (c) { return '<option value="' + T.escapeHTML(c) + '" ' + (cat === c ? 'selected' : '') + '>' + T.escapeHTML(c) + '</option>'; }).join('') +
      '</select>' +
      '</div>' +
      filtered.map(function (f) {
        const saved = isBookmarked(ctx.progress, 'faq', f.id);
        return '<div class="accordion-item">' +
          '<button type="button" class="accordion-trigger js-accordion-btn" aria-expanded="false">' +
          '<span><span class="badge badge-neutral" style="margin-right:8px;">' + T.escapeHTML(f.category) + '</span>' + T.formatResolved(f.question, db) + '</span>' +
          '<span>+</span>' +
          '</button>' +
          '<div class="accordion-body" hidden>' +
          '<p style="margin:0.75rem 0;">' + T.formatResolved(f.answer, db) + '</p>' +
          UI.renderBookmarkBtn('faq', f.id, f.question, 'module-faq', saved) +
          '</div>' +
          '</div>';
      }).join('') +
      renderModuleFooterNav(ctx, 'module-faq');
  }

  function renderModuleWarranty(ctx) {
    const db = ctx.db;
    const w = db.warranty;
    return renderModuleHeader(ctx, 'Module 9 of 13', 'Warranty and After-Sales Support', 'Verified warranty terms, retailer-level Temple Support System, and customer complaint handling.', 'module-warranty') +
      '<div class="grid-4 mb-2">' +
      '<div class="kpi-card"><div class="kpi-label">Technical Components</div><div class="kpi-val">' + T.escapeHTML(w.technicalWarranty) + '</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">Eyewear Frame</div><div class="kpi-val">' + T.escapeHTML(w.frameWarranty) + '</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">Charging Method</div><div class="kpi-val" style="font-size:1.1rem;">' + T.escapeHTML(w.chargingMethod) + '</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">Charging Time</div><div class="kpi-val" style="font-size:1.25rem;">' + T.escapeHTML(w.chargingTime) + '</div></div>' +
      '</div>' +

      '<div class="card mb-2">' +
      '<h3 style="margin-top:0;">' + T.escapeHTML(w.templeSupportTitle) + '</h3>' +
      '<p>' + T.formatResolved(w.templeSupportSummary, db) + '</p>' +
      '<div class="callout callout-danger"><div class="callout-title">Strict Staff Communication Rule</div><div>' + T.escapeHTML(w.templeSupportWarning) + '</div></div>' +
      '<div class="grid-2">' +
      '<div class="table-wrap"><table><thead><tr><th>Eligible Order Quantity</th><th>Free Spare Temple Pairs (5%)</th></tr></thead><tbody>' +
      (w.templeTiers || []).map(function (t) {
        return '<tr><td>' + Number(t.orderQty).toLocaleString('en-IN') + ' units</td><td><strong>' + t.freePairs + ' free pairs</strong></td></tr>';
      }).join('') +
      '</tbody></table></div>' +
      '<div class="feature-subbox">' +
      '<div class="feature-subbox-label">5% Temple Support Calculator</div>' +
      '<label class="form-label">Enter Eligible Store Order Quantity:</label>' +
      '<input type="number" id="temple-calc-input" class="form-control" value="100" min="0" />' +
      '<div class="mt-1" id="temple-calc-result"><strong>5</strong> free pairs of spare temples (5%)</div>' +
      '</div>' +
      '</div>' +
      '</div>' +

      '<div class="card">' +
      '<h3 style="margin-top:0;">Store Staff Complaint-Handling SOP</h3>' +
      (w.complaintSteps || []).map(function (st, i) {
        return '<div class="step-row">' +
          '<span class="nav-num" style="background:var(--accent);color:#fff;">' + (i + 1) + '</span>' +
          '<div><strong>' + T.escapeHTML(st.title) + '</strong><div class="small muted">' + T.escapeHTML(st.detail) + '</div></div>' +
          '</div>';
      }).join('') +
      '<p class="small muted mb-0">Note: ' + T.formatResolved((db.moduleMeta && db.moduleMeta['module-warranty'] && db.moduleMeta['module-warranty'].note) || 'Do not invent warranty exclusions or unverified replacement turnaround times. Contact Spec Pro Support when confirmation is needed.', db) + ' (' + T.escapeHTML(db.brand.supportContact) + ')</p>' +
      '</div>' +
      renderModuleFooterNav(ctx, 'module-warranty');
  }

  function renderModuleDosDonts(ctx) {
    const d = ctx.db.dosAndDonts;
    return renderModuleHeader(ctx, 'Module 10 of 13', "Do's and Don'ts", 'Essential accuracy and customer-trust standards at the retail counter.', 'module-dos-donts') +
      '<div class="grid-2">' +
      '<div class="card" style="border-top:4px solid var(--success);">' +
      '<h3 style="margin-top:0;color:var(--success);">✓ DO (Recommended Practices)</h3>' +
      '<ul style="padding-left:1.2rem;margin:0;">' +
      (d.dos || []).map(function (item) { return '<li style="margin-bottom:0.55rem;">' + T.formatResolved(item, ctx.db) + '</li>'; }).join('') +
      '</ul>' +
      '</div>' +
      '<div class="card" style="border-top:4px solid var(--danger);">' +
      '<h3 style="margin-top:0;color:var(--danger);">✕ DON\'T (Strictly Avoid)</h3>' +
      '<ul style="padding-left:1.2rem;margin:0;">' +
      (d.donts || []).map(function (item) { return '<li style="margin-bottom:0.55rem;">' + T.formatResolved(item, ctx.db) + '</li>'; }).join('') +
      '</ul>' +
      '</div>' +
      '</div>' +
      renderModuleFooterNav(ctx, 'module-dos-donts');
  }

  function renderModuleRoleplay(ctx) {
    const db = ctx.db;
    const scenarios = db.roleplays || [];
    const answers = ctx.progress.roleplayAnswers || {};

    return renderModuleHeader(ctx, 'Module 11 of 13', 'Sales Practice and Roleplay', 'Practice realistic customer conversations and compare your response against the ideal answer.', 'module-roleplay') +
      scenarios.map(function (rp) {
        const chosen = answers[rp.id];
        const revealed = chosen !== undefined;
        return '<article class="card mb-2" data-rp-id="' + T.escapeHTML(rp.id) + '">' +
          '<h3 style="margin-top:0;">' + T.escapeHTML(rp.title) + '</h3>' +
          '<div class="callout"><strong>Customer says:</strong> ' + T.formatResolved(rp.customerStatement, db) + '</div>' +
          '<div class="small muted mb-1">Choose the best response or draft your own before checking:</div>' +
          (rp.options || []).map(function (opt, idx) {
            let cls = 'quiz-option js-rp-option';
            if (revealed) {
              if (idx === rp.bestOptionIndex) cls += ' correct';
              else if (idx === chosen) cls += ' wrong';
            }
            return '<button type="button" class="' + cls + '" data-rp-id="' + T.escapeHTML(rp.id) + '" data-opt-idx="' + idx + '">' +
              '<span class="quiz-letter">' + String.fromCharCode(65 + idx) + '</span>' +
              '<span>' + T.formatResolved(opt, db) + '</span>' +
              '</button>';
          }).join('') +
          '<div class="mt-1"><textarea class="form-control js-rp-draft" data-rp-id="' + T.escapeHTML(rp.id) + '" placeholder="Optional: type how you would say this in your own words..."></textarea></div>' +
          '<div class="mt-1 flex gap-1"><button type="button" class="btn btn-secondary btn-sm js-rp-reveal" data-rp-id="' + T.escapeHTML(rp.id) + '">' + (revealed ? 'Hide Ideal Answer' : 'Reveal Ideal Answer') + '</button></div>' +
          '<div class="rp-feedback mt-2" ' + (revealed ? '' : 'hidden') + '>' +
          '<div class="callout callout-success"><strong>Ideal Answer:</strong> ' + T.formatResolved(rp.idealAnswer, db) + '</div>' +
          '<p style="margin:0.4rem 0;"><strong>Why this works:</strong> ' + T.formatResolved(rp.explanation, db) + '</p>' +
          '<p class="small muted" style="margin:0;"><strong>Sales Tip:</strong> ' + T.formatResolved(rp.salesTip, db) + '</p>' +
          '</div>' +
          '</article>';
      }).join('') +
      renderModuleFooterNav(ctx, 'module-roleplay');
  }

  // -------------------- 12. QUIZ ENGINE (Full + Daily 5) --------------------
  function renderQuizUI(ctx, isDaily) {
    const db = ctx.db;
    const qs = ctx.quizSession;
    const title = isDaily ? 'Daily 5-Question Knowledge Test' : 'Product Knowledge Quiz';
    const route = isDaily ? 'daily-test' : 'module-quiz';
    const passing = Number((db.quizConfig && db.quizConfig.passingPercentage) || 80);

    if (!qs || qs.mode !== (isDaily ? 'daily' : 'full')) {
      const bankCount = (db.quizQuestions || []).length;
      const targetCount = isDaily ? Math.min(5, bankCount) : Math.min(Number(db.quizConfig.questionsPerTest || 25), bankCount);
      return (isDaily ? '' : renderModuleHeader(ctx, 'Module 12 of 13', title, 'Test your verified Spec Pro product and sales knowledge.', route)) +
        (isDaily ? '<div class="page-header"><div><div class="page-eyebrow">Quick Practice</div><h1 class="page-title">' + title + '</h1><p class="page-subtitle">5 randomized questions from the verified question bank.</p></div></div>' : '') +
        '<div class="card">' +
        '<h3 style="margin-top:0;">Ready to begin?</h3>' +
        '<p>Questions in this test: <strong>' + targetCount + '</strong> (from ' + bankCount + ' verified bank questions) · Passing score: <strong>' + passing + '%</strong> · Randomized order · Immediate explanations.</p>' +
        '<button type="button" class="btn btn-primary btn-lg js-start-quiz" data-daily="' + (isDaily ? '1' : '0') + '">Start ' + (isDaily ? 'Daily 5-Question Test' : 'Knowledge Quiz') + '</button>' +
        renderQuizHistory(ctx.progress) +
        '</div>' +
        (isDaily ? '' : renderModuleFooterNav(ctx, 'module-quiz'));
    }

    if (qs.finished) {
      const total = qs.questions.length;
      const pct = total ? Math.round((qs.score / total) * 100) : 0;
      const passed = pct >= passing;
      return '<div class="page-header"><div><div class="page-eyebrow">Quiz Results</div><h1 class="page-title">' + title + '</h1></div></div>' +
        '<div class="card mb-2">' +
        '<div class="flex items-center justify-between flex-wrap gap-2">' +
        '<div>' +
        '<span class="badge ' + (passed ? 'badge-success' : 'badge-danger') + '">' + (passed ? 'PASSED' : 'NEEDS REVIEW') + '</span>' +
        '<h2 style="margin:0.5rem 0;">Score: ' + qs.score + ' / ' + total + ' (' + pct + '%)</h2>' +
        '<p class="muted" style="margin:0;">Passing requirement: ' + passing + '%</p>' +
        '</div>' +
        '<button type="button" class="btn btn-primary js-start-quiz" data-daily="' + (isDaily ? '1' : '0') + '">Retake Quiz</button>' +
        '</div>' +
        '</div>' +
        renderQuizHistory(ctx.progress) +
        (isDaily ? '' : renderModuleFooterNav(ctx, 'module-quiz'));
    }

    const q = qs.questions[qs.currentIndex];
    const answered = qs.selectedIndex !== null;

    return '<div class="page-header"><div><div class="page-eyebrow">Question ' + (qs.currentIndex + 1) + ' of ' + qs.questions.length + '</div><h1 class="page-title">' + title + '</h1></div>' +
      '<span class="badge badge-blue">Score: ' + qs.score + '</span></div>' +
      '<div class="card">' +
      '<div class="flex gap-1 mb-1"><span class="badge badge-neutral">' + T.escapeHTML(q.category || 'General') + '</span><span class="badge badge-blue">' + T.escapeHTML(q.difficulty || 'Easy') + '</span></div>' +
      '<h3 style="margin:0.35rem 0 1rem;">' + T.formatResolved(q.question, db) + '</h3>' +
      (q.options || []).map(function (opt, idx) {
        let cls = 'quiz-option js-quiz-answer';
        if (answered) {
          if (idx === q.correctIndex) cls += ' correct';
          else if (idx === qs.selectedIndex) cls += ' wrong';
        }
        return '<button type="button" class="' + cls + '" data-idx="' + idx + '" ' + (answered ? 'disabled' : '') + '>' +
          '<span class="quiz-letter">' + String.fromCharCode(65 + idx) + '</span>' +
          '<span>' + T.formatResolved(opt, db) + '</span>' +
          '</button>';
      }).join('') +
      (answered
        ? '<div class="callout ' + (qs.selectedIndex === q.correctIndex ? 'callout-success' : 'callout-warning') + ' mt-2">' +
          '<div class="callout-title">' + (qs.selectedIndex === q.correctIndex ? '✓ Correct!' : '✕ Not quite') + '</div>' +
          '<div>' + T.formatResolved(q.explanation, db) + '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-primary mt-1" id="btn-quiz-next">' + (qs.currentIndex + 1 < qs.questions.length ? 'Next Question →' : 'See Final Results') + '</button>'
        : '') +
      '</div>';
  }

  function renderQuizHistory(progress) {
    const hist = (progress.quizHistory || []).slice(-5).reverse();
    if (!hist.length) return '';
    return '<div class="mt-3"><h4 style="margin:0 0 0.5rem;">Recent Attempts</h4>' +
      '<div class="table-wrap"><table><thead><tr><th>Date</th><th>Test</th><th>Score</th><th>Result</th></tr></thead><tbody>' +
      hist.map(function (h) {
        return '<tr><td>' + new Date(h.date).toLocaleString() + '</td><td>' + T.escapeHTML(h.mode) + '</td><td>' + h.score + '/' + h.total + ' (' + h.pct + '%)</td><td><span class="badge ' + (h.passed ? 'badge-success' : 'badge-danger') + '">' + (h.passed ? 'PASS' : 'FAIL') + '</span></td></tr>';
      }).join('') +
      '</tbody></table></div></div>';
  }

  // -------------------- 13. QUICK REFERENCE GUIDE --------------------
  function renderModuleQuickRef(ctx) {
    const db = ctx.db;
    const activeCount = T.getActiveModels(db).length;
    const specMap = T.getSpecMap(db);
    const pitchResolved = T.resolveTokens(db.quickRef.pitch20Sec, db);

    const meta13 = (db.moduleMeta && db.moduleMeta['module-quickref']) || {};
    const keyFeatures = (db.quickRef && db.quickRef.keyFeatures) || [];

    return '<div class="page-header">' +
      '<div>' +
      '<div class="page-eyebrow">' + T.formatResolved(meta13.eyebrow || 'Module 13 of 13 · One-Screen Cheat Sheet', db) + '</div>' +
      '<h1 class="page-title">' + T.formatResolved(meta13.title || 'Spec Pro Quick Reference Guide', db) + '</h1>' +
      (meta13.subtitle ? '<p class="page-subtitle">' + T.formatResolved(meta13.subtitle, db) + '</p>' : '') +
      '</div>' +
      '<div class="flex gap-1 no-print flex-wrap">' +
      (ctx.adminUnlocked ? '<button type="button" class="btn btn-secondary btn-sm" data-route="admin-content">✎ Edit Module in Admin</button>' : '') +
      '<button type="button" class="btn btn-primary btn-sm js-copy-text" data-copy="' + T.escapeHTML(pitchResolved) + '">Copy 20-Sec Pitch</button>' +
      '<button type="button" class="btn btn-secondary btn-sm js-print-page">Print / Save PDF</button>' +
      '</div>' +
      '</div>' +
      '<div class="card mb-2">' +
      '<h3 style="margin-top:0;">What is Spec Pro?</h3>' +
      '<p>' + T.formatResolved(db.quickRef.whatIsSpecPro, db) + '</p>' +
      '<div class="grid-2">' +
      '<div class="feature-subbox">' +
      '<div class="feature-subbox-label">Key Verified Features</div>' +
      '<ul style="margin:0.25rem 0 0;padding-left:1.15rem;">' +
      keyFeatures.map(function (kf) { return '<li>' + T.formatResolved(kf, db) + '</li>'; }).join('') +
      '</ul>' +
      '</div>' +
      '<div>' +
      '<div class="feature-subbox mb-1"><div class="feature-subbox-label">Warranty</div>' +
      'Technical components: <strong>' + T.escapeHTML(db.warranty.technicalWarranty) + '</strong><br>' +
      'Frame: <strong>' + T.escapeHTML(db.warranty.frameWarranty) + '</strong>' +
      '</div>' +
      '<div class="feature-subbox mb-1"><div class="feature-subbox-label">MRP Categories</div><strong>' + T.escapeHTML(T.getPricingList(db)) + '</strong></div>' +
      '<div class="feature-subbox"><div class="feature-subbox-label">20-Second Sales Pitch</div><div>' + T.escapeHTML(pitchResolved) + '</div></div>' +
      '</div>' +
      '</div>' +
      '</div>' +
      renderModuleFooterNav(ctx, 'module-quickref');
  }

  // -------------------- TOOLS: PITCH GENERATOR, GLOSSARY, BOOKMARKS, SEARCH --------------------
  function renderPitchGenerator(ctx) {
    const db = ctx.db;
    const profiles = db.customerProfiles || [];
    const features = db.features || [];
    const st = ctx.pitchGenState;

    const prof = profiles.find(function (p) { return p.id === st.profileId; }) || profiles[0];
    const feat = features.find(function (f) { return f.id === st.featureId; }) || features[0];
    const lang = st.lang || 'en';
    const activeCount = T.getActiveModels(db).length;

    let generated = '';
    if (lang === 'en') {
      generated = 'Hello Sir/Ma\'am! Looking for ' + (st.requirement || 'everyday convenience') + '? ' +
        'Spec Pro Smart Audio Glasses look like stylish everyday eyewear across ' + activeCount + ' prescription-ready models—without any camera. ' +
        (prof ? T.resolveTokens(prof.suggestedPitch.replace(/^"|"$/g, ''), db) + ' ' : '') +
        (feat ? 'Specifically, with ' + feat.name + ': ' + T.resolveTokens(feat.customerBenefit, db) + ' ' : '') +
        'Would you like to try a frame and experience a live call/music demo?';
    } else {
      generated = 'Namaste Sir/Ma\'am! Agar aapko ' + (st.requirement || 'everyday convenience') + ' chahiye, toh Spec Pro Smart Audio Glasses ek bahut accha option hain. ' +
        'Yeh ' + activeCount + ' stylish prescription-ready models mein aate hain aur audio-only hain (bina camera ke). ' +
        'Inmein aapko hands-free calling, music, Siri/Google Assistant, ' + T.resolveTokens('{{specs.battery_backup}}', db) + ' battery backup aur fast magnetic charging milti hai. ' +
        'Kya aap abhi ek frame pehen kar live call aur music demo dekhna chahenge?';
    }

    return '<div class="page-header"><div><div class="page-eyebrow">Interactive Sales Tool</div><h1 class="page-title">Sales Pitch Generator</h1><p class="page-subtitle">Assembles verified Spec Pro talking points based on customer type, need, feature, and language.</p></div></div>' +
      '<div class="grid-2">' +
      '<div class="card">' +
      '<div class="form-group"><label class="form-label">Customer Type</label><select id="pg-profile" class="form-control">' +
      profiles.map(function (p) { return '<option value="' + p.id + '" ' + (prof && prof.id === p.id ? 'selected' : '') + '>' + T.escapeHTML(p.type) + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="form-group"><label class="form-label">Main Customer Requirement</label><select id="pg-req" class="form-control">' +
      ['Hands-free phone calls', 'Music on the go', 'Prescription power smart glasses', 'Stylish everyday gift', 'Voice assistant convenience'].map(function (r) {
        return '<option value="' + r + '" ' + (st.requirement === r ? 'selected' : '') + '>' + r + '</option>';
      }).join('') +
      '</select></div>' +
      '<div class="form-group"><label class="form-label">Highlight Feature</label><select id="pg-feature" class="form-control">' +
      features.map(function (f) { return '<option value="' + f.id + '" ' + (feat && feat.id === f.id ? 'selected' : '') + '>' + T.escapeHTML(f.name) + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="form-group"><label class="form-label">Language</label><div class="seg-tabs">' +
      '<button type="button" class="seg-tab ' + (lang === 'en' ? 'active' : '') + ' js-pg-lang" data-lang="en">English</button>' +
      '<button type="button" class="seg-tab ' + (lang === 'hi' ? 'active' : '') + ' js-pg-lang" data-lang="hi">Hindi (Hinglish)</button>' +
      '</div></div>' +
      '</div>' +
      '<div class="card">' +
      '<h3 style="margin-top:0;">Generated Verified Pitch</h3>' +
      '<div class="callout">' + T.escapeHTML(generated) + '</div>' +
      '<button type="button" class="btn btn-primary js-copy-text" data-copy="' + T.escapeHTML(generated) + '">Copy Pitch</button>' +
      '</div>' +
      '</div>';
  }

  function renderGlossary(ctx) {
    const terms = ctx.db.glossary || [];
    return '<div class="page-header"><div><div class="page-eyebrow">Terminology</div><h1 class="page-title">Spec Pro Eyewear &amp; Tech Glossary</h1><p class="page-subtitle">Simple, accurate definitions for retail staff and customers.</p></div></div>' +
      '<div class="grid-2">' +
      terms.map(function (g) {
        return '<div class="card"><h3 style="margin-top:0;color:var(--accent);">' + T.escapeHTML(g.term) + '</h3><p style="margin:0;">' + T.formatResolved(g.definition, ctx.db) + '</p></div>';
      }).join('') +
      '</div>';
  }

  function renderBookmarks(ctx) {
    const list = ctx.progress.bookmarks || [];
    return '<div class="page-header"><div><div class="page-eyebrow">Personal Library</div><h1 class="page-title">My Bookmarks (' + list.length + ')</h1><p class="page-subtitle">Quick access to your saved models, features, objections, FAQs, and scripts.</p></div></div>' +
      (list.length
        ? '<div class="grid-2">' + list.map(function (b) {
            return '<div class="card flex justify-between items-center gap-1">' +
              '<div><span class="badge badge-blue">' + T.escapeHTML(b.type) + '</span><div style="font-weight:700;margin-top:0.3rem;">' + T.escapeHTML(b.title) + '</div></div>' +
              '<div class="flex gap-1">' +
              '<button type="button" class="btn btn-primary btn-sm" data-route="' + T.escapeHTML(b.route) + '">Open</button>' +
              '<button type="button" class="btn btn-danger btn-sm js-remove-bookmark" data-btype="' + T.escapeHTML(b.type) + '" data-bid="' + T.escapeHTML(b.id) + '">Remove</button>' +
              '</div></div>';
          }).join('') + '</div>'
        : '<div class="card"><p class="muted" style="margin:0;">No bookmarks saved yet. Click <strong>☆ Bookmark</strong> on any model, feature, objection, FAQ, or script to save it here.</p></div>');
  }

  function renderGlobalSearchResults(ctx, query) {
    const q = query.trim().toLowerCase();
    const db = ctx.db;
    const results = [];

    (db.models || []).forEach(function (m) {
      if (((m.name || '') + ' ' + (m.sku || '') + ' ' + (m.description || '')).toLowerCase().indexOf(q) !== -1) {
        results.push({ type: 'Model', title: m.name + ' (' + m.sku + ')', snippet: m.priceCategory || m.status, route: 'catalogue', modelId: m.id });
      }
    });
    (db.specs || []).forEach(function (s) {
      const val = T.resolveTokens(s.value, db);
      if ((s.label + ' ' + val).toLowerCase().indexOf(q) !== -1) {
        results.push({ type: 'Specification', title: s.label, snippet: val, route: 'module-specs' });
      }
    });
    (db.features || []).forEach(function (f) {
      if ((f.name + ' ' + f.whatIsIt + ' ' + f.customerBenefit).toLowerCase().indexOf(q) !== -1) {
        results.push({ type: 'Feature', title: f.name, snippet: T.resolveTokens(f.whatIsIt, db), route: 'module-features' });
      }
    });
    (db.objections || []).forEach(function (o) {
      if ((o.question + ' ' + o.response + ' ' + (o.responseHi || '')).toLowerCase().indexOf(q) !== -1) {
        results.push({ type: 'Objection', title: o.question, snippet: T.resolveTokens(o.response, db), route: 'module-objections' });
      }
    });
    (db.faqs || []).forEach(function (f) {
      if ((f.question + ' ' + f.answer).toLowerCase().indexOf(q) !== -1) {
        results.push({ type: 'FAQ', title: T.resolveTokens(f.question, db), snippet: T.resolveTokens(f.answer, db), route: 'module-faq' });
      }
    });
    (db.salesScripts || []).forEach(function (s) {
      if ((s.title + ' ' + s.english + ' ' + s.hindi).toLowerCase().indexOf(q) !== -1) {
        results.push({ type: 'Sales Script', title: s.title, snippet: T.resolveTokens(s.english, db), route: 'module-sell' });
      }
    });
    if (('warranty 12 months 24 months temple support 5%').indexOf(q) !== -1) {
      results.push({ type: 'Warranty', title: 'Warranty & Temple Support System', snippet: '12m Technical / 24m Frame / 5% Retailer Spare Temple Support', route: 'module-warranty' });
    }
    (db.navigation || []).filter(function (n) { return n.group === 'modules'; }).forEach(function (n) {
      if (n.label.toLowerCase().indexOf(q) !== -1) {
        results.push({ type: 'Module', title: n.label, snippet: 'Training Academy Module', route: n.route });
      }
    });

    return '<div class="page-header">' +
      '<div><div class="page-eyebrow">Global Search</div><h1 class="page-title">Results for "' + T.escapeHTML(query) + '" (' + results.length + ')</h1></div>' +
      '<button type="button" class="btn btn-secondary btn-sm" id="btn-close-global-search">Close Search</button>' +
      '</div>' +
      (results.length
        ? '<div class="grid-2">' + results.slice(0, 40).map(function (r) {
            return '<div class="card card-hover" style="cursor:pointer" data-route="' + T.escapeHTML(r.route) + '" ' + (r.modelId ? 'data-open-model="' + T.escapeHTML(r.modelId) + '"' : '') + '>' +
              '<span class="badge badge-blue">' + T.escapeHTML(r.type) + '</span>' +
              '<h4 style="margin:0.35rem 0;">' + T.escapeHTML(r.title) + '</h4>' +
              '<p class="small muted" style="margin:0;">' + T.escapeHTML((r.snippet || '').slice(0, 140)) + '</p>' +
              '</div>';
          }).join('') + '</div>'
        : '<div class="card"><p class="muted" style="margin:0;">No matches found. Try searching for "battery", "IPX5", "camera", "prescription", "SP-01", or "warranty".</p></div>');
  }

  global.SpecProPublicViews = {
    renderRoute: function (route, ctx) {
      switch (route) {
        case 'home': return renderHome(ctx);
        case 'catalogue': return renderCatalogue(ctx);
        case 'module-intro': return renderModuleIntro(ctx);
        case 'module-specs': return renderModuleSpecs(ctx);
        case 'module-features': return renderModuleFeatures(ctx);
        case 'module-demo': return renderModuleDemo(ctx);
        case 'module-sell': return renderModuleSell(ctx);
        case 'module-customers': return renderModuleCustomers(ctx);
        case 'module-objections': return renderModuleObjections(ctx);
        case 'module-faq': return renderModuleFAQ(ctx);
        case 'module-warranty': return renderModuleWarranty(ctx);
        case 'module-dos-donts': return renderModuleDosDonts(ctx);
        case 'module-roleplay': return renderModuleRoleplay(ctx);
        case 'module-quiz': return renderQuizUI(ctx, false);
        case 'daily-test': return renderQuizUI(ctx, true);
        case 'module-quickref': return renderModuleQuickRef(ctx);
        case 'pitch-gen': return renderPitchGenerator(ctx);
        case 'glossary': return renderGlossary(ctx);
        case 'bookmarks': return renderBookmarks(ctx);
        default: return renderHome(ctx);
      }
    },
    renderGlobalSearchResults: renderGlobalSearchResults,
    openProductDetailModal: openProductDetailModal
  };
})(window);

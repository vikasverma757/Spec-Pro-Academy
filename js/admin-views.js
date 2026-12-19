/**
 * SPEC PRO – Complete Admin Management Portal (15 Sections)
 */
(function (global) {
  'use strict';

  const T = global.SpecProTemplates;
  const UI = global.SpecProUI;

  const ADMIN_NAV = [
    { id: 'admin-dashboard', label: '1. Dashboard' },
    { id: 'admin-modules', label: '2. All 13 Training Modules' },
    { id: 'admin-content', label: '3. Website Content Manager' },
    { id: 'admin-catalogue', label: '4. Product Catalogue Manager' },
    { id: 'admin-specs', label: '5. Specifications Manager (M2)' },
    { id: 'admin-features', label: '6. Product Features Manager (M3)' },
    { id: 'admin-demo', label: '7. Demonstration Guide (M4)' },
    { id: 'admin-scripts', label: '8. Sales Stages & Scripts (M5)' },
    { id: 'admin-customers', label: '9. Customer Profiles (M6)' },
    { id: 'admin-objections', label: '10. Objection Manager (M7)' },
    { id: 'admin-faq', label: '11. FAQ Manager (M8)' },
    { id: 'admin-warranty', label: '12. Warranty & Support (M9)' },
    { id: 'admin-roleplay', label: '13. Roleplay Manager (M11)' },
    { id: 'admin-quiz', label: '14. Quiz Manager (M12)' },
    { id: 'admin-nav', label: '15. Header, Nav & Homepage' },
    { id: 'admin-backup', label: '16. Backup & Restore' },
    { id: 'admin-settings', label: '17. Settings & Security' }
  ];

  const MODULE_EDITOR_ROUTES = [
    { moduleRoute: 'module-intro', adminRoute: 'admin-content', contentLabel: 'Edit Intro & Comparison Table' },
    { moduleRoute: 'module-specs', adminRoute: 'admin-specs', contentLabel: 'Edit Specs & Pricing' },
    { moduleRoute: 'module-features', adminRoute: 'admin-features', contentLabel: 'Edit Product Features' },
    { moduleRoute: 'module-demo', adminRoute: 'admin-demo', contentLabel: 'Edit Demo Steps' },
    { moduleRoute: 'module-sell', adminRoute: 'admin-scripts', contentLabel: 'Edit Sales Stages & Scripts' },
    { moduleRoute: 'module-customers', adminRoute: 'admin-customers', contentLabel: 'Edit Customer Profiles' },
    { moduleRoute: 'module-objections', adminRoute: 'admin-objections', contentLabel: 'Edit Objections' },
    { moduleRoute: 'module-faq', adminRoute: 'admin-faq', contentLabel: 'Edit FAQs' },
    { moduleRoute: 'module-warranty', adminRoute: 'admin-warranty', contentLabel: 'Edit Warranty & Temple Support' },
    { moduleRoute: 'module-dos-donts', adminRoute: 'admin-content', contentLabel: "Edit Do's & Don'ts" },
    { moduleRoute: 'module-roleplay', adminRoute: 'admin-roleplay', contentLabel: 'Edit Roleplay Scenarios' },
    { moduleRoute: 'module-quiz', adminRoute: 'admin-quiz', contentLabel: 'Edit Quiz Bank & Settings' },
    { moduleRoute: 'module-quickref', adminRoute: 'admin-content', contentLabel: 'Edit Quick Reference Guide' }
  ];

  function uid(prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  }

  function renderAdminDashboard(ctx) {
    const db = ctx.db;
    const activeModels = T.getActiveModels(db).length;
    const totalModels = (db.models || []).length;
    const modulesCount = (db.navigation || []).filter(function (n) { return n.group === 'modules'; }).length;

    return '<div class="page-header">' +
      '<div><div class="page-eyebrow">Administration Portal</div><h1 class="page-title">Spec Pro Admin Dashboard</h1>' +
      '<p class="page-subtitle">Manage every model, specification, feature, objection, FAQ, script, quiz, and page without editing code.</p></div>' +
      '<span class="badge badge-blue">' + T.escapeHTML(global.SpecProDB.getStorageMode()) + '</span>' +
      '</div>' +

      '<div class="callout callout-warning">' +
      '<div class="callout-title">Saving Changes Across Browsers (Edge, Chrome &amp; GitHub)</div>' +
      '<div class="small">Edits save locally in this browser. To save all settings, models, and edits directly into your project folder so <strong>Chrome, Edge, and GitHub</strong> all load the exact same data, click <strong>Save Changes to Folder (default-data.js)</strong> and replace <code>js/default-data.js</code>.</div>' +
      '</div>' +

      '<div class="grid-4 mb-3">' +
      '<div class="kpi-card"><div class="kpi-val">' + activeModels + '</div><div class="kpi-label">Active Models (' + totalModels + ' total)</div></div>' +
      '<div class="kpi-card"><div class="kpi-val">' + (db.features || []).length + '</div><div class="kpi-label">Product Features</div></div>' +
      '<div class="kpi-card"><div class="kpi-val">' + (db.objections || []).length + '</div><div class="kpi-label">Customer Objections</div></div>' +
      '<div class="kpi-card"><div class="kpi-val">' + (db.faqs || []).length + '</div><div class="kpi-label">FAQs</div></div>' +
      '<div class="kpi-card"><div class="kpi-val">' + (db.salesScripts || []).length + '</div><div class="kpi-label">Sales Scripts</div></div>' +
      '<div class="kpi-card"><div class="kpi-val">' + (db.quizQuestions || []).length + '</div><div class="kpi-label">Quiz Questions</div></div>' +
      '<div class="kpi-card"><div class="kpi-val">' + modulesCount + '</div><div class="kpi-label">Training Modules</div></div>' +
      '<div class="kpi-card"><div class="kpi-val">' + (db.roleplays || []).length + '</div><div class="kpi-label">Roleplay Scenarios</div></div>' +
      '</div>' +

      '<div class="card">' +
      '<h3 style="margin-top:0;">Quick Management Actions</h3>' +
      '<div class="flex gap-1 flex-wrap">' +
      '<button type="button" class="btn btn-primary js-save-folder-file">Save Changes to Folder (default-data.js)</button>' +
      '<button type="button" class="btn btn-secondary" data-route="admin-modules">Manage All 13 Training Modules</button>' +
      '<button type="button" class="btn btn-secondary" data-route="admin-catalogue">+ Manage Product Catalogue</button>' +
      '<button type="button" class="btn btn-secondary" data-route="admin-demo">Edit Module 4 (Product Demo)</button>' +
      '<button type="button" class="btn btn-secondary" data-route="admin-specs">Edit Central Specifications</button>' +
      '<button type="button" class="btn btn-secondary" data-route="admin-content">Edit Website Content</button>' +
      '<button type="button" class="btn btn-secondary" data-route="admin-objections">Manage Objections</button>' +
      '<button type="button" class="btn btn-secondary" data-route="admin-quiz">Manage Quiz Bank</button>' +
      '<button type="button" class="btn btn-secondary" data-route="admin-backup">Export JSON Backup</button>' +
      '</div>' +
      '</div>';
  }

  // -------------------- ALL 13 TRAINING MODULES HUB --------------------
  function renderAdminModules(ctx) {
    const db = ctx.db;
    return '<div class="page-header">' +
      '<div><div class="page-eyebrow">Curriculum Control</div><h1 class="page-title">All 13 Training Modules Manager</h1>' +
      '<p class="page-subtitle">Every single training module (1 to 13) is editable here: edit its heading/subtitle or open its full content editor.</p></div>' +
      '</div>' +
      '<div class="grid-2">' +
      MODULE_EDITOR_ROUTES.map(function (entry, idx) {
        const meta = (db.moduleMeta && db.moduleMeta[entry.moduleRoute]) || {};
        return '<div class="card">' +
          '<div class="flex justify-between items-center mb-1">' +
          '<span class="badge badge-blue">Module ' + (idx + 1) + ' of 13</span>' +
          '<button type="button" class="btn btn-ghost btn-sm" data-route="' + entry.moduleRoute + '">Preview →</button>' +
          '</div>' +
          '<h3 style="margin:0.25rem 0;">' + T.formatResolved(meta.title || entry.moduleRoute, db) + '</h3>' +
          '<p class="small muted">' + T.formatResolved(meta.subtitle || '', db) + '</p>' +
          '<div class="flex gap-1 flex-wrap mt-2">' +
          '<button type="button" class="btn btn-secondary btn-sm js-edit-mod-meta" data-mroute="' + entry.moduleRoute + '">Edit Title &amp; Subtitle</button>' +
          '<button type="button" class="btn btn-primary btn-sm" data-route="' + entry.adminRoute + '">' + T.escapeHTML(entry.contentLabel) + '</button>' +
          '</div>' +
          '</div>';
      }).join('') +
      '</div>';
  }

  // -------------------- MODULE 4: PRODUCT DEMONSTRATION GUIDE MANAGER --------------------
  function renderAdminDemo(ctx) {
    const db = ctx.db;
    const steps = (db.demoSteps || []).slice().sort(function (a, b) { return a.stepNumber - b.stepNumber; });
    return '<div class="page-header">' +
      '<div><div class="page-eyebrow">Module 4 Editor</div><h1 class="page-title">Product Demonstration Guide Manager (' + steps.length + ' Steps)</h1>' +
      '<p class="page-subtitle">Add, edit, delete, and reorder the interactive demonstration checklist steps shown in Module 4.</p></div>' +
      '<div class="flex gap-1 flex-wrap">' +
      '<button type="button" class="btn btn-secondary btn-sm js-edit-mod-meta" data-mroute="module-demo">Edit Module Heading</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-route="module-demo">Preview Module 4</button>' +
      '<button type="button" class="btn btn-primary" id="btn-add-demo-step">+ Add Demo Step</button>' +
      '</div>' +
      '</div>' +
      steps.map(function (st, i) {
        return '<div class="card mb-2 flex justify-between items-start gap-2 flex-wrap">' +
          '<div style="flex:1;min-width:260px;">' +
          '<span class="badge badge-blue">STEP ' + st.stepNumber + '</span>' +
          '<h3 style="margin:0.35rem 0 0.25rem;">' + T.escapeHTML(st.title) + '</h3>' +
          '<div class="small muted">' + T.formatResolved(st.instruction, db) + '</div>' +
          '</div>' +
          '<div class="flex gap-1">' +
          (i > 0 ? '<button type="button" class="btn btn-ghost btn-sm js-move-demo-step" data-i="' + i + '" data-dir="-1">↑</button>' : '') +
          (i < steps.length - 1 ? '<button type="button" class="btn btn-ghost btn-sm js-move-demo-step" data-i="' + i + '" data-dir="1">↓</button>' : '') +
          '<button type="button" class="btn btn-secondary btn-sm js-edit-demo-step" data-idx="' + i + '">Edit</button>' +
          '<button type="button" class="btn btn-danger btn-sm js-del-demo-step" data-idx="' + i + '">Delete</button>' +
          '</div>' +
          '</div>';
      }).join('');
  }

  // -------------------- WEBSITE CONTENT MANAGER (M1, M10, M13, Glossary) --------------------
  function renderAdminContent(ctx) {
    const db = ctx.db;
    const comp = db.comparisonTable || { title: '', specProHeader: '', competitorHeader: '', rows: [] };
    return '<div class="page-header">' +
      '<div><div class="page-eyebrow">Content Editor</div><h1 class="page-title">Website Content Manager</h1>' +
      '<p class="page-subtitle">Edit Homepage, Module 1 (Introduction &amp; Comparison Table), Module 10 (Do\'s &amp; Don\'ts), Module 13 (Quick Reference), and Glossary. Supports tokens like <code>{{activeModelCount}}</code>, <code>{{specs.battery_backup}}</code>, <code>{{pricingList}}</code>.</p></div>' +
      '<div class="flex gap-1 flex-wrap">' +
      '<button type="button" class="btn btn-secondary btn-sm js-edit-mod-meta" data-mroute="module-intro">Edit M1 Heading</button>' +
      '<button type="button" class="btn btn-secondary btn-sm js-edit-mod-meta" data-mroute="module-dos-donts">Edit M10 Heading</button>' +
      '<button type="button" class="btn btn-secondary btn-sm js-edit-mod-meta" data-mroute="module-quickref">Edit M13 Heading</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-route="admin-nav">Edit Top Header</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" id="btn-preview-home-content">Preview Homepage</button>' +
      '</div>' +
      '</div>' +

      '<form id="form-admin-content" class="card mb-3">' +
      '<h3 style="margin-top:0;">Homepage, Brand Intro (Module 1), Do\'s &amp; Don\'ts (Module 10) &amp; Quick Ref (Module 13)</h3>' +
      '<div class="form-grid">' +
      '<div class="form-group"><label class="form-label">Homepage Heading</label><input name="hp_heading" class="form-control" value="' + T.escapeHTML(db.homepage.heading) + '" required /></div>' +
      '<div class="form-group"><label class="form-label">Homepage Subtitle</label><input name="hp_subtitle" class="form-control" value="' + T.escapeHTML(db.homepage.subtitle) + '" required /></div>' +
      '<div class="form-group full"><label class="form-label">Supporting Text</label><textarea name="hp_supporting" class="form-control">' + T.escapeHTML(db.homepage.supportingText) + '</textarea></div>' +
      '<div class="form-group"><label class="form-label">Brand Name</label><input name="brand_name" class="form-control" value="' + T.escapeHTML(db.brand.name) + '" /></div>' +
      '<div class="form-group"><label class="form-label">Product Category</label><input name="brand_cat" class="form-control" value="' + T.escapeHTML(db.brand.category) + '" /></div>' +
      '<div class="form-group"><label class="form-label">Market Presence</label><input name="brand_market" class="form-control" value="' + T.escapeHTML(db.brand.marketPresence) + '" /></div>' +
      '<div class="form-group"><label class="form-label">Brand Tagline</label><input name="hp_tagline" class="form-control" value="' + T.escapeHTML(db.homepage.tagline) + '" /></div>' +
      '<div class="form-group full"><label class="form-label">Brand Positioning</label><input name="brand_pos" class="form-control" value="' + T.escapeHTML(db.brand.positioning) + '" /></div>' +
      '<div class="form-group full"><label class="form-label">Core Brand Message (Module 1)</label><textarea name="brand_core" class="form-control">' + T.escapeHTML(db.brand.coreMessage) + '</textarea></div>' +
      '<div class="form-group full"><label class="form-label">Audio-Only Summary (Module 1)</label><textarea name="brand_summary" class="form-control">' + T.escapeHTML(db.brand.audioOnlySummary) + '</textarea></div>' +
      '<div class="form-group full"><label class="form-label">Credibility Note (Module 1)</label><textarea name="brand_credibility" class="form-control">' + T.escapeHTML(db.brand.credibilityNote || '') + '</textarea></div>' +
      '<div class="form-group full"><label class="form-label">Audio-Only Warning Notice</label><textarea name="brand_notice" class="form-control">' + T.escapeHTML(db.brand.audioOnlyNotice) + '</textarea></div>' +
      '<div class="form-group full"><label class="form-label">Quick Reference (Module 13): What is Spec Pro?</label><textarea name="qr_what" class="form-control">' + T.escapeHTML(db.quickRef.whatIsSpecPro) + '</textarea></div>' +
      '<div class="form-group full"><label class="form-label">Quick Reference (Module 13): Key Verified Features (one per line)</label><textarea name="qr_features" class="form-control" style="min-height:130px;">' + T.escapeHTML((db.quickRef.keyFeatures || []).join('\n')) + '</textarea></div>' +
      '<div class="form-group full"><label class="form-label">Quick Reference (Module 13): 20-Second Pitch</label><textarea name="qr_pitch" class="form-control">' + T.escapeHTML(db.quickRef.pitch20Sec) + '</textarea></div>' +
      '<div class="form-group"><label class="form-label">Module 10 DO\'s (one per line)</label><textarea name="dos" class="form-control" style="min-height:150px;">' + T.escapeHTML((db.dosAndDonts.dos || []).join('\n')) + '</textarea></div>' +
      '<div class="form-group"><label class="form-label">Module 10 DON\'Ts (one per line)</label><textarea name="donts" class="form-control" style="min-height:150px;">' + T.escapeHTML((db.dosAndDonts.donts || []).join('\n')) + '</textarea></div>' +
      '</div>' +
      '<div class="flex gap-1 mt-2"><button type="submit" class="btn btn-primary">Save Content Changes</button><button type="button" class="btn btn-secondary" id="btn-cancel-content">Cancel / Revert</button></div>' +
      '</form>' +

      '<div class="card mb-3">' +
      '<div class="flex justify-between items-center mb-2 flex-wrap gap-1"><h3 style="margin:0;">Module 1 Comparison Table (' + (comp.rows || []).length + ' rows)</h3>' +
      '<div class="flex gap-1"><button type="button" class="btn btn-secondary btn-sm" id="btn-edit-comp-headers">Edit Table Headers</button><button type="button" class="btn btn-primary btn-sm" id="btn-add-comp-row">+ Add Row</button></div></div>' +
      '<div class="table-wrap"><table><thead><tr><th>Aspect</th><th>' + T.escapeHTML(comp.specProHeader) + '</th><th>' + T.escapeHTML(comp.competitorHeader) + '</th><th>Actions</th></tr></thead><tbody>' +
      (comp.rows || []).map(function (r, i) {
        return '<tr><td><strong>' + T.escapeHTML(r.aspect) + '</strong></td><td class="small">' + T.formatResolved(r.specPro, db) + '</td><td class="small">' + T.formatResolved(r.competitor, db) + '</td>' +
          '<td><div class="flex gap-1"><button type="button" class="btn btn-secondary btn-sm js-edit-comp-row" data-idx="' + i + '">Edit</button><button type="button" class="btn btn-danger btn-sm js-del-comp-row" data-idx="' + i + '">Delete</button></div></td></tr>';
      }).join('') +
      '</tbody></table></div>' +
      '</div>' +

      '<div class="card">' +
      '<div class="flex justify-between items-center mb-2"><h3 style="margin:0;">Glossary Terms (' + (db.glossary || []).length + ')</h3><button type="button" class="btn btn-primary btn-sm" id="btn-add-glossary">+ Add Term</button></div>' +
      (db.glossary || []).map(function (g, i) {
        return '<div class="step-row justify-between"><div><strong>' + T.escapeHTML(g.term) + '</strong><div class="small muted">' + T.escapeHTML(g.definition) + '</div></div>' +
          '<div class="flex gap-1"><button type="button" class="btn btn-secondary btn-sm js-edit-glossary" data-idx="' + i + '">Edit</button><button type="button" class="btn btn-danger btn-sm js-del-glossary" data-idx="' + i + '">Delete</button></div></div>';
      }).join('') +
      '</div>';
  }

  // -------------------- 3. PRODUCT CATALOGUE MANAGER --------------------
  function renderAdminCatalogue(ctx) {
    const db = ctx.db;
    const models = db.models || [];
    const activeCount = T.getActiveModels(db).length;
    const q = (ctx.adminSearch || '').toLowerCase();
    const filtered = models.filter(function (m) {
      if (!q) return true;
      return ((m.name || '') + ' ' + (m.sku || '') + ' ' + (m.status || '')).toLowerCase().indexOf(q) !== -1;
    });

    return '<div class="page-header">' +
      '<div><div class="page-eyebrow">Catalogue Administration</div><h1 class="page-title">Product Catalogue Manager</h1>' +
      '<p class="page-subtitle"><strong>' + activeCount + '</strong> active models · <strong>' + models.length + '</strong> total records. Unlimited additions, editing, discontinuation, and multi-image uploads.</p></div>' +
      '<div class="flex gap-1 flex-wrap">' +
      '<button type="button" class="btn btn-secondary btn-sm js-print-page">Print Catalogue</button>' +
      '<button type="button" class="btn btn-primary" id="btn-admin-add-model">+ ADD NEW MODEL</button>' +
      '</div>' +
      '</div>' +

      '<div class="filter-bar no-print">' +
      '<input type="search" id="admin-cat-search" class="form-control" placeholder="Search by model name, SKU, or status..." value="' + T.escapeHTML(ctx.adminSearch || '') + '" />' +
      '</div>' +

      '<div class="table-wrap"><table>' +
      '<thead><tr><th>Image</th><th>Model &amp; SKU</th><th>MRP / Category</th><th>Colours &amp; Sizes</th><th>Status</th><th class="no-print">Actions</th></tr></thead>' +
      '<tbody>' +
      filtered.map(function (m) {
        return '<tr>' +
          '<td><img src="' + UI.getModelPrimaryImage(m) + '" alt="" style="width:68px;height:40px;object-fit:contain;background:var(--bg-surface-2);border-radius:6px;padding:2px;" /></td>' +
          '<td><strong>' + T.escapeHTML(m.name) + '</strong><br><span class="small muted">' + T.escapeHTML(m.sku) + ' · ' + T.escapeHTML(m.frameMaterial || 'Premium Acetate') + '</span></td>' +
          '<td>' + (m.mrp ? ('<strong>₹' + Number(m.mrp).toLocaleString('en-IN') + '</strong>') : '<span class="muted">Unassigned</span>') + '<br><span class="small muted">' + T.escapeHTML(m.priceCategory || '') + '</span></td>' +
          '<td class="small">' + T.escapeHTML((m.colours || []).map(function (c) { return c.name; }).join(', ')) + '<br><span class="muted">' + T.escapeHTML((m.sizes || []).join(', ')) + '</span></td>' +
          '<td>' + UI.statusBadgeHTML(m.status) + '</td>' +
          '<td class="no-print"><div class="flex gap-1 flex-wrap">' +
          '<button type="button" class="btn btn-secondary btn-sm js-admin-edit-model" data-id="' + T.escapeHTML(m.id) + '">Edit</button>' +
          (m.status !== 'Discontinued' ? '<button type="button" class="btn btn-ghost btn-sm js-admin-discontinue-model" data-id="' + T.escapeHTML(m.id) + '">Discontinue</button>' : '<button type="button" class="btn btn-ghost btn-sm js-admin-activate-model" data-id="' + T.escapeHTML(m.id) + '">Restore Active</button>') +
          '<button type="button" class="btn btn-danger btn-sm js-admin-del-model" data-id="' + T.escapeHTML(m.id) + '">Delete</button>' +
          '</div></td>' +
          '</tr>';
      }).join('') +
      '</tbody></table></div>';
  }

  function openModelEditorModal(ctx, existingId) {
    const isEdit = !!existingId;
    const existing = isEdit ? (ctx.db.models || []).find(function (m) { return m.id === existingId; }) : null;
    const model = existing ? JSON.parse(JSON.stringify(existing)) : {
      id: uid('model'),
      name: '',
      modelCode: '',
      sku: '',
      priceCategory: (ctx.db.pricingCategories[0] && ctx.db.pricingCategories[0].label) || '₹3,499',
      mrp: '',
      sellingPrice: '',
      dimensions: { lensWidth: '', bridgeWidth: '', templeLength: '', totalWidth: '', other: '' },
      colours: [{ name: 'Black', hex: '#111827', image: '' }],
      sizes: ['Standard Fit'],
      frameMaterial: 'Premium Acetate',
      category: 'Bluetooth Smart Audio Glasses',
      description: '',
      specialFeatures: 'Hands-free calling, music playback, volume controls, Spec Touch sensors, Siri / Google Assistant, IPX5 water resistance.',
      notes: '',
      status: 'Available',
      images: [],
      featured: false
    };

    const dims = model.dimensions || {};
    const bodyHTML = '<form id="model-editor-form">' +
      '<div class="form-grid">' +
      '<div class="form-group"><label class="form-label">Model Name *</label><input name="name" class="form-control" value="' + T.escapeHTML(model.name) + '" required placeholder="e.g. Spec Pro Urban Black" /></div>' +
      '<div class="form-group"><label class="form-label">SKU *</label><input name="sku" class="form-control" value="' + T.escapeHTML(model.sku) + '" required placeholder="e.g. SP-25" /></div>' +
      '<div class="form-group"><label class="form-label">Model Code</label><input name="modelCode" class="form-control" value="' + T.escapeHTML(model.modelCode) + '" placeholder="e.g. SP-25" /></div>' +
      '<div class="form-group"><label class="form-label">Status</label><select name="status" class="form-control">' +
      ['Available', 'New Arrival', 'Out of Stock', 'Discontinued'].map(function (s) {
        return '<option value="' + s + '" ' + (model.status === s ? 'selected' : '') + '>' + s + '</option>';
      }).join('') +
      '</select></div>' +
      '<div class="form-group"><label class="form-label">MRP (₹)</label><input type="number" name="mrp" class="form-control" value="' + T.escapeHTML(model.mrp || '') + '" placeholder="e.g. 3999" /></div>' +
      '<div class="form-group"><label class="form-label">Selling Price (optional ₹)</label><input type="number" name="sellingPrice" class="form-control" value="' + T.escapeHTML(model.sellingPrice || '') + '" /></div>' +
      '<div class="form-group"><label class="form-label">Pricing Category</label><input name="priceCategory" class="form-control" value="' + T.escapeHTML(model.priceCategory) + '" placeholder="e.g. ₹3,999" /></div>' +
      '<div class="form-group"><label class="form-label">Frame Material</label><input name="frameMaterial" class="form-control" value="' + T.escapeHTML(model.frameMaterial) + '" /></div>' +
      '<div class="form-group"><label class="form-label">Available Sizes (comma separated)</label><input name="sizes" class="form-control" value="' + T.escapeHTML((model.sizes || []).join(', ')) + '" placeholder="e.g. Medium, Large" /></div>' +
      '<div class="form-group"><label class="form-label">Product Category</label><input name="category" class="form-control" value="' + T.escapeHTML(model.category) + '" /></div>' +

      '<div class="form-group full"><strong>Dimensions (mm, optional)</strong><div class="grid-4 mt-1">' +
      '<input name="lensWidth" class="form-control" placeholder="Lens mm" value="' + T.escapeHTML(dims.lensWidth || '') + '" />' +
      '<input name="bridgeWidth" class="form-control" placeholder="Bridge mm" value="' + T.escapeHTML(dims.bridgeWidth || '') + '" />' +
      '<input name="templeLength" class="form-control" placeholder="Temple mm" value="' + T.escapeHTML(dims.templeLength || '') + '" />' +
      '<input name="totalWidth" class="form-control" placeholder="Total Width mm" value="' + T.escapeHTML(dims.totalWidth || '') + '" />' +
      '</div><input name="otherDim" class="form-control mt-1" placeholder="Other size details (optional)" value="' + T.escapeHTML(dims.other || '') + '" /></div>' +

      '<div class="form-group full"><label class="form-label">Product Description</label><textarea name="description" class="form-control">' + T.escapeHTML(model.description) + '</textarea></div>' +
      '<div class="form-group full"><label class="form-label">Special Features</label><textarea name="specialFeatures" class="form-control">' + T.escapeHTML(model.specialFeatures) + '</textarea></div>' +
      '<div class="form-group full"><label class="form-label">Model-Specific Notes</label><input name="notes" class="form-control" value="' + T.escapeHTML(model.notes || '') + '" /></div>' +

      '<div class="form-group full"><label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" name="featured" ' + (model.featured ? 'checked' : '') + ' /> Feature on Homepage</label></div>' +

      '<div class="form-group full">' +
      '<div class="flex justify-between items-center mb-1"><strong>Product Images (Upload multiple)</strong><input type="file" id="model-images-upload" accept="image/*" multiple /></div>' +
      '<div id="model-images-preview" class="gallery-thumbs"></div>' +
      '</div>' +

      '<div class="form-group full">' +
      '<div class="flex justify-between items-center mb-1"><strong>Colour Variants</strong><button type="button" class="btn btn-secondary btn-sm" id="btn-add-colour-variant">+ Add Colour</button></div>' +
      '<div id="model-colours-list"></div>' +
      '</div>' +

      '</div></form>';

    UI.openModal({
      title: isEdit ? ('Edit Model: ' + model.name) : 'Add New Spec Pro Model',
      sizeClass: 'modal-lg',
      bodyHTML: bodyHTML,
      buttons: [
        { label: 'Cancel', className: 'btn-secondary', onClick: function (m) { m.close(); } },
        {
          label: isEdit ? 'Save Model Changes' : 'Create Model',
          className: 'btn-primary',
          onClick: async function (m) {
            const form = m.body.querySelector('#model-editor-form');
            if (!form.reportValidity()) return;
            const fd = new FormData(form);
            model.name = String(fd.get('name') || '').trim();
            model.sku = String(fd.get('sku') || '').trim();
            model.modelCode = String(fd.get('modelCode') || model.sku).trim();
            model.status = fd.get('status') || 'Available';
            model.mrp = fd.get('mrp') ? Number(fd.get('mrp')) : null;
            model.sellingPrice = fd.get('sellingPrice') ? Number(fd.get('sellingPrice')) : null;
            model.priceCategory = String(fd.get('priceCategory') || '').trim();
            model.frameMaterial = String(fd.get('frameMaterial') || 'Premium Acetate').trim();
            model.sizes = String(fd.get('sizes') || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
            model.category = String(fd.get('category') || 'Bluetooth Smart Audio Glasses').trim();
            model.description = String(fd.get('description') || '').trim();
            model.specialFeatures = String(fd.get('specialFeatures') || '').trim();
            model.notes = String(fd.get('notes') || '').trim();
            model.featured = !!fd.get('featured');
            model.dimensions = {
              lensWidth: String(fd.get('lensWidth') || '').trim(),
              bridgeWidth: String(fd.get('bridgeWidth') || '').trim(),
              templeLength: String(fd.get('templeLength') || '').trim(),
              totalWidth: String(fd.get('totalWidth') || '').trim(),
              other: String(fd.get('otherDim') || '').trim()
            };

            if (!model.colours.length) model.colours = [{ name: 'Black', hex: '#111827', image: '' }];

            if (isEdit) {
              const idx = ctx.db.models.findIndex(function (x) { return x.id === model.id; });
              if (idx !== -1) ctx.db.models[idx] = model;
            } else {
              ctx.db.models.unshift(model);
            }
            await ctx.saveAndRefresh();
            m.close();
            UI.showToast(isEdit ? 'Model updated!' : 'New model added to catalogue!', 'success');
          }
        }
      ],
      onOpen: function (body) {
        global.SpecProDB.setDirty(true);
        const imgPreview = body.querySelector('#model-images-preview');
        const coloursList = body.querySelector('#model-colours-list');

        function renderImgs() {
          imgPreview.innerHTML = (model.images || []).map(function (src, i) {
            return '<div style="position:relative;display:inline-block;">' +
              '<img src="' + src + '" style="width:82px;height:60px;object-fit:contain;border:1px solid var(--border-color);border-radius:8px;padding:2px;" />' +
              '<button type="button" class="btn btn-danger btn-sm js-rm-img" data-i="' + i + '" style="position:absolute;top:-6px;right:-6px;padding:0 6px;border-radius:999px;">&times;</button>' +
              '</div>';
          }).join('') || '<span class="small muted">No custom photos uploaded yet (crisp vector illustration shown automatically).</span>';
          imgPreview.querySelectorAll('.js-rm-img').forEach(function (b) {
            b.addEventListener('click', function () {
              model.images.splice(Number(b.getAttribute('data-i')), 1);
              renderImgs();
            });
          });
        }

        function renderColours() {
          coloursList.innerHTML = (model.colours || []).map(function (c, i) {
            return '<div class="flex gap-1 items-center mb-1 flex-wrap">' +
              '<input type="text" class="form-control js-col-name" data-i="' + i + '" value="' + T.escapeHTML(c.name) + '" placeholder="Colour name" style="max-width:150px;" />' +
              '<input type="color" class="js-col-hex" data-i="' + i + '" value="' + T.escapeHTML(c.hex || '#111827') + '" style="width:42px;height:36px;border:none;background:none;" />' +
              '<input type="file" accept="image/*" class="js-col-img-file small" data-i="' + i + '" />' +
              (c.image ? '<img src="' + c.image + '" style="width:36px;height:28px;object-fit:contain;" />' : '') +
              '<button type="button" class="btn btn-danger btn-sm js-rm-col" data-i="' + i + '">&times;</button>' +
              '</div>';
          }).join('');

          coloursList.querySelectorAll('.js-col-name').forEach(function (inp) {
            inp.addEventListener('input', function () { model.colours[Number(inp.getAttribute('data-i'))].name = inp.value; });
          });
          coloursList.querySelectorAll('.js-col-hex').forEach(function (inp) {
            inp.addEventListener('input', function () { model.colours[Number(inp.getAttribute('data-i'))].hex = inp.value; });
          });
          coloursList.querySelectorAll('.js-col-img-file').forEach(function (inp) {
            inp.addEventListener('change', async function () {
              if (inp.files && inp.files[0]) {
                model.colours[Number(inp.getAttribute('data-i'))].image = await UI.readImageFileAsDataURL(inp.files[0]);
                renderColours();
              }
            });
          });
          coloursList.querySelectorAll('.js-rm-col').forEach(function (b) {
            b.addEventListener('click', function () {
              model.colours.splice(Number(b.getAttribute('data-i')), 1);
              renderColours();
            });
          });
        }

        body.querySelector('#model-images-upload').addEventListener('change', async function (e) {
          const files = Array.from(e.target.files || []);
          for (let i = 0; i < files.length; i++) {
            const url = await UI.readImageFileAsDataURL(files[i]);
            model.images.push(url);
          }
          renderImgs();
        });

        body.querySelector('#btn-add-colour-variant').addEventListener('click', function () {
          model.colours.push({ name: 'New Colour', hex: '#1e293b', image: '' });
          renderColours();
        });

        renderImgs();
        renderColours();
      }
    });
  }

  // -------------------- 4. FEATURES MANAGER --------------------
  function renderAdminFeatures(ctx) {
    const features = (ctx.db.features || []).slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    return '<div class="page-header">' +
      '<div><div class="page-eyebrow">Features Administration · Module 3</div><h1 class="page-title">Product Features Manager (' + features.length + ')</h1>' +
      '<p class="page-subtitle">Add, edit, delete, reorder features, and attach demonstration images or video links.</p></div>' +
      '<div class="flex gap-1 flex-wrap">' +
      '<button type="button" class="btn btn-secondary btn-sm js-edit-mod-meta" data-mroute="module-features">Edit Module Heading</button>' +
      '<button type="button" class="btn btn-primary" id="btn-add-feature">+ Add Feature</button>' +
      '</div>' +
      '</div>' +
      features.map(function (f, i) {
        return '<div class="card mb-2 flex justify-between items-start gap-2 flex-wrap">' +
          '<div style="flex:1;min-width:260px;">' +
          '<h3 style="margin:0 0 0.25rem;">' + (i + 1) + '. ' + T.escapeHTML(f.name) + '</h3>' +
          '<div class="small muted">' + T.formatResolved(f.whatIsIt, ctx.db) + '</div>' +
          '</div>' +
          '<div class="flex gap-1">' +
          (i > 0 ? '<button type="button" class="btn btn-ghost btn-sm js-move-feature" data-i="' + i + '" data-dir="-1">↑</button>' : '') +
          (i < features.length - 1 ? '<button type="button" class="btn btn-ghost btn-sm js-move-feature" data-i="' + i + '" data-dir="1">↓</button>' : '') +
          '<button type="button" class="btn btn-secondary btn-sm js-edit-feature" data-id="' + T.escapeHTML(f.id) + '">Edit</button>' +
          '<button type="button" class="btn btn-danger btn-sm js-del-feature" data-id="' + T.escapeHTML(f.id) + '">Delete</button>' +
          '</div>' +
          '</div>';
      }).join('');
  }

  // -------------------- 5. SPECIFICATIONS & PRICING MANAGER --------------------
  function renderAdminSpecs(ctx) {
    const db = ctx.db;
    const specs = db.specs || [];
    const pricing = db.pricingCategories || [];

    return '<div class="page-header">' +
      '<div><div class="page-eyebrow">Central Source of Truth · Module 2</div><h1 class="page-title">Specifications &amp; Pricing Manager</h1>' +
      '<p class="page-subtitle">Updating any specification here (such as battery backup, charging time, or MRP tiers) automatically updates every dependent section across the website.</p></div>' +
      '<div class="flex gap-1 flex-wrap">' +
      '<button type="button" class="btn btn-secondary btn-sm js-edit-mod-meta" data-mroute="module-specs">Edit Module Heading</button>' +
      '<button type="button" class="btn btn-primary" id="btn-add-spec">+ Add Specification</button>' +
      '</div>' +
      '</div>' +

      '<div class="card mb-3">' +
      '<div class="flex justify-between items-center mb-2"><h3 style="margin:0;">Available MRP Pricing Categories</h3><button type="button" class="btn btn-primary btn-sm" id="btn-add-pricing">+ Add MRP Tier</button></div>' +
      '<div class="flex gap-1 flex-wrap">' +
      pricing.map(function (p, idx) {
        return '<div class="badge badge-blue" style="padding:0.45rem 0.85rem;font-size:0.9rem;">' + T.escapeHTML(p.label) +
          ' <button type="button" class="js-del-pricing" data-idx="' + idx + '" style="border:none;background:none;color:inherit;cursor:pointer;font-weight:800;">&times;</button></div>';
      }).join('') +
      '</div>' +
      '</div>' +

      '<div class="table-wrap"><table>' +
      '<thead><tr><th>Key</th><th>Specification</th><th>Value</th><th>Category</th><th>Actions</th></tr></thead>' +
      '<tbody>' +
      specs.map(function (s, idx) {
        return '<tr>' +
          '<td><code>{{specs.' + T.escapeHTML(s.id) + '}}</code></td>' +
          '<td><strong>' + T.escapeHTML(s.label) + '</strong></td>' +
          '<td>' + T.formatResolved(s.value, db) + '</td>' +
          '<td>' + T.escapeHTML(s.category) + '</td>' +
          '<td><div class="flex gap-1">' +
          '<button type="button" class="btn btn-secondary btn-sm js-edit-spec" data-idx="' + idx + '">Edit</button>' +
          (s.isDynamicCount ? '' : '<button type="button" class="btn btn-danger btn-sm js-del-spec" data-idx="' + idx + '">Delete</button>') +
          '</div></td>' +
          '</tr>';
      }).join('') +
      '</tbody></table></div>';
  }

  // -------------------- 6. OBJECTION MANAGER --------------------
  function renderAdminObjections(ctx) {
    const list = ctx.db.objections || [];
    const q = (ctx.adminSearch || '').toLowerCase();
    const filtered = list.filter(function (o) {
      if (!q) return true;
      return (o.question + ' ' + o.category + ' ' + o.response).toLowerCase().indexOf(q) !== -1;
    });
    return '<div class="page-header">' +
      '<div><div class="page-eyebrow">Objection Library · Module 7</div><h1 class="page-title">Customer Objection Manager (' + list.length + ')</h1></div>' +
      '<div class="flex gap-1 flex-wrap">' +
      '<button type="button" class="btn btn-secondary btn-sm js-edit-mod-meta" data-mroute="module-objections">Edit Module Heading</button>' +
      '<button type="button" class="btn btn-primary" id="btn-add-objection">+ Add Objection</button>' +
      '</div>' +
      '</div>' +
      '<div class="filter-bar"><input type="search" id="admin-obj-search" class="form-control" placeholder="Search objections..." value="' + T.escapeHTML(ctx.adminSearch || '') + '" /></div>' +
      filtered.map(function (o) {
        const idx = list.indexOf(o);
        return '<div class="card mb-2 flex justify-between items-start gap-2 flex-wrap">' +
          '<div style="flex:1;min-width:260px;"><span class="badge badge-blue">' + T.escapeHTML(o.category) + '</span><h4 style="margin:0.3rem 0;">' + T.escapeHTML(o.question) + '</h4><div class="small muted">' + T.formatResolved(o.response, ctx.db) + '</div></div>' +
          '<div class="flex gap-1">' +
          (idx > 0 ? '<button type="button" class="btn btn-ghost btn-sm js-move-obj" data-i="' + idx + '" data-dir="-1">↑</button>' : '') +
          (idx < list.length - 1 ? '<button type="button" class="btn btn-ghost btn-sm js-move-obj" data-i="' + idx + '" data-dir="1">↓</button>' : '') +
          '<button type="button" class="btn btn-secondary btn-sm js-edit-obj" data-id="' + T.escapeHTML(o.id) + '">Edit</button>' +
          '<button type="button" class="btn btn-danger btn-sm js-del-obj" data-id="' + T.escapeHTML(o.id) + '">Delete</button>' +
          '</div></div>';
      }).join('');
  }

  // -------------------- 7. FAQ MANAGER --------------------
  function renderAdminFAQs(ctx) {
    const list = ctx.db.faqs || [];
    const q = (ctx.adminSearch || '').toLowerCase();
    const filtered = list.filter(function (f) {
      return !q || (f.question + ' ' + f.answer + ' ' + f.category).toLowerCase().indexOf(q) !== -1;
    });
    return '<div class="page-header">' +
      '<div><div class="page-eyebrow">FAQ Administration · Module 8</div><h1 class="page-title">FAQ Manager (' + list.length + ')</h1></div>' +
      '<div class="flex gap-1 flex-wrap">' +
      '<button type="button" class="btn btn-secondary btn-sm js-edit-mod-meta" data-mroute="module-faq">Edit Module Heading</button>' +
      '<button type="button" class="btn btn-primary" id="btn-add-faq">+ Add FAQ</button>' +
      '</div>' +
      '</div>' +
      '<div class="filter-bar"><input type="search" id="admin-faq-search" class="form-control" placeholder="Search FAQs..." value="' + T.escapeHTML(ctx.adminSearch || '') + '" /></div>' +
      filtered.map(function (f) {
        const idx = list.indexOf(f);
        return '<div class="card mb-2 flex justify-between items-start gap-2 flex-wrap">' +
          '<div style="flex:1;min-width:260px;"><span class="badge badge-neutral">' + T.escapeHTML(f.category) + '</span><h4 style="margin:0.3rem 0;">' + T.formatResolved(f.question, ctx.db) + '</h4><div class="small muted">' + T.formatResolved(f.answer, ctx.db) + '</div></div>' +
          '<div class="flex gap-1">' +
          (idx > 0 ? '<button type="button" class="btn btn-ghost btn-sm js-move-faq" data-i="' + idx + '" data-dir="-1">↑</button>' : '') +
          (idx < list.length - 1 ? '<button type="button" class="btn btn-ghost btn-sm js-move-faq" data-i="' + idx + '" data-dir="1">↓</button>' : '') +
          '<button type="button" class="btn btn-secondary btn-sm js-edit-faq" data-id="' + T.escapeHTML(f.id) + '">Edit</button>' +
          '<button type="button" class="btn btn-danger btn-sm js-del-faq" data-id="' + T.escapeHTML(f.id) + '">Delete</button>' +
          '</div></div>';
      }).join('');
  }

  // -------------------- 8. SALES STAGES & SCRIPTS MANAGER (MODULE 5) --------------------
  function renderAdminScripts(ctx) {
    const scripts = ctx.db.salesScripts || [];
    const stages = ctx.db.salesStages || [];
    return '<div class="page-header">' +
      '<div><div class="page-eyebrow">Module 5 Editor</div><h1 class="page-title">Sales Stages &amp; Scripts Manager</h1>' +
      '<p class="page-subtitle">Edit every sales stage (A–F), discovery questions, closing statements, and ready-to-use English &amp; Hindi scripts.</p></div>' +
      '<div class="flex gap-1 flex-wrap">' +
      '<button type="button" class="btn btn-secondary btn-sm js-edit-mod-meta" data-mroute="module-sell">Edit Module Heading</button>' +
      '<button type="button" class="btn btn-secondary btn-sm" id="btn-add-sales-stage">+ Add Sales Stage</button>' +
      '<button type="button" class="btn btn-primary" id="btn-add-script">+ Add Sales Script</button>' +
      '</div>' +
      '</div>' +

      '<div class="card mb-3">' +
      '<h3 style="margin-top:0;">Sales Stages (' + stages.length + ')</h3>' +
      stages.map(function (st, i) {
        return '<div class="step-row justify-between">' +
          '<div style="flex:1;min-width:240px;"><span class="badge badge-blue">Stage ' + T.escapeHTML(st.code) + '</span> <strong>' + T.escapeHTML(st.title) + '</strong>' +
          '<div class="small muted mt-1">' + T.formatResolved(st.guidance, ctx.db) + '</div></div>' +
          '<div class="flex gap-1">' +
          (i > 0 ? '<button type="button" class="btn btn-ghost btn-sm js-move-stage" data-i="' + i + '" data-dir="-1">↑</button>' : '') +
          (i < stages.length - 1 ? '<button type="button" class="btn btn-ghost btn-sm js-move-stage" data-i="' + i + '" data-dir="1">↓</button>' : '') +
          '<button type="button" class="btn btn-secondary btn-sm js-edit-stage" data-idx="' + i + '">Edit</button>' +
          '<button type="button" class="btn btn-danger btn-sm js-del-stage" data-idx="' + i + '">Delete</button>' +
          '</div></div>';
      }).join('') +
      '</div>' +

      '<h3 style="margin:0 0 0.75rem;">Ready-to-Use Sales Scripts (' + scripts.length + ')</h3>' +
      scripts.map(function (s) {
        return '<div class="card mb-2 flex justify-between items-start gap-2 flex-wrap">' +
          '<div style="flex:1;min-width:260px;"><span class="badge badge-blue">' + T.escapeHTML(s.category) + '</span> <span class="badge badge-neutral">' + T.escapeHTML(s.customerType) + '</span>' +
          '<h4 style="margin:0.35rem 0;">' + T.escapeHTML(s.title) + '</h4>' +
          '<div class="small"><strong>EN:</strong> ' + T.formatResolved(s.english, ctx.db) + '</div>' +
          '<div class="small muted mt-1"><strong>HI:</strong> ' + T.formatResolved(s.hindi, ctx.db) + '</div></div>' +
          '<div class="flex gap-1">' +
          '<button type="button" class="btn btn-secondary btn-sm js-edit-script" data-id="' + T.escapeHTML(s.id) + '">Edit</button>' +
          '<button type="button" class="btn btn-danger btn-sm js-del-script" data-id="' + T.escapeHTML(s.id) + '">Delete</button>' +
          '</div></div>';
      }).join('');
  }

  // -------------------- 9. CUSTOMER PROFILES MANAGER --------------------
  function renderAdminCustomers(ctx) {
    const list = ctx.db.customerProfiles || [];
    return '<div class="page-header">' +
      '<div><div class="page-eyebrow">Customer Personas · Module 6</div><h1 class="page-title">Customer Profiles Manager (' + list.length + ')</h1></div>' +
      '<div class="flex gap-1 flex-wrap">' +
      '<button type="button" class="btn btn-secondary btn-sm js-edit-mod-meta" data-mroute="module-customers">Edit Module Heading</button>' +
      '<button type="button" class="btn btn-primary" id="btn-add-customer">+ Add Customer Profile</button>' +
      '</div>' +
      '</div>' +
      list.map(function (p, idx) {
        return '<div class="card mb-2 flex justify-between items-start gap-2 flex-wrap">' +
          '<div style="flex:1;min-width:260px;"><h3 style="margin:0 0 0.25rem;">' + T.escapeHTML(p.type) + '</h3>' +
          '<div class="small"><strong>Needs:</strong> ' + T.formatResolved(p.needs, ctx.db) + '</div>' +
          '<div class="small muted"><strong>Pitch:</strong> ' + T.formatResolved(p.suggestedPitch, ctx.db) + '</div></div>' +
          '<div class="flex gap-1">' +
          (idx > 0 ? '<button type="button" class="btn btn-ghost btn-sm js-move-cust" data-i="' + idx + '" data-dir="-1">↑</button>' : '') +
          (idx < list.length - 1 ? '<button type="button" class="btn btn-ghost btn-sm js-move-cust" data-i="' + idx + '" data-dir="1">↓</button>' : '') +
          '<button type="button" class="btn btn-secondary btn-sm js-edit-cust" data-id="' + T.escapeHTML(p.id) + '">Edit</button>' +
          '<button type="button" class="btn btn-danger btn-sm js-del-cust" data-id="' + T.escapeHTML(p.id) + '">Delete</button>' +
          '</div></div>';
      }).join('');
  }

  // -------------------- 10. ROLEPLAY MANAGER --------------------
  function renderAdminRoleplay(ctx) {
    const list = ctx.db.roleplays || [];
    return '<div class="page-header">' +
      '<div><div class="page-eyebrow">Interactive Scenarios · Module 11</div><h1 class="page-title">Roleplay Manager (' + list.length + ')</h1></div>' +
      '<div class="flex gap-1 flex-wrap">' +
      '<button type="button" class="btn btn-secondary btn-sm js-edit-mod-meta" data-mroute="module-roleplay">Edit Module Heading</button>' +
      '<button type="button" class="btn btn-primary" id="btn-add-roleplay">+ Add Scenario</button>' +
      '</div>' +
      '</div>' +
      list.map(function (r) {
        return '<div class="card mb-2 flex justify-between items-start gap-2 flex-wrap">' +
          '<div style="flex:1;min-width:260px;"><h4 style="margin:0 0 0.25rem;">' + T.escapeHTML(r.title) + '</h4>' +
          '<div class="small"><strong>Customer:</strong> ' + T.formatResolved(r.customerStatement, ctx.db) + '</div>' +
          '<div class="small muted"><strong>Ideal Answer:</strong> ' + T.formatResolved(r.idealAnswer, ctx.db) + '</div></div>' +
          '<div class="flex gap-1">' +
          '<button type="button" class="btn btn-secondary btn-sm js-edit-rp" data-id="' + T.escapeHTML(r.id) + '">Edit</button>' +
          '<button type="button" class="btn btn-danger btn-sm js-del-rp" data-id="' + T.escapeHTML(r.id) + '">Delete</button>' +
          '</div></div>';
      }).join('');
  }

  // -------------------- 11. QUIZ MANAGER --------------------
  function renderAdminQuiz(ctx) {
    const db = ctx.db;
    const qs = db.quizQuestions || [];
    const cfg = db.quizConfig || { passingPercentage: 80, questionsPerTest: 25 };

    return '<div class="page-header">' +
      '<div><div class="page-eyebrow">Assessment Bank · Module 12</div><h1 class="page-title">Quiz Manager (' + qs.length + ' Questions)</h1></div>' +
      '<div class="flex gap-1 flex-wrap">' +
      '<button type="button" class="btn btn-secondary btn-sm js-edit-mod-meta" data-mroute="module-quiz">Edit Module Heading</button>' +
      '<button type="button" class="btn btn-primary" id="btn-add-quiz-q">+ Add Question</button>' +
      '</div>' +
      '</div>' +
      '<form id="form-quiz-config" class="card mb-3">' +
      '<h3 style="margin-top:0;">Quiz Settings</h3>' +
      '<div class="form-grid">' +
      '<div class="form-group"><label class="form-label">Passing Score (%)</label><input type="number" name="passing" class="form-control" min="1" max="100" value="' + Number(cfg.passingPercentage) + '" /></div>' +
      '<div class="form-group"><label class="form-label">Questions Per Test</label><input type="number" name="count" class="form-control" min="1" max="200" value="' + Number(cfg.questionsPerTest) + '" /></div>' +
      '</div>' +
      '<button type="submit" class="btn btn-primary btn-sm">Save Quiz Settings</button>' +
      '</form>' +
      qs.map(function (q, i) {
        return '<div class="card mb-2 flex justify-between items-start gap-2 flex-wrap">' +
          '<div style="flex:1;min-width:260px;"><span class="badge badge-blue">' + T.escapeHTML(q.category) + '</span> <span class="badge badge-neutral">' + T.escapeHTML(q.difficulty) + '</span>' +
          '<h4 style="margin:0.3rem 0;">' + (i + 1) + '. ' + T.escapeHTML(q.question) + '</h4>' +
          '<div class="small muted">Answer: <strong>' + T.escapeHTML((q.options || [])[q.correctIndex] || '') + '</strong></div></div>' +
          '<div class="flex gap-1">' +
          '<button type="button" class="btn btn-secondary btn-sm js-edit-q" data-id="' + T.escapeHTML(q.id) + '">Edit</button>' +
          '<button type="button" class="btn btn-danger btn-sm js-del-q" data-id="' + T.escapeHTML(q.id) + '">Delete</button>' +
          '</div></div>';
      }).join('');
  }

  // -------------------- 12. WARRANTY & SUPPORT MANAGER (MODULE 9) --------------------
  function renderAdminWarranty(ctx) {
    const w = ctx.db.warranty;
    const note = (ctx.db.moduleMeta && ctx.db.moduleMeta['module-warranty'] && ctx.db.moduleMeta['module-warranty'].note) || '';
    return '<div class="page-header">' +
      '<div><div class="page-eyebrow">After-Sales Administration · Module 9</div><h1 class="page-title">Warranty &amp; Support Manager</h1></div>' +
      '<button type="button" class="btn btn-secondary btn-sm js-edit-mod-meta" data-mroute="module-warranty">Edit Module Heading</button>' +
      '</div>' +
      '<form id="form-admin-warranty" class="card mb-3">' +
      '<div class="form-grid">' +
      '<div class="form-group"><label class="form-label">Technical Components Warranty</label><input name="tech" class="form-control" value="' + T.escapeHTML(w.technicalWarranty) + '" required /></div>' +
      '<div class="form-group"><label class="form-label">Frame Warranty</label><input name="frame" class="form-control" value="' + T.escapeHTML(w.frameWarranty) + '" required /></div>' +
      '<div class="form-group"><label class="form-label">Charging Method</label><input name="method" class="form-control" value="' + T.escapeHTML(w.chargingMethod) + '" /></div>' +
      '<div class="form-group"><label class="form-label">Charging Time</label><input name="time" class="form-control" value="' + T.escapeHTML(w.chargingTime) + '" /></div>' +
      '<div class="form-group"><label class="form-label">Support Phone / WhatsApp</label><input name="supportContact" class="form-control" value="' + T.escapeHTML(ctx.db.brand.supportContact) + '" /></div>' +
      '<div class="form-group"><label class="form-label">Temple Support Title</label><input name="templeTitle" class="form-control" value="' + T.escapeHTML(w.templeSupportTitle) + '" /></div>' +
      '<div class="form-group full"><label class="form-label">Temple Support Summary</label><textarea name="templeSummary" class="form-control">' + T.escapeHTML(w.templeSupportSummary) + '</textarea></div>' +
      '<div class="form-group full"><label class="form-label">Staff Warning (Retailer-Only Scheme)</label><textarea name="templeWarning" class="form-control">' + T.escapeHTML(w.templeSupportWarning) + '</textarea></div>' +
      '<div class="form-group full"><label class="form-label">Bottom Support Note</label><input name="warrantyNote" class="form-control" value="' + T.escapeHTML(note) + '" /></div>' +
      '</div>' +
      '<button type="submit" class="btn btn-primary">Save Warranty Settings</button>' +
      '</form>' +

      '<div class="card mb-3">' +
      '<div class="flex justify-between items-center mb-2"><h3 style="margin:0;">5% Temple Support Tiers (' + (w.templeTiers || []).length + ')</h3><button type="button" class="btn btn-primary btn-sm" id="btn-add-temple-tier">+ Add Tier</button></div>' +
      '<div class="table-wrap"><table><thead><tr><th>Order Quantity</th><th>Free Spare Pairs</th><th>Actions</th></tr></thead><tbody>' +
      (w.templeTiers || []).map(function (t, i) {
        return '<tr><td>' + t.orderQty + ' units</td><td>' + t.freePairs + ' pairs</td><td><div class="flex gap-1"><button type="button" class="btn btn-secondary btn-sm js-edit-temple-tier" data-idx="' + i + '">Edit</button><button type="button" class="btn btn-danger btn-sm js-del-temple-tier" data-idx="' + i + '">Delete</button></div></td></tr>';
      }).join('') +
      '</tbody></table></div>' +
      '</div>' +

      '<div class="card">' +
      '<div class="flex justify-between items-center mb-2"><h3 style="margin:0;">Complaint-Handling SOP Steps (' + (w.complaintSteps || []).length + ')</h3><button type="button" class="btn btn-primary btn-sm" id="btn-add-complaint-step">+ Add SOP Step</button></div>' +
      (w.complaintSteps || []).map(function (st, i) {
        return '<div class="step-row justify-between">' +
          '<div><strong>' + (i + 1) + '. ' + T.escapeHTML(st.title) + '</strong><div class="small muted">' + T.escapeHTML(st.detail) + '</div></div>' +
          '<div class="flex gap-1">' +
          (i > 0 ? '<button type="button" class="btn btn-ghost btn-sm js-move-complaint-step" data-i="' + i + '" data-dir="-1">↑</button>' : '') +
          (i < (w.complaintSteps || []).length - 1 ? '<button type="button" class="btn btn-ghost btn-sm js-move-complaint-step" data-i="' + i + '" data-dir="1">↓</button>' : '') +
          '<button type="button" class="btn btn-secondary btn-sm js-edit-complaint-step" data-idx="' + i + '">Edit</button>' +
          '<button type="button" class="btn btn-danger btn-sm js-del-complaint-step" data-idx="' + i + '">Delete</button>' +
          '</div></div>';
      }).join('') +
      '</div>';
  }

  // -------------------- 15. HEADER, NAVIGATION & HOMEPAGE MANAGER --------------------
  function renderAdminNav(ctx) {
    const db = ctx.db;
    const h = db.header || {};
    const nav = db.navigation || [];
    const sections = (db.homepage.sections || []).slice().sort(function (a, b) { return a.order - b.order; });
    const models = T.getActiveModels(db);

    return '<div class="page-header"><div><div class="page-eyebrow">Layout &amp; Menus</div><h1 class="page-title">Header, Navigation &amp; Homepage Manager</h1></div></div>' +

      '<form id="form-admin-header" class="card mb-3">' +
      '<h3 style="margin-top:0;">Top Header Editor</h3>' +
      '<div class="form-grid">' +
      '<div class="form-group"><label class="form-label">Header Brand Title *</label><input name="brandTitle" class="form-control" value="' + T.escapeHTML(h.brandTitle || db.brand.name || 'SPEC PRO') + '" required /></div>' +
      '<div class="form-group"><label class="form-label">Header Brand Subtitle</label><input name="brandSubtitle" class="form-control" value="' + T.escapeHTML(h.brandSubtitle || '') + '" /></div>' +
      '<div class="form-group"><label class="form-label">Badge Text ("Audio-Only · No Camera")</label><input name="audioBadgeText" class="form-control" value="' + T.escapeHTML(h.audioBadgeText || 'Audio-Only · No Camera') + '" /></div>' +
      '<div class="form-group"><label class="form-label">Catalogue Button Label</label><input name="catalogueBtnLabel" class="form-control" value="' + T.escapeHTML(h.catalogueBtnLabel || 'Catalogue') + '" /></div>' +
      '<div class="form-group"><label class="form-label">Search Placeholder</label><input name="searchPlaceholder" class="form-control" value="' + T.escapeHTML(h.searchPlaceholder || '') + '" /></div>' +
      '<div class="form-group"><label class="form-label">Admin Button Label (when locked)</label><input name="adminBtnLabel" class="form-control" value="' + T.escapeHTML(h.adminBtnLabel || 'Admin Mode') + '" /></div>' +
      '<div class="form-group full"><label class="form-label">Custom Header Logo (optional)</label>' +
      '<div class="flex gap-1 items-center flex-wrap">' +
      '<input type="file" id="header-logo-upload" accept="image/*" class="form-control" style="max-width:320px;" />' +
      (h.customLogoDataUrl ? '<img src="' + h.customLogoDataUrl + '" alt="Header Logo" style="height:36px;border-radius:8px;" /><button type="button" id="btn-clear-header-logo" class="btn btn-danger btn-sm">Reset Default Icon</button>' : '<span class="small muted">Using default Spec Pro eyewear icon</span>') +
      '</div></div>' +
      '<div class="form-group full">' +
      '<div class="flex gap-2 flex-wrap">' +
      '<label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" name="showAudioBadge" ' + (h.showAudioBadge !== false ? 'checked' : '') + ' /> Show "Audio-Only · No Camera" badge in header</label>' +
      '<label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" name="showSearch" ' + (h.showSearch !== false ? 'checked' : '') + ' /> Show Search Bar</label>' +
      '<label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" name="showCatalogueBtn" ' + (h.showCatalogueBtn !== false ? 'checked' : '') + ' /> Show Catalogue Button</label>' +
      '<label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" name="showBookmarksBtn" ' + (h.showBookmarksBtn !== false ? 'checked' : '') + ' /> Show Bookmarks Icon</label>' +
      '<label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" name="showThemeToggle" ' + (h.showThemeToggle !== false ? 'checked' : '') + ' /> Show Theme Toggle</label>' +
      '</div></div>' +
      '</div>' +
      '<button type="submit" class="btn btn-primary">Save Header Settings</button>' +
      '</form>' +
      '<div class="card mb-3">' +
      '<h3 style="margin-top:0;">Homepage Sections (Reorder &amp; Toggle Visibility)</h3>' +
      sections.map(function (s, idx) {
        return '<div class="step-row justify-between items-center">' +
          '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" class="js-hp-sec-vis" data-id="' + s.id + '" ' + (s.visible ? 'checked' : '') + ' /> <strong>' + T.escapeHTML(s.title) + '</strong></label>' +
          '<div class="flex gap-1">' +
          (idx > 0 ? '<button type="button" class="btn btn-ghost btn-sm js-move-hp-sec" data-i="' + idx + '" data-dir="-1">↑</button>' : '') +
          (idx < sections.length - 1 ? '<button type="button" class="btn btn-ghost btn-sm js-move-hp-sec" data-i="' + idx + '" data-dir="1">↓</button>' : '') +
          '</div></div>';
      }).join('') +
      '</div>' +

      '<div class="card mb-3">' +
      '<h3 style="margin-top:0;">Featured Models on Homepage</h3>' +
      '<div class="flex gap-1 flex-wrap">' +
      models.slice(0, 24).map(function (m) {
        const isFeat = (db.homepage.featuredModelIds || []).indexOf(m.id) !== -1;
        return '<label class="badge ' + (isFeat ? 'badge-blue' : 'badge-neutral') + '" style="cursor:pointer;padding:0.4rem 0.75rem;">' +
          '<input type="checkbox" class="js-toggle-featured" data-id="' + T.escapeHTML(m.id) + '" ' + (isFeat ? 'checked' : '') + ' style="margin-right:5px;" />' +
          T.escapeHTML(m.sku + ' · ' + m.name) + '</label>';
      }).join('') +
      '</div>' +
      '</div>' +

      '<div class="card">' +
      '<h3 style="margin-top:0;">Sidebar Navigation Items</h3>' +
      '<div class="table-wrap"><table><thead><tr><th>Nav Label</th><th>Group</th><th>Visible</th></tr></thead><tbody>' +
      nav.map(function (n, idx) {
        return '<tr>' +
          '<td><input type="text" class="form-control js-nav-label" data-idx="' + idx + '" value="' + T.escapeHTML(n.label) + '" /></td>' +
          '<td>' + T.escapeHTML(n.group) + (n.essential ? ' <span class="badge badge-warning">Essential</span>' : '') + '</td>' +
          '<td><input type="checkbox" class="js-nav-vis" data-idx="' + idx + '" ' + (n.visible !== false ? 'checked' : '') + ' /></td>' +
          '</tr>';
      }).join('') +
      '</tbody></table></div>' +
      '<button type="button" class="btn btn-primary mt-2" id="btn-save-nav-labels">Save Navigation Settings</button>' +
      '</div>';
  }

  // -------------------- 14. BACKUP & RESTORE --------------------
  function renderAdminBackup(ctx) {
    return '<div class="page-header"><div><div class="page-eyebrow">Data Portability</div><h1 class="page-title">Save to Folder &amp; Backup</h1><p class="page-subtitle">Save all changes directly into <code>js/default-data.js</code> so Edge, Chrome, and GitHub stay synced, or export/restore JSON backups.</p></div></div>' +
      '<div class="card mb-3" style="border-top:4px solid var(--accent);">' +
      '<h3 style="margin-top:0;">Save All Changes to Folder File (<code>js/default-data.js</code>)</h3>' +
      '<p class="small muted">Saves every setting, model, price, image link, FAQ, script, and quiz into <code>default-data.js</code> (auto-incrementing version to v' + (Number(ctx.db.version || 2) + 1) + '). Replace <code>js/default-data.js</code> inside your folder — then opening <code>index.html</code> in Chrome, Edge, or GitHub Pages automatically loads your new settings.</p>' +
      '<button type="button" class="btn btn-primary js-save-folder-file">Save Changes to Folder (default-data.js)</button>' +
      '</div>' +
      '<div class="grid-3">' +
      '<div class="card">' +
      '<h3 style="margin-top:0;">1. Export JSON Backup</h3>' +
      '<p class="small muted">Downloads the complete Spec Pro database as a portable <code>.json</code> file.</p>' +
      '<button type="button" class="btn btn-primary" id="btn-export-json">Download Full JSON Backup</button>' +
      '</div>' +
      '<div class="card">' +
      '<h3 style="margin-top:0;">2. Restore JSON Backup</h3>' +
      '<p class="small muted">Load a previously exported Spec Pro JSON backup. Replaces current local data after confirmation.</p>' +
      '<input type="file" id="input-import-json" accept=".json,application/json" class="form-control mb-1" />' +
      '<button type="button" class="btn btn-secondary" id="btn-import-json">Validate &amp; Restore Backup</button>' +
      '</div>' +
      '<div class="card" style="border-top:4px solid var(--danger);">' +
      '<h3 style="margin-top:0;color:var(--danger);">3. Reset to Defaults</h3>' +
      '<p class="small muted">Restores the original verified Brand Information Sheet defaults (24 models, 30 objections, 26 quiz questions).</p>' +
      '<button type="button" class="btn btn-danger" id="btn-reset-defaults">Reset All Content to Default</button>' +
      '</div>' +
      '</div>';
  }

  // -------------------- 15. SETTINGS & SECURITY --------------------
  function renderAdminSettings(ctx) {
    const s = ctx.db.settings || {};
    return '<div class="page-header"><div><div class="page-eyebrow">System Settings</div><h1 class="page-title">Settings &amp; Access Control</h1></div></div>' +
      '<div class="grid-2">' +
      '<form id="form-admin-settings" class="card">' +
      '<h3 style="margin-top:0;">Two-Login Password Management</h3>' +
      '<div class="form-group"><label class="form-label">Store / Portal Label</label><input name="storeName" class="form-control" value="' + T.escapeHTML(s.storeName || '') + '" /></div>' +
      '<div class="form-group"><label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" name="requireRetailLogin" ' + (s.requireRetailLogin !== false ? 'checked' : '') + ' /> Require Retail Partner Login to view Training Academy &amp; Catalogue</label></div>' +
      '<div class="form-group"><label class="form-label">Retail Partner Login Password</label>' +
      '<div class="flex gap-1"><input id="set-retail-pass" name="retailPasscode" type="password" class="form-control" value="' + T.escapeHTML(s.retailPasscode || '') + '" required placeholder="Set retail login password" />' +
      '<button type="button" class="btn btn-secondary btn-sm js-toggle-pass-vis" data-target="set-retail-pass">Show</button></div></div>' +
      '<div class="form-group"><label class="form-label">Admin Panel Password</label>' +
      '<div class="flex gap-1"><input id="set-admin-pass" name="passcode" type="password" class="form-control" value="' + T.escapeHTML(s.adminPasscode || '') + '" required placeholder="Set admin panel password" />' +
      '<button type="button" class="btn btn-secondary btn-sm js-toggle-pass-vis" data-target="set-admin-pass">Show</button></div></div>' +
      '<div class="flex gap-1 flex-wrap">' +
      '<button type="submit" class="btn btn-primary">Save Login &amp; Portal Settings</button>' +
      '<button type="button" class="btn btn-secondary js-save-folder-file">Save to Folder (default-data.js)</button>' +
      '</div>' +
      '</form>' +
      '<div class="card">' +
      '<h3 style="margin-top:0;">Security &amp; Cloud Readiness Architecture</h3>' +
      '<div class="callout callout-warning"><div class="callout-title">Client-Side Passcode Limitation</div>' +
      '<div class="small">A client-side password is NOT secure authentication for a publicly hosted website because browser code is inspectable by users. Before public deployment, integrate server-side authentication (e.g., Supabase Auth or Firebase Auth) with role-based access control.</div></div>' +
      '<p class="small muted">Storage Adapter: <strong>' + T.escapeHTML(global.SpecProDB.getStorageMode()) + '</strong><br>Last Updated: ' + new Date(ctx.db.lastUpdated).toLocaleString() + '</p>' +
      '</div>' +
      '</div>';
  }

  global.SpecProAdminViews = {
    ADMIN_NAV: ADMIN_NAV,
    uid: uid,
    openModelEditorModal: openModelEditorModal,
    renderRoute: function (route, ctx) {
      switch (route) {
        case 'admin-dashboard': return renderAdminDashboard(ctx);
        case 'admin-modules': return renderAdminModules(ctx);
        case 'admin-demo': return renderAdminDemo(ctx);
        case 'admin-content': return renderAdminContent(ctx);
        case 'admin-catalogue': return renderAdminCatalogue(ctx);
        case 'admin-features': return renderAdminFeatures(ctx);
        case 'admin-specs': return renderAdminSpecs(ctx);
        case 'admin-objections': return renderAdminObjections(ctx);
        case 'admin-faq': return renderAdminFAQs(ctx);
        case 'admin-scripts': return renderAdminScripts(ctx);
        case 'admin-customers': return renderAdminCustomers(ctx);
        case 'admin-roleplay': return renderAdminRoleplay(ctx);
        case 'admin-quiz': return renderAdminQuiz(ctx);
        case 'admin-warranty': return renderAdminWarranty(ctx);
        case 'admin-nav': return renderAdminNav(ctx);
        case 'admin-backup': return renderAdminBackup(ctx);
        case 'admin-settings': return renderAdminSettings(ctx);
        default: return renderAdminDashboard(ctx);
      }
    }
  };
})(window);

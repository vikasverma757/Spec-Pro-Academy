/**
 * SPEC PRO – Dynamic Central Database Resolver & Helpers
 * Ensures model counts, specs, pricing, and warranty propagate automatically everywhere.
 */
(function (global) {
  'use strict';

  function getActiveModels(db) {
    return (db.models || []).filter(function (m) {
      return m.status !== 'Discontinued';
    });
  }

  function getSpecMap(db) {
    const map = {};
    (db.specs || []).forEach(function (s) {
      map[s.id] = s.value;
    });
    // Also expose warranty shortcuts from central warranty object
    if (db.warranty) {
      map.warranty_tech = db.warranty.technicalWarranty || '12 months';
      map.warranty_frame = db.warranty.frameWarranty || '24 months';
    }
    return map;
  }

  function getPricingList(db) {
    const list = (db.pricingCategories || []).map(function (p) { return p.label; });
    return list.length ? list.join(' | ') : 'Verify price list';
  }

  function resolveTokens(text, db) {
    if (typeof text !== 'string') return text || '';
    const activeCount = getActiveModels(db).length;
    const specMap = getSpecMap(db);
    const pricingList = getPricingList(db);

    return text
      .replace(/\{\{activeModelCount\}\}/g, String(activeCount))
      .replace(/\{\{pricingList\}\}/g, pricingList)
      .replace(/\{\{specs\.([a-zA-Z0-9_]+)\}\}/g, function (_, key) {
        if (key === 'model_count_auto') return String(activeCount) + ' models';
        return specMap[key] !== undefined ? String(specMap[key]) : 'Verify with Spec Pro support';
      });
  }

  function escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatResolved(text, db) {
    return escapeHTML(resolveTokens(text, db));
  }

  global.SpecProTemplates = {
    getActiveModels: getActiveModels,
    getSpecMap: getSpecMap,
    getPricingList: getPricingList,
    resolveTokens: resolveTokens,
    escapeHTML: escapeHTML,
    formatResolved: formatResolved
  };
})(window);

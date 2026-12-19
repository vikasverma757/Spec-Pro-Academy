/**
 * SPEC PRO – "Ask Spec Pro AI" Grounded Assistant
 * Answers retail managers strictly and exclusively from the live database (ctx.db).
 * Works 100% offline and on GitHub Pages with zero external API keys or servers.
 */
(function (global) {
  'use strict';

  const STOP_WORDS = new Set([
    'a', 'an', 'the', 'is', 'are', 'am', 'was', 'were', 'be', 'been', 'being',
    'do', 'does', 'did', 'can', 'could', 'will', 'would', 'should', 'may', 'might',
    'i', 'me', 'my', 'we', 'our', 'you', 'your', 'they', 'their', 'it', 'its',
    'this', 'that', 'these', 'those', 'what', 'which', 'who', 'whom', 'where',
    'when', 'why', 'how', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'from',
    'by', 'about', 'into', 'and', 'or', 'if', 'please', 'tell', 'give', 'show',
    'explain', 'spec', 'pro', 'specpro', 'glasses', 'smart', 'customer', 'client',
    'asks', 'ask', 'says', 'say', 'kya', 'hai', 'hain', 'ka', 'ki', 'ke', 'ko',
    'me', 'se', 'aur', 'par', 'kitne', 'kitna', 'kaise'
  ]);

  const SYNONYMS = {
    price: ['mrp', 'cost', 'rate', 'expensive', 'high', 'budget', 'cheap', 'pricing', 'rupees', 'rs'],
    expensive: ['price', 'cost', 'mrp', 'high'],
    cost: ['price', 'mrp', 'rate'],
    battery: ['backup', 'hours', 'hour', 'power', 'drain', 'charge', 'charging'],
    charge: ['charging', 'charger', 'pogo', 'minutes', 'battery'],
    water: ['waterproof', 'ipx5', 'rain', 'sweat', 'splash', 'splashes', 'swim'],
    waterproof: ['water', 'ipx5', 'rain', 'sweat'],
    camera: ['photo', 'photos', 'video', 'record', 'recording', 'ray-ban', 'rayban', 'meta'],
    prescription: ['rx', 'lens', 'lenses', 'power', 'number', 'optician', 'optical', 'clear'],
    warranty: ['guarantee', 'repair', 'replace', 'replacement', 'broken', 'damage', 'complaint'],
    temple: ['temples', '5%', 'spare', 'arm', 'arms', 'support'],
    audio: ['sound', 'speaker', 'speakers', 'volume', 'music', 'call', 'calls', 'calling', 'leak', 'leakage'],
    voice: ['siri', 'google', 'assistant', 'hands-free'],
    phone: ['android', 'ios', 'iphone', 'mobile', 'bluetooth', 'app', 'pair', 'pairing'],
    colour: ['color', 'colours', 'colors', 'black', 'clear', 'white', 'gold'],
    color: ['colour', 'colours', 'colors', 'black', 'clear', 'white', 'gold'],
    starter: ['start', 'featured', 'recommend', 'recommended', 'best', 'top'],
    weight: ['heavy', 'lightweight', 'gram', 'grams', 'comfort', 'bulky'],
    margin: ['profit', 'commission', 'wholesale', 'dealer', 'discount', 'moq', 'credit'],
    demo: ['demonstrate', 'demonstration', 'show', 'trial', 'try'],
    pitch: ['sell', 'script', 'scripts', 'explain', 'stage', 'stages'],
    hindi: ['hinglish', 'hindi'],
    trust: ['new', 'brand', 'lawrence', 'mayo', 'exhibition', 'exhibitions', 'pan', 'india', 'credibility', 'reviews']
  };

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[₹,]/g, '')
      .replace(/[^a-z0-9%+\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function tokenize(str) {
    const raw = normalizeText(str).split(' ').filter(Boolean);
    const base = raw.filter(function (w) { return !STOP_WORDS.has(w) && w.length > 1; });
    const expanded = new Set(base);
    base.forEach(function (w) {
      if (SYNONYMS[w]) {
        SYNONYMS[w].forEach(function (s) { expanded.add(s); });
      }
    });
    return { base: base, all: Array.from(expanded) };
  }

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function hasWord(norm, token) {
    if (!token) return false;
    return new RegExp('(?:^|\\s)' + escapeRegex(token) + '(?:$|\\s)').test(norm);
  }

  function scoreText(text, tokens) {
    const norm = normalizeText(text);
    if (!norm) return 0;
    let score = 0;
    tokens.base.forEach(function (t) {
      if (hasWord(norm, t)) score += 4;
      else if (t.length >= 5 && norm.indexOf(t) !== -1) score += 2;
    });
    tokens.all.forEach(function (t) {
      if (tokens.base.indexOf(t) === -1 && hasWord(norm, t)) score += 2;
    });
    return score;
  }

  function resolve(str, db) {
    if (global.SpecProTemplates && typeof global.SpecProTemplates.resolveTokens === 'function') {
      return global.SpecProTemplates.resolveTokens(str, db);
    }
    return String(str || '');
  }

  function findExactModels(queryNorm, db) {
    const models = (db.models || []).filter(function (m) { return m.status !== 'Discontinued'; });
    const matched = [];
    models.forEach(function (m) {
      const nameNorm = normalizeText(m.name);
      const skuNorm = normalizeText(m.sku);
      const codeNorm = normalizeText(m.modelCode);
      if (
        (nameNorm && queryNorm.indexOf(nameNorm) !== -1) ||
        (skuNorm && queryNorm.indexOf(skuNorm) !== -1) ||
        (codeNorm && queryNorm.indexOf(codeNorm) !== -1)
      ) {
        matched.push(m);
      } else {
        // Check partial single-word model names like "conqr", "diva", "nebula", "silicon", "galaxy"
        const parts = nameNorm.split(/[\s-]+/).filter(function (p) { return p.length >= 3; });
        const hitAll = parts.length > 0 && parts.every(function (p) { return queryNorm.indexOf(p) !== -1; });
        if (hitAll) matched.push(m);
      }
    });
    return matched;
  }

  function findPriceMatches(queryNorm, db) {
    const models = (db.models || []).filter(function (m) { return m.status !== 'Discontinued'; });
    // Check explicit MRP mentions: 3499, 3999, 4999, 5999
    const mrpNums = [3499, 3999, 4999, 5999];
    for (let i = 0; i < mrpNums.length; i++) {
      if (queryNorm.indexOf(String(mrpNums[i])) !== -1) {
        return {
          mrp: mrpNums[i],
          label: '₹' + mrpNums[i].toLocaleString('en-IN'),
          models: models.filter(function (m) { return Number(m.mrp) === mrpNums[i]; })
        };
      }
    }
    // Check "under 4000" / "below 5000" / "above 4000"
    const underMatch = queryNorm.match(/(?:under|below|less than|upto|up to)\s+(\d{4})/);
    if (underMatch) {
      const cap = Number(underMatch[1]);
      return {
        label: 'Under ₹' + cap.toLocaleString('en-IN'),
        models: models.filter(function (m) { return m.mrp && Number(m.mrp) <= cap; })
      };
    }
    const aboveMatch = queryNorm.match(/(?:above|over|more than)\s+(\d{4})/);
    if (aboveMatch) {
      const floor = Number(aboveMatch[1]);
      return {
        label: 'Above ₹' + floor.toLocaleString('en-IN'),
        models: models.filter(function (m) { return m.mrp && Number(m.mrp) >= floor; })
      };
    }
    return null;
  }

  function answerQuestion(question, db) {
    const q = String(question || '').trim();
    if (!q) {
      return {
        title: 'Ask Spec Pro AI',
        answer: 'Type any question about Spec Pro models, MRPs, specs, objections, FAQs, demo steps, or warranty.',
        links: []
      };
    }

    const qNorm = normalizeText(q);
    const tokens = tokenize(q);
    const activeModels = (db.models || []).filter(function (m) { return m.status !== 'Discontinued'; });
    const wantHindi = qNorm.indexOf('hindi') !== -1 || qNorm.indexOf('hinglish') !== -1;

    // 1. Margin / Wholesale / Dealer Commercial boundary check
    if (/\b(margin|commission|wholesale|dealer price|distributor price|credit period|payment terms)\b/.test(qNorm)) {
      return {
        title: 'Commercial & Margin Policy',
        answer:
          'Retailer margins, wholesale pricing, and commercial/payment terms are not listed in this Store Academy portal. Commercial structures are discussed individually with Spec Pro management.\n\n' +
          'For official partner terms, please contact Spec Pro Support at ' + (db.brand.supportContact || '+91 8168787860') + '.',
        links: [{ label: 'Warranty & Support', route: 'module-warranty' }]
      };
    }

    // 2. Unverified / Missing technical details guard
    if (/\b(grams|exact weight|bluetooth version|bluetooth range|meters|return policy|refund|turnaround|official website|website url)\b/.test(qNorm)) {
      return {
        title: 'Verification Notice (Not Listed in Portal)',
        answer:
          'Exact unverified numbers (such as exact frame weight in grams, Bluetooth version/range in meters, replacement turnaround days, return policy details, or website URL) are not specified in the loaded Spec Pro knowledge base.\n\n' +
          'Please verify directly with the latest Spec Pro product catalogue or contact Spec Pro Support at ' + (db.brand.supportContact || '+91 8168787860') + '.',
        links: [{ label: 'Warranty & Support', route: 'module-warranty' }, { label: 'Product Catalogue', route: 'catalogue' }]
      };
    }

    // 3. Direct Model Lookup (e.g. "Ace", "Conqr Clear", "SP-07", "Silicon Gold")
    const exactModels = findExactModels(qNorm, db);
    if (exactModels.length > 0 && exactModels.length <= 4) {
      const m = exactModels[0];
      const cols = (m.colours || []).map(function (c) { return c.name; }).join(', ') || 'Black';
      const mrpTxt = m.mrp ? ('₹' + Number(m.mrp).toLocaleString('en-IN')) : (m.priceCategory || 'Verify in price list');
      const lines = exactModels.map(function (item) {
        const p = item.mrp ? ('₹' + Number(item.mrp).toLocaleString('en-IN')) : 'Verify MRP';
        const c = (item.colours || []).map(function (x) { return x.name; }).join(', ');
        return '• ' + item.name + ' (' + item.sku + ') — ' + p + ' | Colour: ' + c + (item.featured ? ' | ★ Recommended Starter' : '');
      }).join('\n');

      return {
        title: exactModels.length === 1 ? (m.name + ' (' + m.sku + ')') : ('Matching Models (' + exactModels.length + ')'),
        modelCard: exactModels.length === 1 ? m : null,
        answer:
          lines + '\n\n' +
          '• Category: ' + (m.category || 'Bluetooth Smart Audio Glasses') + ' (Audio-only, NO camera)\n' +
          '• Frame & Lens: ' + (m.frameMaterial || 'Premium Acetate') + ' · ' + (m.description || '') + '\n' +
          '• Key Features: ' + (m.specialFeatures || '') + '\n' +
          '• Warranty: ' + (db.warranty.technicalWarranty || '12 months') + ' technical & ' + (db.warranty.frameWarranty || '24 months') + ' frame.',
        links: [
          { label: 'Open Catalogue', route: 'catalogue' },
          { label: 'Know Your Product', route: 'module-specs' }
        ]
      };
    }

    // 4. Price / MRP Tier Lookup (e.g. "models at 3999", "under 4000")
    const priceMatch = findPriceMatches(qNorm, db);
    if (priceMatch) {
      const list = priceMatch.models.map(function (m) {
        return '• ' + m.sku + ' — ' + m.name + ' (₹' + Number(m.mrp).toLocaleString('en-IN') + ')' + (m.featured ? ' ★ Starter' : '');
      }).join('\n');
      return {
        title: 'Spec Pro Models — ' + priceMatch.label + ' (' + priceMatch.models.length + ')',
        answer:
          (priceMatch.models.length ? list : 'No active models matched that price filter.') +
          '\n\nAll active models ship with Clear lenses by default, support prescription lenses, and carry ' +
          (db.warranty.technicalWarranty || '12 months') + ' technical & ' + (db.warranty.frameWarranty || '24 months') + ' frame warranty.',
        links: [{ label: 'Open Catalogue', route: 'catalogue' }]
      };
    }

    // 5. Recommended Starter / Featured Models
    if (/\b(starter|start with|featured|which 6|which 8|recommend|top models)\b/.test(qNorm)) {
      const starters = activeModels.filter(function (m) { return m.featured; });
      const list = starters.map(function (m) {
        return '• ' + m.sku + ' — ' + m.name + ' (₹' + Number(m.mrp).toLocaleString('en-IN') + ', ' + ((m.colours && m.colours[0] && m.colours[0].name) || 'Black') + ')';
      }).join('\n');
      return {
        title: 'Recommended Starter Models (' + starters.length + ')',
        answer:
          'These ' + starters.length + ' models are marked as Recommended Starter / Featured (2 from each MRP segment):\n\n' +
          list + '\n\nAll ' + activeModels.length + ' active models are audio-only (no camera) and support prescription lenses.',
        links: [{ label: 'View in Catalogue', route: 'catalogue' }]
      };
    }

    // 6. 5% Temple Support System & Warranty
    if (/\b(temple|temples|5%|warranty|guarantee|complaint|spare)\b/.test(qNorm)) {
      const w = db.warranty || {};
      const tiers = (w.templeTiers || []).map(function (t) {
        return '• ' + t.orderQty + ' units → ' + t.freePairs + ' pairs of spare temples FREE';
      }).join('\n');
      const steps = (w.complaintSteps || []).map(function (s, idx) {
        return (idx + 1) + '. ' + s.title + ': ' + s.detail;
      }).join('\n');
      return {
        title: 'Warranty & 5% Temple Support System',
        answer:
          '• Technical Components Warranty: ' + (w.technicalWarranty || '12 months') + '\n' +
          '• Frame Warranty: ' + (w.frameWarranty || '24 months') + '\n' +
          '• Charging: ' + (w.chargingMethod || 'Magnetic pogo-pin charging') + ' (' + (w.chargingTime || 'Approx. 30 minutes') + ')\n\n' +
          (w.templeSupportTitle || 'Temple Support System') + ':\n' +
          (w.templeSupportSummary || '') + '\n' +
          tiers + '\n\n' +
          'Store Reminder: ' + (w.templeSupportWarning || '') +
          (steps ? '\n\nComplaint Handling Steps:\n' + steps : ''),
        links: [{ label: 'Open Module 9: Warranty', route: 'module-warranty' }]
      };
    }

    // 7. Camera / Ray-Ban Meta comparison
    if (/\b(camera|photo|video|ray-ban|rayban|meta|competitor|compare|difference)\b/.test(qNorm)) {
      const ct = db.comparisonTable || {};
      const rows = (ct.rows || []).map(function (r) {
        return '• ' + r.aspect + ':\n  - Spec Pro: ' + resolve(r.specPro, db) + '\n  - Camera Glasses: ' + resolve(r.competitor, db);
      }).join('\n');
      return {
        title: ct.title || 'Audio-Only vs. Camera Smart Glasses',
        answer:
          (db.brand.audioOnlyNotice || 'Spec Pro products are AUDIO-ONLY smart glasses with NO camera.') + '\n\n' +
          rows,
        links: [
          { label: 'Module 1: Intro', route: 'module-intro' },
          { label: 'Objection Handling', route: 'module-objections' }
        ]
      };
    }

    // 8. Colour / Clear / White / Gold queries
    if (/\b(colour|colours|color|colors|clear frame|white frame|gold frame)\b/.test(qNorm)) {
      const colSpec = (db.specs || []).find(function (s) { return s.id === 'colour_availability'; });
      const nonBlack = activeModels.filter(function (m) {
        const c = (m.colours || []).map(function (x) { return x.name; }).join(' ').toLowerCase();
        return c !== 'black';
      }).map(function (m) {
        return '• ' + m.name + ' (' + m.sku + ') — ' + ((m.colours && m.colours[0] && m.colours[0].name) || '') + ' · ₹' + Number(m.mrp).toLocaleString('en-IN');
      }).join('\n');
      return {
        title: 'Colours & Clear Lens Availability',
        answer:
          (colSpec ? colSpec.value : 'Black, Clear, White, and Gold across 29 models (default Clear lens).') + '\n\n' +
          'Non-Black / Special Finish Models:\n' + nonBlack,
        links: [{ label: 'Filter by Colour in Catalogue', route: 'catalogue' }]
      };
    }

    // 8b. Brand Credibility / Exhibitions / Partner / Contact queries
    if (/\b(exhibition|exhibitions|lawrence|mayo|pan india|credibility|patna|mumbai|chennai|jaipur|support number|contact|helpline)\b/.test(qNorm)) {
      return {
        title: 'Spec Pro Brand Credibility & Support',
        answer:
          '• Brand: ' + (db.brand.name || 'SPEC PRO') + ' — ' + (db.brand.positioning || '') + '\n' +
          '• Presence & Proof: ' + (db.brand.credibilityNote || 'PAN India retail presence including Lawrence & Mayo.') + '\n' +
          '• Active Collection: ' + activeModels.length + ' audio-only models (NO camera)\n' +
          '• Support Contact: ' + (db.brand.supportContact || '+91 8168787860'),
        links: [
          { label: 'Module 1: Intro', route: 'module-intro' },
          { label: 'Warranty & Support', route: 'module-warranty' }
        ]
      };
    }

    // 9. General Search & Ranking across Objections, FAQs, Specs, Features, Sales Scripts, Demo, Customer Profiles, Glossary
    const candidates = [];

    (db.objections || []).forEach(function (o) {
      const s = scoreText(o.category + ' ' + o.question + ' ' + o.concern + ' ' + o.response, tokens);
      if (s > 0) {
        let body = 'Customer says: “' + o.question + '”\n\nVerified Reply:\n' + resolve(o.response, db);
        if ((wantHindi || o.responseHi) && o.responseHi) {
          body += '\n\nHindi Script:\n' + resolve(o.responseHi, db);
        }
        if (o.demonstrate) body += '\n\nLive Demo Tip: ' + resolve(o.demonstrate, db);
        if (o.whatNotToSay) body += '\n\nAvoid Saying: ' + resolve(o.whatNotToSay, db);
        candidates.push({ score: s + 2, title: 'Objection: ' + o.question, answer: body, route: 'module-objections', routeLabel: 'Objection Handling' });
      }
    });

    (db.faqs || []).forEach(function (f) {
      const s = scoreText(f.category + ' ' + f.question + ' ' + f.answer, tokens);
      if (s > 0) {
        candidates.push({
          score: s + 2,
          title: 'FAQ: ' + f.question,
          answer: resolve(f.answer, db),
          route: 'module-faq',
          routeLabel: 'Open FAQs'
        });
      }
    });

    (db.features || []).forEach(function (f) {
      const s = scoreText(f.name + ' ' + f.whatIsIt + ' ' + f.customerBenefit + ' ' + f.howToExplain, tokens);
      if (s > 0) {
        candidates.push({
          score: s + 1,
          title: 'Feature: ' + f.name,
          answer:
            resolve(f.whatIsIt, db) + '\n\n• Customer Benefit: ' + resolve(f.customerBenefit, db) +
            '\n• How to Explain: ' + resolve(f.howToExplain, db) +
            '\n• How to Demo: ' + resolve(f.howToDemonstrate, db),
          route: 'module-features',
          routeLabel: 'Module 3: Features'
        });
      }
    });

    (db.specs || []).forEach(function (sp) {
      const s = scoreText(sp.label + ' ' + sp.value + ' ' + sp.category, tokens);
      if (s > 0) {
        candidates.push({
          score: s + 1,
          title: 'Specification: ' + sp.label,
          answer: sp.label + ': ' + resolve(sp.value, db) + ' (' + sp.category + ')',
          route: 'module-specs',
          routeLabel: 'Module 2: Specs'
        });
      }
    });

    (db.salesScripts || []).forEach(function (sc) {
      const s = scoreText(sc.category + ' ' + sc.customerType + ' ' + sc.title + ' ' + sc.english, tokens);
      if (s > 0) {
        candidates.push({
          score: s,
          title: 'Sales Script: ' + sc.title,
          answer: 'English:\n' + resolve(sc.english, db) + (sc.hindi ? '\n\nHindi:\n' + resolve(sc.hindi, db) : ''),
          route: 'module-sell',
          routeLabel: 'Module 5: How to Sell'
        });
      }
    });

    (db.salesStages || []).forEach(function (st) {
      const s = scoreText(st.title + ' ' + st.guidance + ' ' + st.englishScript, tokens);
      if (s > 0) {
        candidates.push({
          score: s,
          title: 'Sales Stage: ' + st.title,
          answer: resolve(st.guidance, db) + '\n\nScript:\n' + resolve(st.englishScript, db) + (st.hindiScript ? '\n\nHindi:\n' + resolve(st.hindiScript, db) : ''),
          route: 'module-sell',
          routeLabel: 'Module 5: How to Sell'
        });
      }
    });

    (db.customerProfiles || []).forEach(function (cp) {
      const s = scoreText(cp.type + ' ' + cp.needs + ' ' + cp.suggestedPitch, tokens);
      if (s > 0) {
        candidates.push({
          score: s,
          title: 'Customer Profile: ' + cp.type,
          answer:
            '• Needs: ' + resolve(cp.needs, db) +
            '\n• Motivations: ' + resolve(cp.motivations, db) +
            '\n• Suggested Pitch: ' + resolve(cp.suggestedPitch, db) +
            '\n• Demo Tip: ' + resolve(cp.demoApproach, db),
          route: 'module-customers',
          routeLabel: 'Module 6: Customers'
        });
      }
    });

    (db.glossary || []).forEach(function (g) {
      const s = scoreText(g.term + ' ' + g.definition, tokens);
      if (s > 0) {
        candidates.push({
          score: s,
          title: 'Glossary: ' + g.term,
          answer: resolve(g.definition, db),
          route: 'glossary',
          routeLabel: 'Open Glossary'
        });
      }
    });

    // Demo steps summary if asked about demonstration
    if (/\b(demo|demonstrate|demonstration|steps|checklist)\b/.test(qNorm) && Array.isArray(db.demoSteps)) {
      const stepsTxt = db.demoSteps.map(function (d) {
        return d.stepNumber + '. ' + d.title + ' — ' + resolve(d.instruction, db);
      }).join('\n');
      candidates.push({
        score: 20,
        title: 'Product Demonstration Guide (' + db.demoSteps.length + ' Steps)',
        answer: stepsTxt,
        route: 'module-demo',
        routeLabel: 'Module 4: Demo Guide'
      });
    }

    // Do's and Don'ts if asked
    if (/\b(do and dont|dos and donts|rules|mistake|mistakes|never say|avoid)\b/.test(qNorm) && db.dosAndDonts) {
      const dos = (db.dosAndDonts.dos || []).map(function (x) { return '✓ ' + x.title + ': ' + resolve(x.detail, db); }).join('\n');
      const donts = (db.dosAndDonts.donts || []).map(function (x) { return '✕ ' + x.title + ': ' + resolve(x.detail, db); }).join('\n');
      candidates.push({
        score: 18,
        title: "Spec Pro Store Do's & Don'ts",
        answer: "DO's:\n" + dos + "\n\nDON'Ts:\n" + donts,
        route: 'module-dos-donts',
        routeLabel: "Module 10: Do's & Don'ts"
      });
    }

    // Overview / Summary / Pitch / What is Spec Pro
    if (/\b(what is spec|overview|summary|about spec|all pricing|mrp segments|how many models)\b/.test(qNorm)) {
      const pricing = (db.pricingCategories || []).map(function (p) { return p.label; }).join(', ');
      candidates.push({
        score: 16,
        title: 'Spec Pro Overview & Key Facts',
        answer:
          resolve((db.quickRef && db.quickRef.whatIsSpecPro) || db.brand.coreMessage, db) + '\n\n' +
          '• Active Models: ' + activeModels.length + ' models (Clear lens default, Rx supported on all)\n' +
          '• MRP Segments: ' + pricing + '\n' +
          '• Battery & Charge: Up to 5 hours | ~30 min magnetic pogo-pin\n' +
          '• Protection: IPX5 water resistant | Audio-only (NO camera)\n' +
          '• Warranty: 12 months technical & 24 months frame\n' +
          '• 20-Second Pitch: ' + resolve((db.quickRef && db.quickRef.pitch20Sec) || '', db),
        links: [{ label: 'Quick Reference', route: 'module-quickref' }],
        route: 'module-quickref',
        routeLabel: 'Quick Reference'
      });
    }

    candidates.sort(function (a, b) { return b.score - a.score; });

    if (candidates.length > 0 && candidates[0].score >= 4) {
      const best = candidates[0];
      const extra = candidates.slice(1, 3).filter(function (c) { return c.score >= best.score * 0.65 && c.title !== best.title; });
      let combinedAnswer = best.answer;
      if (extra.length > 0) {
        combinedAnswer += '\n\n---\nRelated Information:\n' + extra.map(function (e) {
          return '• ' + e.title + ':\n' + e.answer;
        }).join('\n\n');
      }
      const links = [{ label: best.routeLabel, route: best.route }];
      extra.forEach(function (e) {
        if (!links.some(function (l) { return l.route === e.route; })) {
          links.push({ label: e.routeLabel, route: e.route });
        }
      });
      return {
        title: best.title,
        answer: combinedAnswer,
        links: links
      };
    }

    return {
      title: 'Not Found in Verified Knowledge Base',
      answer:
        'I could not find a verified answer to “' + q + '” in the loaded Spec Pro database.\n\n' +
        'You can ask me about:\n' +
        '• Any of the ' + activeModels.length + ' models (e.g., "Ace", "Conqr Clear", "models at ₹3,999", "starter models")\n' +
        '• Specs & features (battery, charging, IPX5, Siri/Google Assistant, Clear/Rx lenses)\n' +
        '• Customer objections, FAQs, 20-sec sales pitch & demo steps\n' +
        '• Warranty (12m tech / 24m frame) & 5% Temple Support System\n\n' +
        'For unverified details, contact Spec Pro Support at ' + (db.brand.supportContact || '+91 8168787860') + '.',
      links: [
        { label: 'Product Catalogue', route: 'catalogue' },
        { label: 'Quick Reference', route: 'module-quickref' }
      ]
    };
  }

  global.SpecProAI = {
    ask: answerQuestion
  };
})(window);

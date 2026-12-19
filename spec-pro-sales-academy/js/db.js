/**
 * SPEC PRO – Persistent Central Database & Cloud-Ready Storage Layer
 * Uses IndexedDB as primary local storage with localStorage fallback.
 * Note: Browser storage is local to this browser & device.
 */
(function (global) {
  'use strict';

  const IDB_NAME = 'SpecProAcademyDB';
  const IDB_VERSION = 1;
  const STORE_NAME = 'kv_store';
  const KEY_DB = 'central_database_v1';
  const KEY_PROGRESS = 'staff_progress_v1';

  let dbInstance = null;
  let dirtyFlag = false;

  function openIDB() {
    return new Promise(function (resolve, reject) {
      if (!global.indexedDB) {
        return reject(new Error('IndexedDB not supported'));
      }
      if (dbInstance) return resolve(dbInstance);
      const req = global.indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = function (e) {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = function (e) {
        dbInstance = e.target.result;
        resolve(dbInstance);
      };
      req.onerror = function (e) {
        reject(e.target.error || new Error('IndexedDB error'));
      };
    });
  }

  function idbGet(key) {
    return openIDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(key);
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      });
    }).catch(function () {
      try {
        const raw = global.localStorage.getItem('specpro_' + key);
        return raw ? JSON.parse(raw) : undefined;
      } catch (e) {
        return undefined;
      }
    });
  }

  function idbSet(key, value) {
    try {
      global.localStorage.setItem('specpro_' + key, JSON.stringify(value));
    } catch (e) {
      // Ignore quota errors on fallback mirror if large images are stored in IDB
    }
    return openIDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(value, key);
        req.onsuccess = function () { resolve(true); };
        req.onerror = function () { reject(req.error); };
      });
    }).catch(function () {
      return true;
    });
  }

  function migrateDatabase(saved) {
    const defaults = global.SpecProDefaults.getDefaultDB();
    // If js/default-data.js on disk has a newer version than this browser's IndexedDB cache,
    // automatically load the newer folder file so Edge, Chrome, and GitHub stay in sync.
    if (defaults.version && (!saved.version || Number(saved.version) < Number(defaults.version))) {
      return defaults;
    }
    if (!saved.moduleMeta) saved.moduleMeta = defaults.moduleMeta;
    Object.keys(defaults.moduleMeta).forEach(function (k) {
      if (!saved.moduleMeta[k]) saved.moduleMeta[k] = defaults.moduleMeta[k];
    });
    if (!saved.comparisonTable) saved.comparisonTable = defaults.comparisonTable;
    if (!saved.quickRef) saved.quickRef = defaults.quickRef;
    if (!Array.isArray(saved.quickRef.keyFeatures)) saved.quickRef.keyFeatures = defaults.quickRef.keyFeatures;
    if (!saved.header) saved.header = defaults.header;
    Object.keys(defaults.header).forEach(function (k) {
      if (saved.header[k] === undefined) saved.header[k] = defaults.header[k];
    });
    if (!saved.settings) saved.settings = defaults.settings;
    if (!saved.settings.adminPasscode || saved.settings.adminPasscode === 'specpro2026') {
      saved.settings.adminPasscode = defaults.settings.adminPasscode;
    }
    if (!saved.settings.retailPasscode) saved.settings.retailPasscode = defaults.settings.retailPasscode;
    if (saved.settings.requireRetailLogin === undefined) saved.settings.requireRetailLogin = true;
    return saved;
  }

  function buildDefaultDataJS(dbObj) {
    const defaults = global.SpecProDefaults.getDefaultDB();
    const nextVersion = Math.max(Number(dbObj.version || 2), Number(defaults.version || 2)) + 1;
    const snapshot = JSON.parse(JSON.stringify(dbObj));
    snapshot.version = nextVersion;
    snapshot.lastUpdated = new Date().toISOString();
    dbObj.version = nextVersion;
    dbObj.lastUpdated = snapshot.lastUpdated;

    const jsonText = JSON.stringify(snapshot, null, 2).replace(/<\/script/gi, '<\\/script');
    return '/**\n' +
      ' * SPEC PRO – Central Default Database (Saved from Admin Portal)\n' +
      ' * Version: ' + nextVersion + ' | Saved: ' + snapshot.lastUpdated + '\n' +
      ' */\n' +
      '(function (global) {\n' +
      '  \'use strict\';\n\n' +
      '  const DEFAULT_DB = ' + jsonText + ';\n\n' +
      '  function createInitialModels() {\n' +
      '    return JSON.parse(JSON.stringify(DEFAULT_DB.models || []));\n' +
      '  }\n\n' +
      '  global.SpecProDefaults = {\n' +
      '    createInitialModels: createInitialModels,\n' +
      '    getDefaultDB: function () {\n' +
      '      return JSON.parse(JSON.stringify(DEFAULT_DB));\n' +
      '    }\n' +
      '  };\n' +
      '})(window);\n';
  }

  // Cloud-ready adapter interface (local default; ready to swap for Supabase/Firebase)
  const StorageAdapter = {
    mode: 'IndexedDB (Local Browser Storage)',
    loadDatabase: async function () {
      const saved = await idbGet(KEY_DB);
      if (saved && typeof saved === 'object' && Array.isArray(saved.models)) {
        const migrated = migrateDatabase(saved);
        await idbSet(KEY_DB, migrated);
        return migrated;
      }
      const defaults = global.SpecProDefaults.getDefaultDB();
      await idbSet(KEY_DB, defaults);
      return defaults;
    },
    saveDatabase: async function (dbObj) {
      dbObj.lastUpdated = new Date().toISOString();
      await idbSet(KEY_DB, dbObj);
      dirtyFlag = false;
      return dbObj;
    },
    loadProgress: async function () {
      const saved = await idbGet(KEY_PROGRESS);
      if (saved && typeof saved === 'object') return saved;
      return {
        completedModules: [],
        demoChecklist: [],
        bookmarks: [],
        quizHistory: [],
        roleplayAnswers: {},
        theme: 'light'
      };
    },
    saveProgress: async function (progress) {
      await idbSet(KEY_PROGRESS, progress);
      return progress;
    },
    resetDatabase: async function () {
      const defaults = global.SpecProDefaults.getDefaultDB();
      await idbSet(KEY_DB, defaults);
      dirtyFlag = false;
      return defaults;
    },
    exportJSON: function (dbObj) {
      const payload = {
        app: 'SPEC PRO – Retail Partner Sales Academy',
        exportedAt: new Date().toISOString(),
        schemaVersion: 1,
        data: dbObj
      };
      return JSON.stringify(payload, null, 2);
    },
    exportFolderFileJS: async function (dbObj) {
      const fileContent = buildDefaultDataJS(dbObj);
      await this.saveDatabase(dbObj);

      const isFileProto = global.location && global.location.protocol === 'file:';
      if (!isFileProto && typeof global.showSaveFilePicker === 'function') {
        try {
          const handle = await global.showSaveFilePicker({
            suggestedName: 'default-data.js',
            types: [{ description: 'JavaScript File', accept: { 'text/javascript': ['.js'] } }]
          });
          const writable = await handle.createWritable();
          await writable.write(fileContent);
          await writable.close();
          return { method: 'picker', version: dbObj.version };
        } catch (err) {
          if (err && err.name === 'AbortError') {
            return { method: 'cancelled', version: dbObj.version };
          }
        }
      }

      const blob = new Blob([fileContent], { type: 'application/javascript;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'default-data.js';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      return { method: 'download', version: dbObj.version };
    },
    validateImport: function (jsonText) {
      let parsed;
      try {
        parsed = JSON.parse(jsonText);
      } catch (e) {
        return { valid: false, error: 'Invalid JSON syntax: ' + e.message };
      }
      const candidate = parsed && parsed.data ? parsed.data : parsed;
      const requiredArrays = ['models', 'specs', 'features', 'objections', 'faqs', 'quizQuestions'];
      for (let i = 0; i < requiredArrays.length; i++) {
        if (!candidate || !Array.isArray(candidate[requiredArrays[i]])) {
          return { valid: false, error: 'Missing required collection "' + requiredArrays[i] + '" in backup file.' };
        }
      }
      if (!candidate.brand || !candidate.homepage) {
        return { valid: false, error: 'Missing brand or homepage configuration in backup file.' };
      }
      return { valid: true, data: migrateDatabase(candidate) };
    }
  };

  global.addEventListener('beforeunload', function (e) {
    if (dirtyFlag) {
      e.preventDefault();
      e.returnValue = 'You have unsaved edits in Admin Mode. Are you sure you want to leave?';
      return e.returnValue;
    }
  });

  global.SpecProDB = {
    adapter: StorageAdapter,
    setDirty: function (val) { dirtyFlag = !!val; },
    isDirty: function () { return dirtyFlag; },
    getStorageMode: function () { return StorageAdapter.mode; }
  };
})(window);

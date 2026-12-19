/**
 * SPEC PRO – Reusable UI Components & Utilities
 */
(function (global) {
  'use strict';

  function showToast(message, type) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast ' + (type || 'info');
    el.textContent = message;
    container.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transition = 'opacity 200ms ease';
      setTimeout(function () { el.remove(); }, 220);
    }, 3200);
  }

  function openModal(options) {
    const root = document.getElementById('modal-root');
    const dialog = document.getElementById('modal-dialog');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    const footerEl = document.getElementById('modal-footer');
    if (!root || !dialog) return;

    dialog.className = 'modal-dialog ' + (options.sizeClass || '');
    titleEl.textContent = options.title || '';
    if (typeof options.bodyHTML === 'string') {
      bodyEl.innerHTML = options.bodyHTML;
    } else if (options.bodyNode) {
      bodyEl.innerHTML = '';
      bodyEl.appendChild(options.bodyNode);
    }
    footerEl.innerHTML = '';
    if (Array.isArray(options.buttons) && options.buttons.length) {
      options.buttons.forEach(function (b) {
        const btn = document.createElement('button');
        btn.type = b.type || 'button';
        btn.className = 'btn ' + (b.className || 'btn-secondary');
        btn.textContent = b.label;
        btn.addEventListener('click', function () {
          if (b.onClick) b.onClick({ close: closeModal, body: bodyEl });
        });
        footerEl.appendChild(btn);
      });
      footerEl.hidden = false;
    } else {
      footerEl.hidden = true;
    }
    root.hidden = false;
    if (options.onOpen) options.onOpen(bodyEl);
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    if (root) root.hidden = true;
    if (global.SpecProDB) global.SpecProDB.setDirty(false);
  }

  function confirmDialog(title, message, okLabel, okClass) {
    return new Promise(function (resolve) {
      const root = document.getElementById('confirm-root');
      const titleEl = document.getElementById('confirm-title');
      const bodyEl = document.getElementById('confirm-body');
      const cancelBtn = document.getElementById('confirm-cancel-btn');
      const okBtn = document.getElementById('confirm-ok-btn');

      titleEl.textContent = title || 'Confirm Action';
      bodyEl.innerHTML = '<p style="margin:0">' + global.SpecProTemplates.escapeHTML(message) + '</p>';
      okBtn.textContent = okLabel || 'Confirm';
      okBtn.className = 'btn ' + (okClass || 'btn-danger');
      root.hidden = false;

      function cleanup(result) {
        root.hidden = true;
        cancelBtn.removeEventListener('click', onCancel);
        okBtn.removeEventListener('click', onOk);
        resolve(result);
      }
      function onCancel() { cleanup(false); }
      function onOk() { cleanup(true); }

      cancelBtn.addEventListener('click', onCancel);
      okBtn.addEventListener('click', onOk);
    });
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg || 'Copied to clipboard!', 'success');
      }).catch(function () {
        fallbackCopy(text, successMsg);
      });
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg || 'Copied to clipboard!', 'success');
    } catch (e) {
      showToast('Unable to copy automatically.', 'warning');
    }
    ta.remove();
  }

  function getEyewearPlaceholderSVG(frameColorHex, sku) {
    const color = frameColorHex || '#111827';
    const label = global.SpecProTemplates.escapeHTML(sku || 'SPEC PRO');
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 140" width="320" height="140">' +
      '<defs>' +
      '<linearGradient id="lensGrad" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#38bdf8" stop-opacity="0.18"/>' +
      '<stop offset="100%" stop-color="#0070f3" stop-opacity="0.06"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<path d="M22 52 L60 44 L138 44 Q146 44 150 54 L170 54 Q174 44 182 44 L260 44 L298 52" fill="none" stroke="' + color + '" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="44" y="42" width="96" height="58" rx="16" fill="url(#lensGrad)" stroke="' + color + '" stroke-width="7"/>' +
      '<rect x="180" y="42" width="96" height="58" rx="16" fill="url(#lensGrad)" stroke="' + color + '" stroke-width="7"/>' +
      '<path d="M140 58 Q160 50 180 58" fill="none" stroke="' + color + '" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="282" cy="50" r="3" fill="#0ea5e9"/>' +
      '<circle cx="38" cy="50" r="3" fill="#0ea5e9"/>' +
      '<text x="160" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="700" fill="#64748b" letter-spacing="1.5">' + label + ' · SMART AUDIO</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function getModelPrimaryImage(model) {
    if (model && Array.isArray(model.images) && model.images.length && model.images[0]) {
      return model.images[0];
    }
    const firstHex = model && Array.isArray(model.colours) && model.colours[0] ? model.colours[0].hex : '#111827';
    return getEyewearPlaceholderSVG(firstHex, model ? model.sku : 'SPEC PRO');
  }

  function readImageFileAsDataURL(file, maxDim) {
    maxDim = maxDim || 900;
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onerror = function () { reject(new Error('Failed to read image file')); };
      reader.onload = function (ev) {
        const img = new Image();
        img.onerror = function () { resolve(ev.target.result); };
        img.onload = function () {
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            const ratio = Math.min(maxDim / w, maxDim / h);
            w = Math.round(w * ratio);
            h = Math.round(h * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/webp', 0.85));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function statusBadgeHTML(status) {
    const map = {
      'Available': 'badge-success',
      'New Arrival': 'badge-blue',
      'Out of Stock': 'badge-warning',
      'Discontinued': 'badge-danger'
    };
    const cls = map[status] || 'badge-neutral';
    return '<span class="badge ' + cls + '">' + global.SpecProTemplates.escapeHTML(status || 'Available') + '</span>';
  }

  function renderBookmarkBtn(type, itemId, title, route, isSaved) {
    const e = global.SpecProTemplates.escapeHTML;
    return '<button type="button" class="btn btn-sm ' + (isSaved ? 'btn-primary' : 'btn-secondary') + ' js-bookmark-btn" ' +
      'data-btype="' + e(type) + '" data-bid="' + e(itemId) + '" data-btitle="' + e(title) + '" data-broute="' + e(route) + '">' +
      (isSaved ? '★ Saved' : '☆ Bookmark') +
      '</button>';
  }

  global.SpecProUI = {
    showToast: showToast,
    openModal: openModal,
    closeModal: closeModal,
    confirmDialog: confirmDialog,
    copyText: copyText,
    getEyewearPlaceholderSVG: getEyewearPlaceholderSVG,
    getModelPrimaryImage: getModelPrimaryImage,
    readImageFileAsDataURL: readImageFileAsDataURL,
    statusBadgeHTML: statusBadgeHTML,
    renderBookmarkBtn: renderBookmarkBtn
  };
})(window);

(function (global) {
  'use strict';

  function formatBytes(bytes) {
    if (!bytes || bytes < 1024) return '1 KB';
    if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function readAsDataUrl(file) {
    return new Promise(function (resolve) {
      var reader = new FileReader();
      reader.onload = function (ev) {
        resolve(typeof ev.target.result === 'string' ? ev.target.result : '');
      };
      reader.onerror = function () {
        resolve('');
      };
      reader.readAsDataURL(file);
    });
  }

  function buildPreviewNode(item, onRemove) {
    var row = document.createElement('div');
    row.className = 'file-preview-card file-preview-compact visible';

    var left = document.createElement('div');
    left.className = 'file-preview-left';

    var iconWrap = document.createElement('div');
    iconWrap.className = 'file-preview-icon';
    iconWrap.innerHTML =
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
        '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>' +
        '<polyline points="14 2 14 8 20 8"/>' +
      '</svg>';

    var info = document.createElement('div');
    info.className = 'file-preview-info';

    var nameEl = document.createElement('div');
    nameEl.className = 'file-preview-name';
    nameEl.textContent = item.name;

    var metaEl = document.createElement('div');
    metaEl.className = 'file-preview-meta';
    metaEl.textContent = formatBytes(item.sizeBytes) + (item.dataUrl ? ' · Ready to submit' : ' · Preparing...');

    info.appendChild(nameEl);
    info.appendChild(metaEl);
    left.appendChild(iconWrap);
    left.appendChild(info);

    var removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'file-remove-btn';
    removeBtn.title = 'Remove ' + item.name;
    removeBtn.setAttribute('aria-label', 'Remove ' + item.name);
    removeBtn.textContent = '\u2715';
    removeBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      onRemove(item.id);
    });

    row.appendChild(left);
    row.appendChild(removeBtn);
    return row;
  }

  /**
   * Initializes multi-file attachment selection, drag-and-drop, chip previews,
   * and combined size validation for portfolio contact forms.
   */
  global.initMultiAttachmentUploader = function (opts) {
    var cfg = opts || {};
    var uploadZone = cfg.uploadZone;
    var fileInput = cfg.fileInput;
    var previewContainer = cfg.previewContainer;
    var maxFiles = cfg.maxFiles || 5;
    var maxTotalBytes = cfg.maxTotalBytes || 3 * 1024 * 1024;
    var onError = typeof cfg.onError === 'function' ? cfg.onError : function () {};

    var items = [];
    var nextId = 1;

    function getTotalBytes() {
      return items.reduce(function (sum, it) { return sum + (it.sizeBytes || 0); }, 0);
    }

    function render() {
      if (!previewContainer) return;
      previewContainer.innerHTML = '';
      previewContainer.classList.toggle('visible', items.length > 0);
      items.forEach(function (it) {
        previewContainer.appendChild(buildPreviewNode(it, function (idToRemove) {
          items = items.filter(function (x) { return x.id !== idToRemove; });
          if (fileInput) fileInput.value = '';
          render();
        }));
      });
    }

    function addFiles(fileList) {
      if (!fileList || !fileList.length) return;
      var files = Array.prototype.slice.call(fileList);
      var errorMsg = '';

      files.forEach(function (file) {
        if (!file) return;
        var dup = items.some(function (it) { return it.name === file.name && it.sizeBytes === file.size; });
        if (dup) return;

        if (items.length >= maxFiles) {
          errorMsg = 'You can attach up to ' + maxFiles + ' files per inquiry.';
          return;
        }
        if (getTotalBytes() + file.size > maxTotalBytes) {
          errorMsg = 'Total attachments exceed 3MB limit. Please choose smaller files or paste a Drive link in your brief.';
          return;
        }

        var entry = {
          id: nextId++,
          name: file.name,
          sizeBytes: file.size,
          dataUrl: '',
          readyPromise: null
        };
        entry.readyPromise = readAsDataUrl(file).then(function (dataUrl) {
          entry.dataUrl = dataUrl;
          render();
          return dataUrl;
        });
        items.push(entry);
      });

      if (errorMsg) onError(errorMsg);
      render();
    }

    if (fileInput) {
      fileInput.addEventListener('change', function (e) {
        if (e.target.files && e.target.files.length) {
          addFiles(e.target.files);
          fileInput.value = '';
        }
      });
    }

    if (uploadZone) {
      uploadZone.addEventListener('click', function (e) {
        if (e.target !== fileInput && fileInput) {
          fileInput.click();
        }
      });

      ['dragenter', 'dragover'].forEach(function (evt) {
        uploadZone.addEventListener(evt, function (e) {
          e.preventDefault();
          uploadZone.classList.add('dragover');
        });
      });

      ['dragleave', 'drop'].forEach(function (evt) {
        uploadZone.addEventListener(evt, function (e) {
          e.preventDefault();
          uploadZone.classList.remove('dragover');
        });
      });

      uploadZone.addEventListener('drop', function (e) {
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
          addFiles(e.dataTransfer.files);
        }
      });
    }

    return {
      getAttachments: function () {
        return Promise.all(items.map(function (it) { return it.readyPromise; })).then(function () {
          return items
            .filter(function (it) { return Boolean(it.dataUrl); })
            .map(function (it) { return { name: it.name, data: it.dataUrl }; });
        });
      },
      count: function () {
        return items.length;
      },
      reset: function () {
        items = [];
        if (fileInput) fileInput.value = '';
        render();
      }
    };
  };
})(window);

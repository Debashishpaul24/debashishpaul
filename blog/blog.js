(function () {
  'use strict';

  // 1. Reading progress bar on individual article pages
  var progressBar = document.getElementById('blog-read-progress');
  var articleCard = document.querySelector('.article-card');
  if (progressBar && articleCard) {
    function updateProgress() {
      var rect = articleCard.getBoundingClientRect();
      var total = articleCard.offsetHeight - window.innerHeight * 0.45;
      if (total <= 0) {
        progressBar.style.width = '100%';
        return;
      }
      var scrolled = Math.max(0, -rect.top + 80);
      var pct = Math.min(100, Math.round((scrolled / total) * 100));
      progressBar.style.width = pct + '%';
    }
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  // 2. Copy button handler for article code blocks & snippet outputs
  document.querySelectorAll('.blog-copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var targetId = btn.getAttribute('data-copy-target');
      var codeEl = targetId ? document.getElementById(targetId) : null;
      if (!codeEl) {
        var block = btn.closest('.blog-code-block');
        codeEl = block ? block.querySelector('pre code') : null;
      }
      if (!codeEl || !navigator.clipboard) return;
      navigator.clipboard.writeText((codeEl.textContent || '').trim()).then(function () {
        var orig = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(function () {
          btn.textContent = orig;
        }, 1600);
      }).catch(function () { });
    });
  });

  // 3. Category filtering & instant search on /blog index
  var filterButtons = document.querySelectorAll('.blog-filter-pill');
  var cards = document.querySelectorAll('.blog-card[data-cat]');
  var searchInput = document.getElementById('blog-search-input');
  var countEl = document.getElementById('blog-visible-count');
  var emptyEl = document.getElementById('blog-empty-state');

  if (cards.length) {
    var activeCat = 'all';

    var applyFilters = function () {
      var query = (searchInput ? searchInput.value : '').trim().toLowerCase();
      var visibleCount = 0;

      cards.forEach(function (card) {
        var cat = card.getAttribute('data-cat') || '';
        var haystack = (card.getAttribute('data-keywords') || card.textContent || '').toLowerCase();
        var catMatch = activeCat === 'all' || cat === activeCat;
        var queryMatch = !query || haystack.indexOf(query) !== -1;
        var show = catMatch && queryMatch;
        card.classList.toggle('is-hidden', !show);
        if (show) visibleCount++;
      });

      if (countEl) {
        countEl.textContent = visibleCount + (visibleCount === 1 ? ' guide' : ' guides');
      }
      if (emptyEl) {
        emptyEl.classList.toggle('visible', visibleCount === 0);
      }
    };

    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeCat = btn.getAttribute('data-filter') || 'all';
        filterButtons.forEach(function (b) {
          b.classList.toggle('active', b === btn);
        });
        applyFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyFilters);
    }
  }

  // 4. Phase 2 Widget A: Interactive 60fps Add-to-Cart Morph & Pill Sandbox
  var morphWidget = document.getElementById('widget-cart-morph');
  if (morphWidget) {
    var quantities = {};
    var pill = document.getElementById('demo-cart-pill');
    var telemetry = document.getElementById('demo-cart-telemetry');

    var syncCartBar = function () {
      var total = 0;
      Object.keys(quantities).forEach(function (k) { total += quantities[k]; });
      if (pill) {
        pill.classList.toggle('has-items', total > 0);
        pill.textContent = total > 0
          ? 'View Cart -> (' + total + (total === 1 ? ' item' : ' items') + ')'
          : 'Cart Empty - Tap + Add';
      }
      if (telemetry) {
        telemetry.textContent = 'innerHTML Rebuilds: 0 | Active Items: ' + total;
      }
    };

    morphWidget.querySelectorAll('.demo-morph-slot').forEach(function (slot) {
      var id = slot.getAttribute('data-dish');
      quantities[id] = 0;
      var addBtn = slot.querySelector('.demo-layer-add');
      var decBtn = slot.querySelector('[data-action="dec"]');
      var incBtn = slot.querySelector('[data-action="inc"]');
      var digit = slot.querySelector('.demo-qty-digit');

      var setQty = function (next, dir) {
        quantities[id] = Math.max(0, next);
        slot.classList.toggle('is-active', quantities[id] > 0);
        if (digit) {
          digit.textContent = String(quantities[id]);
          digit.classList.remove('is-tick-up', 'is-tick-down');
          void digit.offsetWidth;
          digit.classList.add(dir < 0 ? 'is-tick-down' : 'is-tick-up');
          setTimeout(function () {
            digit.classList.remove('is-tick-up', 'is-tick-down');
          }, 160);
        }
        syncCartBar();
      };

      if (addBtn) addBtn.addEventListener('click', function () { setQty(1, 1); });
      if (incBtn) incBtn.addEventListener('click', function () { setQty(quantities[id] + 1, 1); });
      if (decBtn) decBtn.addEventListener('click', function () { setQty(quantities[id] - 1, -1); });
    });
  }

  // 5. Phase 2 Widget B: Interactive SEO Audit Checklist & WhatsApp Link Builder
  var seoWidget = document.getElementById('widget-seo-wa');
  if (seoWidget) {
    var checkboxes = seoWidget.querySelectorAll('.audit-item input[type="checkbox"]');
    var scoreBadge = document.getElementById('seo-audit-score');
    var updateAuditScore = function () {
      var checked = 0;
      checkboxes.forEach(function (cb) {
        var row = cb.closest('.audit-item');
        if (row) row.classList.toggle('is-checked', cb.checked);
        if (cb.checked) checked++;
      });
      if (scoreBadge) {
        scoreBadge.textContent = checked + ' / ' + checkboxes.length + ' Ready';
      }
    };
    checkboxes.forEach(function (cb) {
      cb.addEventListener('change', updateAuditScore);
    });
    updateAuditScore();

    var phoneInput = document.getElementById('wa-phone-input');
    var msgInput = document.getElementById('wa-msg-input');
    var codeOut = document.getElementById('wa-snippet-output');
    var previewLink = document.getElementById('wa-test-link');

    var updateWaSnippet = function () {
      var rawPhone = (phoneInput ? phoneInput.value : '919905608257').replace(/[^\d]/g, '') || '919905608257';
      var rawMsg = (msgInput ? msgInput.value : 'Hi, I would like a quick website quote.').trim() || 'Hi, I would like a quote.';
      var href = 'https://wa.me/' + rawPhone + '?text=' + encodeURIComponent(rawMsg);
      if (codeOut) {
        codeOut.textContent = '<a href="' + href + '" target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>';
      }
      if (previewLink) {
        previewLink.href = href;
      }
    };
    if (phoneInput) phoneInput.addEventListener('input', updateWaSnippet);
    if (msgInput) msgInput.addEventListener('input', updateWaSnippet);
    updateWaSnippet();
  }

  // 6. Phase 2 Widget C: Monthly UPI Fee vs Direct Settlement Savings Preset Switcher
  var upiWidget = document.getElementById('widget-upi-savings');
  if (upiWidget) {
    var volEl = document.getElementById('upi-vol-val');
    var feeEl = document.getElementById('upi-fee-val');
    var saveEl = document.getElementById('upi-year-val');
    var formatInr = function (num) {
      return 'Rs. ' + Number(num).toLocaleString('en-IN');
    };
    var applyPreset = function (btn) {
      var volume = Number(btn.getAttribute('data-vol')) || 250000;
      var monthlyFee = Math.round(volume * 0.02);
      var annualSavings = monthlyFee * 12;
      upiWidget.querySelectorAll('.upi-preset-btn').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      if (volEl) volEl.textContent = formatInr(volume);
      if (feeEl) feeEl.textContent = formatInr(monthlyFee) + '/mo';
      if (saveEl) saveEl.textContent = formatInr(annualSavings) + '/yr';
    };
    upiWidget.querySelectorAll('.upi-preset-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { applyPreset(btn); });
    });
  }
})();

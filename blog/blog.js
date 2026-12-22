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

  // 2. Copy button handler for article code blocks
  document.querySelectorAll('.blog-copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var block = btn.closest('.blog-code-block');
      var codeEl = block ? block.querySelector('pre code') : null;
      if (!codeEl || !navigator.clipboard) return;
      navigator.clipboard.writeText(codeEl.textContent || '').then(function () {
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

  if (!cards.length) return;

  var activeCat = 'all';

  function applyFilters() {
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
  }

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
})();

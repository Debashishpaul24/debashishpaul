(function () {
  'use strict';

  var pathname = (window.location.pathname || '/').replace(/\/index\.html$/, '').replace(/\/+$/, '') || '/';

  var pageLinks = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/projects', label: 'Projects' },
    { href: '/services', label: 'Services' },
    { href: '/testimonials', label: 'Testimonials' },
    { href: '/contact', label: 'Contact' }
  ];

  var specialtyLinks = [
    { href: '/website-development-india', label: 'India Web Dev' },
    { href: '/servicenow-consultant', label: 'ServiceNow' },
    { href: '/dineflow/', label: 'DineFlow SaaS' },
    { href: 'https://calendly.com/pauldebashish522/30min', label: 'Book 15-Min Call \u2197', external: true, cta: true }
  ];

  var socialLinks = [
    {
      href: 'https://www.linkedin.com/in/debashishpaul24/',
      label: 'LinkedIn',
      external: true,
      icon: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>'
    },
    {
      href: 'https://github.com/Debashishpaul24',
      label: 'GitHub',
      external: true,
      icon: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>'
    },
    {
      href: 'https://wa.me/919905608257',
      label: 'WhatsApp',
      external: true,
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>'
    },
    {
      href: 'mailto:pauldebashish115@gmail.com',
      label: 'Email',
      external: false,
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>'
    }
  ];

  function renderLinks(items, extraClass) {
    return items.map(function (item) {
      var targetNorm = item.href.replace(/\/+$/, '') || '/';
      var currentAttr = (!item.external && item.href.charAt(0) === '/' && targetNorm === pathname) ? ' aria-current="page"' : '';
      var extAttrs = item.external ? ' target="_blank" rel="noopener noreferrer"' : '';
      var clsList = [];
      if (extraClass) clsList.push(extraClass);
      if (item.cta) clsList.push(extraClass + '--cta');
      var clsAttr = clsList.length ? ' class="' + clsList.join(' ') + '"' : '';
      return '<a href="' + item.href + '"' + clsAttr + currentAttr + extAttrs + '>' + item.label + '</a>';
    }).join('');
  }

  function renderSocialButtons() {
    return socialLinks.map(function (item) {
      var extAttrs = item.external ? ' target="_blank" rel="noopener noreferrer"' : '';
      return '<a href="' + item.href + '" class="sp-icon-btn" aria-label="' + item.label + '" title="' + item.label + '"' + extAttrs + '>' + item.icon + '</a>';
    }).join('');
  }

  function buildFooterMarkup() {
    return (
      '<footer id="sp-site-footer" class="sp-footer">' +
        '<div class="sp-footer-inner">' +
          '<div class="sp-footer-bottom">' +
            '<div class="sp-footer-left">' +
              '<div class="sp-brand-row">' +
                '<a href="/" class="sp-logo" aria-label="Debashish Paul Homepage">DEBASHISH</a>' +
                '<div class="sp-social-icons">' + renderSocialButtons() + '</div>' +
              '</div>' +
              '<p class="sp-copyright">\u00a9 2026 Debashish Paul \u2022 Admirers Creation \u2013 AI &amp; Digital Solutions. All Rights Reserved.</p>' +
              '<div class="sp-footer-legal-links">' +
                '<button type="button" class="sp-legal-link-btn" id="sp-open-privacy">Privacy Policy</button>' +
                '<span class="sp-legal-separator">\u2022</span>' +
                '<button type="button" class="sp-legal-link-btn" id="sp-open-terms">Terms of Service</button>' +
              '</div>' +
            '</div>' +
            '<div class="sp-footer-right">' +
              '<nav class="sp-footer-links" aria-label="Footer Pages">' + renderLinks(pageLinks, '') + '</nav>' +
              '<nav class="sp-specialty-pills" aria-label="Specialties">' + renderLinks(specialtyLinks, 'sp-spec-pill') + '</nav>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</footer>'
    );
  }

  var modalAndTopMarkup =
    '<button type="button" id="sp-back-top" class="sp-back-top" aria-label="Scroll to top of page" title="Back to Top">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 15l-6-6-6 6" /></svg>' +
    '</button>' +
    '<div id="sp-legal-modal" class="sp-legal-modal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="sp-modal-title">' +
      '<div class="sp-modal-backdrop" id="sp-modal-backdrop"></div>' +
      '<div class="sp-modal-card">' +
        '<div class="sp-modal-head">' +
          '<div>' +
            '<div class="sp-modal-kicker">Legal &amp; Trust</div>' +
            '<h3 id="sp-modal-title" class="sp-modal-title">Privacy Policy</h3>' +
          '</div>' +
          '<button type="button" class="sp-modal-close" id="sp-modal-close" aria-label="Close dialog">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6L6 18M6 6l12 12" /></svg>' +
          '</button>' +
        '</div>' +
        '<div class="sp-modal-body" id="sp-modal-body"></div>' +
        '<div class="sp-modal-foot">' +
          '<button type="button" class="sp-modal-ok" id="sp-modal-ok">Got it, close</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  var privacyContent =
    '<div><h4>1. Entity &amp; Data Controller</h4><p>This website is operated by <strong>Admirers Creation \u2013 AI &amp; Digital Solutions</strong>, founded and led by <strong>Debashish Paul</strong>. We act as the data controller for any details submitted through consultation forms on this site.</p></div>' +
    '<div><h4>2. Data Collected &amp; Purpose</h4><p>When you submit a consultation brief, we collect your <strong>Name</strong>, <strong>Email Address</strong>, <strong>Phone / WhatsApp</strong>, <strong>Service Required</strong>, <strong>Estimated Budget</strong>, and <strong>Project Scope Details</strong> solely to evaluate project feasibility and respond to your inquiry.</p></div>' +
    '<div><h4>3. Zero Third-Party Selling or Sharing</h4><p>Your inquiry and project concepts remain strictly confidential and are <strong>never sold, rented, or shared</strong> with third-party advertisers, marketers, or data brokers.</p></div>' +
    '<div><h4>4. Security &amp; Workspace Storage</h4><p>Submissions are transmitted over HTTPS/TLS encryption directly into restricted Google Workspace workflows. Minimal session storage is used strictly for essential navigation and currency preferences.</p></div>' +
    '<div><h4>5. Privacy Rights (GDPR &amp; CCPA)</h4><p>You may request access, correction, or permanent deletion of your submitted inquiry data at any time by emailing <a href="mailto:pauldebashish115@gmail.com">pauldebashish115@gmail.com</a>.</p></div>';

  var termsContent =
    '<div><h4>1. Intellectual Property &amp; Brand Rights</h4><p>All case studies, interactive UI components, source code, and design systems on this website are the proprietary intellectual property of <strong>Admirers Creation \u2013 AI &amp; Digital Solutions</strong> and <strong>Debashish Paul</strong>.</p></div>' +
    '<div><h4>2. Project Inquiries &amp; Consultations</h4><p>Submitting an inquiry initiates a preliminary scoping conversation. It does not form a binding vendor-client agreement until a mutual <strong>Statement of Work (SOW)</strong> or contract is executed.</p></div>' +
    '<div><h4>3. Case Studies &amp; Demonstrations</h4><p>References to third-party frameworks, tools, and showcase demos illustrate architectural and product engineering capabilities. All respective trademarks belong to their owners.</p></div>' +
    '<div><h4>4. Warranty &amp; Liability Disclaimer</h4><p>This portfolio is provided \u201cas is\u201d for informational and consultation purposes without warranty for temporary third-party hosting or external API outages.</p></div>';

  var chromeBindingsInitialized = false;
  var lastTrigger = null;

  function openModal(type, triggerEl) {
    var modal = document.getElementById('sp-legal-modal');
    var modalTitle = document.getElementById('sp-modal-title');
    var modalBody = document.getElementById('sp-modal-body');
    var closeBtn = document.getElementById('sp-modal-close');
    if (!modal || !modalTitle || !modalBody) return;
    lastTrigger = triggerEl || null;
    if (type === 'privacy') {
      modalTitle.textContent = 'Privacy Policy';
      modalBody.innerHTML = privacyContent;
    } else {
      modalTitle.textContent = 'Terms of Service';
      modalBody.innerHTML = termsContent;
    }
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    var modal = document.getElementById('sp-legal-modal');
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  function syncHostState() {
    if (!document.body) return;
    var isFooterOnly = document.body.getAttribute('data-sp-mode') === 'footer-only';
    document.body.classList.toggle('df-hub-active', isFooterOnly && !!document.querySelector('.df-hub-layout'));
  }

  function toggleBackTop() {
    var backTopBtn = document.getElementById('sp-back-top');
    if (!backTopBtn) return;
    syncHostState();
    var isFooterOnly = document.body.getAttribute('data-sp-mode') === 'footer-only';
    var hubVisible = !isFooterOnly || !!document.querySelector('.df-hub-layout');
    backTopBtn.classList.toggle('visible', hubVisible && window.scrollY > 320);
  }

  function ensureModalAndTopControls() {
    if (!document.body || chromeBindingsInitialized) return;
    chromeBindingsInitialized = true;

    document.body.insertAdjacentHTML('beforeend', modalAndTopMarkup);

    window.addEventListener('scroll', toggleBackTop, { passive: true });
    toggleBackTop();

    document.addEventListener('click', function (e) {
      var target = e.target;
      if (!target || !target.closest) return;
      if (target.closest('#sp-open-privacy')) {
        openModal('privacy', target.closest('#sp-open-privacy'));
      } else if (target.closest('#sp-open-terms')) {
        openModal('terms', target.closest('#sp-open-terms'));
      } else if (target.closest('#sp-modal-close') || target.closest('#sp-modal-ok') || target.closest('#sp-modal-backdrop')) {
        closeModal();
      } else if (target.closest('#sp-back-top')) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    document.addEventListener('keydown', function (e) {
      var modal = document.getElementById('sp-legal-modal');
      if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
        closeModal();
      }
    });
  }

  function mountSubpageChrome() {
    if (!document.body) return;
    ensureModalAndTopControls();

    var isFooterOnly = document.body.getAttribute('data-sp-mode') === 'footer-only';
    if (isFooterOnly) {
      var appEl = document.getElementById('app');
      if (appEl && !appEl.dataset.spObserved && typeof MutationObserver !== 'undefined') {
        appEl.dataset.spObserved = '1';
        new MutationObserver(syncHostState).observe(appEl, { childList: true });
      }
      var slot = document.getElementById('df-hub-footer-slot');
      if (slot && !slot.querySelector('#sp-site-footer')) {
        slot.innerHTML = buildFooterMarkup();
      }
      toggleBackTop();
      return;
    }

    if (!document.getElementById('sp-site-footer')) {
      var modalEl = document.getElementById('sp-back-top');
      if (modalEl) {
        modalEl.insertAdjacentHTML('beforebegin', buildFooterMarkup());
      } else {
        document.body.insertAdjacentHTML('beforeend', buildFooterMarkup());
      }
    }
  }

  window.mountSubpageChrome = mountSubpageChrome;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountSubpageChrome);
  } else {
    mountSubpageChrome();
  }
})();

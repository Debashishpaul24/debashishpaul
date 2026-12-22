(function () {
  'use strict';

  var pathname = (window.location.pathname || '/').replace(/\/index\.html$/, '').replace(/\/+$/, '') || '/';

  var pageLinks = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/projects', label: 'Projects' },
    { href: '/services', label: 'Services' },
    { href: '/blog', label: 'Blog' },
    { href: '/testimonials', label: 'Testimonials' },
    { href: '/contact', label: 'Contact' }
  ];

  var headerLinks = [
    { num: '01', href: '/about', label: 'About' },
    { num: '02', href: '/projects', label: 'Projects' },
    { num: '03', href: '/services', label: 'Services', aliases: ['/website-development-india', '/servicenow-consultant'] },
    { num: '04', href: '/testimonials', label: 'Testimonials' },
    { num: '05', href: '/contact', label: 'Contact' }
  ];

  var arrowIconSvg = '<svg class="sp-btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M7 17L17 7M17 7H7M17 7V17" /></svg>';

  function isHeaderLinkActive(item) {
    if (pathname === item.href) return true;
    return !!(item.aliases && item.aliases.indexOf(pathname) !== -1);
  }

  var specialtyLinks = [
    { href: '/website-development-india', label: 'Website Development' },
    { href: '/servicenow-consultant', label: 'ServiceNow' },
    { href: '/dineflow/', label: 'DineFlow SaaS' },
    { href: 'https://calendly.com/pauldebashish522/15min', label: 'Book 15-Min Call \u2197', external: true, cta: true }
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

  function buildHeaderMarkup() {
    var navHtml = headerLinks.map(function (item) {
      var active = isHeaderLinkActive(item);
      var cls = 'sp-nav-link' + (active ? ' active' : '');
      var cur = pathname === item.href ? ' aria-current="page"' : '';
      return '<a href="' + item.href + '" class="' + cls + '"' + cur + '>' + item.label + '</a>';
    }).join('');
    return (
      '<header class="sp-header" id="sp-header">' +
        '<div class="sp-header-inner">' +
          '<a href="/" class="sp-logo-top" aria-label="Debashish Paul Homepage">DEBASHISH</a>' +
          '<nav class="sp-nav-pill" aria-label="Primary Navigation">' + navHtml + '</nav>' +
          '<div class="sp-header-actions">' +
            '<a href="/contact" class="sp-header-cta"><span>Start a Project</span>' + arrowIconSvg + '</a>' +
            '<button type="button" class="sp-menu-toggle" id="sp-menu-toggle" aria-label="Toggle navigation menu" aria-expanded="false" aria-controls="sp-mobile-drawer">' +
              '<span class="sp-hamburger-bar bar-1"></span>' +
              '<span class="sp-hamburger-bar bar-2"></span>' +
              '<span class="sp-hamburger-bar bar-3"></span>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</header>'
    );
  }

  function buildMobileDrawerMarkup() {
    var linksHtml = headerLinks.map(function (item) {
      var active = isHeaderLinkActive(item);
      var cls = 'sp-mobile-link' + (active ? ' active' : '');
      var cur = pathname === item.href ? ' aria-current="page"' : '';
      return (
        '<a href="' + item.href + '" class="' + cls + '"' + cur + '>' +
          '<span class="sp-mobile-num">' + item.num + '</span>' +
          '<span class="sp-mobile-text">' + item.label + '</span>' +
          '<svg class="sp-mobile-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>' +
        '</a>'
      );
    }).join('');

    return (
      '<div class="sp-mobile-drawer" id="sp-mobile-drawer" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Navigation Menu">' +
        '<div class="sp-mobile-backdrop" id="sp-mobile-backdrop"></div>' +
        '<div class="sp-mobile-panel">' +
          '<div class="sp-mobile-head">' +
            '<a href="/" class="sp-logo-top sp-mobile-logo" aria-label="Debashish Paul Homepage">DEBASHISH</a>' +
            '<button type="button" class="sp-mobile-close" id="sp-mobile-close" aria-label="Close navigation menu">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>' +
            '</button>' +
          '</div>' +
          '<div class="sp-mobile-body">' +
            '<nav class="sp-mobile-menu" aria-label="Mobile Navigation">' + linksHtml + '</nav>' +
            '<div class="sp-mobile-cta-wrap">' +
              '<a href="/contact" class="sp-header-cta sp-mobile-cta-btn"><span>Start a Project / Book Call</span>' + arrowIconSvg + '</a>' +
            '</div>' +
            '<div class="sp-mobile-footer">' +
              '<span class="sp-mobile-socials-label">Direct Connect</span>' +
              '<div class="sp-mobile-socials">' +
                '<a href="https://wa.me/919905608257" target="_blank" rel="noopener noreferrer" class="sp-mobile-social-btn whatsapp" aria-label="Chat on WhatsApp" title="WhatsApp (+91 99056 08257)">' +
                  '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.23 8.23 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.19 8.19 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24m4.52 11.64c-.25-.13-1.47-.72-1.7-.81-.23-.08-.39-.13-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.13-1.06-.39-2.02-1.24-.75-.67-1.25-1.49-1.4-1.74-.14-.25-.02-.39.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.56-1.35-.77-1.85-.2-.49-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.45 1.03 2.62.13.17 1.78 2.72 4.31 3.81.6.26 1.07.42 1.44.54.61.19 1.16.17 1.6.1.49-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.17-.48-.29z" /></svg>' +
                '</a>' +
                '<a href="mailto:pauldebashish115@gmail.com" class="sp-mobile-social-btn email" aria-label="Send Email" title="Email (pauldebashish115@gmail.com)">' +
                  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>' +
                '</a>' +
                '<a href="https://www.linkedin.com/in/debashishpaul24/" target="_blank" rel="noopener noreferrer" class="sp-mobile-social-btn linkedin" aria-label="Connect on LinkedIn" title="LinkedIn Profile">' +
                  '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.64 1.64 0 1 0 0-3.28 1.64 1.64 0 0 0 0 3.28m1.4 9.74v-8.37H5.06v8.37h2.8z" /></svg>' +
                '</a>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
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
                '<a href="/privacy-policy" class="sp-legal-link-btn" id="sp-open-privacy">Privacy Policy</a>' +
                '<span class="sp-legal-separator">\u2022</span>' +
                '<button type="button" class="sp-legal-link-btn" id="sp-open-terms">Terms of Service</button>' +
                '<span class="sp-legal-separator">\u2022</span>' +
                '<button type="button" class="sp-legal-link-btn" id="sp-open-cookies">Cookie Settings</button>' +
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
    '<div><h4>&#x1F3E2; 1. Entity &amp; Data Controller</h4><p>This website is operated by <strong>Admirers Creation \u2013 AI &amp; Digital Solutions</strong>, founded and led by principal engineer <strong>Debashish Paul</strong>. We act as the data controller for any personal details and communication submitted through this platform.</p></div>' +
    '<div><h4>&#x1F512; 2. Data Collected &amp; Purpose</h4><p>When you fill out the contact or consultation form on this website, we collect your <strong>Full Name</strong>, <strong>Email Address</strong>, <strong>Phone Number / WhatsApp</strong>, <strong>Service Required</strong>, <strong>Estimated Budget</strong>, and <strong>Project Scope Details</strong>. This data is collected solely to evaluate project feasibility, provide technical estimates, and respond to your inquiry.</p></div>' +
    '<div><h4>&#x1F6E1;&#xFE0F; 3. Zero Third-Party Selling or Sharing</h4><p>Your privacy is absolute. Your contact information and project concepts are strictly confidential and are <strong>never sold, rented, monetized, or shared</strong> with third-party marketing companies, advertisers, or data brokers.</p></div>' +
    '<div><h4>&#x26A1; 4. Storage, Security, Analytics &amp; Advertising</h4><p>Form submissions route securely via <strong>TLS/SSL encryption</strong> to private Google Workspace workflows. We store your first-party consent preference in the <strong>dp_cookie_consent</strong> cookie (180 days), remember UI currency preferences (USD/INR), activate Google Analytics 4 (<strong>G-RQEHBYXQBG</strong>) via Consent Mode v2 when permitted, and may display <strong>Google AdSense</strong> (<strong>ca-pub-7262942360995761</strong>) ads whose partners use cookies subject to your consent and <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" style="color: #fbbf24; text-decoration: underline;">Google Ads Settings</a>. Submitted inquiry details are never sold to data brokers. <a href="/privacy-policy" style="color: #fbbf24; text-decoration: underline;">Full Privacy Policy</a> \u2022 <button type="button" class="sp-legal-link-btn" data-open-cookie-settings style="color: #fbbf24; text-decoration: underline; font-size: inherit;">Manage Cookie Preferences</button></p></div>' +
    '<div><h4>&#x1F4EC; 5. Global Privacy Rights (GDPR &amp; CCPA)</h4><p>Under international privacy standards (including GDPR and CCPA), you hold the right to request access to your submitted data, request corrections, or request immediate permanent deletion (&ldquo;Right to be Forgotten&rdquo;) at any time by emailing directly to <a href="mailto:pauldebashish115@gmail.com">pauldebashish115@gmail.com</a>.</p></div>';

  var termsContent =
    '<div><h4>&#x2696;&#xFE0F; 1. Intellectual Property &amp; Brand Rights</h4><p>All case studies, interactive UI components, animations, 3D WebGL assets, custom source code, and design systems presented on this website are the proprietary intellectual property of <strong>Admirers Creation \u2013 AI &amp; Digital Solutions</strong> and <strong>Debashish Paul</strong>. Unauthorized copying, scraping, or redistribution is strictly prohibited.</p></div>' +
    '<div><h4>&#x1F4BC; 2. Project Inquiries &amp; Consultations</h4><p>Submitting an inquiry through this website initiates a preliminary consultation and technical scoping dialogue. It does not establish a formal vendor-client contract until a customized <strong>Statement of Work (SOW)</strong> or service agreement is executed by both parties.</p></div>' +
    '<div><h4>&#x1F310; 3. Case Studies &amp; Demonstrations</h4><p>References to third-party tools, frameworks, and client company trademarks are for technical demonstration and portfolio showcase purposes only. All respective trademarks belong to their respective owners.</p></div>' +
    '<div><h4>&#x1F6E1;&#xFE0F; 4. Warranty &amp; Liability Disclaimer</h4><p>This website is provided &ldquo;as is&rdquo; to showcase design engineering capabilities and production excellence. Admirers Creation is not liable for indirect damages or temporary disruptions arising from third-party hosting networks or external API providers.</p></div>';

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
    document.body.classList.toggle('df-hub-active', isFooterOnly && !!document.querySelector('.df-hub-layout, .df-pricing-shell'));
  }

  function openDrawer() {
    var drawer = document.getElementById('sp-mobile-drawer');
    var toggleBtn = document.getElementById('sp-menu-toggle');
    if (!drawer || !toggleBtn) return;
    drawer.classList.add('active');
    toggleBtn.classList.add('active');
    toggleBtn.setAttribute('aria-expanded', 'true');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    document.body.classList.add('sp-drawer-open');
    var closeBtn = document.getElementById('sp-mobile-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeDrawer(restoreFocus) {
    var drawer = document.getElementById('sp-mobile-drawer');
    var toggleBtn = document.getElementById('sp-menu-toggle');
    if (!drawer || !drawer.classList.contains('active')) return;
    drawer.classList.remove('active');
    if (toggleBtn) {
      toggleBtn.classList.remove('active');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }
    drawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    document.body.classList.remove('sp-drawer-open');
    if (restoreFocus && toggleBtn) toggleBtn.focus();
  }

  function toggleBackTop() {
    var header = document.getElementById('sp-header');
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 18);
    }
    var backTopBtn = document.getElementById('sp-back-top');
    if (!backTopBtn) return;
    syncHostState();
    var isFooterOnly = document.body.getAttribute('data-sp-mode') === 'footer-only';
    var hubVisible = !isFooterOnly || !!document.querySelector('.df-hub-layout, .df-pricing-shell');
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
      if (target.closest('#sp-menu-toggle')) {
        var drw = document.getElementById('sp-mobile-drawer');
        if (drw && drw.classList.contains('active')) closeDrawer(true);
        else openDrawer();
      } else if (target.closest('#sp-mobile-close') || target.closest('#sp-mobile-backdrop')) {
        closeDrawer(true);
      } else if (target.closest('.sp-mobile-link') || target.closest('.sp-mobile-cta-btn') || target.closest('.sp-mobile-logo')) {
        closeDrawer(false);
      } else if (target.closest('#sp-open-privacy')) {
        if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
          e.preventDefault();
          openModal('privacy', target.closest('#sp-open-privacy'));
        }
      } else if (target.closest('#sp-open-terms')) {
        openModal('terms', target.closest('#sp-open-terms'));
      } else if (target.closest('#sp-open-cookies')) {
        var cookieBtn = target.closest('#sp-open-cookies');
        if (window.DP_COOKIE_CONSENT) {
          window.DP_COOKIE_CONSENT.openSettings(cookieBtn);
        } else {
          var cs = document.createElement('script');
          cs.src = '/cookie-consent.js?v=1';
          cs.onload = function () {
            if (window.DP_COOKIE_CONSENT) window.DP_COOKIE_CONSENT.openSettings(cookieBtn);
          };
          document.head.appendChild(cs);
        }
      } else if (target.closest('#sp-modal-close') || target.closest('#sp-modal-ok') || target.closest('#sp-modal-backdrop')) {
        closeModal();
      } else if (target.closest('#sp-back-top')) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var modal = document.getElementById('sp-legal-modal');
        if (modal && modal.classList.contains('active')) {
          closeModal();
          return;
        }
        var drawer = document.getElementById('sp-mobile-drawer');
        if (drawer && drawer.classList.contains('active')) {
          closeDrawer(true);
        }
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

    var oldNav = document.querySelector('.subpage-nav');
    if (oldNav && oldNav.parentNode) oldNav.parentNode.removeChild(oldNav);

    if (!document.getElementById('sp-header')) {
      document.body.insertAdjacentHTML('afterbegin', buildHeaderMarkup());
    } else {
      document.querySelectorAll('.sp-nav-link').forEach(function (link) {
        var href = (link.getAttribute('href') || '').replace(/\/+$/, '') || '/';
        var item = headerLinks.filter(function (i) { return i.href === href; })[0];
        if (item) link.classList.toggle('active', isHeaderLinkActive(item));
      });
    }

    if (!document.getElementById('sp-mobile-drawer')) {
      document.body.insertAdjacentHTML('beforeend', buildMobileDrawerMarkup());
    }

    toggleBackTop();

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

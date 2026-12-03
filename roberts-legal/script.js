(function () {
  'use strict';

  var header = document.getElementById('rl-header');
  var menuBtn = document.getElementById('rl-menu-btn');
  var drawer = document.getElementById('rl-drawer');
  var drawerBackdrop = document.getElementById('rl-drawer-backdrop');
  var drawerClose = document.getElementById('rl-drawer-close');

  var modal = document.getElementById('rl-modal');
  var modalBackdrop = document.getElementById('rl-modal-backdrop');
  var modalClose = document.getElementById('rl-modal-close');
  var modalOk = document.getElementById('rl-modal-ok');
  var modalKicker = document.getElementById('rl-modal-kicker');
  var modalTitle = document.getElementById('rl-modal-title');
  var modalBody = document.getElementById('rl-modal-body');

  var lastFocused = null;

  function onScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function setDrawer(open) {
    if (!drawer || !menuBtn) return;
    drawer.classList.toggle('active', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
    if (open && drawerClose) drawerClose.focus();
  }

  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      setDrawer(true);
    });
  }
  if (drawerBackdrop) {
    drawerBackdrop.addEventListener('click', function () {
      setDrawer(false);
    });
  }
  if (drawerClose) {
    drawerClose.addEventListener('click', function () {
      setDrawer(false);
    });
  }
  document.querySelectorAll('.rl-drawer-link').forEach(function (link) {
    link.addEventListener('click', function () {
      setDrawer(false);
    });
  });

  function openModal(kicker, title, htmlContent, triggerEl) {
    if (!modal || !modalTitle || !modalBody) return;
    lastFocused = triggerEl || null;
    if (modalKicker) modalKicker.textContent = kicker;
    modalTitle.textContent = title;
    modalBody.innerHTML = htmlContent;
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (modalClose) modalClose.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalOk) modalOk.addEventListener('click', closeModal);

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (modal && modal.classList.contains('active')) closeModal();
    if (drawer && drawer.classList.contains('active')) setDrawer(false);
  });

  // Jurisdiction filter tabs on Specialists section
  var tabBtns = document.querySelectorAll('.rl-tab-btn');
  var partnerCards = document.querySelectorAll('.rl-partner-card');
  tabBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var corridor = btn.getAttribute('data-corridor') || 'all';
      tabBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      partnerCards.forEach(function (card) {
        var match = corridor === 'all' || card.getAttribute('data-corridor') === corridor;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  // Practice card CTA pre-selects Practice Area in the Chambers inquiry form
  var practiceSelect = document.getElementById('rl-practice-select');
  document.querySelectorAll('.rl-card-link[data-mandate]').forEach(function (link) {
    link.addEventListener('click', function () {
      var mandate = link.getAttribute('data-mandate');
      if (practiceSelect && mandate) {
        practiceSelect.value = mandate;
      }
    });
  });

  // Briefing reader modal content
  var briefings = {
    divergence: {
      kicker: 'Regulatory Briefing • 4 Min Read',
      title: 'EU–UK Regulatory Divergence: 2026 Board Compliance Checklist',
      body:
        '<p>Groups operating across both London and Continental EU hubs face parallel merger-control thresholds, statutory sustainability disclosures, and digital compliance frameworks.</p>' +
        '<p><strong>Recommended Board Actions:</strong></p>' +
        '<p>1. Map holding company thresholds under UK DMCC and EU Foreign Subsidies Regulation filings ahead of mid-market acquisitions.</p>' +
        '<p>2. Harmonize inter-company data transfer addenda to avoid conflicting administrative enforcement.</p>' +
        '<p>3. Document parallel audit trails prior to administrative authority site inspections.</p>'
    },
    earnout: {
      kicker: 'Corporate M&A • 5 Min Read',
      title: 'Structuring Earn-Outs & Locked-Box Accounts in Cross-Border Deals',
      body:
        '<p>Post-closing purchase-price adjustments remain the primary driver of commercial arbitration following cross-border acquisitions.</p>' +
        '<p><strong>Drafting Safeguards:</strong></p>' +
        '<p>1. Attach a worked numerical accounting schedule directly to the SPA rather than relying solely on general GAAP hierarchies.</p>' +
        '<p>2. Define explicit buyer operational covenants protecting standalone revenue attribution during earn-out periods.</p>' +
        '<p>3. Appoint an independent forensic expert mechanism alongside expedited LCIA referral clauses.</p>'
    },
    sanctions: {
      kicker: 'Trade & Sanctions • 4 Min Read',
      title: 'Dual-Use Export Controls & Third-Party Supply-Chain Audits',
      body:
        '<p>Enforcement agencies across the UK OFSI, US BIS, and EU member states increasingly scrutinize indirect re-exports and intermediate distributors.</p>' +
        '<p><strong>Compliance Architecture:</strong></p>' +
        '<p>1. Perform binding end-user and beneficial-ownership checks before shipping dual-use industrial components.</p>' +
        '<p>2. Embed strict suspension and indemnity provisions across distributor agreements across transit hubs.</p>' +
        '<p>3. Maintain contemporaneous customs valuation and classification rulings (BTI/BOI) prior to border clearance.</p>'
    }
  };

  document.querySelectorAll('.rl-briefing-btn[data-briefing]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.getAttribute('data-briefing');
      var item = briefings[key];
      if (item) {
        openModal(item.kicker, item.title, item.body, btn);
      }
    });
  });

  // Legal modal handlers
  var privacyBtn = document.getElementById('rl-open-privacy');
  var termsBtn = document.getElementById('rl-open-terms');
  if (privacyBtn) {
    privacyBtn.addEventListener('click', function () {
      openModal(
        'Roberts Legal LLP • Governance',
        'Privacy Notice',
        '<p><strong>Data Controller:</strong> Roberts Legal LLP processes personal and corporate contact details submitted through this demonstration portal solely for showcase verification purposes.</p>' +
        '<p><strong>Showcase Notice:</strong> This website is an architectural showcase engineered by Debashish Paul. Do not transmit privileged attorney-client documents through the demo inquiry form.</p>',
        privacyBtn
      );
    });
  }
  if (termsBtn) {
    termsBtn.addEventListener('click', function () {
      openModal(
        'Roberts Legal LLP • Governance',
        'Terms of Engagement Notice',
        '<p><strong>No Attorney-Client Relationship:</strong> Reviewing briefings or submitting a matter inquiry does not establish an attorney-client relationship prior to formal conflict clearance and execution of an Engagement Letter.</p>' +
        '<p><strong>Design Attribution:</strong> Designed and engineered by Debashish Paul.</p>',
        termsBtn
      );
    });
  }

  // Client-side Confidential Inquiry Showcase Submission
  var form = document.getElementById('rl-contact-form');
  var formErr = document.getElementById('rl-form-error');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameVal = (document.getElementById('rl-name').value || '').trim();
      var orgVal = (document.getElementById('rl-org').value || '').trim();
      var emailVal = (document.getElementById('rl-email').value || '').trim();
      var mandateVal = (practiceSelect && practiceSelect.value) || 'Corporate M&A & Structuring';
      var summaryVal = (document.getElementById('rl-summary').value || '').trim();

      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
      if (!nameVal || !emailOk || !summaryVal) {
        if (formErr) {
          formErr.textContent = 'Please provide your full name, a valid corporate email address, and a brief matter overview.';
          formErr.classList.add('visible');
        }
        return;
      }

      if (formErr) formErr.classList.remove('visible');
      var refId = 'RL-2026-' + Math.floor(1000 + Math.random() * 9000);
      var safeName = nameVal.replace(/[<>&"]/g, '');
      var safeOrg = orgVal ? orgVal.replace(/[<>&"]/g, '') : 'Direct Instructing Party';
      var safeMandate = mandateVal.replace(/[<>&"]/g, '');

      openModal(
        'Conflict Check & Acknowledgement',
        'Chambers Inquiry Logged',
        '<p>Thank you, <strong>' + safeName + '</strong>. Your demonstration matter inquiry has passed client-side validation and has been assigned a chambers docket reference.</p>' +
        '<div class="rl-docket-box">' +
          '<div class="rl-docket-row"><span>Docket Reference</span><strong>' + refId + '</strong></div>' +
          '<div class="rl-docket-row"><span>Entity</span><strong>' + safeOrg + '</strong></div>' +
          '<div class="rl-docket-row"><span>Practice Group</span><strong>' + safeMandate + '</strong></div>' +
          '<div class="rl-docket-row"><span>Review SLA</span><strong>Within 1 Business Day</strong></div>' +
        '</div>',
        document.getElementById('rl-submit-btn')
      );
      form.reset();
    });
  }
})();

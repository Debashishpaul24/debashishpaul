/**
 * Varnam Digital Pvt. Ltd. Interactive UI Controller
 * Handles mobile drawer navigation, vertical case filtering, case breakdown modal,
 * 4-stage sprint stepper, dynamic INR/USD currency switcher, and brief validation.
 */
(function () {
  'use strict';

  const STEP_DATA = [
    {
      badge: 'Phase 01 • Foundation',
      sla: 'SLA: 10 Business Days',
      title: 'Attribution Repair, Unit Economics & Competitor Tear-Down',
      desc: 'Before spending a single additional rupee, we audit Meta CAPI deduplication, GA4 conversion accuracy, SKU-level gross margins, and regional audience overlaps across every active ad account.',
      items: [
        'Server-side Meta CAPI + GA4 enhanced conversion verification',
        'SKU contribution margin vs allowable CAC ceiling workbook',
        'Teardown of top 5 Indian category competitors & ad library hooks'
      ]
    },
    {
      badge: 'Phase 02 • Creative & Funnel',
      sla: 'SLA: Weeks 3–4 Delivery',
      title: 'Vernacular Script Matrix & High-Speed Landing Experience',
      desc: 'We produce crisp static and Reels creative batches tailored by language cohort while fixing 4G landing page speed and COD-to-UPI checkout incentives.',
      items: [
        '20+ modular creative angles spanning proof, founder story & vernacular hooks',
        'Prepaid UPI checkout incentives & cart abandonment recovery triggers',
        'Bespoke landing page deployment tuned for Indian 4G mobile speeds'
      ]
    },
    {
      badge: 'Phase 03 • Acquisition Scale',
      sla: 'SLA: Weekly Media War-Room',
      title: 'Full-Funnel Media Scaling Across Tier-1 & Tier-2 Corridors',
      desc: 'Winners from creative sandboxes graduate into Advantage+, Google Performance Max, YouTube Shorts, and quick-commerce marketplace ads with automated bid guardrails.',
      items: [
        'Geo-segmented budget allocation across Metro & Tier-2 growth hubs',
        'Whitelisted creator amplification synced with high-converting Reels',
        'Daily pacing alerts protecting net blended MER'
      ]
    },
    {
      badge: 'Phase 04 • Compounding LTV',
      sla: 'SLA: Continuous Monthly Optimization',
      title: 'Retention Flows, Replenishment Cycles & Organic Brand Search',
      desc: 'True profit compounds after customer #1. We turn first-order buyers into repeat advocates via automated WhatsApp replenishment journeys and commercial SEO hubs.',
      items: [
        'Automated WhatsApp reorder triggers synced to product consumption cycles',
        'Multilingual SEO guides capturing non-branded high-intent searches',
        'Quarterly creative refresh roadmap aligned to festive calendar drops'
      ]
    }
  ];

  const CASE_STUDIES = {
    kaveri: {
      kicker: 'D2C Ayurveda & Skincare • Jaipur / Pan-India',
      title: 'Kaveri Botanicals Festive Growth Sprint',
      challenge: 'Rising Meta CPMs before Diwali plus high Cash-on-Delivery RTO cancellations (34%) eroded contribution margin on new-customer acquisition.',
      pillars: [
        'Produced multilingual Hindi, Tamil, and English dermatologist testimonial Reels targeting Tier-1 & Tier-2 buyers.',
        'Deployed automated WhatsApp prepayment verification offering an instant ₹100 prepaid UPI bundle unlock.',
        'Rebuilt high-traffic hero SKU landing pages with interactive routine bundles that raised AOV by 28%.'
      ],
      kpis: [
        { val: '4.9x', label: 'Blended ROAS' },
        { val: '+168%', label: 'Diwali Revenue Scale' },
        { val: '-29%', label: 'COD RTO Drop' }
      ]
    },
    nitipay: {
      kicker: 'B2B Merchant Fintech • Bengaluru',
      title: 'NitiPay Business Demand & Pipeline Engine',
      challenge: 'Generic Google Search keywords drove high-cost low-intent clicks while SME finance teams struggled to quantify settlement savings vs legacy POS providers.',
      pillars: [
        'Launched an interactive UPI MDR & Settlement Savings Calculator that gated qualified demos naturally.',
        'Segmented Search clusters into English & Hinglish intent groups matched with custom landing proof.',
        'Activated LinkedIn ABM campaigns targeting retail CFOs and multi-store treasury leads.'
      ],
      kpis: [
        { val: '-42%', label: 'Cost / Activation' },
        { val: '3.1x', label: 'Qualified SQLs' },
        { val: '64%', label: 'Calculator Conv.' }
      ]
    },
    chaiclay: {
      kicker: 'Specialty QSR & Beverage • Mumbai & Pune',
      title: 'Chai & Clay Hyperlocal Loyalty Flywheel',
      challenge: 'Over 72% of repeat beverage orders leaked to third-party aggregator apps, sacrificing unit economics across 14 high-street locations.',
      pillars: [
        'Ran 3km geo-fenced Reels storytelling campaigns highlighting single-origin spice roasts and store ambiance.',
        'Placed QR table-pack & cup-sleeve triggers routing guests directly into zero-fee WhatsApp combo reorders.',
        'Connected repeat-buyer triggers to automated monsoon & weekend tasting box promotions.'
      ],
      kpis: [
        { val: '+84%', label: 'Direct Reorders' },
        { val: '11.2M', label: 'Local Reels Views' },
        { val: '₹48', label: 'Avg Order CAC' }
      ]
    },
    zariwala: {
      kicker: 'Heritage Apparel & Handloom • Surat / Global',
      title: 'Zariwala Looms Domestic + Diaspora Architecture',
      challenge: 'Mixed domestic INR shoppers and high-ticket UK/US/UAE wedding buyers inside one currency funnel created checkout drop-offs and ad waste.',
      pillars: [
        'Separated Meta & Google budgets cleanly into Domestic INR vs Global Diaspora currency-routed landing experiences.',
        'Engineered concierge video-consultation booking directly inside bridal lehenga collection pages.',
        'Triggered seasonal WhatsApp lookbook previews for past wedding buyers.'
      ],
      kpis: [
        { val: '+54%', label: 'Prepaid UPI Share' },
        { val: '38%', label: '90-Day Repeat Rate' },
        { val: '4.4x', label: 'Diaspora ROAS' }
      ]
    }
  };

  const BUDGET_TIERS = {
    INR: [
      '₹75,000/mo - Launch Sprint',
      '₹1,45,000/mo - Scale Pod',
      '₹2,80,000+/mo - National Mandate'
    ],
    USD: [
      '$1,450/mo - Launch Sprint',
      '$2,850/mo - Scale Pod',
      '$5,500+/mo - National Mandate'
    ]
  };

  /* Mobile Drawer Controller */
  const menuBtn = document.getElementById('vd-menu-btn');
  const drawer = document.getElementById('vd-drawer');
  const drawerClose = document.getElementById('vd-drawer-close');
  const drawerBackdrop = document.getElementById('vd-drawer-backdrop');

  function toggleDrawer(open) {
    if (!drawer || !menuBtn) return;
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  menuBtn?.addEventListener('click', () => toggleDrawer(true));
  drawerClose?.addEventListener('click', () => toggleDrawer(false));
  drawerBackdrop?.addEventListener('click', () => toggleDrawer(false));
  drawer?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => toggleDrawer(false));
  });

  /* Case Studies Filter */
  const filterBtns = document.querySelectorAll('.vd-filter-btn');
  const caseCards = document.querySelectorAll('#vd-cases-grid .vd-case-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.vertical || 'all';
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      caseCards.forEach((card) => {
        const match = target === 'all' || card.dataset.vertical === target;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  /* Case Study Modal Controller */
  const modal = document.getElementById('vd-case-modal');
  const modalClose = document.getElementById('vd-modal-close');
  const modalBackdrop = document.getElementById('vd-modal-backdrop');
  const modalCta = document.getElementById('vd-modal-cta');

  function openCaseModal(id) {
    const data = CASE_STUDIES[id];
    if (!data || !modal) return;
    document.getElementById('vd-modal-kicker').textContent = data.kicker;
    document.getElementById('vd-modal-title').textContent = data.title;
    document.getElementById('vd-modal-challenge').textContent = data.challenge;
    document.getElementById('vd-modal-pillars').innerHTML = data.pillars.map((p) => `<div>${p}</div>`).join('');
    document.getElementById('vd-modal-kpis').innerHTML = data.kpis
      .map((k) => `<div><strong>${k.val}</strong><span>${k.label}</span></div>`)
      .join('');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeCaseModal() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.case-open-btn').forEach((btn) => {
    btn.addEventListener('click', () => openCaseModal(btn.dataset.case));
  });
  modalClose?.addEventListener('click', closeCaseModal);
  modalBackdrop?.addEventListener('click', closeCaseModal);
  modalCta?.addEventListener('click', closeCaseModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCaseModal();
      toggleDrawer(false);
    }
  });

  /* 4-Stage Growth OS Stepper */
  const stepBtns = document.querySelectorAll('.vd-step-btn');
  stepBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.step);
      const data = STEP_DATA[idx];
      if (!data) return;
      stepBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      document.getElementById('step-badge').textContent = data.badge;
      document.getElementById('step-sla').textContent = data.sla;
      document.getElementById('step-title').textContent = data.title;
      document.getElementById('step-desc').textContent = data.desc;
      document.getElementById('step-list').innerHTML = data.items.map((item) => `<li>${item}</li>`).join('');
    });
  });

  /* Currency Switcher (INR Default for India HQ + USD Global Toggle) */
  const currBtns = document.querySelectorAll('.vd-curr-btn');
  const budgetSelect = document.getElementById('vd-budget');
  let activeCurrency = 'INR';

  function applyCurrency(curr) {
    activeCurrency = curr === 'USD' ? 'USD' : 'INR';
    currBtns.forEach((b) => b.classList.toggle('active', b.dataset.curr === activeCurrency));
    document.querySelectorAll('.plan-price strong[data-inr]').forEach((el) => {
      el.textContent = activeCurrency === 'USD' ? el.dataset.usd : el.dataset.inr;
    });
    if (budgetSelect) {
      budgetSelect.innerHTML = BUDGET_TIERS[activeCurrency]
        .map((tier) => `<option value="${tier}">${tier}</option>`)
        .join('');
    }
  }

  currBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyCurrency(btn.dataset.curr));
  });

  const urlCurr = new URLSearchParams(window.location.search).get('curr');
  if (urlCurr && urlCurr.toUpperCase() === 'USD') {
    applyCurrency('USD');
  } else {
    applyCurrency('INR');
  }

  /* Sync Retainer CTA Selection Into Form Dropdown */
  document.querySelectorAll('.plan-cta[data-tier]').forEach((cta) => {
    cta.addEventListener('click', () => {
      const targetTier = cta.dataset.tier || '';
      if (!budgetSelect) return;
      const match = Array.from(budgetSelect.options).find((o) => o.value.includes(targetTier));
      if (match) budgetSelect.value = match.value;
    });
  });

  /* Brief Submission Validation & Feedback */
  const briefForm = document.getElementById('vd-brief-form');
  const formStatus = document.getElementById('vd-form-status');

  briefForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('vd-name')?.value.trim();
    const email = document.getElementById('vd-email')?.value.trim();
    const company = document.getElementById('vd-company')?.value.trim();
    const tier = budgetSelect?.value || '';

    if (!name || !email || !company || !email.includes('@')) {
      formStatus.hidden = false;
      formStatus.className = 'vd-form-status error';
      formStatus.textContent = 'Please enter your name, valid work email, and company website URL.';
      return;
    }

    formStatus.hidden = false;
    formStatus.className = 'vd-form-status success';
    formStatus.textContent = `Brief received for ${company} (${tier}). A Bengaluru growth director will email a channel audit Loom to ${email} within 4 business hours.`;
    briefForm.reset();
    applyCurrency(activeCurrency);
  });
})();

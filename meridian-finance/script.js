(function () {
  'use strict';

  var currency = 'USD';
  var activeHorizon = '5Y';
  var activeStrategy = 'balanced';
  var activeRate = 0.108;
  var activeRateLabel = '10.8%';

  var STRATEGY_DATA = {
    preservation: {
      title: 'Sovereign Capital Preservation',
      mix: [52, 24, 10, 14],
      rates: { '1Y': 0.072, '3Y': 0.074, '5Y': 0.075, '10Y': 0.078 },
      curves: {
        '1Y': 'M0,96 C90,90 180,82 260,72 C305,67 330,62 352,58',
        '3Y': 'M0,96 C80,86 170,72 250,56 C295,48 330,40 352,36',
        '5Y': 'M0,96 C70,84 150,64 235,46 C290,34 325,27 352,22',
        '10Y': 'M0,98 C65,86 140,58 225,36 C285,22 325,14 352,10'
      }
    },
    balanced: {
      title: 'Core Institutional Balanced',
      mix: [34, 28, 26, 12],
      rates: { '1Y': 0.104, '3Y': 0.112, '5Y': 0.134, '10Y': 0.128 },
      curves: {
        '1Y': 'M0,94 C85,84 175,70 255,58 C300,52 330,46 352,42',
        '3Y': 'M0,94 C70,82 145,62 225,44 C285,32 325,24 352,20',
        '5Y': 'M0,92 C60,84 110,66 175,54 C240,42 290,26 352,14',
        '10Y': 'M0,98 C55,86 125,52 210,30 C280,16 325,10 352,8'
      }
    },
    alpha: {
      title: 'Global Tax-Efficient Alpha',
      mix: [16, 26, 48, 10],
      rates: { '1Y': 0.132, '3Y': 0.144, '5Y': 0.156, '10Y': 0.149 },
      curves: {
        '1Y': 'M0,94 C85,78 165,60 245,46 C295,38 330,32 352,28',
        '3Y': 'M0,95 C65,78 140,52 220,34 C280,22 325,16 352,13',
        '5Y': 'M0,95 C55,76 120,46 205,26 C275,14 320,10 352,9',
        '10Y': 'M0,98 C50,76 115,40 195,18 C270,10 315,7 352,6'
      }
    }
  };

  var TIER_CONFIG = {
    USD: {
      aum: '$4.8B+',
      t1Price: '$2,500', t1Kicker: 'FOUNDATION WEALTH', t1Title: 'Private Advisory Mandate',
      t1Copy: 'For executives & founders structuring core portfolios, liquidity buffers, and annual tax optimization.',
      t2Price: '$6,500', t2Kicker: 'TREASURY & FAMILY OFFICE', t2Title: 'Institutional Core Desk',
      t2Copy: 'Dedicated chief investment strategist for multi-entity treasuries, trusts, and private credit allocation.',
      t3Price: 'Custom', t3Kicker: 'BESPOKE CAPITAL', t3Title: 'Enterprise & M&A Structuring',
      t3Copy: 'Bespoke debt placement, secondary founder liquidity, and sovereign ring-fencing across jurisdictions.'
    },
    INR: {
      aum: '\u20B940,000 Cr+',
      t1Price: '\u20B91,50,000', t1Kicker: 'HNI PRIVATE WEALTH', t1Title: 'Private Advisory Mandate',
      t1Copy: 'Designed for Indian founders & CXOs managing multi-asset mutual funds, gilts, and capital gains harvesting.',
      t2Price: '\u20B93,75,000', t2Kicker: 'FAMILY OFFICE & GIFT CITY', t2Title: 'Institutional Core Desk',
      t2Copy: 'Dedicated treasury desk spanning AIFs, AAA commercial debt, USD feeder allocations, and ESOP liquidity.',
      t3Price: 'Custom', t3Kicker: 'BESPOKE CAPITAL', t3Title: 'Enterprise & M&A Structuring',
      t3Copy: 'Cross-border M&A treasury structuring, promoter debt facilities, and board governance oversight.'
    }
  };

  var MANDATE_THESES = {
    wealth: {
      kicker: 'PRIVATE WEALTH ARCHITECTURE',
      title: 'Family Office & Multi-Generational Trusts',
      desc: 'Institutional custody architecture eliminating commission bias and protecting post-tax purchasing power across multiple jurisdictions.',
      points: [
        'Consolidated real-time reporting across custody banks and AIFs',
        'Annual asset location optimization between taxable and sovereign accounts',
        'Quarterly fiduciary committee governance pack with stress-test scenarios'
      ]
    },
    treasury: {
      kicker: 'CORPORATE TREASURY DESK',
      title: 'Corporate Runway & FX Hedging Engines',
      desc: 'Turn idle operating reserves into structured T+1 yield while insulating cross-border SaaS or export receivables against currency swings.',
      points: [
        'Laddered G-Sec / US Treasury bill execution with daily liquidity tranches',
        'Automated USD/INR/EUR forward collar schedules aligned to payroll obligations',
        'Zero equity risk or duration mismatches inside working capital sleeves'
      ]
    },
    structured: {
      kicker: 'CAPITAL & DEBT ADVISORY',
      title: 'Structured Private Credit & Growth Debt',
      desc: 'Non-dilutive capital engineering allowing mature growth companies to scale working capital and acquisitions without surrendering equity.',
      points: [
        'Full DSCR, EBITDA sensitivity, and covenant modeling prior to term-sheet execution',
        'Direct syndicate syndication with institutional private credit desks',
        'Optimized blended WACC compared against dilutive late-stage venture rounds'
      ]
    },
    exits: {
      kicker: 'FOUNDER LIQUIDITY PLANNING',
      title: 'Secondary Liquidity & Concentrated Equity',
      desc: 'Preserve hard-won equity outcomes after IPO lockups or M&A exits via hedged monetization and systematic tax mitigation.',
      points: [
        'Rule-based diversification schedules minimizing single-stock concentration volatility',
        'Pre-liquidity trust and capital-gains deferral modeling',
        'Dedicated partner coordination alongside legal and tax counsel'
      ]
    }
  };

  function formatMoney(amountUsd) {
    if (currency === 'INR') {
      var inrCr = amountUsd * 0.0000083;
      if (inrCr >= 100) return '\u20B9' + Math.round(inrCr).toLocaleString('en-IN') + ' Cr';
      return '\u20B9' + inrCr.toFixed(1) + ' Cr';
    }
    return '$' + Math.round(amountUsd).toLocaleString('en-US');
  }

  function updateTelemetry() {
    var strat = STRATEGY_DATA[activeStrategy] || STRATEGY_DATA.balanced;
    var yrs = parseInt(activeHorizon, 10) || 5;
    var annualRate = strat.rates[activeHorizon] || 0.11;
    var baseUsd = 2500000;
    var modeledUsd = baseUsd * Math.pow(1 + annualRate, yrs);
    var deltaPct = ((modeledUsd - baseUsd) / baseUsd) * 100;

    document.getElementById('mf-tc-title').textContent = strat.title;
    document.getElementById('mf-tc-sublabel').textContent = yrs + '-Year Modeled Mandate Value';
    document.getElementById('mf-tc-value').textContent = formatMoney(modeledUsd);
    document.getElementById('mf-tc-delta').textContent = '+' + deltaPct.toFixed(1) + '% Net';

    var linePath = strat.curves[activeHorizon] || strat.curves['5Y'];
    var areaPath = linePath + ' L352,108 L0,108 Z';
    document.getElementById('mf-spark-line').setAttribute('d', linePath);
    document.getElementById('mf-spark-area').setAttribute('d', areaPath);

    var dotMatch = linePath.match(/,(\d+)$/);
    if (dotMatch) {
      document.getElementById('mf-spark-dot').setAttribute('cy', dotMatch[1]);
    }

    for (var i = 0; i < 4; i += 1) {
      var valEl = document.getElementById('mf-mix-' + (i + 1));
      var barEl = document.getElementById('mf-bar-' + (i + 1));
      if (valEl) valEl.textContent = strat.mix[i] + '%';
      if (barEl) barEl.style.width = strat.mix[i] + '%';
    }
  }

  function updateCalculator() {
    var principalSlider = document.getElementById('mf-calc-principal');
    var yearsSlider = document.getElementById('mf-calc-years');
    if (!principalSlider || !yearsSlider) return;

    var principalUnits = Number(principalSlider.value) || 10; // 1 unit = $250K USD
    var years = Number(yearsSlider.value) || 7;
    var baseUsd = principalUnits * 250000;

    var projectedUsd = baseUsd * Math.pow(1 + activeRate, years);
    var cashUsd = baseUsd * Math.pow(1.032, years);
    var gainUsd = projectedUsd - baseUsd;
    var alphaUsd = projectedUsd - cashUsd;

    document.getElementById('mf-calc-principal-val').textContent = formatMoney(baseUsd);
    document.getElementById('mf-calc-years-val').textContent = years + ' Years';
    document.getElementById('mf-out-total').textContent = formatMoney(projectedUsd);
    document.getElementById('mf-out-gain').textContent = '+' + formatMoney(gainUsd);
    document.getElementById('mf-out-alpha').textContent = '+' + formatMoney(alphaUsd);
    document.getElementById('mf-cmp-cash-val').textContent = formatMoney(cashUsd);
    document.getElementById('mf-cmp-meridian-val').textContent = formatMoney(projectedUsd);
    document.getElementById('mf-cmp-rate-label').textContent = activeRateLabel;

    var cashPct = Math.max(15, Math.min(96, Math.round((cashUsd / projectedUsd) * 100)));
    document.getElementById('mf-cmp-cash-bar').style.width = cashPct + '%';
    document.getElementById('mf-cmp-meridian-bar').style.width = '100%';
  }

  function applyCurrency(nextCurr) {
    currency = nextCurr === 'INR' ? 'INR' : 'USD';
    var cfg = TIER_CONFIG[currency];
    document.getElementById('mf-kpi-aum').textContent = cfg.aum;

    document.getElementById('mf-t1-kicker').textContent = cfg.t1Kicker;
    document.getElementById('mf-t1-title').textContent = cfg.t1Title;
    document.getElementById('mf-t1-price').innerHTML = cfg.t1Price + ' <span>/ qtr</span>';
    document.getElementById('mf-t1-copy').textContent = cfg.t1Copy;

    document.getElementById('mf-t2-kicker').textContent = cfg.t2Kicker;
    document.getElementById('mf-t2-title').textContent = cfg.t2Title;
    document.getElementById('mf-t2-price').innerHTML = cfg.t2Price + ' <span>/ qtr</span>';
    document.getElementById('mf-t2-copy').textContent = cfg.t2Copy;

    document.getElementById('mf-t3-kicker').textContent = cfg.t3Kicker;
    document.getElementById('mf-t3-title').textContent = cfg.t3Title;
    document.getElementById('mf-t3-price').innerHTML = cfg.t3Price + ' <span>Mandate</span>';
    document.getElementById('mf-t3-copy').textContent = cfg.t3Copy;

    document.querySelectorAll('.mf-curr-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-curr') === currency);
    });

    updateTelemetry();
    updateCalculator();
  }

  // Horizon tabs
  document.querySelectorAll('.mf-htab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      activeHorizon = tab.getAttribute('data-horizon') || '5Y';
      document.querySelectorAll('.mf-htab').forEach(function (b) {
        var isMatch = b === tab;
        b.classList.toggle('active', isMatch);
        b.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      });
      updateTelemetry();
    });
  });

  // Strategy presets
  document.querySelectorAll('.mf-strat-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeStrategy = btn.getAttribute('data-strat') || 'balanced';
      document.querySelectorAll('.mf-strat-btn').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      updateTelemetry();
    });
  });

  // Currency switchers
  document.querySelectorAll('.mf-curr-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyCurrency(btn.getAttribute('data-curr'));
    });
  });

  // Mandate filter pills
  document.querySelectorAll('.mf-filter-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-mandate-filter') || 'all';
      document.querySelectorAll('.mf-filter-btn').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      document.querySelectorAll('.mf-mandate-card').forEach(function (card) {
        var cat = card.getAttribute('data-mandate-cat');
        card.classList.toggle('is-hidden', filter !== 'all' && cat !== filter);
      });
    });
  });

  // Calculator events
  var principalEl = document.getElementById('mf-calc-principal');
  var yearsEl = document.getElementById('mf-calc-years');
  if (principalEl) principalEl.addEventListener('input', updateCalculator);
  if (yearsEl) yearsEl.addEventListener('input', updateCalculator);

  document.querySelectorAll('.mf-risk-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeRate = parseFloat(btn.getAttribute('data-rate')) || 0.108;
      var txt = btn.textContent.match(/\(([^)]+)\)/);
      activeRateLabel = txt ? txt[1] : '10.8%';
      document.querySelectorAll('.mf-risk-btn').forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      updateCalculator();
    });
  });

  // Pre-fill mandate dropdown from pricing cards
  document.querySelectorAll('[data-select-tier]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var select = document.getElementById('mf-mandate');
      var target = btn.getAttribute('data-select-tier');
      if (select && target) select.value = target;
    });
  });

  // Modal handler
  var modalEl = document.getElementById('mf-modal');
  function closeModal() {
    if (!modalEl) return;
    modalEl.classList.remove('open');
    modalEl.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('[data-mandate-modal]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.getAttribute('data-mandate-modal');
      var data = MANDATE_THESES[key];
      if (!data || !modalEl) return;
      document.getElementById('mf-modal-kicker').textContent = data.kicker;
      document.getElementById('mf-modal-title').textContent = data.title;
      document.getElementById('mf-modal-desc').textContent = data.desc;
      var listEl = document.getElementById('mf-modal-list');
      listEl.innerHTML = data.points.map(function (pt) { return '<li>' + pt + '</li>'; }).join('');
      modalEl.classList.add('open');
      modalEl.setAttribute('aria-hidden', 'false');
    });
  });

  var closeBtn = document.getElementById('mf-modal-close');
  var backdrop = document.getElementById('mf-modal-backdrop');
  var modalCta = document.getElementById('mf-modal-cta');
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (backdrop) backdrop.addEventListener('click', closeModal);
  if (modalCta) modalCta.addEventListener('click', closeModal);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });

  // Mobile drawer toggle
  var menuBtn = document.getElementById('mf-menu-btn');
  var drawerEl = document.getElementById('mf-mobile-drawer');
  if (menuBtn && drawerEl) {
    menuBtn.addEventListener('click', function () {
      var open = drawerEl.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      drawerEl.setAttribute('aria-hidden', open ? 'false' : 'true');
    });
    drawerEl.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        drawerEl.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
        drawerEl.setAttribute('aria-hidden', 'true');
      });
    });
  }

  // Contact form feedback
  var form = document.getElementById('mf-contact-form');
  var statusBox = document.getElementById('mf-form-status');
  if (form && statusBox) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameVal = (document.getElementById('mf-name')?.value || '').trim();
      var emailVal = (document.getElementById('mf-email')?.value || '').trim();
      if (!nameVal || !emailVal || emailVal.indexOf('@') === -1) {
        statusBox.className = 'mf-form-status err';
        statusBox.textContent = 'Please provide both your name and a valid work email.';
        statusBox.hidden = false;
        return;
      }
      var ref = 'MF-' + String(Math.floor(100000 + Math.random() * 900000));
      statusBox.className = 'mf-form-status ok';
      statusBox.textContent = 'Briefing dossier logged (' + ref + '). A senior fiduciary partner will respond within 1 business day.';
      statusBox.hidden = false;
      form.reset();
    });
  }

  // Auto-detect regional currency on load
  var tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var initialCurr = (tz.indexOf('Kolkata') !== -1 || tz.indexOf('Calcutta') !== -1 || new Date().getTimezoneOffset() === -330)
    ? 'INR' : 'USD';
  applyCurrency(initialCurr);
})();

(() => {
  // Prevent mobile browsers from restoring previous scroll position when navigating back to portfolio
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  // Configuration
  const CONFIG = {
    frameCount: 240,
    padDigits: 6,
    prefix: 'frames/frame_',
    ext: '.webp',
    lerpSpeed: 0.08, // Buttery smoothing factor for scroll interpolation
    criticalFrames: 12, // Ultra-fast unlock after first 12 frames loaded (~300ms)
    // Same-origin Vercel geo-proxy endpoint (hides Apps Script URL & adds IP/City/Country):
    leadEndpoint: '/api/lead'
  };

  // DOM Elements
  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  const loader = document.getElementById('loader');
  const progressBar = document.getElementById('progress-bar');
  const progressText = document.getElementById('progress-text');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id], footer[id]');

  // State
  const images = new Array(CONFIG.frameCount);
  let loadedCount = 0;
  let currentFrame = 0;
  let targetFrame = 0;
  let lastRenderedFrame = -1;
  let needsRedraw = true;
  let isReady = false;

  // Helper: Format frame filename
  function getFramePath(index) {
    const padded = String(index).padStart(CONFIG.padDigits, '0');
    return `${CONFIG.prefix}${padded}${CONFIG.ext}`;
  }

  // Fast Snappy Critical-Batch Preloader (Instant Hero Frame 0 unlock)
  function preloadImages() {
    return new Promise((resolve) => {
      // Safety unlock timeout so user is NEVER stuck on loading screen (max 350ms)
      const safetyTimer = setTimeout(() => {
        if (!isReady) {
          isReady = true;
          if (progressBar) progressBar.style.width = '100%';
          if (progressText) progressText.textContent = '100%';
          hideLoader();
          resolve();
          loadRemainingFrames(1);
        }
      }, 350);

      // 1. Load Initial Hero Frame 0 immediately
      const firstImg = new Image();
      firstImg.decoding = 'async';
      firstImg.src = getFramePath(0);

      firstImg.onload = () => {
        images[0] = firstImg;
        loadedCount++;
        drawFrame(0);

        if (!isReady) {
          isReady = true;
          clearTimeout(safetyTimer);
          if (progressBar) progressBar.style.width = '100%';
          if (progressText) progressText.textContent = '100%';
          hideLoader();
          resolve();

          // Stream remaining frames asynchronously in lightweight background idle batches
          loadRemainingFrames(1);
        }
      };

      firstImg.onerror = () => {
        console.warn(`Failed to load initial frame`);
        clearTimeout(safetyTimer);
        hideLoader();
        resolve();
        loadRemainingFrames(1);
      };
    });
  }

  // Analytics Conversion Helper (GA4 G-RQEHBYXQBG)
  function trackEvent(eventName, params) {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', eventName, params || {});
      }
    } catch (_) {}
  }

  // Stream remaining frames asynchronously without saturating slow mobile/metered connections
  function loadRemainingFrames(startIndex) {
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn && (conn.saveData || conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g')) {
      return;
    }

    const isLightweight = window.innerWidth <= 768 || (conn && conn.effectiveType === '3g');
    const stride = isLightweight ? 2 : 1;
    const batchSize = isLightweight ? 4 : 6;
    let nextIndex = startIndex;

    function loadNextBatch() {
      if (nextIndex >= CONFIG.frameCount) return;

      let loadedInBatch = 0;
      while (nextIndex < CONFIG.frameCount && loadedInBatch < batchSize) {
        const idx = nextIndex;
        nextIndex += stride;
        if (!images[idx]) {
          const img = new Image();
          img.decoding = 'async';
          img.src = getFramePath(idx);
          img.onload = () => {
            images[idx] = img;
            loadedCount++;
          };
          img.onerror = () => {
            loadedCount++;
          };
          loadedInBatch++;
        }
      }

      if (nextIndex < CONFIG.frameCount) {
        if ('requestIdleCallback' in window) {
          requestIdleCallback(loadNextBatch, { timeout: 120 });
        } else {
          setTimeout(loadNextBatch, 35);
        }
      }
    }

    loadNextBatch();
  }

  // Fast Smooth Progress Bar Mapping
  function updateProgress() {
    if (!progressBar || !progressText || isReady) return;
    const percent = Math.min(Math.round((loadedCount / CONFIG.criticalFrames) * 100), 100);
    progressBar.style.width = `${percent}%`;
    progressText.textContent = `${percent}%`;
  }

  // Hide Loader Overlay
  function hideLoader() {
    if (loader) {
      loader.classList.add('loaded');
    }
  }

  // Resize Canvas to HiDPI screen dimensions
  function handleResize() {
    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    needsRedraw = true;
  }

  // Draw specific frame onto canvas with cover aspect-ratio
  function drawFrame(index) {
    let img = images[index];

    // Fallback: If target frame isn't loaded yet, search nearest available frame
    if (!img || !img.complete || img.naturalWidth === 0) {
      for (let offset = 1; offset < CONFIG.frameCount; offset++) {
        const prev = index - offset;
        const next = index + offset;
        if (prev >= 0 && images[prev] && images[prev].complete && images[prev].naturalWidth > 0) {
          img = images[prev];
          break;
        }
        if (next < CONFIG.frameCount && images[next] && images[next].complete && images[next].naturalWidth > 0) {
          img = images[next];
          break;
        }
      }
    }

    if (!img || !img.complete || img.naturalWidth === 0) return;

    const cWidth = canvas.width;
    const cHeight = canvas.height;
    const imgWidth = img.naturalWidth;
    const imgHeight = img.naturalHeight;

    // Cover algorithm math
    const hRatio = cWidth / imgWidth;
    const vRatio = cHeight / imgHeight;
    const ratio = Math.max(hRatio, vRatio);

    const renderWidth = imgWidth * ratio;
    const renderHeight = imgHeight * ratio;
    const renderX = (cWidth - renderWidth) / 2;
    const renderY = (cHeight - renderHeight) / 2;

    ctx.fillStyle = '#070709';
    ctx.fillRect(0, 0, cWidth, cHeight);
    ctx.drawImage(img, 0, 0, imgWidth, imgHeight, renderX, renderY, renderWidth, renderHeight);

    // Completely remove Gemini watermark at bottom-right corner seamlessly
    const wmTargetX = renderX + ((imgWidth - 170) / imgWidth) * renderWidth;
    const wmTargetY = renderY + ((imgHeight - 170) / imgHeight) * renderHeight;
    const wmWidth = (200 / imgWidth) * renderWidth;
    const wmHeight = (200 / imgHeight) * renderHeight;

    const radGrad = ctx.createRadialGradient(
      wmTargetX + wmWidth * 0.5, wmTargetY + wmHeight * 0.5, 0,
      wmTargetX + wmWidth * 0.5, wmTargetY + wmHeight * 0.5, wmWidth * 0.75
    );
    radGrad.addColorStop(0, '#070709');
    radGrad.addColorStop(0.6, '#070709');
    radGrad.addColorStop(0.85, 'rgba(7, 7, 9, 0.95)');
    radGrad.addColorStop(1, 'rgba(7, 7, 9, 0)');

    ctx.fillStyle = radGrad;
    ctx.fillRect(wmTargetX - 40, wmTargetY - 40, wmWidth + 80, wmHeight + 80);
  }

  // Calculate target frame from full page scroll position & dynamic glass blur (0px -> max 1px)
  function updateScrollTarget() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll <= 0) return;

    const scrollY = window.scrollY || window.pageYOffset;
    const progress = Math.min(Math.max(scrollY / maxScroll, 0), 1);
    targetFrame = progress * (CONFIG.frameCount - 1);

    // Dynamic Scroll Blur: starts from 0px at top and smoothly ramps to a max of 1px
    const vh = window.innerHeight;
    const blurProgress = Math.min(Math.max((scrollY - vh * 0.1) / (vh * 0.85), 0), 1);
    const dynamicBlur = (blurProgress * 1).toFixed(2);
    document.documentElement.style.setProperty('--scroll-blur', `${dynamicBlur}px`);

    // Update active nav link based on section in view
    updateActiveNav();
  }

  // Track active section to prevent excessive replaceState calls
  let lastActiveSectionId = '';

  // Update active navigation pill based on viewport position & sync clean path URL (No '#')
  function updateActiveNav() {
    let currentSectionId = '';
    const triggerPoint = window.innerHeight * 0.35;

    sections.forEach((sec) => {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= triggerPoint && rect.bottom >= triggerPoint) {
        currentSectionId = sec.getAttribute('id');
      }
    });

    if (currentSectionId) {
      navLinks.forEach((link) => {
        const h = link.getAttribute('href') || '';
        if (h === `#${currentSectionId}` || h === `/${currentSectionId}` || h.endsWith(`/${currentSectionId}`)) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });

      const mobileLinks = document.querySelectorAll('.mobile-nav-link');
      mobileLinks.forEach((link) => {
        const h = link.getAttribute('href') || '';
        const sec = link.getAttribute('data-section') || '';
        if (h === `#${currentSectionId}` || h === `/${currentSectionId}` || sec === currentSectionId) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });

      // Synchronize Clean Path URL without '#' when crossing section boundary
      if (currentSectionId !== lastActiveSectionId) {
        lastActiveSectionId = currentSectionId;
        const cleanPath = (currentSectionId === 'hero') ? '/' : `/${currentSectionId}`;
        const currentPath = window.location.pathname.replace(/\/$/, '') || '/';
        const targetClean = cleanPath.replace(/\/$/, '') || '/';
        if (currentPath !== targetClean || window.location.hash) {
          try {
            window.history.replaceState(null, '', cleanPath);
          } catch (_) {}
        }
      }
    }
  }

  // Smooth Scroll Link Hook Handler for Header, Footer & CTA Buttons (Routes to clean paths without '#')
  function initSmoothScrollLinks() {
    document.querySelectorAll('a[href^="#"], a[href^="/about"], a[href^="/projects"], a[href^="/services"], a[href^="/testimonials"], a[href^="/contact"]').forEach((anchor) => {
      if (anchor.hasAttribute('data-subpage') || anchor.getAttribute('target') === '_blank') return;

      anchor.addEventListener('click', function (e) {
        const rawHref = this.getAttribute('href') || '';
        let sectionId = '';
        if (rawHref.startsWith('#')) {
          sectionId = rawHref.slice(1);
        } else if (rawHref.startsWith('/')) {
          sectionId = rawHref.split('/')[1]?.split('#')[0] || '';
        }

        if (!sectionId || sectionId === 'hero') {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          lastActiveSectionId = 'hero';
          try {
            window.history.pushState(null, '', '/');
          } catch (_) {}
          return;
        }

        const targetEl = document.getElementById(sectionId);
        if (targetEl && anchor.closest('section') !== targetEl) {
          e.preventDefault();
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });

          lastActiveSectionId = sectionId;
          const topRouteIds = new Set(['about', 'projects', 'services', 'testimonials', 'contact']);
          try {
            window.history.pushState(null, '', topRouteIds.has(sectionId) ? `/${sectionId}` : `/#${sectionId}`);
          } catch (_) {}

          // Update active link state
          navLinks.forEach((link) => {
            const lHref = link.getAttribute('href') || '';
            if (lHref === `#${sectionId}` || lHref === `/${sectionId}` || lHref.endsWith(`/${sectionId}`)) {
              link.classList.add('active');
            } else {
              link.classList.remove('active');
            }
          });
        }
      });
    });
  }

  // Contact Form & Geo-Attributed Lead Submission (/api/lead)
  function initContactForm() {
    const form = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');
    const feedback = document.getElementById('form-feedback');

    if (!form) return;

    // Auto-select DineFlow OS if query string or hash specifies service=dineflow
    function checkDineFlowServiceParam() {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const hash = window.location.hash || '';
        const serviceParam = urlParams.get('service') || (hash.toLowerCase().includes('dineflow') ? 'dineflow' : '');
        const serviceSelect = document.getElementById('lead-service');
        if (serviceSelect && serviceParam && serviceParam.toLowerCase().includes('dineflow')) {
          serviceSelect.value = 'DineFlow QR Restaurant OS & Pilot';
          const msgField = document.getElementById('lead-message');
          if (msgField && !msgField.value) {
            msgField.placeholder = "Tell us about your restaurant / venue, city, and approximate number of tables...";
          }
        }
      } catch(err) {}
    }
    checkDineFlowServiceParam();
    window.addEventListener('hashchange', checkDineFlowServiceParam);

    // Dynamic Adaptive Placeholders based on Service Selection
    const leadServiceSelect = document.getElementById('lead-service');
    const leadMsgField = document.getElementById('lead-message');

    function updateServiceIntakeContext(serviceVal) {
      if (!leadMsgField) return;
      if (serviceVal === 'ServiceNow Platform Consultation') {
        if (!leadMsgField.value || leadMsgField.value.trim() === '') {
          leadMsgField.placeholder = "Tell us about your ServiceNow instance release (e.g. Utah/Washington/Xanadu), required modules (ITSM, Service Portal UI/UX, Scoped Apps, Integration Hub), or timeline...";
        }
      } else if (serviceVal && serviceVal.includes('DineFlow')) {
        if (!leadMsgField.value || leadMsgField.value.trim() === '') {
          leadMsgField.placeholder = "Tell us about your restaurant / venue, city, and approximate number of tables...";
        }
      } else {
        if (!leadMsgField.value || leadMsgField.value.trim() === '') {
          leadMsgField.placeholder = "Describe your vision, target deliverables, timeline, or current challenges...";
        }
      }
    }

    if (leadServiceSelect) {
      leadServiceSelect.addEventListener('change', () => {
        updateServiceIntakeContext(leadServiceSelect.value);
      });
      updateServiceIntakeContext(leadServiceSelect.value);
    }

    // Auto-fill and scroll to contact form from Services Section cards & Pricing Tiers
    document.querySelectorAll('.btn-service-inquire').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const activeTierCurr = document.getElementById('tiers-btn-inr')?.classList.contains('active') ? 'INR' : 'USD';
        const serviceVal = btn.getAttribute(activeTierCurr === 'INR' ? 'data-inr-service' : 'data-usd-service') || btn.getAttribute('data-service');
        const budgetVal = btn.getAttribute(activeTierCurr === 'INR' ? 'data-inr-budget' : 'data-usd-budget') || btn.getAttribute('data-budget');
        trackEvent('select_pricing_tier', {
          event_category: 'engagement',
          service: serviceVal || 'General',
          budget: budgetVal || 'Custom',
          currency: activeTierCurr
        });
        const select = document.getElementById('lead-service');
        if (select && serviceVal) {
          for (let i = 0; i < select.options.length; i++) {
            if (select.options[i].value === serviceVal || select.options[i].text.toLowerCase().includes(serviceVal.toLowerCase())) {
              select.selectedIndex = i;
              select.dispatchEvent(new Event('change'));
              break;
            }
          }
        }
        if (budgetVal) {
          if (typeof window.__setBudgetCurrency === 'function') {
            if (budgetVal.includes('₹')) {
              window.__setBudgetCurrency('INR');
            } else if (budgetVal.includes('$')) {
              window.__setBudgetCurrency('USD');
            }
          }
          const budgetSelect = document.getElementById('lead-budget');
          if (budgetSelect) {
            for (let i = 0; i < budgetSelect.options.length; i++) {
              if (budgetSelect.options[i].value === budgetVal || budgetSelect.options[i].text.toLowerCase().includes(budgetVal.toLowerCase())) {
                budgetSelect.selectedIndex = i;
                break;
              }
            }
          }
        }
        const contactSection = document.getElementById('contact');
        if (contactSection) {
          contactSection.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    let isSubmitting = false;

    function isValidEmail(val) {
      // RFC 5322 standard compliant pattern for web forms
      return /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/.test(val);
    }

    if (form.email) {
      form.email.addEventListener('input', () => {
        form.email.classList.remove('is-invalid');
      });
      form.email.addEventListener('blur', () => {
        const val = form.email.value.trim();
        if (val && !isValidEmail(val)) {
          form.email.classList.add('is-invalid');
        } else {
          form.email.classList.remove('is-invalid');
        }
      });
    }

    if (form.phone) {
      form.phone.addEventListener('input', () => {
        form.phone.classList.remove('is-invalid');
      });
    }

    // Multi-File Upload & Drag-and-Drop Controller (active when upload-zone exists)
    const uploadZoneEl = document.getElementById('upload-zone');
    const fileInputEl = document.getElementById('file-input');
    const uploader = (uploadZoneEl && fileInputEl && typeof window.initMultiAttachmentUploader === 'function')
      ? window.initMultiAttachmentUploader({
          uploadZone: uploadZoneEl,
          fileInput: fileInputEl,
          previewContainer: document.getElementById('file-preview-list'),
          maxFiles: 5,
          maxTotalBytes: 3 * 1024 * 1024,
          onError: (msg) => showFeedback(msg, 'error')
        })
      : null;

    function resetFormVisualState() {
      form.email?.classList.remove('is-invalid');
      form.phone?.classList.remove('is-invalid');
      uploader?.reset();
      if (typeof window.__setPhoneCountry === 'function') {
        const isCurrInr = document.getElementById('curr-btn-inr')?.classList.contains('active');
        window.__setPhoneCountry(!!isCurrInr);
      }
    }

    function completeFormSuccess(submittedName, submittedService, submittedBudget) {
      if (!isSubmitting) return;
      const waText = encodeURIComponent(`Hi Debashish! I just submitted a project inquiry (${submittedService}) as ${submittedName}. Would love to discuss next steps.`);
      const successMessageHtml = `
        <div class="feedback-success-card">
          <div class="feedback-title">Your request is received and added to my priority queue.</div>
          <p class="feedback-desc">Thank you, ${submittedName.replace(/[<>&"]/g, '')}! I'll review your scope and reply within 24 hours. Need an instant reply? <a href="https://wa.me/919905608257?text=${waText}" target="_blank" rel="noopener noreferrer" style="color:#4ade80;font-weight:700;text-decoration:underline;">Message on WhatsApp &nearr;</a></p>
        </div>
      `;
      trackEvent('generate_lead', {
        event_category: 'contact',
        service: submittedService,
        budget: submittedBudget,
        currency: document.getElementById('curr-btn-inr')?.classList.contains('active') ? 'INR' : 'USD'
      });
      showFeedback(successMessageHtml, 'success', true);
      form.reset();
      resetFormVisualState();
      submitBtn.classList.remove('loading');
      submitBtn.disabled = false;
      isSubmitting = false;
    }

    const formLoadedAt = Date.now();

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isSubmitting) return;

      const name = (form.name.value || '').trim();
      const email = (form.email.value || '').trim();
      const rawPhone = (form.phone.value || '').trim();
      const phoneDigits = rawPhone.replace(/\D/g, '');
      const message = (form.message.value || '').trim();

      if (!name || !email || !message) {
        showFeedback('Please fill out all required fields (*).', 'error');
        return;
      }

      if (!isValidEmail(email)) {
        form.email.classList.add('is-invalid');
        showFeedback('Please provide a valid email address (e.g. name@company.com).', 'error');
        form.email.focus();
        return;
      }

      // Phone is optional in form UI; only validate minimum digits if visitor entered a phone number
      if (rawPhone.length > 0 && phoneDigits.length < 7) {
        form.phone.classList.add('is-invalid');
        showFeedback('Please enter a valid Phone / WhatsApp number with country code, or leave it blank.', 'error');
        form.phone.focus();
        return;
      }

      const submittedService = document.getElementById('lead-service')?.value || 'Project Inquiry';
      const submittedBudget = document.getElementById('lead-budget')?.value || 'Custom';
      const submittedCurr = document.getElementById('curr-btn-inr')?.classList.contains('active') ? 'INR' : 'USD';
      const hpInput = form.querySelector('input[name="hp_website"]');
      const attachments = uploader ? await uploader.getAttachments() : [];
      let visitorTz = '';
      try { visitorTz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (err) {}

      const payload = {
        name,
        business_name: (form.business_name?.value || '').trim(),
        email,
        phone: rawPhone,
        service: submittedService,
        budget: submittedBudget,
        message,
        attachments,
        hp_website: hpInput ? hpInput.value : '',
        form_loaded_at: formLoadedAt,
        visitor_timezone: visitorTz,
        visitor_language: navigator.language || '',
        submitted_currency: submittedCurr,
        source_page: window.location.pathname + window.location.search,
        referrer: document.referrer || ''
      };

      isSubmitting = true;
      submitBtn.classList.add('loading');
      submitBtn.disabled = true;
      feedback.style.display = 'none';

      try {
        const res = await fetch(CONFIG.leadEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        let resData = {};
        try { resData = await res.json(); } catch (err) {}

        if (res.ok && resData.result === 'success') {
          completeFormSuccess(name, submittedService, submittedBudget);
        } else {
          const safeErr = String((resData && resData.error) || 'Unable to send inquiry right now.').replace(/[<>&"]/g, '');
          showFeedback(`${safeErr} You can also reach out directly on WhatsApp (+91 99056 08257).`, 'error');
          submitBtn.classList.remove('loading');
          submitBtn.disabled = false;
          isSubmitting = false;
        }
      } catch (err) {
        showFeedback('Connection issue while sending your brief. Please try again or reach out directly on WhatsApp (+91 99056 08257).', 'error');
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
        isSubmitting = false;
      }
    });

    function showFeedback(content, type, isHtml = false) {
      if (isHtml) {
        feedback.innerHTML = content;
      } else {
        feedback.textContent = content;
      }
      feedback.className = `form-feedback ${type}`;
      feedback.style.display = 'block';
      feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  // Calendly Event Scheduled Listener + WhatsApp/Calendly Outbound Conversion Tracking
  function initCalendlyBookingTracker() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href*="wa.me"], a[href*="calendly.com"]');
      if (!link) return;
      const href = link.getAttribute('href') || '';
      if (href.includes('wa.me')) {
        trackEvent('whatsapp_inquiry', { event_category: 'lead', link_text: (link.textContent || '').trim().slice(0, 60) });
      } else if (href.includes('calendly.com')) {
        trackEvent('book_discovery_call', { event_category: 'lead', link_text: (link.textContent || '').trim().slice(0, 60) });
      }
    });

    window.addEventListener('message', (e) => {
      if (e.data && e.data.event === 'calendly.event_scheduled') {
        const payload = e.data.payload || {};
        const eventUri = payload.event && payload.event.uri ? payload.event.uri : '';
        const inviteeUri = payload.invitee && payload.invitee.uri ? payload.invitee.uri : '';
        trackEvent('calendly_scheduled', { event_category: 'conversion', event_label: eventUri });

        let visitorTz = '';
        try { visitorTz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (err) {}
        const beaconBody = JSON.stringify({
          type: 'calendly_booking',
          eventUri,
          inviteeUri,
          visitor_timezone: visitorTz,
          visitor_language: navigator.language || '',
          source_page: window.location.pathname + window.location.search,
          referrer: document.referrer || ''
        });

        if (navigator.sendBeacon) {
          navigator.sendBeacon(CONFIG.leadEndpoint, new Blob([beaconBody], { type: 'application/json' }));
        } else {
          fetch(CONFIG.leadEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: beaconBody,
            keepalive: true
          }).catch(() => {});
        }
      }
    });
  }

  // Country Code to Real Graphic Flag Icon Dynamic Detection (via shared phone-flag.js)
  function initPhoneFlagDetector() {
    if (typeof window.initPhoneFlagDetector !== 'function') return;
    window.initPhoneFlagDetector({
      phoneInput: document.getElementById('lead-phone'),
      flagIcon: document.getElementById('phone-flag-icon'),
      autoGeo: false,
      onCurrencyChange: (curr) => {
        if (typeof window.__setBudgetCurrency === 'function') {
          window.__setBudgetCurrency(curr);
        }
      }
    });
  }

  // Smart Geo-Detection & Currency Switcher for Contact Form Budget
  function initBudgetCurrencySwitcher() {
    const budgetSelect = document.getElementById('lead-budget');
    const budgetLabel = document.getElementById('budget-label');
    const btnUsd = document.getElementById('curr-btn-usd');
    const btnInr = document.getElementById('curr-btn-inr');

    if (!budgetSelect || !btnUsd || !btnInr) return;

    const inrOptions = [
      { value: "Flexible / Open for Discussion", text: "Flexible / Open to Discuss on Call" },
      { value: "₹4,999 (5-Page Business Starter)", text: "₹4,999 (5 Pages + WhatsApp + Google Map)" },
      { value: "₹5,000–₹14,999", text: "₹5,000–₹14,999 (Landing Page / Custom Setup)" },
      { value: "₹15,000–₹30,000", text: "₹15,000–₹30,000 (Growth Website / Booking)" },
      { value: "₹30,000–₹50,000", text: "₹30,000–₹50,000 (E-Commerce / SaaS MVP)" },
      { value: "₹50,000+", text: "₹50,000+ (Enterprise / Custom Architecture)" },
      { value: "Not sure yet", text: "Not sure yet" }
    ];

    const usdOptions = [
      { value: "Flexible / Open for Discussion", text: "Flexible / Open to Discuss on Call" },
      { value: "$1,500 - $3,500 (Starter / MVP)", text: "$1,500 – $3,500 (Starter / MVP Platform)" },
      { value: "$3,500 - $7,500 (Full-Stack / E-commerce)", text: "$3,500 – $7,500 (Full-Stack & E-commerce)" },
      { value: "$7,500 - $15,000+ (Enterprise & AI)", text: "$7,500 – $15,000+ (Enterprise Architecture & AI)" },
      { value: "Flexible Hourly / Advisory", text: "Flexible Hourly / Retainer Advisory" }
    ];

    function syncPricingCardsCurrency(curr) {
      const tiersUsdBtn = document.getElementById('tiers-btn-usd');
      const tiersInrBtn = document.getElementById('tiers-btn-inr');
      const cards = document.querySelectorAll('#services-pricing .tier-card');
      cards.forEach((card) => {
        const badgeEl = card.querySelector('.tier-badge');
        const titleEl = card.querySelector('.tier-name');
        const priceEl = card.querySelector('.tier-price');
        const timeEl = card.querySelector('.tier-timeline');
        const listEl = card.querySelector('.tier-list');
        const ctaEl = card.querySelector('.tier-cta-btn');
        const badgeVal = card.getAttribute(curr === 'INR' ? 'data-inr-badge' : 'data-usd-badge');
        const titleVal = card.getAttribute(curr === 'INR' ? 'data-inr-title' : 'data-usd-title');
        const priceVal = card.getAttribute(curr === 'INR' ? 'data-inr-price' : 'data-usd-price');
        const timeVal = card.getAttribute(curr === 'INR' ? 'data-inr-time' : 'data-usd-time');
        const listVal = card.getAttribute(curr === 'INR' ? 'data-inr-list' : 'data-usd-list');
        const ctaVal = ctaEl ? ctaEl.getAttribute(curr === 'INR' ? 'data-inr-cta' : 'data-usd-cta') : null;
        if (badgeEl && badgeVal) badgeEl.textContent = badgeVal;
        if (titleEl && titleVal) titleEl.textContent = titleVal;
        if (priceEl && priceVal) priceEl.textContent = priceVal;
        if (timeEl && timeVal) timeEl.textContent = timeVal;
        if (ctaEl && ctaVal) ctaEl.textContent = ctaVal;
        if (listEl && listVal) {
          listEl.innerHTML = '';
          listVal.split('|').forEach((item) => {
            const li = document.createElement('li');
            const chk = document.createElement('span');
            chk.className = 'check-icon';
            chk.textContent = '\u2713';
            li.appendChild(chk);
            li.appendChild(document.createTextNode(' ' + item.trim()));
            listEl.appendChild(li);
          });
        }
      });
      const inrFootnote = document.getElementById('tiers-footnote');
      if (inrFootnote) {
        const noteVal = inrFootnote.getAttribute(curr === 'INR' ? 'data-inr-note' : 'data-usd-note');
        if (noteVal) inrFootnote.textContent = noteVal;
      }
      if (tiersUsdBtn && tiersInrBtn) {
        tiersUsdBtn.classList.toggle('active', curr === 'USD');
        tiersInrBtn.classList.toggle('active', curr === 'INR');
      }
    }

    function setCurrency(curr) {
      syncPricingCardsCurrency(curr);
      if (curr === 'USD' && btnUsd.classList.contains('active')) return;
      if (curr === 'INR' && btnInr.classList.contains('active')) return;

      const opts = curr === 'INR' ? inrOptions : usdOptions;
      budgetSelect.innerHTML = '';
      opts.forEach(opt => {
        const el = document.createElement('option');
        el.value = opt.value;
        el.textContent = opt.text;
        budgetSelect.appendChild(el);
      });

      if (curr === 'INR') {
        if (budgetLabel) budgetLabel.textContent = "Estimated Budget";
        btnInr.classList.add('active');
        btnUsd.classList.remove('active');
      } else {
        if (budgetLabel) budgetLabel.textContent = "Estimated Budget";
        btnUsd.classList.add('active');
        btnInr.classList.remove('active');
      }
    }

    // Expose for external calls (e.g. phone country code detector)
    window.__setBudgetCurrency = setCurrency;

    const tiersBtnUsd = document.getElementById('tiers-btn-usd');
    const tiersBtnInr = document.getElementById('tiers-btn-inr');
    if (tiersBtnUsd) {
      tiersBtnUsd.addEventListener('click', () => {
        setCurrency('USD');
        if (typeof window.__setPhoneCountry === 'function') window.__setPhoneCountry(false);
      });
    }
    if (tiersBtnInr) {
      tiersBtnInr.addEventListener('click', () => {
        setCurrency('INR');
        if (typeof window.__setPhoneCountry === 'function') window.__setPhoneCountry(true);
      });
    }

    btnInr.addEventListener('click', () => {
      setCurrency('INR');
      if (typeof window.__setPhoneCountry === 'function') {
        window.__setPhoneCountry(true);
      }
    });

    btnUsd.addEventListener('click', () => {
      setCurrency('USD');
      if (typeof window.__setPhoneCountry === 'function') {
        window.__setPhoneCountry(false);
      }
    });

    // Smart Auto-detection: Detect if visitor is in India
    async function detectLocation() {
      // 1. URL parameter override for testing: ?currency=USD or ?currency=INR or ?geo=IN or ?geo=US
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const forcedCurr = (urlParams.get('currency') || urlParams.get('curr') || urlParams.get('geo') || urlParams.get('country') || '').toUpperCase();
        if (forcedCurr === 'USD' || forcedCurr === 'US') {
          setCurrency('USD');
          if (typeof window.__setPhoneCountry === 'function') window.__setPhoneCountry(false);
          return;
        }
        if (forcedCurr === 'INR' || forcedCurr === 'IN') {
          setCurrency('INR');
          if (typeof window.__setPhoneCountry === 'function') window.__setPhoneCountry(true);
          return;
        }
      } catch (e) {}

      // 2. Instant synchronous check via Timezone & System Offset
      let isIndia = false;
      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
        const offset = new Date().getTimezoneOffset(); // India is -330
        const lang = (navigator.language || '').toLowerCase();
        const languages = (navigator.languages || []).map(l => l.toLowerCase());

        if (tz.includes('Calcutta') || tz.includes('Kolkata') || offset === -330 || lang.includes('-in') || languages.some(l => l.includes('-in'))) {
          isIndia = true;
        }
      } catch (e) {}

      if (isIndia) {
        setCurrency('INR');
        if (typeof window.__setPhoneCountry === 'function') window.__setPhoneCountry(true);
      } else {
        setCurrency('USD');
        if (typeof window.__setPhoneCountry === 'function') window.__setPhoneCountry(false);
      }

      // 3. Fast non-blocking IP Geolocation check
      try {
        const res = await fetch('https://api.country.is', { signal: AbortSignal.timeout(2500) });
        if (res.ok) {
          const data = await res.json();
          if (data && data.country) {
            const isIndiaIP = data.country === 'IN';
            setCurrency(isIndiaIP ? 'INR' : 'USD');
            if (typeof window.__setPhoneCountry === 'function') window.__setPhoneCountry(isIndiaIP);
          }
        }
      } catch (e) {
        // Fallback to timezone already applied
      }
    }

    detectLocation();
  }

  // Automated Horizontal Testimonials Slider (Right-to-Left with 1s pause)
  function initTestimonialsSlider() {
    const track = document.getElementById('testimonials-track');
    const prevBtn = document.getElementById('slider-prev');
    const nextBtn = document.getElementById('slider-next');
    const dotsContainer = document.getElementById('slider-dots');

    if (!track) return;

    const cards = track.querySelectorAll('.testimonial-card');
    const totalCards = cards.length;
    if (totalCards === 0) return;

    let currentIndex = 0;
    let autoPlayTimer = null;
    let isHovered = false;

    // Generate pagination dots
    dotsContainer.innerHTML = '';
    cards.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = `slider-dot ${i === 0 ? 'active' : ''}`;
      dot.setAttribute('aria-label', `Go to testimonial slide ${i + 1}`);
      dot.addEventListener('click', () => {
        goToSlide(i);
        restartTimer();
      });
      dotsContainer.appendChild(dot);
    });

    const dots = dotsContainer.querySelectorAll('.slider-dot');

    function getCardsPerView() {
      if (window.innerWidth <= 1024) return 1;
      return 2;
    }

    function getMaxIndex() {
      return Math.max(0, totalCards - getCardsPerView());
    }

    function updateSlider() {
      const card = cards[0];
      if (!card) return;

      const cardRect = card.getBoundingClientRect();
      const cardWidth = cardRect.width;
      const gap = parseFloat(window.getComputedStyle(track).gap) || 36;
      const moveDistance = (cardWidth + gap) * currentIndex;

      track.style.transform = `translateX(-${moveDistance}px)`;

      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentIndex);
      });
    }

    function nextSlide() {
      const maxIndex = getMaxIndex();
      if (currentIndex >= maxIndex) {
        currentIndex = 0;
      } else {
        currentIndex++;
      }
      updateSlider();
    }

    function prevSlide() {
      const maxIndex = getMaxIndex();
      if (currentIndex <= 0) {
        currentIndex = maxIndex;
      } else {
        currentIndex--;
      }
      updateSlider();
    }

    function goToSlide(index) {
      const maxIndex = getMaxIndex();
      currentIndex = Math.min(Math.max(0, index), maxIndex);
      updateSlider();
    }

    // Step-by-step automated right-to-left scroll: Pause for 1 second, then slide
    function startAutoPlay() {
      stopAutoPlay();
      autoPlayTimer = setInterval(() => {
        if (!isHovered) {
          nextSlide();
        }
      }, 1750); // 1.75s cycle (0.75s smooth slide transition + 1.0s pause)
    }

    function stopAutoPlay() {
      if (autoPlayTimer) {
        clearInterval(autoPlayTimer);
        autoPlayTimer = null;
      }
    }

    function restartTimer() {
      stopAutoPlay();
      startAutoPlay();
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        nextSlide();
        restartTimer();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        prevSlide();
        restartTimer();
      });
    }

    // Pause on hover
    track.addEventListener('mouseenter', () => { isHovered = true; });
    track.addEventListener('mouseleave', () => { isHovered = false; });

    window.addEventListener('resize', () => {
      const maxIndex = getMaxIndex();
      if (currentIndex > maxIndex) currentIndex = maxIndex;
      updateSlider();
    }, { passive: true });

    updateSlider();
    startAutoPlay();
  }

  // Animation Loop (LERP smoothing)
  function animate() {
    const diff = targetFrame - currentFrame;
    if (Math.abs(diff) > 0.001) {
      currentFrame += diff * CONFIG.lerpSpeed;
    } else {
      currentFrame = targetFrame;
    }

    const frameToRender = Math.min(Math.max(Math.round(currentFrame), 0), CONFIG.frameCount - 1);

    if (frameToRender !== lastRenderedFrame || needsRedraw) {
      drawFrame(frameToRender);
      lastRenderedFrame = frameToRender;
      needsRedraw = false;
    }

    requestAnimationFrame(animate);
  }

  // Frosted Glass Legal Modals (Privacy Policy & Terms of Service)
  function initLegalModals() {
    const modal = document.getElementById('legal-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const closeBtn = document.getElementById('modal-close-btn');
    const actionBtn = document.getElementById('modal-action-btn');
    const backdrop = document.getElementById('modal-backdrop');
    const openPrivacyBtn = document.getElementById('open-privacy-btn');
    const openTermsBtn = document.getElementById('open-terms-btn');

    if (!modal || !modalTitle || !modalBody) return;

    const privacyContent = `
      <div>
        <h4>🏢 1. Entity & Data Controller</h4>
        <p>This website is operated by <strong>Admirers Creation – AI & Digital Solutions</strong>, founded and led by principal engineer <strong>Debashish Paul</strong>. We act as the data controller for any personal details and communication submitted through this platform.</p>
      </div>
      <div>
        <h4>🔒 2. Data Collected & Purpose</h4>
        <p>When you fill out the contact or consultation form on this website, we collect your <strong>Full Name</strong>, <strong>Email Address</strong>, <strong>Phone Number / WhatsApp</strong>, <strong>Service Required</strong>, <strong>Estimated Budget</strong>, and <strong>Project Scope Details</strong>. This data is collected solely to evaluate project feasibility, provide technical estimates, and respond to your inquiry.</p>
      </div>
      <div>
        <h4>🛡️ 3. Zero Third-Party Selling or Sharing</h4>
        <p>Your privacy is absolute. Your contact information and project concepts are strictly confidential and are <strong>never sold, rented, monetized, or shared</strong> with third-party marketing companies, advertisers, or data brokers.</p>
      </div>
      <div>
        <h4>⚡ 4. Storage, Security, Analytics &amp; Advertising</h4>
        <p>Form submissions route securely via <strong>TLS/SSL encryption</strong> to private Google Workspace workflows. We store your first-party consent preference in the <strong>dp_cookie_consent</strong> cookie (180 days), remember UI currency preferences (USD/INR), activate Google Analytics 4 (<strong>G-RQEHBYXQBG</strong>) via Consent Mode v2 when permitted, and may display <strong>Google AdSense</strong> (<strong>ca-pub-7262942360995761</strong>) ads whose partners use cookies subject to your consent and <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" style="color: #fbbf24; text-decoration: underline;">Google Ads Settings</a>. Submitted inquiry details are never sold to data brokers. <a href="/privacy-policy" style="color: #fbbf24; text-decoration: underline;">Full Privacy Policy</a> • <button type="button" class="legal-link-btn" data-open-cookie-settings style="color: #fbbf24; text-decoration: underline; font-size: inherit;">Manage Cookie Preferences</button></p>
      </div>
      <div>
        <h4>📬 5. Global Privacy Rights (GDPR & CCPA)</h4>
        <p>Under international privacy standards (including GDPR and CCPA), you hold the right to request access to your submitted data, request corrections, or request immediate permanent deletion (&ldquo;Right to be Forgotten&rdquo;) at any time by emailing directly to <a href="mailto:pauldebashish115@gmail.com" style="color:#ff6b35;text-decoration:underline;">pauldebashish115@gmail.com</a>.</p>
      </div>
    `;

    const termsContent = `
      <div>
        <h4>⚖️ 1. Intellectual Property & Brand Rights</h4>
        <p>All case studies, interactive UI components, animations, 3D WebGL assets, custom source code, and design systems presented on this website are the proprietary intellectual property of <strong>Admirers Creation – AI & Digital Solutions</strong> and <strong>Debashish Paul</strong>. Unauthorized copying, scraping, or redistribution is strictly prohibited.</p>
      </div>
      <div>
        <h4>💼 2. Project Inquiries & Consultations</h4>
        <p>Submitting an inquiry through this website initiates a preliminary consultation and technical scoping dialogue. It does not establish a formal vendor-client contract until a customized <strong>Statement of Work (SOW)</strong> or service agreement is executed by both parties.</p>
      </div>
      <div>
        <h4>🌐 3. Case Studies & Demonstrations</h4>
        <p>References to third-party tools, frameworks, and client company trademarks are for technical demonstration and portfolio showcase purposes only. All respective trademarks belong to their respective owners.</p>
      </div>
      <div>
        <h4>🛡️ 4. Warranty & Liability Disclaimer</h4>
        <p>This website is provided &ldquo;as is&rdquo; to showcase design engineering capabilities and production excellence. Admirers Creation is not liable for indirect damages or temporary disruptions arising from third-party hosting networks or external API providers.</p>
      </div>
    `;

    function openModal(type) {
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
    }

    function closeModal() {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    if (openPrivacyBtn) {
      openPrivacyBtn.addEventListener('click', (e) => {
        if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
          e.preventDefault();
          openModal('privacy');
        }
      });
    }

    if (openTermsBtn) {
      openTermsBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal('terms');
      });
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (actionBtn) actionBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('active')) {
        closeModal();
      }
    });
  }

  // Floating Back to Top Button
  function initBackToTop() {
    const backToTopBtn = document.getElementById('back-to-top');
    if (!backToTopBtn) return;

    function handleScroll() {
      if (window.scrollY > 350) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    backToTopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // Projects Work Catalog Filter Controller
  function initProjectsFilter() {
    const filterBtns = document.querySelectorAll('.catalog-tab-btn');
    const projectCards = document.querySelectorAll('.projects-grid .project-card');
    if (!filterBtns.length || !projectCards.length) return;

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter') || 'all';

        // Update active tab buttons
        filterBtns.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');

        // Smoothly bring active pill into view if horizontally scrollable
        try {
          btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        } catch (_) {}

        // Filter and animate cards
        projectCards.forEach(card => {
          const category = card.getAttribute('data-category');
          const isMatch = (filter === 'all' || category === filter);

          if (isMatch) {
            card.classList.remove('is-hidden');
            card.classList.remove('is-animating-in');
            // Force reflow to re-trigger smooth entry animation
            void card.offsetWidth;
            card.classList.add('is-animating-in');
          } else {
            card.classList.add('is-hidden');
            card.classList.remove('is-animating-in');
          }
        });
      });
    });
  }

  // Mobile Navigation Drawer Controller (< 768px)
  function initMobileNav() {
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-nav-drawer');
    const closeBtn = document.getElementById('mobile-nav-close');
    const backdrop = document.getElementById('mobile-nav-backdrop');

    if (!toggleBtn || !drawer) return;

    function openDrawer() {
      drawer.classList.add('active');
      toggleBtn.classList.add('active');
      toggleBtn.setAttribute('aria-expanded', 'true');
      drawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      document.body.classList.add('mobile-drawer-open');
    }

    function closeDrawer() {
      drawer.classList.remove('active');
      toggleBtn.classList.remove('active');
      toggleBtn.setAttribute('aria-expanded', 'false');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      document.body.classList.remove('mobile-drawer-open');
    }

    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (drawer.classList.contains('active')) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeDrawer);
    }

    if (backdrop) {
      backdrop.addEventListener('click', closeDrawer);
    }

    // Auto-close on clicking any drawer link
    const drawerLinks = drawer.querySelectorAll('.mobile-nav-link, .mobile-cta-btn, .mobile-nav-logo');
    drawerLinks.forEach((link) => {
      link.addEventListener('click', () => {
        closeDrawer();
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('active')) {
        closeDrawer();
      }
    });

    // Handle screen resize to desktop (close drawer if open)
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && drawer.classList.contains('active')) {
        closeDrawer();
      }
    }, { passive: true });
  }

  // Handle initial page load scroll position (Hero by default, or specific section if hashed/routed)
  function handleInitialHashOrScroll() {
    let targetSectionId = '';

    // 1. Check if redirected from a clean route folder or 404 (sessionStorage)
    const storedSection = sessionStorage.getItem('df_target_section');
    if (storedSection) {
      sessionStorage.removeItem('df_target_section');
      targetSectionId = storedSection;
    }

    // 2. Check query parameter '?p=...' from 404 router
    if (!targetSectionId) {
      const urlParams = new URLSearchParams(window.location.search);
      const querySection = urlParams.get('p') || urlParams.get('section');
      if (querySection) {
        targetSectionId = querySection.replace(/^\/+|\/+$/g, '').split('/')[0];
      }
    }

    // 3. Check clean pathname (e.g. /projects or /about)
    if (!targetSectionId) {
      const cleanPath = window.location.pathname.replace(/^\/+|\/+$/g, '').split('/')[0];
      const validSections = ['about', 'projects', 'services', 'testimonials', 'contact'];
      if (validSections.includes(cleanPath)) {
        targetSectionId = cleanPath;
      }
    }

    // 4. Fallback to legacy hash (e.g. #projects)
    if (!targetSectionId && window.location.hash) {
      const h = window.location.hash.slice(1);
      if (h && h !== 'hero') {
        targetSectionId = h;
      }
    }

    if (targetSectionId && targetSectionId !== 'hero') {
      const targetEl = document.getElementById(targetSectionId);
      if (targetEl) {
        lastActiveSectionId = targetSectionId;
        try {
          window.history.replaceState(null, '', `/${targetSectionId}`);
        } catch (_) {}
        setTimeout(() => {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 150);
        return;
      }
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // Handle browser back / forward navigation buttons
  window.addEventListener('popstate', () => {
    const path = window.location.pathname.replace(/^\/+|\/+$/g, '').split('/')[0];
    if (path && document.getElementById(path)) {
      lastActiveSectionId = path;
      document.getElementById(path).scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      lastActiveSectionId = 'hero';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  // 3D Kinetic Text Flip Carousel (Hero Subheadline)
  function initHeroFlip() {
    const flipTrack = document.getElementById('hero-flip-track');
    if (!flipTrack) return;

    let flipIndex = 0;
    const totalFlipItems = 4;

    setInterval(() => {
      flipIndex++;
      flipTrack.style.transition = 'transform 0.65s cubic-bezier(0.34, 1.56, 0.64, 1)';
      flipTrack.style.transform = `translateY(-${flipIndex * 1.32}em)`;

      if (flipIndex === totalFlipItems) {
        setTimeout(() => {
          flipTrack.style.transition = 'none';
          flipIndex = 0;
          flipTrack.style.transform = 'translateY(0)';
        }, 700);
      }
    }, 2800);
  }

  // Initialize
  function init() {
    handleInitialHashOrScroll();
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('scroll', updateScrollTarget, { passive: true });

    handleResize();
    updateScrollTarget();
    animate();

    initHeroFlip();
    initProjectsFilter();
    initContactForm();
    initPhoneFlagDetector();
    initBudgetCurrencySwitcher();
    initCalendlyBookingTracker();
    initTestimonialsSlider();
    initSmoothScrollLinks();
    initMobileNav();
    initLegalModals();
    initBackToTop();
    initCardVideoPreviews();
    preloadImages();
  }

  // Card Video Previews on Hover / Tap (Option A)
  function initCardVideoPreviews() {
    document.querySelectorAll('.has-video-preview').forEach(wrapper => {
      const videoImg = wrapper.querySelector('.card-video-preview, .flagship-video-preview');
      if (!videoImg) return;
      const loadVideo = () => {
        if (videoImg.dataset.src && !videoImg.src) {
          videoImg.src = videoImg.dataset.src;
        }
      };
      const card = wrapper.closest('.project-card, .signature-flagship-card') || wrapper;
      card.addEventListener('mouseenter', loadVideo, { once: true });
      card.addEventListener('touchstart', loadVideo, { once: true, passive: true });
    });
  }

  // Start when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

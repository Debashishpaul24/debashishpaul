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
        if (targetEl) {
          e.preventDefault();
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });

          lastActiveSectionId = sectionId;
          try {
            window.history.pushState(null, '', `/${sectionId}`);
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
        const serviceVal = btn.getAttribute('data-service');
        const activeTierCurr = document.getElementById('tiers-btn-inr')?.classList.contains('active') ? 'INR' : 'USD';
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

    // File Upload & Drag-and-Drop Controller (Initialized on page load)
    const uploadZone = document.getElementById('upload-zone');
    const fileInput = document.getElementById('file-input');
    const filePreview = document.getElementById('file-preview');
    const previewName = document.getElementById('preview-file-name');
    const previewMeta = document.getElementById('preview-file-meta');
    const removeBtn = document.getElementById('file-remove-btn');

    let attachedFile = null;

    function handleFile(file) {
      if (!file) return;

      if (file.size > 3 * 1024 * 1024) {
        showFeedback('Selected file exceeds 3MB limit. Please choose a smaller file or share a Drive link in your brief.', 'error');
        return;
      }

      const sizeFormatted = (file.size / (1024 * 1024)).toFixed(1) + ' MB';
      attachedFile = {
        name: file.name,
        size: sizeFormatted,
        type: file.type || 'application/octet-stream'
      };

      if (previewName) previewName.textContent = file.name;
      if (previewMeta) previewMeta.textContent = `${sizeFormatted} · Ready to submit`;
      if (filePreview) filePreview.classList.add('visible');

      // Read file to Base64 in background for form submission
      const reader = new FileReader();
      reader.onload = (e) => {
        let hiddenData = form.querySelector('input[name="attachment_data"]');
        if (!hiddenData) {
          hiddenData = document.createElement('input');
          hiddenData.type = 'hidden';
          hiddenData.name = 'attachment_data';
          form.appendChild(hiddenData);
        }
        hiddenData.value = e.target.result;

        let hiddenName = form.querySelector('input[name="attachment_name"]');
        if (!hiddenName) {
          hiddenName = document.createElement('input');
          hiddenName.type = 'hidden';
          hiddenName.name = 'attachment_name';
          form.appendChild(hiddenName);
        }
        hiddenName.value = file.name;
      };
      reader.readAsDataURL(file);
    }

    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          handleFile(e.target.files[0]);
        }
      });
    }

    if (uploadZone) {
      uploadZone.addEventListener('click', (e) => {
        if (e.target !== fileInput && fileInput) {
          fileInput.click();
        }
      });

      ['dragenter', 'dragover'].forEach(evt => {
        uploadZone.addEventListener(evt, (e) => {
          e.preventDefault();
          uploadZone.classList.add('dragover');
        });
      });

      ['dragleave', 'drop'].forEach(evt => {
        uploadZone.addEventListener(evt, (e) => {
          e.preventDefault();
          uploadZone.classList.remove('dragover');
        });
      });

      uploadZone.addEventListener('drop', (e) => {
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
          handleFile(e.dataTransfer.files[0]);
        }
      });
    }

    function clearAttachment() {
      attachedFile = null;
      if (fileInput) fileInput.value = '';
      if (filePreview) filePreview.classList.remove('visible');
      form.querySelector('input[name="attachment_data"]')?.remove();
      form.querySelector('input[name="attachment_name"]')?.remove();
    }

    if (removeBtn) {
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        clearAttachment();
      });
    }

    function resetFormVisualState() {
      form.email?.classList.remove('is-invalid');
      form.phone?.classList.remove('is-invalid');
      clearAttachment();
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
      const attachDataInput = form.querySelector('input[name="attachment_data"]');
      const attachNameInput = form.querySelector('input[name="attachment_name"]');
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
        attachment_name: attachNameInput ? attachNameInput.value : '',
        attachment_data: attachDataInput ? attachDataInput.value : '',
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

  // Country Code to Real Graphic Flag Icon Dynamic Detection (Comprehensive Global Directory)
  function initPhoneFlagDetector() {
    const phoneInput = document.getElementById('lead-phone');
    const flagIcon = document.getElementById('phone-flag-icon');

    if (!phoneInput || !flagIcon) return;

    const defaultGlobe = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`;

    const countryFlags = [
      { code: '+93', iso: 'af', name: 'Afghanistan' },
      { code: '+355', iso: 'al', name: 'Albania' },
      { code: '+213', iso: 'dz', name: 'Algeria' },
      { code: '+376', iso: 'ad', name: 'Andorra' },
      { code: '+244', iso: 'ao', name: 'Angola' },
      { code: '+1264', iso: 'ai', name: 'Anguilla' },
      { code: '+1268', iso: 'ag', name: 'Antigua & Barbuda' },
      { code: '+54', iso: 'ar', name: 'Argentina' },
      { code: '+374', iso: 'am', name: 'Armenia' },
      { code: '+297', iso: 'aw', name: 'Aruba' },
      { code: '+61', iso: 'au', name: 'Australia' },
      { code: '+43', iso: 'at', name: 'Austria' },
      { code: '+994', iso: 'az', name: 'Azerbaijan' },
      { code: '+1242', iso: 'bs', name: 'Bahamas' },
      { code: '+973', iso: 'bh', name: 'Bahrain' },
      { code: '+880', iso: 'bd', name: 'Bangladesh' },
      { code: '+1246', iso: 'bb', name: 'Barbados' },
      { code: '+375', iso: 'by', name: 'Belarus' },
      { code: '+32', iso: 'be', name: 'Belgium' },
      { code: '+501', iso: 'bz', name: 'Belize' },
      { code: '+229', iso: 'bj', name: 'Benin' },
      { code: '+1441', iso: 'bm', name: 'Bermuda' },
      { code: '+975', iso: 'bt', name: 'Bhutan' },
      { code: '+591', iso: 'bo', name: 'Bolivia' },
      { code: '+387', iso: 'ba', name: 'Bosnia & Herzegovina' },
      { code: '+267', iso: 'bw', name: 'Botswana' },
      { code: '+55', iso: 'br', name: 'Brazil' },
      { code: '+246', iso: 'io', name: 'British Indian Ocean Territory' },
      { code: '+1284', iso: 'vg', name: 'British Virgin Islands' },
      { code: '+673', iso: 'bn', name: 'Brunei' },
      { code: '+359', iso: 'bg', name: 'Bulgaria' },
      { code: '+226', iso: 'bf', name: 'Burkina Faso' },
      { code: '+257', iso: 'bi', name: 'Burundi' },
      { code: '+855', iso: 'kh', name: 'Cambodia' },
      { code: '+237', iso: 'cm', name: 'Cameroon' },
      { code: '+1', iso: 'us', name: 'USA / Canada' },
      { code: '+238', iso: 'cv', name: 'Cape Verde' },
      { code: '+1345', iso: 'ky', name: 'Cayman Islands' },
      { code: '+236', iso: 'cf', name: 'Central African Republic' },
      { code: '+235', iso: 'td', name: 'Chad' },
      { code: '+56', iso: 'cl', name: 'Chile' },
      { code: '+86', iso: 'cn', name: 'China' },
      { code: '+57', iso: 'co', name: 'Colombia' },
      { code: '+269', iso: 'km', name: 'Comoros' },
      { code: '+242', iso: 'cg', name: 'Congo - Brazzaville' },
      { code: '+243', iso: 'cd', name: 'Congo - Kinshasa' },
      { code: '+682', iso: 'ck', name: 'Cook Islands' },
      { code: '+506', iso: 'cr', name: 'Costa Rica' },
      { code: '+225', iso: 'ci', name: 'Côte d’Ivoire' },
      { code: '+385', iso: 'hr', name: 'Croatia' },
      { code: '+53', iso: 'cu', name: 'Cuba' },
      { code: '+599', iso: 'cw', name: 'Curaçao' },
      { code: '+357', iso: 'cy', name: 'Cyprus' },
      { code: '+420', iso: 'cz', name: 'Czech Republic' },
      { code: '+45', iso: 'dk', name: 'Denmark' },
      { code: '+253', iso: 'dj', name: 'Djibouti' },
      { code: '+1767', iso: 'dm', name: 'Dominica' },
      { code: '+1809', iso: 'do', name: 'Dominican Republic' },
      { code: '+1829', iso: 'do', name: 'Dominican Republic' },
      { code: '+1849', iso: 'do', name: 'Dominican Republic' },
      { code: '+593', iso: 'ec', name: 'Ecuador' },
      { code: '+20', iso: 'eg', name: 'Egypt' },
      { code: '+503', iso: 'sv', name: 'El Salvador' },
      { code: '+240', iso: 'gq', name: 'Equatorial Guinea' },
      { code: '+291', iso: 'er', name: 'Eritrea' },
      { code: '+372', iso: 'ee', name: 'Estonia' },
      { code: '+268', iso: 'sz', name: 'Eswatini' },
      { code: '+251', iso: 'et', name: 'Ethiopia' },
      { code: '+500', iso: 'fk', name: 'Falkland Islands' },
      { code: '+298', iso: 'fo', name: 'Faroe Islands' },
      { code: '+679', iso: 'fj', name: 'Fiji' },
      { code: '+358', iso: 'fi', name: 'Finland' },
      { code: '+33', iso: 'fr', name: 'France' },
      { code: '+594', iso: 'gf', name: 'French Guiana' },
      { code: '+689', iso: 'pf', name: 'French Polynesia' },
      { code: '+241', iso: 'ga', name: 'Gabon' },
      { code: '+220', iso: 'gm', name: 'Gambia' },
      { code: '+995', iso: 'ge', name: 'Georgia' },
      { code: '+49', iso: 'de', name: 'Germany' },
      { code: '+233', iso: 'gh', name: 'Ghana' },
      { code: '+350', iso: 'gi', name: 'Gibraltar' },
      { code: '+30', iso: 'gr', name: 'Greece' },
      { code: '+299', iso: 'gl', name: 'Greenland' },
      { code: '+1473', iso: 'gd', name: 'Grenada' },
      { code: '+590', iso: 'gp', name: 'Guadeloupe' },
      { code: '+1671', iso: 'gu', name: 'Guam' },
      { code: '+502', iso: 'gt', name: 'Guatemala' },
      { code: '+224', iso: 'gn', name: 'Guinea' },
      { code: '+245', iso: 'gw', name: 'Guinea-Bissau' },
      { code: '+592', iso: 'gy', name: 'Guyana' },
      { code: '+509', iso: 'ht', name: 'Haiti' },
      { code: '+504', iso: 'hn', name: 'Honduras' },
      { code: '+852', iso: 'hk', name: 'Hong Kong' },
      { code: '+36', iso: 'hu', name: 'Hungary' },
      { code: '+354', iso: 'is', name: 'Iceland' },
      { code: '+91', iso: 'in', name: 'India' },
      { code: '+62', iso: 'id', name: 'Indonesia' },
      { code: '+98', iso: 'ir', name: 'Iran' },
      { code: '+964', iso: 'iq', name: 'Iraq' },
      { code: '+353', iso: 'ie', name: 'Ireland' },
      { code: '+972', iso: 'il', name: 'Israel' },
      { code: '+39', iso: 'it', name: 'Italy' },
      { code: '+1876', iso: 'jm', name: 'Jamaica' },
      { code: '+81', iso: 'jp', name: 'Japan' },
      { code: '+962', iso: 'jo', name: 'Jordan' },
      { code: '+7', iso: 'kz', name: 'Kazakhstan / Russia' },
      { code: '+254', iso: 'ke', name: 'Kenya' },
      { code: '+686', iso: 'ki', name: 'Kiribati' },
      { code: '+383', iso: 'xk', name: 'Kosovo' },
      { code: '+965', iso: 'kw', name: 'Kuwait' },
      { code: '+996', iso: 'kg', name: 'Kyrgyzstan' },
      { code: '+856', iso: 'la', name: 'Laos' },
      { code: '+371', iso: 'lv', name: 'Latvia' },
      { code: '+961', iso: 'lb', name: 'Lebanon' },
      { code: '+266', iso: 'ls', name: 'Lesotho' },
      { code: '+231', iso: 'lr', name: 'Liberia' },
      { code: '+218', iso: 'ly', name: 'Libya' },
      { code: '+423', iso: 'li', name: 'Liechtenstein' },
      { code: '+370', iso: 'lt', name: 'Lithuania' },
      { code: '+352', iso: 'lu', name: 'Luxembourg' },
      { code: '+853', iso: 'mo', name: 'Macau' },
      { code: '+389', iso: 'mk', name: 'North Macedonia' },
      { code: '+261', iso: 'mg', name: 'Madagascar' },
      { code: '+265', iso: 'mw', name: 'Malawi' },
      { code: '+60', iso: 'my', name: 'Malaysia' },
      { code: '+960', iso: 'mv', name: 'Maldives' },
      { code: '+223', iso: 'ml', name: 'Mali' },
      { code: '+356', iso: 'mt', name: 'Malta' },
      { code: '+692', iso: 'mh', name: 'Marshall Islands' },
      { code: '+596', iso: 'mq', name: 'Martinique' },
      { code: '+222', iso: 'mr', name: 'Mauritania' },
      { code: '+230', iso: 'mu', name: 'Mauritius' },
      { code: '+262', iso: 're', name: 'Mayotte / Réunion' },
      { code: '+52', iso: 'mx', name: 'Mexico' },
      { code: '+691', iso: 'fm', name: 'Micronesia' },
      { code: '+373', iso: 'md', name: 'Moldova' },
      { code: '+377', iso: 'mc', name: 'Monaco' },
      { code: '+976', iso: 'mn', name: 'Mongolia' },
      { code: '+382', iso: 'me', name: 'Montenegro' },
      { code: '+1664', iso: 'ms', name: 'Montserrat' },
      { code: '+212', iso: 'ma', name: 'Morocco' },
      { code: '+258', iso: 'mz', name: 'Mozambique' },
      { code: '+95', iso: 'mm', name: 'Myanmar' },
      { code: '+264', iso: 'na', name: 'Namibia' },
      { code: '+674', iso: 'nr', name: 'Nauru' },
      { code: '+977', iso: 'np', name: 'Nepal' },
      { code: '+31', iso: 'nl', name: 'Netherlands' },
      { code: '+687', iso: 'nc', name: 'New Caledonia' },
      { code: '+64', iso: 'nz', name: 'New Zealand' },
      { code: '+505', iso: 'ni', name: 'Nicaragua' },
      { code: '+227', iso: 'ne', name: 'Niger' },
      { code: '+234', iso: 'ng', name: 'Nigeria' },
      { code: '+683', iso: 'nu', name: 'Niue' },
      { code: '+850', iso: 'kp', name: 'North Korea' },
      { code: '+1670', iso: 'mp', name: 'Northern Mariana Islands' },
      { code: '+47', iso: 'no', name: 'Norway' },
      { code: '+968', iso: 'om', name: 'Oman' },
      { code: '+92', iso: 'pk', name: 'Pakistan' },
      { code: '+680', iso: 'pw', name: 'Palau' },
      { code: '+970', iso: 'ps', name: 'Palestine' },
      { code: '+507', iso: 'pa', name: 'Panama' },
      { code: '+675', iso: 'pg', name: 'Papua New Guinea' },
      { code: '+595', iso: 'py', name: 'Paraguay' },
      { code: '+51', iso: 'pe', name: 'Peru' },
      { code: '+63', iso: 'ph', name: 'Philippines' },
      { code: '+48', iso: 'pl', name: 'Poland' },
      { code: '+351', iso: 'pt', name: 'Portugal' },
      { code: '+1787', iso: 'pr', name: 'Puerto Rico' },
      { code: '+1939', iso: 'pr', name: 'Puerto Rico' },
      { code: '+974', iso: 'qa', name: 'Qatar' },
      { code: '+40', iso: 'ro', name: 'Romania' },
      { code: '+250', iso: 'rw', name: 'Rwanda' },
      { code: '+685', iso: 'ws', name: 'Samoa' },
      { code: '+378', iso: 'sm', name: 'San Marino' },
      { code: '+239', iso: 'st', name: 'São Tomé & Príncipe' },
      { code: '+966', iso: 'sa', name: 'Saudi Arabia' },
      { code: '+221', iso: 'sn', name: 'Senegal' },
      { code: '+381', iso: 'rs', name: 'Serbia' },
      { code: '+248', iso: 'sc', name: 'Seychelles' },
      { code: '+232', iso: 'sl', name: 'Sierra Leone' },
      { code: '+65', iso: 'sg', name: 'Singapore' },
      { code: '+1721', iso: 'sx', name: 'Sint Maarten' },
      { code: '+421', iso: 'sk', name: 'Slovakia' },
      { code: '+386', iso: 'si', name: 'Slovenia' },
      { code: '+677', iso: 'sb', name: 'Solomon Islands' },
      { code: '+252', iso: 'so', name: 'Somalia' },
      { code: '+27', iso: 'za', name: 'South Africa' },
      { code: '+82', iso: 'kr', name: 'South Korea' },
      { code: '+211', iso: 'ss', name: 'South Sudan' },
      { code: '+34', iso: 'es', name: 'Spain' },
      { code: '+94', iso: 'lk', name: 'Sri Lanka' },
      { code: '+1869', iso: 'kn', name: 'St. Kitts & Nevis' },
      { code: '+1758', iso: 'lc', name: 'St. Lucia' },
      { code: '+1784', iso: 'vc', name: 'St. Vincent & Grenadines' },
      { code: '+249', iso: 'sd', name: 'Sudan' },
      { code: '+597', iso: 'sr', name: 'Suriname' },
      { code: '+46', iso: 'se', name: 'Sweden' },
      { code: '+41', iso: 'ch', name: 'Switzerland' },
      { code: '+963', iso: 'sy', name: 'Syria' },
      { code: '+886', iso: 'tw', name: 'Taiwan' },
      { code: '+992', iso: 'tj', name: 'Tajikistan' },
      { code: '+255', iso: 'tz', name: 'Tanzania' },
      { code: '+66', iso: 'th', name: 'Thailand' },
      { code: '+670', iso: 'tl', name: 'Timor-Leste' },
      { code: '+228', iso: 'tg', name: 'Togo' },
      { code: '+676', iso: 'to', name: 'Tonga' },
      { code: '+1868', iso: 'tt', name: 'Trinidad & Tobago' },
      { code: '+216', iso: 'tn', name: 'Tunisia' },
      { code: '+90', iso: 'tr', name: 'Turkey' },
      { code: '+993', iso: 'tm', name: 'Turkmenistan' },
      { code: '+1649', iso: 'tc', name: 'Turks & Caicos Islands' },
      { code: '+688', iso: 'tv', name: 'Tuvalu' },
      { code: '+256', iso: 'ug', name: 'Uganda' },
      { code: '+380', iso: 'ua', name: 'Ukraine' },
      { code: '+971', iso: 'ae', name: 'United Arab Emirates' },
      { code: '+44', iso: 'gb', name: 'United Kingdom' },
      { code: '+598', iso: 'uy', name: 'Uruguay' },
      { code: '+1340', iso: 'vi', name: 'U.S. Virgin Islands' },
      { code: '+998', iso: 'uz', name: 'Uzbekistan' },
      { code: '+678', iso: 'vu', name: 'Vanuatu' },
      { code: '+379', iso: 'va', name: 'Vatican City' },
      { code: '+58', iso: 've', name: 'Venezuela' },
      { code: '+84', iso: 'vn', name: 'Vietnam' },
      { code: '+967', iso: 'ye', name: 'Yemen' },
      { code: '+260', iso: 'zm', name: 'Zambia' },
      { code: '+263', iso: 'zw', name: 'Zimbabwe' }
    ];

    // Sort by code length descending so longer codes match first (e.g. +1868 before +1, +971 before +9)
    countryFlags.sort((a, b) => b.code.length - a.code.length);

    let currentDefault = {
      code: '+1',
      iso: 'us',
      name: 'USA / Canada',
      placeholder: '+1 (555) 000-0000'
    };

    function setPhoneCountry(isIndia) {
      currentDefault = isIndia ? {
        code: '+91',
        iso: 'in',
        name: 'India',
        placeholder: '+91 98765 43210'
      } : {
        code: '+1',
        iso: 'us',
        name: 'USA / Canada',
        placeholder: '+1 (555) 000-0000'
      };

      phoneInput.placeholder = currentDefault.placeholder;

      const currentVal = phoneInput.value.trim();
      // Only reset/update value if input is empty or still just holds default prefix
      if (!currentVal || currentVal === '+' || currentVal === '+1' || currentVal === '+1 ' || currentVal === '+91' || currentVal === '+91 ') {
        phoneInput.value = '';
        updateFlag();
      }
    }

    // Expose for geo-detection and currency toggles
    window.__setPhoneCountry = setPhoneCountry;

    function updateFlag() {
      let val = phoneInput.value.trim().replace(/\s+/g, '');
      if (!val) {
        // Auto-detected default country flag when input is empty
        flagIcon.innerHTML = `<img src="https://flagcdn.com/w40/${currentDefault.iso}.png" class="flag-img" alt="${currentDefault.name}" loading="lazy">`;
        flagIcon.title = `${currentDefault.name} (${currentDefault.code})`;
        return;
      }

      if (!val.startsWith('+')) {
        val = '+' + val;
      }

      const match = countryFlags.find(item => val.startsWith(item.code));

      if (match) {
        flagIcon.innerHTML = `<img src="https://flagcdn.com/w40/${match.iso}.png" class="flag-img" alt="${match.name}" loading="lazy" onerror="this.style.display='none'">`;
        flagIcon.title = `${match.name} (${match.code})`;

        // Automatically toggle budget currency based on country code
        // When country code other than +91 is entered -> $USD
        // When +91 is entered -> ₹INR
        if (typeof window.__setBudgetCurrency === 'function') {
          if (match.code === '+91') {
            window.__setBudgetCurrency('INR');
          } else {
            window.__setBudgetCurrency('USD');
          }
        }
      } else {
        flagIcon.innerHTML = defaultGlobe;
        flagIcon.removeAttribute('title');

        // If a non-+91 country prefix is entered (e.g. +4, +3, +2, etc.)
        if (val.length >= 2 && !val.startsWith('+91') && typeof window.__setBudgetCurrency === 'function') {
          window.__setBudgetCurrency('USD');
        }
      }
    }

    function ensurePrefix() {
      if (!phoneInput.value.trim()) {
        phoneInput.value = currentDefault.code + ' ';
        updateFlag();
      }
      if (phoneInput.value === currentDefault.code + ' ') {
        setTimeout(() => {
          try {
            const len = phoneInput.value.length;
            phoneInput.setSelectionRange(len, len);
          } catch (e) { }
        }, 10);
      }
    }

    phoneInput.addEventListener('focus', ensurePrefix);
    phoneInput.addEventListener('click', ensurePrefix);

    phoneInput.addEventListener('keydown', (e) => {
      // 1. Allow standard navigation, deletion and shortcut combinations
      if (
        e.key === 'Backspace' ||
        e.key === 'Delete' ||
        e.key === 'Tab' ||
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === 'Home' ||
        e.key === 'End' ||
        e.key === 'Enter' ||
        e.key === 'Escape' ||
        e.ctrlKey ||
        e.metaKey
      ) {
        // Prevent deleting the initial '+' if cursor is at position 1
        if (e.key === 'Backspace' && phoneInput.selectionStart <= 1 && phoneInput.selectionEnd <= 1 && phoneInput.value.startsWith('+')) {
          if (phoneInput.value.length === 1) {
            e.preventDefault();
          }
        }
        return;
      }

      // 2. Allow '+' only at position 0
      if (e.key === '+' && (phoneInput.selectionStart === 0 || !phoneInput.value.includes('+'))) {
        return;
      }

      // 3. Allow only numeric digits 0-9 and formatting space or hyphen
      if (/^[0-9\s\-]$/.test(e.key)) {
        return;
      }

      // Block all non-numeric characters (alphabet letters, symbols, punctuation)
      e.preventDefault();
    });

    phoneInput.addEventListener('input', () => {
      let val = phoneInput.value;
      if (!val) {
        updateFlag();
        return;
      }

      // Strictly filter out any characters that are not digits, '+', space, or hyphen
      let clean = '';
      if (val.startsWith('+')) {
        clean = '+' + val.slice(1).replace(/[^0-9\s\-]/g, '');
      } else {
        clean = '+' + val.replace(/[^0-9\s\-]/g, '');
      }

      if (phoneInput.value !== clean) {
        phoneInput.value = clean;
      }
      updateFlag();
    });


    phoneInput.addEventListener('blur', () => {
      const val = phoneInput.value.trim();
      if (val === '+' || val === currentDefault.code || val === currentDefault.code + ' ') {
        phoneInput.value = '';
        updateFlag();
      }
    });

    // Synchronous initial detection via Timezone & GMT Offset for 0ms latency
    function detectInitialCountry() {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const forced = (urlParams.get('currency') || urlParams.get('curr') || urlParams.get('geo') || urlParams.get('country') || '').toUpperCase();
        if (forced === 'USD' || forced === 'US') return false;
        if (forced === 'INR' || forced === 'IN') return true;
      } catch (e) {}

      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
        const offset = new Date().getTimezoneOffset(); // India is -330
        const lang = (navigator.language || '').toLowerCase();
        const languages = (navigator.languages || []).map(l => l.toLowerCase());

        if (tz.includes('Calcutta') || tz.includes('Kolkata') || offset === -330 || lang.includes('-in') || languages.some(l => l.includes('-in'))) {
          return true;
        }
      } catch (e) {}

      return false;
    }

    setPhoneCountry(detectInitialCountry());
    updateFlag();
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
        const titleEl = card.querySelector('.tier-name');
        const priceEl = card.querySelector('.tier-price');
        const timeEl = card.querySelector('.tier-timeline');
        const listEl = card.querySelector('.tier-list');
        const titleVal = card.getAttribute(curr === 'INR' ? 'data-inr-title' : 'data-usd-title');
        const priceVal = card.getAttribute(curr === 'INR' ? 'data-inr-price' : 'data-usd-price');
        const timeVal = card.getAttribute(curr === 'INR' ? 'data-inr-time' : 'data-usd-time');
        const listVal = card.getAttribute(curr === 'INR' ? 'data-inr-list' : 'data-usd-list');
        if (titleEl && titleVal) titleEl.textContent = titleVal;
        if (priceEl && priceVal) priceEl.textContent = priceVal;
        if (timeEl && timeVal) timeEl.textContent = timeVal;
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
        <h4>⚡ 4. Storage, Security & Cookies</h4>
        <p>Form submissions are securely routed via industry-standard <strong>TLS/SSL encryption</strong> to private, restricted-access Google Workspace workflows. We utilize minimal local session storage for essential UI preferences and performance caching. We do not engage in invasive tracking or sell user behavioral data.</p>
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
        e.preventDefault();
        openModal('privacy');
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

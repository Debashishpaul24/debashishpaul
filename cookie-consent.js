/* Global Cookie Consent & Google Consent Mode v2 Manager
   Shared across /, subpage-chrome pages, and standalone showcases.
   Cookie: dp_cookie_consent (180 days, path=/, SameSite=Lax) */
(function (window, document) {
  'use strict';

  if (window.DP_COOKIE_CONSENT) return;

  var COOKIE_NAME = 'dp_cookie_consent';
  var STORAGE_KEY = 'dp_cookie_consent';
  var CONSENT_VERSION = 1;
  var MAX_AGE_SECONDS = 15552000; // 180 days
  var GA_MEASUREMENT_ID = 'G-RQEHBYXQBG';

  var bannerEl = null;
  var modalEl = null;
  var styleInjected = false;
  var lastFocusedEl = null;
  var currentConsent = null;

  function parseJSONSafe(raw) {
    if (!raw || typeof raw !== 'string') return null;
    try {
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      return {
        v: Number(parsed.v) || CONSENT_VERSION,
        necessary: true,
        preferences: parsed.preferences !== false,
        analytics: Boolean(parsed.analytics),
        ts: typeof parsed.ts === 'string' ? parsed.ts : new Date().toISOString()
      };
    } catch (e) {
      return null;
    }
  }

  function readCookie(name) {
    var prefix = name + '=';
    var parts = (document.cookie || '').split(';');
    for (var i = 0; i < parts.length; i += 1) {
      var item = parts[i].replace(/^\s+/, '');
      if (item.indexOf(prefix) === 0) {
        try {
          return decodeURIComponent(item.slice(prefix.length));
        } catch (e) {
          return item.slice(prefix.length);
        }
      }
    }
    return null;
  }

  function writeCookie(name, value, maxAgeSeconds) {
    var cookie = name + '=' + encodeURIComponent(value) +
      '; path=/; max-age=' + String(maxAgeSeconds) + '; SameSite=Lax';
    if (window.location && window.location.protocol === 'https:') {
      cookie += '; Secure';
    }
    document.cookie = cookie;
  }

  function expireCookie(name) {
    var host = (window.location && window.location.hostname) || '';
    var domains = [''];
    if (host && host.indexOf('.') !== -1) {
      domains.push(host, '.' + host);
      var parts = host.split('.');
      if (parts.length > 2) {
        domains.push('.' + parts.slice(-2).join('.'));
      }
    }
    for (var i = 0; i < domains.length; i += 1) {
      var domainAttr = domains[i] ? '; domain=' + domains[i] : '';
      document.cookie = name + '=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT' + domainAttr + '; SameSite=Lax';
    }
  }

  function clearAnalyticsCookies() {
    var raw = document.cookie || '';
    if (!raw) return;
    var pairs = raw.split(';');
    for (var i = 0; i < pairs.length; i += 1) {
      var pair = pairs[i].replace(/^\s+/, '');
      var eqIdx = pair.indexOf('=');
      var key = eqIdx > -1 ? pair.slice(0, eqIdx) : pair;
      if (key === '_ga' || key === '_gid' || key === '_gat' || key.indexOf('_ga_') === 0 || key.indexOf('_gat_') === 0) {
        expireCookie(key);
      }
    }
  }

  function readStoredConsent() {
    var fromCookie = parseJSONSafe(readCookie(COOKIE_NAME));
    if (fromCookie) return fromCookie;
    try {
      var fromStorage = window.localStorage ? window.localStorage.getItem(STORAGE_KEY) : null;
      return parseJSONSafe(fromStorage);
    } catch (e) {
      return null;
    }
  }

  function persistConsent(prefs) {
    var payload = {
      v: CONSENT_VERSION,
      necessary: true,
      preferences: prefs.preferences !== false,
      analytics: Boolean(prefs.analytics),
      ts: new Date().toISOString()
    };
    var serialized = JSON.stringify(payload);
    writeCookie(COOKIE_NAME, serialized, MAX_AGE_SECONDS);
    try {
      if (window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, serialized);
      }
    } catch (e) { /* Ignore private mode storage errors */ }
    currentConsent = payload;
    return payload;
  }

  function pushGtagConsent(command, consent) {
    window.dataLayer = window.dataLayer || [];
    var gtagFn = typeof window.gtag === 'function'
      ? window.gtag
      : function () { window.dataLayer.push(arguments); };

    var analyticsState = consent && consent.analytics ? 'granted' : 'denied';
    var functionalityState = !consent || consent.preferences !== false ? 'granted' : 'denied';

    var stateObj = {
      analytics_storage: analyticsState,
      functionality_storage: functionalityState,
      personalization_storage: functionalityState,
      security_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    };

    if (command === 'default') {
      stateObj.wait_for_update = 500;
    }

    window['ga-disable-' + GA_MEASUREMENT_ID] = !(consent && consent.analytics);
    if (consent && !consent.analytics) {
      clearAnalyticsCookies();
    }

    gtagFn('consent', command, stateObj);

    if (command === 'update' && consent && consent.analytics && typeof window.gtag === 'function') {
      window.gtag('config', GA_MEASUREMENT_ID, { anonymize_ip: true });
    }
  }

  function dispatchConsentEvent(consent) {
    try {
      if (typeof window.CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('dp-cookie-consent-updated', { detail: consent }));
      }
    } catch (e) { /* Ignore */ }
  }

  function injectStyles() {
    if (styleInjected || document.getElementById('dp-cookie-consent-styles')) {
      styleInjected = true;
      return;
    }

    var css = [
      '#dp-cookie-banner, #dp-cookie-modal, #dp-cookie-banner *, #dp-cookie-modal * {',
      '  box-sizing: border-box;',
      '  font-family: "Plus Jakarta Sans", "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;',
      '}',
      '#dp-cookie-banner {',
      '  position: fixed;',
      '  left: 50%;',
      '  bottom: 20px;',
      '  transform: translate3d(-50%, 16px, 0);',
      '  width: min(940px, calc(100vw - 32px));',
      '  max-width: calc(100vw - 32px);',
      '  z-index: 2147483000;',
      '  background: rgba(11, 14, 22, 0.94);',
      '  -webkit-backdrop-filter: blur(18px);',
      '  backdrop-filter: blur(18px);',
      '  border: 1px solid rgba(255, 255, 255, 0.14);',
      '  border-radius: 18px;',
      '  padding: 16px 20px;',
      '  color: #f8fafc;',
      '  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(245, 158, 11, 0.08);',
      '  opacity: 0;',
      '  pointer-events: none;',
      '  transition: opacity 0.28s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);',
      '}',
      '#dp-cookie-banner.is-visible {',
      '  opacity: 1;',
      '  pointer-events: auto;',
      '  transform: translate3d(-50%, 0, 0);',
      '}',
      '.dp-cb-inner {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 20px;',
      '}',
      '.dp-cb-copy {',
      '  flex: 1 1 auto;',
      '  min-width: 0;',
      '}',
      '.dp-cb-title-row {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  margin: 0 0 5px;',
      '}',
      '.dp-cb-badge {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  padding: 2px 9px;',
      '  border-radius: 999px;',
      '  background: rgba(245, 158, 11, 0.14);',
      '  border: 1px solid rgba(245, 158, 11, 0.32);',
      '  color: #fbbf24;',
      '  font-size: 11px;',
      '  font-weight: 700;',
      '  letter-spacing: 0.06em;',
      '  text-transform: uppercase;',
      '}',
      '.dp-cb-heading {',
      '  margin: 0;',
      '  font-size: 15px;',
      '  font-weight: 700;',
      '  line-height: 1.3;',
      '  color: #ffffff;',
      '}',
      '.dp-cb-desc {',
      '  margin: 0;',
      '  font-size: 13px;',
      '  line-height: 1.52;',
      '  color: #cbd5e1;',
      '}',
      '.dp-cb-actions {',
      '  display: flex;',
      '  align-items: center;',
      '  flex-wrap: nowrap;',
      '  gap: 8px;',
      '  flex-shrink: 0;',
      '}',
      '.dp-cb-btn {',
      '  appearance: none;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 6px;',
      '  min-height: 38px;',
      '  padding: 0 15px;',
      '  border-radius: 999px;',
      '  font-size: 13px;',
      '  font-weight: 600;',
      '  line-height: 1;',
      '  white-space: nowrap;',
      '  cursor: pointer;',
      '  border: 1px solid rgba(255, 255, 255, 0.16);',
      '  background: rgba(255, 255, 255, 0.06);',
      '  color: #f1f5f9;',
      '  transition: background-color 0.2s ease, border-color 0.2s ease, transform 0.18s ease, color 0.2s ease;',
      '}',
      '.dp-cb-btn:hover {',
      '  background: rgba(255, 255, 255, 0.12);',
      '  border-color: rgba(255, 255, 255, 0.28);',
      '  color: #ffffff;',
      '}',
      '.dp-cb-btn:focus-visible {',
      '  outline: 2px solid #fbbf24;',
      '  outline-offset: 2px;',
      '}',
      '.dp-cb-btn-primary {',
      '  background: #ffffff;',
      '  color: #090b10;',
      '  border-color: #ffffff;',
      '}',
      '.dp-cb-btn-primary:hover {',
      '  background: #fbbf24;',
      '  border-color: #fbbf24;',
      '  color: #090b10;',
      '}',
      '.dp-cb-btn-ghost {',
      '  background: transparent;',
      '  color: #cbd5e1;',
      '}',
      '@media (max-width: 900px) {',
      '  .dp-cb-inner {',
      '    flex-direction: column;',
      '    align-items: stretch;',
      '    gap: 14px;',
      '  }',
      '  .dp-cb-actions {',
      '    justify-content: flex-end;',
      '    flex-wrap: wrap;',
      '  }',
      '}',
      '@media (max-width: 540px) {',
      '  #dp-cookie-banner {',
      '    left: 12px;',
      '    right: 12px;',
      '    bottom: 12px;',
      '    width: auto;',
      '    max-width: calc(100vw - 24px);',
      '    transform: translate3d(0, 16px, 0);',
      '    border-radius: 16px;',
      '    padding: 14px 15px;',
      '  }',
      '  #dp-cookie-banner.is-visible {',
      '    transform: translate3d(0, 0, 0);',
      '  }',
      '  .dp-cb-desc {',
      '    font-size: 12.5px;',
      '  }',
      '  .dp-cb-actions {',
      '    display: grid;',
      '    grid-template-columns: 1fr 1fr;',
      '    gap: 8px;',
      '    width: 100%;',
      '  }',
      '  .dp-cb-btn {',
      '    width: 100%;',
      '    min-height: 38px;',
      '    padding: 0 10px;',
      '    font-size: 12.5px;',
      '  }',
      '  #dp-cookie-banner .dp-cb-btn-primary {',
      '    grid-column: 1 / -1;',
      '    order: -1;',
      '    min-height: 41px;',
      '    font-size: 13px;',
      '  }',
      '}',
      /* Preferences Modal */
      '#dp-cookie-modal {',
      '  position: fixed;',
      '  inset: 0;',
      '  z-index: 2147483100;',
      '  display: none;',
      '  align-items: center;',
      '  justify-content: center;',
      '  padding: 16px;',
      '}',
      '#dp-cookie-modal.is-open {',
      '  display: flex;',
      '}',
      '.dp-cm-backdrop {',
      '  position: absolute;',
      '  inset: 0;',
      '  background: rgba(3, 5, 10, 0.78);',
      '  -webkit-backdrop-filter: blur(8px);',
      '  backdrop-filter: blur(8px);',
      '}',
      '.dp-cm-dialog {',
      '  position: relative;',
      '  z-index: 1;',
      '  width: 100%;',
      '  max-width: 560px;',
      '  max-height: min(88vh, 720px);',
      '  display: flex;',
      '  flex-direction: column;',
      '  overflow: hidden;',
      '  background: #0d1018;',
      '  border: 1px solid rgba(255, 255, 255, 0.14);',
      '  border-radius: 20px;',
      '  box-shadow: 0 28px 80px rgba(0, 0, 0, 0.7);',
      '  color: #f8fafc;',
      '}',
      '.dp-cm-header {',
      '  display: flex;',
      '  align-items: flex-start;',
      '  justify-content: space-between;',
      '  gap: 14px;',
      '  padding: 18px 20px 14px;',
      '  border-bottom: 1px solid rgba(255, 255, 255, 0.08);',
      '}',
      '.dp-cm-title {',
      '  margin: 0 0 4px;',
      '  font-size: 18px;',
      '  font-weight: 700;',
      '  line-height: 1.25;',
      '  color: #ffffff;',
      '}',
      '.dp-cm-subtitle {',
      '  margin: 0;',
      '  font-size: 13px;',
      '  line-height: 1.48;',
      '  color: #94a3b8;',
      '}',
      '.dp-cm-close {',
      '  appearance: none;',
      '  flex-shrink: 0;',
      '  width: 34px;',
      '  height: 34px;',
      '  border-radius: 999px;',
      '  border: 1px solid rgba(255, 255, 255, 0.14);',
      '  background: rgba(255, 255, 255, 0.05);',
      '  color: #e2e8f0;',
      '  font-size: 20px;',
      '  line-height: 1;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  cursor: pointer;',
      '}',
      '.dp-cm-close:hover {',
      '  background: rgba(255, 255, 255, 0.14);',
      '  color: #ffffff;',
      '}',
      '.dp-cm-close:focus-visible {',
      '  outline: 2px solid #fbbf24;',
      '  outline-offset: 2px;',
      '}',
      '.dp-cm-body {',
      '  padding: 16px 20px;',
      '  overflow-y: auto;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 12px;',
      '}',
      '.dp-cm-card {',
      '  padding: 14px 15px;',
      '  border-radius: 14px;',
      '  background: rgba(255, 255, 255, 0.03);',
      '  border: 1px solid rgba(255, 255, 255, 0.09);',
      '}',
      '.dp-cm-card-head {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 12px;',
      '  margin-bottom: 6px;',
      '}',
      '.dp-cm-card-title {',
      '  margin: 0;',
      '  font-size: 14.5px;',
      '  font-weight: 700;',
      '  line-height: 1.3;',
      '  color: #f8fafc;',
      '}',
      '.dp-cm-card-desc {',
      '  margin: 0;',
      '  font-size: 12.75px;',
      '  line-height: 1.52;',
      '  color: #cbd5e1;',
      '}',
      '.dp-cm-meta {',
      '  margin: 7px 0 0;',
      '  font-size: 11.5px;',
      '  line-height: 1.45;',
      '  color: #94a3b8;',
      '}',
      '.dp-cm-always {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  padding: 3px 10px;',
      '  border-radius: 999px;',
      '  background: rgba(16, 185, 129, 0.14);',
      '  border: 1px solid rgba(16, 185, 129, 0.35);',
      '  color: #6ee7b7;',
      '  font-size: 11px;',
      '  font-weight: 700;',
      '  white-space: nowrap;',
      '}',
      '.dp-cm-switch {',
      '  position: relative;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  flex-shrink: 0;',
      '  cursor: pointer;',
      '}',
      '.dp-cm-switch input {',
      '  position: absolute;',
      '  opacity: 0;',
      '  width: 1px;',
      '  height: 1px;',
      '}',
      '.dp-cm-slider {',
      '  position: relative;',
      '  width: 44px;',
      '  height: 24px;',
      '  border-radius: 999px;',
      '  background: rgba(255, 255, 255, 0.16);',
      '  border: 1px solid rgba(255, 255, 255, 0.2);',
      '  transition: background-color 0.2s ease, border-color 0.2s ease;',
      '}',
      '.dp-cm-slider::after {',
      '  content: "";',
      '  position: absolute;',
      '  top: 2px;',
      '  left: 2px;',
      '  width: 18px;',
      '  height: 18px;',
      '  border-radius: 50%;',
      '  background: #ffffff;',
      '  transition: transform 0.2s ease;',
      '}',
      '.dp-cm-switch input:checked + .dp-cm-slider {',
      '  background: #f59e0b;',
      '  border-color: #fbbf24;',
      '}',
      '.dp-cm-switch input:checked + .dp-cm-slider::after {',
      '  transform: translateX(20px);',
      '  background: #090b10;',
      '}',
      '.dp-cm-switch input:focus-visible + .dp-cm-slider {',
      '  outline: 2px solid #fbbf24;',
      '  outline-offset: 2px;',
      '}',
      '.dp-cm-footer {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  padding: 14px 20px;',
      '  border-top: 1px solid rgba(255, 255, 255, 0.08);',
      '  background: rgba(255, 255, 255, 0.02);',
      '}',
      '.dp-cm-footer-right {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '}',
      '@media (max-width: 540px) {',
      '  #dp-cookie-modal {',
      '    padding: 10px;',
      '  }',
      '  .dp-cm-dialog {',
      '    border-radius: 16px;',
      '    max-height: 92vh;',
      '  }',
      '  .dp-cm-header {',
      '    padding: 15px 16px 12px;',
      '  }',
      '  .dp-cm-title {',
      '    font-size: 16.5px;',
      '  }',
      '  .dp-cm-body {',
      '    padding: 12px 16px;',
      '    gap: 10px;',
      '  }',
      '  .dp-cm-footer {',
      '    flex-direction: column-reverse;',
      '    align-items: stretch;',
      '    padding: 12px 16px;',
      '  }',
      '  .dp-cm-footer-right {',
      '    display: grid;',
      '    grid-template-columns: 1fr 1fr;',
      '    gap: 8px;',
      '    width: 100%;',
      '  }',
      '  .dp-cm-footer .dp-cb-btn {',
      '    width: 100%;',
      '    min-height: 40px;',
      '    padding: 0 10px;',
      '    font-size: 12.5px;',
      '  }',
      '}'
    ].join('\n');

    var styleEl = document.createElement('style');
    styleEl.id = 'dp-cookie-consent-styles';
    styleEl.textContent = css;
    (document.head || document.documentElement).appendChild(styleEl);
    styleInjected = true;
  }

  function buildBanner() {
    if (bannerEl) return bannerEl;
    injectStyles();

    var wrap = document.createElement('aside');
    wrap.id = 'dp-cookie-banner';
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', 'Cookie preferences');

    wrap.innerHTML = [
      '<div class="dp-cb-inner">',
      '  <div class="dp-cb-copy">',
      '    <div class="dp-cb-title-row">',
      '      <span class="dp-cb-badge">Cookies</span>',
      '      <p class="dp-cb-heading">Your privacy choices</p>',
      '    </div>',
      '    <p class="dp-cb-desc">We use essential cookies to keep this site secure and remember your currency preference, plus optional Google Analytics (GA4) cookies to measure site performance.</p>',
      '  </div>',
      '  <div class="dp-cb-actions">',
      '    <button type="button" class="dp-cb-btn dp-cb-btn-ghost" data-dp-cookie-action="essential">Essential Only</button>',
      '    <button type="button" class="dp-cb-btn" data-dp-cookie-action="customize">Customize</button>',
      '    <button type="button" class="dp-cb-btn dp-cb-btn-primary" data-dp-cookie-action="accept">Accept All</button>',
      '  </div>',
      '</div>'
    ].join('');

    wrap.addEventListener('click', function (evt) {
      var btn = evt.target && evt.target.closest ? evt.target.closest('[data-dp-cookie-action]') : null;
      if (!btn) return;
      var action = btn.getAttribute('data-dp-cookie-action');
      if (action === 'accept') {
        api.acceptAll();
      } else if (action === 'essential') {
        api.rejectNonEssential();
      } else if (action === 'customize') {
        api.openSettings(btn);
      }
    });

    bannerEl = wrap;
    return bannerEl;
  }

  function buildModal() {
    if (modalEl) return modalEl;
    injectStyles();

    var modal = document.createElement('div');
    modal.id = 'dp-cookie-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'dp-cm-title');
    modal.setAttribute('aria-hidden', 'true');

    modal.innerHTML = [
      '<div class="dp-cm-backdrop" data-dp-cm-close></div>',
      '<div class="dp-cm-dialog">',
      '  <div class="dp-cm-header">',
      '    <div>',
      '      <h2 class="dp-cm-title" id="dp-cm-title">Cookie &amp; Privacy Settings</h2>',
      '      <p class="dp-cm-subtitle">Manage how cookies and browser storage work on debashishpaul.in. Your choice is saved for 180 days.</p>',
      '    </div>',
      '    <button type="button" class="dp-cm-close" aria-label="Close cookie preferences" data-dp-cm-close>&times;</button>',
      '  </div>',
      '  <div class="dp-cm-body">',
      '    <div class="dp-cm-card">',
      '      <div class="dp-cm-card-head">',
      '        <h3 class="dp-cm-card-title">Strictly Necessary Cookies</h3>',
      '        <span class="dp-cm-always">Always Active</span>',
      '      </div>',
      '      <p class="dp-cm-card-desc">Required for core site navigation, form submission security, and storing your cookie consent choice.</p>',
      '      <p class="dp-cm-meta">Identifier: <strong>dp_cookie_consent</strong> (180 days, first-party)</p>',
      '    </div>',
      '    <div class="dp-cm-card">',
      '      <div class="dp-cm-card-head">',
      '        <h3 class="dp-cm-card-title">Preferences &amp; Regional Settings</h3>',
      '        <label class="dp-cm-switch" aria-label="Toggle preferences cookies">',
      '          <input type="checkbox" id="dp-toggle-preferences" checked>',
      '          <span class="dp-cm-slider"></span>',
      '        </label>',
      '      </div>',
      '      <p class="dp-cm-card-desc">Remembers your selected display currency (USD / INR) and lightweight interface preferences across pages.</p>',
      '      <p class="dp-cm-meta">Storage: <strong>functionality_storage</strong> &amp; <strong>dp_currency</strong></p>',
      '    </div>',
      '    <div class="dp-cm-card">',
      '      <div class="dp-cm-card-head">',
      '        <h3 class="dp-cm-card-title">Analytics &amp; Performance (GA4)</h3>',
      '        <label class="dp-cm-switch" aria-label="Toggle analytics cookies">',
      '          <input type="checkbox" id="dp-toggle-analytics">',
      '          <span class="dp-cm-slider"></span>',
      '        </label>',
      '      </div>',
      '      <p class="dp-cm-card-desc">Helps measure page visits and engagement cleanly via Google Analytics 4 with IP anonymization. Zero ad tracking or third-party data resale.</p>',
      '      <p class="dp-cm-meta">Google Consent Mode v2: <strong>analytics_storage</strong> (_ga, _ga_RQEHBYXQBG)</p>',
      '    </div>',
      '  </div>',
      '  <div class="dp-cm-footer">',
      '    <button type="button" class="dp-cb-btn dp-cb-btn-ghost" data-dp-cm-action="essential">Essential Only</button>',
      '    <div class="dp-cm-footer-right">',
      '      <button type="button" class="dp-cb-btn" data-dp-cm-action="save">Save Settings</button>',
      '      <button type="button" class="dp-cb-btn dp-cb-btn-primary" data-dp-cm-action="accept">Accept All</button>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('');

    modal.addEventListener('click', function (evt) {
      var target = evt.target;
      if (!target || !target.closest) return;
      if (target.closest('[data-dp-cm-close]')) {
        closeModal();
        return;
      }
      var actionBtn = target.closest('[data-dp-cm-action]');
      if (!actionBtn) return;
      var action = actionBtn.getAttribute('data-dp-cm-action');
      if (action === 'essential') {
        api.rejectNonEssential();
        closeModal();
      } else if (action === 'accept') {
        api.acceptAll();
        closeModal();
      } else if (action === 'save') {
        var prefToggle = modal.querySelector('#dp-toggle-preferences');
        var analyticsToggle = modal.querySelector('#dp-toggle-analytics');
        api.updateConsent({
          preferences: prefToggle ? prefToggle.checked : true,
          analytics: analyticsToggle ? analyticsToggle.checked : false
        });
        closeModal();
      }
    });

    modalEl = modal;
    return modalEl;
  }

  function showBanner() {
    var el = buildBanner();
    if (!el.parentNode && document.body) {
      document.body.appendChild(el);
    }
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        el.classList.add('is-visible');
      });
    });
  }

  function hideBanner() {
    if (!bannerEl) return;
    bannerEl.classList.remove('is-visible');
    window.setTimeout(function () {
      if (bannerEl && bannerEl.parentNode && !bannerEl.classList.contains('is-visible')) {
        bannerEl.parentNode.removeChild(bannerEl);
      }
    }, 300);
  }

  function syncModalToggles() {
    var state = currentConsent || readStoredConsent() || {
      necessary: true,
      preferences: true,
      analytics: false
    };
    var modal = buildModal();
    var prefToggle = modal.querySelector('#dp-toggle-preferences');
    var analyticsToggle = modal.querySelector('#dp-toggle-analytics');
    if (prefToggle) prefToggle.checked = state.preferences !== false;
    if (analyticsToggle) analyticsToggle.checked = Boolean(state.analytics);
  }

  function openModal(triggerEl) {
    lastFocusedEl = triggerEl || document.activeElement;
    var modal = buildModal();
    if (!modal.parentNode && document.body) {
      document.body.appendChild(modal);
    }
    syncModalToggles();
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    var closeBtn = modal.querySelector('.dp-cm-close');
    if (closeBtn) {
      window.setTimeout(function () { closeBtn.focus(); }, 20);
    }
  }

  function closeModal() {
    if (!modalEl || !modalEl.classList.contains('is-open')) return;
    modalEl.classList.remove('is-open');
    modalEl.setAttribute('aria-hidden', 'true');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      try { lastFocusedEl.focus(); } catch (e) { /* Ignore */ }
      lastFocusedEl = null;
    }
  }

  function applyUpdate(prefs) {
    var saved = persistConsent(prefs);
    pushGtagConsent('update', saved);
    hideBanner();
    dispatchConsentEvent(saved);
    return saved;
  }

  var api = {
    getConsent: function () {
      return currentConsent || readStoredConsent();
    },
    acceptAll: function () {
      return applyUpdate({ preferences: true, analytics: true });
    },
    rejectNonEssential: function () {
      return applyUpdate({ preferences: false, analytics: false });
    },
    updateConsent: function (prefs) {
      return applyUpdate(prefs || {});
    },
    openSettings: function (triggerEl) {
      openModal(triggerEl);
    },
    closeSettings: function () {
      closeModal();
    }
  };

  window.DP_COOKIE_CONSENT = api;

  // Apply existing or default Consent Mode v2 state immediately (skip duplicate default push if head set it)
  currentConsent = readStoredConsent();
  if (!window.__dpConsentDefaultPushed) {
    pushGtagConsent('default', currentConsent || { necessary: true, preferences: true, analytics: false });
  } else {
    var effective = currentConsent || { necessary: true, preferences: true, analytics: false };
    window['ga-disable-' + GA_MEASUREMENT_ID] = !effective.analytics;
    if (!effective.analytics) clearAnalyticsCookies();
  }

  function scheduleBannerIfUnset() {
    if (window.self !== window.top) return;
    if (readStoredConsent()) return;

    var loader = document.getElementById('loader');
    if (!loader) {
      window.setTimeout(function () {
        if (!readStoredConsent()) showBanner();
      }, 450);
      return;
    }

    var attempts = 0;
    var maxAttempts = 25; // ~3s max wait
    var timer = window.setInterval(function () {
      attempts += 1;
      var style = window.getComputedStyle ? window.getComputedStyle(loader) : null;
      var isHidden = loader.classList.contains('loaded') ||
        loader.classList.contains('hidden') ||
        !loader.parentNode ||
        (style && (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0));
      if (isHidden || attempts >= maxAttempts) {
        window.clearInterval(timer);
        window.setTimeout(function () {
          if (!readStoredConsent()) showBanner();
        }, 280);
      }
    }, 120);
  }

  // Delegate clicks for any Cookie Settings triggers across footers or modals
  document.addEventListener('click', function (evt) {
    var target = evt.target;
    if (!target || !target.closest) return;
    var trigger = target.closest('#open-cookies-btn, #sp-open-cookies, [data-open-cookie-settings]');
    if (!trigger) return;
    evt.preventDefault();
    api.openSettings(trigger);
  });

  document.addEventListener('keydown', function (evt) {
    if (evt.key === 'Escape' && modalEl && modalEl.classList.contains('is-open')) {
      closeModal();
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleBannerIfUnset);
  } else {
    scheduleBannerIfUnset();
  }
})(window, document);

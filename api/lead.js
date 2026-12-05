'use strict';

const ALLOWED_HOST_SUFFIX = '.vercel.app';
const ALLOWED_EXACT_HOSTS = new Set([
  'www.debashishpaul.in',
  'debashishpaul.in',
  'localhost',
  '127.0.0.1'
]);

const BLOCKED_EMAIL_DOMAINS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'test.com',
  'mailinator.com',
  'guerrillamail.com',
  '10minutemail.com',
  'yopmail.com',
  'tempmail.com'
]);

function isAllowedOrigin(req) {
  const raw = String(req.headers.origin || req.headers.referer || '').trim();
  if (!raw) {
    // Allow same-origin mobile WebView / privacy-hardened browser requests when Origin/Referer are stripped
    return String(req.headers['sec-fetch-site'] || '').toLowerCase() === 'same-origin';
  }
  try {
    const parsed = new URL(raw);
    const host = parsed.hostname.toLowerCase();
    if (ALLOWED_EXACT_HOSTS.has(host)) return true;
    return host.endsWith(ALLOWED_HOST_SUFFIX) && /^[a-z0-9.-]+$/.test(host);
  } catch {
    return false;
  }
}

function safeDecode(val) {
  if (!val) return '';
  try {
    return decodeURIComponent(String(val)).trim();
  } catch {
    return String(val).trim();
  }
}

function isValidEmail(val) {
  return /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/.test(val);
}

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Reads Vercel's active invocation context to schedule post-response background work
 * via waitUntil without external dependencies; returns null in non-Vercel environments.
 */
function getVercelWaitUntil() {
  try {
    const reqCtx = globalThis[Symbol.for('@vercel/request-context')];
    const ctx = reqCtx && typeof reqCtx.get === 'function' ? reqCtx.get() : null;
    if (ctx && typeof ctx.waitUntil === 'function') {
      return ctx.waitUntil.bind(ctx);
    }
  } catch {
    // Fall back cleanly to synchronous delivery when context is absent
  }
  return null;
}

/**
 * Performs one POST attempt to the Google Apps Script webhook with a 25s abort guard.
 */
async function postToWebhook(webhookUrl, payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);

  try {
    const upstreamRes = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: controller.signal
    });

    const rawText = await upstreamRes.text();
    let parsed = null;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }

    if (!upstreamRes.ok || (parsed && parsed.result === 'error')) {
      const transient = !upstreamRes.ok && (upstreamRes.status >= 500 || upstreamRes.status === 429);
      return {
        ok: false,
        transient,
        error: (parsed && parsed.error) ? parsed.error : `Upstream status ${upstreamRes.status}`,
        userError: (parsed && parsed.error) ? parsed.error : 'Unable to record your inquiry right now. Please message directly on WhatsApp.'
      };
    }

    if (parsed && parsed.email_sent === false) {
      console.error('[api/lead] Sheet recorded lead, but Apps Script email failed:', parsed.email_error || 'Unknown error');
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      transient: true,
      error: (err && err.message) ? err.message : 'Network error',
      userError: 'Temporary connection issue while sending your brief. Please try again or reach out via WhatsApp.'
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Forwards a validated payload to Apps Script, optionally retrying once on transient failure.
 */
async function deliverLead(webhookUrl, payload, { retryOnTransient }) {
  let result = await postToWebhook(webhookUrl, payload);
  if (!result.ok && result.transient && retryOnTransient) {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    result = await postToWebhook(webhookUrl, payload);
  }
  if (!result.ok) {
    console.error('[api/lead] upstream delivery failed:', result.error);
  }
  return result;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    return res.status(405).json({ result: 'error', error: 'Method not allowed.' });
  }

  if (!isAllowedOrigin(req)) {
    return res.status(403).json({ result: 'error', error: 'Origin not permitted.' });
  }

  const webhookUrl = (process.env.GOOGLE_SCRIPT_WEBHOOK_URL || '').trim();
  if (!webhookUrl) {
    return res.status(500).json({ result: 'error', error: 'Lead webhook URL is not configured on the server.' });
  }

  const body = parseBody(req);
  if (!body) {
    return res.status(400).json({ result: 'error', error: 'Malformed JSON request body.' });
  }

  // Silent bot traps: respond 200 OK without forwarding to Google Sheets or Gmail
  const honeypot = String(body.hp_website || body.company_website || '').trim();
  if (honeypot.length > 0) {
    return res.status(200).json({ result: 'success', filtered: true });
  }

  const isCalendlyEvent = body.type === 'calendly_booking';
  const loadedAt = Number(body.form_loaded_at || 0);
  if (!isCalendlyEvent && loadedAt > 0 && (Date.now() - loadedAt) < 2500) {
    return res.status(200).json({ result: 'success', filtered: true });
  }

  // Normalize single or multi-file attachments (up to 5 files, <= 3MB total raw / 4.4MB encoded)
  const rawAttachments = Array.isArray(body.attachments)
    ? body.attachments.slice(0, 5)
    : (body.attachment_data && body.attachment_name ? [{ name: body.attachment_name, data: body.attachment_data }] : []);
  const normalizedAttachments = rawAttachments
    .filter((item) => item && typeof item.name === 'string' && typeof item.data === 'string' && item.data.length > 0)
    .map((item) => ({
      name: item.name.trim().slice(0, 200),
      data: item.data
    }));

  // Validate inquiry fields when not a Calendly booking webhook
  if (!isCalendlyEvent) {
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const message = String(body.message || '').trim();
    const rawPhone = String(body.phone || '').trim();
    const phoneDigits = rawPhone.replace(/\D/g, '');

    if (!name || !email || !message) {
      return res.status(400).json({ result: 'error', error: 'Please fill out your name, email, and project requirement.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ result: 'error', error: 'Please provide a valid email address.' });
    }

    const emailDomain = email.split('@')[1] || '';
    if (BLOCKED_EMAIL_DOMAINS.has(emailDomain)) {
      return res.status(400).json({ result: 'error', error: 'Please use your real work or personal email address.' });
    }

    if (rawPhone.length > 0 && phoneDigits.length < 7) {
      return res.status(400).json({ result: 'error', error: 'Please enter a valid Phone / WhatsApp number with country code, or leave it blank.' });
    }

    const totalEncodedSize = normalizedAttachments.reduce((sum, item) => sum + item.data.length, 0);
    if (totalEncodedSize > 4400000) {
      return res.status(413).json({ result: 'error', error: 'Total attachments exceed 3MB limit. Please upload smaller files or paste a Drive link.' });
    }
  }

  // Extract verified Vercel Edge IP geolocation headers
  const city = safeDecode(req.headers['x-vercel-ip-city']);
  const region = safeDecode(req.headers['x-vercel-ip-country-region']);
  const country = safeDecode(req.headers['x-vercel-ip-country']);
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const visitorIp = forwarded || String(req.headers['x-real-ip'] || '').trim();
  const visitorLocation = [city, region, country].filter(Boolean).join(', ') || 'Unknown';

  const firstAttachment = normalizedAttachments[0] || { name: '', data: '' };
  const enrichedPayload = {
    type: isCalendlyEvent ? 'calendly_booking' : 'consultation_lead',
    eventUri: String(body.eventUri || '').slice(0, 300),
    inviteeUri: String(body.inviteeUri || '').slice(0, 300),
    name: String(body.name || '').trim().slice(0, 140),
    business_name: String(body.business_name || '').trim().slice(0, 180),
    email: String(body.email || '').trim().slice(0, 180),
    phone: String(body.phone || '').trim().slice(0, 40),
    service: String(body.service || '').trim().slice(0, 160),
    requirement_tier: String(body.requirement_tier || '').trim().slice(0, 180),
    budget: String(body.budget || '').trim().slice(0, 140),
    message: String(body.message || '').trim().slice(0, 5000),
    attachments: normalizedAttachments,
    attachment_name: firstAttachment.name,
    attachment_data: firstAttachment.data,
    visitor_city: city,
    visitor_region: region,
    visitor_country: country,
    visitor_location: visitorLocation,
    visitor_ip: visitorIp.slice(0, 64),
    visitor_timezone: String(body.visitor_timezone || '').trim().slice(0, 80),
    visitor_language: String(body.visitor_language || '').trim().slice(0, 40),
    submitted_currency: String(body.submitted_currency || '').trim().slice(0, 10),
    source_page: String(body.source_page || '').trim().slice(0, 300),
    referrer: String(body.referrer || '').trim().slice(0, 400),
    user_agent: String(req.headers['user-agent'] || '').slice(0, 220),
    webhook_secret: (process.env.LEAD_WEBHOOK_SECRET || '').trim()
  };

  const waitUntilFn = getVercelWaitUntil();
  if (typeof waitUntilFn === 'function') {
    waitUntilFn(deliverLead(webhookUrl, enrichedPayload, { retryOnTransient: true }));
    return res.status(200).json({
      result: 'success',
      message: 'Consultation request recorded.',
      delivery: 'queued'
    });
  }

  const delivery = await deliverLead(webhookUrl, enrichedPayload, { retryOnTransient: false });
  if (!delivery.ok) {
    return res.status(502).json({
      result: 'error',
      error: delivery.userError
    });
  }

  return res.status(200).json({ result: 'success', message: 'Consultation request recorded.' });
};

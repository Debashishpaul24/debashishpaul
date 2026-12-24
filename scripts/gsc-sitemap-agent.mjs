#!/usr/bin/env node
/**
 * Google Search Console Auto-Sitemap & URL Inspection Agent (Zero Dependencies).
 *
 * Actions:
 *   1. Authenticates via a Google Cloud Service Account JSON key (JWT RS256).
 *   2. Auto-detects the matching verified property in GSC (`www` or `sc-domain`).
 *   3. Submits/refreshes `sitemap.xml` via `webmasters/v3/sites/.../sitemaps`.
 *   4. Audits all URLs in `sitemap.xml` via `urlInspection/index:inspect` (2,000/day quota).
 *
 * Usage:
 *   GSC_SERVICE_ACCOUNT_JSON='{"client_email":...}' node scripts/gsc-sitemap-agent.mjs
 *   node scripts/gsc-sitemap-agent.mjs --key ./secrets/gsc-service-account.json
 *   node scripts/gsc-sitemap-agent.mjs --inspect-only
 *   node scripts/gsc-sitemap-agent.mjs --submit-only
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const SITEMAP_PATH = path.join(REPO_ROOT, 'sitemap.xml');
const SITEMAP_URL = 'https://www.debashishpaul.in/sitemap.xml';
const PREFERRED_PROPERTIES = [
  'https://www.debashishpaul.in/',
  'sc-domain:debashishpaul.in',
];
const GSC_SCOPE = 'https://www.googleapis.com/auth/webmasters';

function parseArgs(argv) {
  const opts = {
    keyPath: process.env.GSC_SERVICE_ACCOUNT_FILE || '',
    siteUrl: process.env.GSC_SITE_URL || '',
    inspectOnly: false,
    submitOnly: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--key' && argv[i + 1]) {
      opts.keyPath = argv[i + 1];
      i += 1;
    } else if (arg === '--site' && argv[i + 1]) {
      opts.siteUrl = argv[i + 1];
      i += 1;
    } else if (arg === '--inspect-only') {
      opts.inspectOnly = true;
    } else if (arg === '--submit-only') {
      opts.submitOnly = true;
    }
  }
  return opts;
}

function loadServiceAccount(opts) {
  const rawEnv = process.env.GSC_SERVICE_ACCOUNT_JSON?.trim();
  if (rawEnv) {
    if (rawEnv.startsWith('{')) {
      return JSON.parse(rawEnv);
    }
    if (fs.existsSync(rawEnv)) {
      return JSON.parse(fs.readFileSync(rawEnv, 'utf8'));
    }
  }
  const candidate =
    opts.keyPath ||
    path.join(REPO_ROOT, 'secrets', 'gsc-service-account.json');
  if (candidate && fs.existsSync(candidate)) {
    return JSON.parse(fs.readFileSync(candidate, 'utf8'));
  }
  return null;
}

function base64Url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function createSignedJwt(creds) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = base64Url(
    JSON.stringify({
      iss: creds.client_email,
      scope: GSC_SCOPE,
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  );
  const signingInput = `${header}.${payload}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const signature = signer.sign(creds.private_key);
  return `${signingInput}.${base64Url(signature)}`;
}

async function fetchOAuthToken(creds) {
  const assertion = createSignedJwt(creds);
  const body = new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion,
  });
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(
      `OAuth token exchange failed (${res.status}): ${JSON.stringify(data)}`
    );
  }
  return data.access_token;
}

async function apiJson(url, token, method = 'GET', payload = null) {
  const headers = { Authorization: `Bearer ${token}` };
  const init = { method, headers };
  if (payload !== null) {
    headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(payload);
  }
  const res = await fetch(url, init);
  const text = await res.text();
  let parsed = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { raw: text };
    }
  }
  return { ok: res.ok, status: res.status, data: parsed };
}

function readSitemapUrls() {
  const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
  const locs = [];
  const regex = /<url>\s*<loc>([^<]+)<\/loc>/gi;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    locs.push(match[1].trim());
  }
  return locs;
}

async function resolveSiteProperty(token, explicitSite) {
  const res = await apiJson(
    'https://www.googleapis.com/webmasters/v3/sites',
    token,
    'GET'
  );
  if (!res.ok) {
    throw new Error(
      `Failed listing GSC properties (${res.status}): ${JSON.stringify(res.data)}`
    );
  }
  const entries = res.data?.siteEntry || [];
  if (explicitSite) {
    const found = entries.find((e) => e.siteUrl === explicitSite);
    if (!found) {
      throw new Error(
        `Service account lacks access to "${explicitSite}". Visible properties: ${entries.map((e) => e.siteUrl).join(', ') || 'none'}`
      );
    }
    return found;
  }
  for (const preferred of PREFERRED_PROPERTIES) {
    const match = entries.find((e) => e.siteUrl === preferred);
    if (match) return match;
  }
  if (entries.length === 1) return entries[0];
  throw new Error(
    `Could not match portfolio property. Grant this Service Account permission in Google Search Console. Visible properties: ${entries.map((e) => e.siteUrl).join(', ') || 'none'}`
  );
}

function writeSummary(lines) {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (!summaryPath) return;
  fs.appendFileSync(summaryPath, `${lines.join('\n')}\n`, 'utf8');
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const creds = loadServiceAccount(opts);
  if (!creds) {
    console.error(
      'Missing Google Search Console Service Account JSON. Set GSC_SERVICE_ACCOUNT_JSON or pass --key <path>.'
    );
    process.exit(2);
  }
  if (!creds.client_email || !creds.private_key) {
    console.error('Invalid Service Account JSON: missing client_email or private_key.');
    process.exit(1);
  }

  console.log(`1. Authenticating service account: ${creds.client_email}`);
  const token = await fetchOAuthToken(creds);

  const prop = await resolveSiteProperty(token, opts.siteUrl);
  const siteUrl = prop.siteUrl;
  console.log(`2. Matched GSC Property: ${siteUrl} (${prop.permissionLevel})`);

  const encSite = encodeURIComponent(siteUrl);
  const encFeed = encodeURIComponent(SITEMAP_URL);

  if (!opts.inspectOnly) {
    console.log(`3. Submitting sitemap: ${SITEMAP_URL}`);
    const submitRes = await apiJson(
      `https://www.googleapis.com/webmasters/v3/sites/${encSite}/sitemaps/${encFeed}`,
      token,
      'PUT'
    );
    if (!submitRes.ok) {
      throw new Error(
        `Sitemap submit failed (${submitRes.status}): ${JSON.stringify(submitRes.data)}`
      );
    }
    const infoRes = await apiJson(
      `https://www.googleapis.com/webmasters/v3/sites/${encSite}/sitemaps/${encFeed}`,
      token,
      'GET'
    );
    const meta = infoRes.data || {};
    console.log(
      `   Sitemap status: submitted=${meta.lastSubmitted || 'now'}, pending=${meta.isPending ?? 'unknown'}, warnings=${meta.warnings ?? 0}, errors=${meta.errors ?? 0}`
    );
  }

  const urls = readSitemapUrls();
  console.log(`4. Parsed ${urls.length} URLs from sitemap.xml`);

  if (opts.submitOnly) {
    console.log('Done (--submit-only).');
    return;
  }

  console.log('5. Inspecting live Google index status per URL...');
  const results = [];
  for (const url of urls) {
    const res = await apiJson(
      'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',
      token,
      'POST',
      { inspectionUrl: url, siteUrl, languageCode: 'en-US' }
    );
    if (!res.ok) {
      results.push({
        url,
        verdict: 'API_ERROR',
        coverage: `${res.status}: ${res.data?.error?.message || 'Error'}`,
        lastCrawl: '-',
        inspectLink: '',
      });
    } else {
      const idx = res.data?.inspectionResult?.indexStatusResult || {};
      results.push({
        url,
        verdict: idx.verdict || 'UNKNOWN',
        coverage: idx.coverageState || 'Unknown',
        lastCrawl: idx.lastCrawlTime
          ? idx.lastCrawlTime.slice(0, 10)
          : 'Never crawled',
        inspectLink: res.data?.inspectionResult?.inspectionResultLink || '',
      });
    }
    await new Promise((r) => setTimeout(r, 120));
  }

  const indexed = results.filter((r) => r.verdict === 'PASS');
  const attention = results.filter((r) => r.verdict !== 'PASS');

  console.log(
    `\n=== GSC Index Summary: ${indexed.length}/${results.length} Indexed, ${attention.length} Needs Attention ===`
  );
  for (const row of attention) {
    console.log(
      `[ACTION] ${row.url} -> ${row.verdict} (${row.coverage}, lastCrawl=${row.lastCrawl})`
    );
  }

  const md = [
    `## Google Search Console Sitemap & Index Report`,
    `- **Property:** \`${siteUrl}\` (${prop.permissionLevel})`,
    `- **Sitemap:** \`${SITEMAP_URL}\``,
    `- **Indexed:** **${indexed.length} / ${results.length}** URLs`,
    '',
    `| Status | URL | Coverage State | Last Crawl |`,
    `| :--- | :--- | :--- | :--- |`,
    ...results.map((r) => {
      const icon = r.verdict === 'PASS' ? 'PASS' : 'PENDING';
      const link = r.inspectLink ? `[Inspect](${r.inspectLink})` : '';
      return `| ${icon} | ${r.url} ${link} | ${r.coverage} | ${r.lastCrawl} |`;
    }),
  ];
  writeSummary(md);
}

main().catch((err) => {
  console.error('GSC_AGENT_ERROR:', err.message);
  process.exit(1);
});

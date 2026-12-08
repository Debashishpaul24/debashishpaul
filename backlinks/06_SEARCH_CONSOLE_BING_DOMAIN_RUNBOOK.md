# 🔍 Search Engine Verification, IndexNow, GSC & Subdomain Runbook (Points 16–19)

Complete these steps **immediately after you commit and push** your local changes to `main` so **Vercel** deploys all updated files to `https://www.debashishpaul.in/`.

---

## Step 0: Verify Live Deployment First

After pushing to `main` and waiting ~60–90 seconds for Vercel to finish deploying, run:

```powershell
.\scripts\verify-live-production.ps1
```

Confirm every URL - including `/llms.txt`, `/robots.txt`, `/sitemap.xml`, `/BingSiteAuth.xml`, and `/7a9f3e2c8b414d609a5c1f82e4d7093b.txt` - returns **`200`**.

---

## Point 16: Bing Webmaster Tools & IndexNow (Powers ChatGPT Search)

1. Open [Bing Webmaster Tools](https://www.bing.com/webmasters) and sign in with your Microsoft account.
2. Add property **`https://www.debashishpaul.in/`** (or import directly from Google Search Console).
3. If prompted for XML verification, your file [`BingSiteAuth.xml`](../BingSiteAuth.xml) (`D04BEDA371CB058474710602E0E069CD`) is already at site root: `https://www.debashishpaul.in/BingSiteAuth.xml`.
4. Under **Sitemaps**, submit:
   - `https://www.debashishpaul.in/sitemap.xml`
5. Submit all URLs immediately via **IndexNow** using the pre-generated key [`7a9f3e2c8b414d609a5c1f82e4d7093b.txt`](../7a9f3e2c8b414d609a5c1f82e4d7093b.txt):
   ```powershell
   .\scripts\submit-indexnow.ps1
   ```
   > **Automatic future pings:** [`.github/workflows/indexnow.yml`](../.github/workflows/indexnow.yml) also runs automatically on `main` pushes (and manually via **Actions -> Submit IndexNow After Deploy -> Run workflow**) once the live key file returns `200`.

---

## Point 17: Google Search Console Re-Indexing & Favicon Refresh

1. Open [Google Search Console](https://search.google.com/search-console) for `https://www.debashishpaul.in/`.
2. Under **Sitemaps**, resubmit `sitemap.xml` (`18` URLs, `<lastmod>2026-12-06</lastmod>`).
3. Use **URL Inspection -> Test Live URL -> Request Indexing** (daily quota ~10 requests/day) in this priority order:
   1. `https://www.debashishpaul.in/` (refreshes new `<title>`, visible `<h1>` role, USD/INR `OfferCatalog` Pricing/FAQ schema & favicon re-crawl)
   2. `https://www.debashishpaul.in/varnam-digital/` (newly added Indian marketing & growth agency showcase + `INR` / `USD` retainer offers)
   3. `https://www.debashishpaul.in/dineflow/` (refreshes `<h1>` starting with `DineFlow`, 6 multi-currency `INR`/`USD` offers)
   4. `https://www.debashishpaul.in/dineflow/pricing.html` (dedicated multi-currency pricing matrix & FAQ schema)
   5. `https://www.debashishpaul.in/dineflow/pitch-deck.html` (executive PDF/HTML deck & `dateModified`)
   6. `https://www.debashishpaul.in/services` & `https://www.debashishpaul.in/website-development-india`
   7. `https://www.debashishpaul.in/projects`, `/servicenow-consultant`, `/about`, `/contact` & `/testimonials`

---

## Point 18: Off-Page Launches Requiring Your Logins

Follow [`CHECKLIST.md`](CHECKLIST.md) using your updated copy-paste templates (verified handle **`Debashishpaul24`** / **`@debashishpaul24`**):

- **High-Authority Profiles**: GitHub Profile README (`github.com/Debashishpaul24/Debashishpaul24`), LinkedIn Featured Links, Google Business Profile (`Admirers Creation – AI & Digital Solutions`, Kolkata).
- **SaaS Directories**: Product Hunt, AlternativeTo, SaaSHub, Peerlist, SoftwareSuggest, Indie Hackers, Contra.
- **Technical Articles & Social**: Dev.to / Hashnode / Medium (`02_DEVTO_MEDIUM_TECHNICAL_ARTICLE.md`), X thread (`@debashishpaul24`), and Reddit (`r/SideProject`, `r/webdev`, `r/SaaS`, `r/restaurateur` - spaced 7–10 days apart).

---

## Point 19 (Optional Strategic Upgrade): Dedicated Subdomain `dineflow.debashishpaul.in`

Live DNS confirms `www.debashishpaul.in` points to **Vercel** (`8263daab65a722a7.vercel-dns-017.com`) with DNS managed on **GoDaddy** (`ns17/ns18.domaincontrol.com`). When you decide to give **DineFlow** its own dedicated root host (e.g., `dineflow.debashishpaul.in` or a dedicated standalone brand domain):

1. **Wait 2–4 weeks first** while Points 1–18 index under `https://www.debashishpaul.in/dineflow/`, OR split intentionally as a standalone Vercel deployment rooted at `/dineflow/`:
   - In **GoDaddy DNS**, add a `CNAME` record:
     - **Type**: `CNAME`
     - **Name / Host**: `dineflow`
     - **Value**: `cname.vercel-dns.com`
   - In **Vercel Project Settings -> Domains** (or a standalone Vercel project for DineFlow with **Root Directory = `dineflow`**), attach `dineflow.debashishpaul.in`.
2. **Critical Canonical Rule**: Only serve `dineflow.debashishpaul.in` as an independent origin if its `<link rel="canonical">`, `og:url`, and `sitemap.xml` are updated to `https://dineflow.debashishpaul.in/` AND `www.debashishpaul.in/dineflow/` 301-redirects to it. Otherwise, keep `https://www.debashishpaul.in/dineflow/` as the single canonical URL so backlink equity stays consolidated rather than split.

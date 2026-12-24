# Google Search Console Auto-Sitemap & URL Audit Agent Setup

Your portfolio now includes a zero-dependency **Google Search Console Automation Agent**:
- **Cloud Automation (GitHub Actions):** [`.github/workflows/gsc-sitemap.yml`](../.github/workflows/gsc-sitemap.yml) runs automatically after every deploy push to `main` touching HTML/sitemap changes **and** every Monday at 09:30 AM IST (`04:00 UTC`).
- **Node Agent (CI / Linux):** [`scripts/gsc-sitemap-agent.mjs`](../scripts/gsc-sitemap-agent.mjs)
- **Windows PowerShell Agent (Local CLI):** [`scripts/gsc-sitemap-agent.ps1`](../scripts/gsc-sitemap-agent.ps1) (native .NET `RSACng`, zero Node/Python install required)

## What the Agent Automates
1. **Auto-Submits `sitemap.xml`** (`PUT webmasters/v3/sites/.../sitemaps/...`) immediately after deploys & weekly so Google discovers updated URLs without manual console visits.
2. **Audits Live Index Coverage** across every URL in `sitemap.xml` via Google's official `urlInspection/index:inspect` API (2,000/day quota), reporting which URLs are **Indexed** vs **Discovered - not indexed** alongside direct one-click inspection links.

> **Why it doesn't spam Google's Indexing API:** Google publicly restricts `indexing.googleapis.com` to `JobPosting` and live `BroadcastEvent` pages. Google does **not** expose an API for the UI "Request Indexing" button on normal websites, and automating Search Console logins triggers security/anti-bot checks. Official `sitemaps.submit` + `urlInspection` + IndexNow (`indexnow.yml`) is the clean, policy-safe automation path.

---

## One-Time 3-Minute Setup (Your Action)

### Step 1: Enable Google Search Console API & Create a Service Account
1. Open [Google Cloud Console](https://console.cloud.google.com/) and create (or select) a free project (e.g., `debashishpaul-seo`).
2. Go to **APIs & Services -> Library**, search **`Google Search Console API`**, and click **Enable**.
3. Go to **IAM & Admin -> Service Accounts -> Create Service Account**:
   - Name: `gsc-sitemap-agent`
   - Role: skip optional permissions -> click **Done**.
4. Open the created Service Account -> **Keys** tab -> **Add Key -> Create new key -> JSON** -> download the `.json` file.
5. Copy its **`client_email`** value (looks like `gsc-sitemap-agent@debashishpaul-seo.iam.gserviceaccount.com`).

### Step 2: Grant Access in Google Search Console
1. Open [Google Search Console](https://search.google.com/search-console) for **`https://www.debashishpaul.in/`** (or your `sc-domain:debashishpaul.in` property).
2. Click **Settings -> Users and permissions -> Add user**.
3. Paste the Service Account **`client_email`** and set permission to **Full** (required to submit `sitemap.xml` via API).

### Step 3: Connect to GitHub Actions (Auto-Run on Deploy & Weekly)
1. Open your GitHub repository -> **Settings -> Secrets and variables -> Actions -> New repository secret**.
2. Name: **`GSC_SERVICE_ACCOUNT_JSON`**
3. Value: Paste the entire contents of the downloaded `.json` key file and save.
4. Go to **Actions -> Google Search Console Sitemap & Index Agent -> Run workflow** to trigger your first live audit right away!

### Optional: Run Locally on Windows PowerShell
Save the downloaded file inside ignored `secrets/gsc-service-account.json` (already excluded by `.gitignore`) and run:
```powershell
.\scripts\gsc-sitemap-agent.ps1
```

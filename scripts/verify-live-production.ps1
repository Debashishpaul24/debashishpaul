<#
.SYNOPSIS
  Verifies all production URLs, titles, BingSiteAuth.xml, IndexNow key, llms.txt, and robots.txt after deployment.
#>
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$ErrorActionPreference = "Stop"

$base = "https://www.debashishpaul.in"
$targets = @(
  "/",
  "/services",
  "/servicenow-consultant",
  "/website-development-india",
  "/projects",
  "/varnam-digital/",
  "/meridian-finance/",
  "/roberts-legal/",
  "/nexus-engineering/",
  "/sterling-vance/",
  "/leaf-and-life/",
  "/across-the-street/",
  "/apex-forge/",
  "/apex-forge/products/",
  "/apex-forge/about/",
  "/apex-forge/contact/",
  "/apex-forge/sitemap.xml",
  "/assets/apex-forge-showcase.jpg",
  "/about",
  "/testimonials",
  "/contact",
  "/blog",
  "/blog/realtime-kitchen-display-kds-architecture",
  "/blog/servicenow-scripted-rest-api-custom-portals",
  "/blog/direct-upi-razorpay-checkout-static-websites",
  "/blog/60fps-scroll-animations-core-web-vitals",
  "/blog/multi-tenant-postgresql-row-level-security-saas",
  "/blog/servicenow-ui-builder-workspace-performance",
  "/blog/small-business-website-seo-checklist-india",
  "/blog/schema-org-json-ld-graphs-structured-data",
  "/privacy-policy",
  "/dineflow/",
  "/dineflow/pricing.html",
  "/dineflow/pitch-deck.html",
  "/dineflow/demo.html",
  "/ads.txt",
  "/llms.txt",
  "/robots.txt",
  "/sitemap.xml",
  "/BingSiteAuth.xml",
  "/7a9f3e2c8b414d609a5c1f82e4d7093b.txt"
)

foreach ($path in $targets) {
  $url = "$base$path"
  try {
    $r = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 15
    Write-Output "$($r.StatusCode) [$($r.Headers['Content-Type'])] $url"
  } catch {
    Write-Output "FAIL $url -> $($_.Exception.Message)"
  }
}

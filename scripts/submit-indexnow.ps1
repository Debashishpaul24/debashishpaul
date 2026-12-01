<#
.SYNOPSIS
  Submits all canonical site URLs from sitemap.xml + /llms.txt to IndexNow (Bing & AI search partners).
  Run AFTER pushing changes live to https://www.debashishpaul.in/.
#>
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$key = "7a9f3e2c8b414d609a5c1f82e4d7093b"
$siteHost = "www.debashishpaul.in"
$keyLocation = "https://$siteHost/$key.txt"

Write-Output "1. Verifying live IndexNow key file at $keyLocation ..."
try {
  $keyCheck = Invoke-WebRequest -Uri $keyLocation -UseBasicParsing -TimeoutSec 15
  if ($keyCheck.StatusCode -ne 200 -or $keyCheck.Content.Trim() -ne $key) {
    Write-Error "Key file returned HTTP $($keyCheck.StatusCode) with unexpected content. Push repo changes to production first."
    exit 1
  }
} catch {
  Write-Error "Cannot verify live IndexNow key file at $keyLocation yet. Push uncommitted changes live before running IndexNow submission. Details: $($_.Exception.Message)"
  exit 1
}

$sitemapPath = Join-Path $repoRoot "sitemap.xml"
[xml]$xml = Get-Content -Path $sitemapPath -Encoding UTF8 -Raw
$urlList = @($xml.urlset.url | ForEach-Object { $_.loc.Trim() })
if ($urlList -notcontains "https://$siteHost/llms.txt") {
  $urlList += "https://$siteHost/llms.txt"
}

$payload = @{
  host = $siteHost
  key = $key
  keyLocation = $keyLocation
  urlList = $urlList
} | ConvertTo-Json -Depth 4

Write-Output "2. Submitting $($urlList.Count) URLs to IndexNow (https://api.indexnow.org/indexnow) ..."
$resp = Invoke-WebRequest -Uri "https://api.indexnow.org/indexnow" -Method Post -ContentType "application/json; charset=utf-8" -Body $payload -UseBasicParsing -TimeoutSec 20
Write-Output "IndexNow API Status: HTTP $($resp.StatusCode) $($resp.StatusDescription)"
if ($resp.StatusCode -in @(200, 202)) {
  Write-Output "SUCCESS: IndexNow queued $($urlList.Count) URLs for Bing / ChatGPT Search indexing."
} else {
  Write-Error "Unexpected IndexNow HTTP response: $($resp.StatusCode)"
  exit 1
}

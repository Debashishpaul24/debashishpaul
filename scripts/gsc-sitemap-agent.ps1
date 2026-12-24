<#
.SYNOPSIS
  Google Search Console Auto-Sitemap & URL Inspection Agent (Pure Windows PowerShell 5.1).
  No Node.js or Python installation required locally.

.DESCRIPTION
  1. Signs an RS256 OAuth2 JWT assertion using native .NET RSACng + Service Account JSON.
  2. Auto-discovers your verified GSC property (https://www.debashishpaul.in/ or sc-domain:debashishpaul.in).
  3. Submits/refreshes sitemap.xml via webmasters/v3 sitemaps API.
  4. Audits every URL in sitemap.xml via urlInspection/index:inspect API (up to 2,000/day).

.EXAMPLE
  .\scripts\gsc-sitemap-agent.ps1 -ServiceAccountPath ".\secrets\gsc-service-account.json"
  .\scripts\gsc-sitemap-agent.ps1 -SelfTest
#>
[CmdletBinding()]
param(
  [string]$ServiceAccountPath = "",
  [string]$SiteUrl = "",
  [switch]$InspectOnly,
  [switch]$SubmitOnly,
  [switch]$SelfTest
)

[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$sitemapPath = Join-Path $repoRoot "sitemap.xml"
$sitemapUrl = "https://www.debashishpaul.in/sitemap.xml"
$gscScope = "https://www.googleapis.com/auth/webmasters"

function ConvertTo-Base64Url {
  param([byte[]]$Bytes)
  return [Convert]::ToBase64String($Bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_')
}

function Import-Pkcs8PemKey {
  param([string]$PemText)
  $clean = ($PemText -replace '-----BEGIN PRIVATE KEY-----', '' `
                     -replace '-----END PRIVATE KEY-----', '' `
                     -replace '\s+', '').Trim()
  $pkcs8Bytes = [Convert]::FromBase64String($clean)
  $cngKey = [System.Security.Cryptography.CngKey]::Import(
    $pkcs8Bytes,
    [System.Security.Cryptography.CngKeyBlobFormat]::Pkcs8PrivateBlob
  )
  return New-Object System.Security.Cryptography.RSACng($cngKey)
}

function New-GscJwtAssertion {
  param(
    [string]$ClientEmail,
    [string]$PrivateKeyPem
  )
  $now = [int][DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
  $headerJson = (@{ alg = "RS256"; typ = "JWT" } | ConvertTo-Json -Compress)
  $claimJson = (@{
    iss = $ClientEmail
    scope = $gscScope
    aud = "https://oauth2.googleapis.com/token"
    iat = $now
    exp = ($now + 3600)
  } | ConvertTo-Json -Compress)

  $headerB64 = ConvertTo-Base64Url ([System.Text.Encoding]::UTF8.GetBytes($headerJson))
  $claimB64 = ConvertTo-Base64Url ([System.Text.Encoding]::UTF8.GetBytes($claimJson))
  $signingInput = "$headerB64.$claimB64"
  $signingBytes = [System.Text.Encoding]::UTF8.GetBytes($signingInput)

  $rsa = Import-Pkcs8PemKey -PemText $PrivateKeyPem
  try {
    $sigBytes = $rsa.SignData(
      $signingBytes,
      [System.Security.Cryptography.HashAlgorithmName]::SHA256,
      [System.Security.Cryptography.RSASignaturePadding]::Pkcs1
    )
    $sigB64 = ConvertTo-Base64Url $sigBytes
    return "$signingInput.$sigB64"
  } finally {
    $rsa.Dispose()
  }
}

function Get-SitemapUrls {
  [xml]$xml = Get-Content -Path $sitemapPath -Encoding UTF8 -Raw
  return @($xml.urlset.url | ForEach-Object { $_.loc.Trim() })
}

if ($SelfTest) {
  $urls = Get-SitemapUrls
  $testRsa = New-Object System.Security.Cryptography.RSACng(2048)
  try {
    $pkcs8 = $testRsa.Key.Export([System.Security.Cryptography.CngKeyBlobFormat]::Pkcs8PrivateBlob)
    $pem = "-----BEGIN PRIVATE KEY-----`n" + [Convert]::ToBase64String($pkcs8) + "`n-----END PRIVATE KEY-----"
    $jwt = New-GscJwtAssertion -ClientEmail "gsc-test@example.iam.gserviceaccount.com" -PrivateKeyPem $pem
    $parts = $jwt.Split('.')
    $payloadBytes = [System.Text.Encoding]::UTF8.GetBytes(($parts[0] + "." + $parts[1]))
    $sigPadded = $parts[2].Replace('-', '+').Replace('_', '/')
    while ($sigPadded.Length % 4 -ne 0) { $sigPadded += '=' }
    $sigOk = $testRsa.VerifyData(
      $payloadBytes,
      [Convert]::FromBase64String($sigPadded),
      [System.Security.Cryptography.HashAlgorithmName]::SHA256,
      [System.Security.Cryptography.RSASignaturePadding]::Pkcs1
    )
    Write-Output "SELF_TEST_SITEMAP_URLS=$($urls.Count)"
    Write-Output "SELF_TEST_JWT_RS256_VALID=$sigOk"
    if (-not $sigOk -or $urls.Count -lt 1) { exit 1 }
    exit 0
  } finally {
    $testRsa.Dispose()
  }
}

$credsJson = $null
if ($ServiceAccountPath -and (Test-Path $ServiceAccountPath)) {
  $credsJson = Get-Content -Path $ServiceAccountPath -Raw -Encoding UTF8
} elseif ($env:GSC_SERVICE_ACCOUNT_JSON) {
  $rawVal = $env:GSC_SERVICE_ACCOUNT_JSON.Trim()
  if ($rawVal.StartsWith("{")) { $credsJson = $rawVal }
  elseif (Test-Path $rawVal) { $credsJson = Get-Content -Path $rawVal -Raw -Encoding UTF8 }
} elseif ($env:GSC_SERVICE_ACCOUNT_FILE -and (Test-Path $env:GSC_SERVICE_ACCOUNT_FILE)) {
  $credsJson = Get-Content -Path $env:GSC_SERVICE_ACCOUNT_FILE -Raw -Encoding UTF8
} else {
  $defaultKey = Join-Path $repoRoot "secrets\gsc-service-account.json"
  if (Test-Path $defaultKey) {
    $credsJson = Get-Content -Path $defaultKey -Raw -Encoding UTF8
  }
}

if (-not $credsJson) {
  Write-Error "Missing GSC Service Account JSON. Follow backlinks/07_GSC_AUTO_SITEMAP_AGENT.md to save secrets/gsc-service-account.json or pass -ServiceAccountPath."
  exit 1
}

$creds = $credsJson | ConvertFrom-Json
Write-Output "1. Authenticating service account: $($creds.client_email)"
$assertion = New-GscJwtAssertion -ClientEmail $creds.client_email -PrivateKeyPem $creds.private_key
$tokenBody = "grant_type=$([Uri]::EscapeDataString('urn:ietf:params:oauth:grant-type:jwt-bearer'))&assertion=$([Uri]::EscapeDataString($assertion))"
$tokenResp = Invoke-RestMethod -Uri "https://oauth2.googleapis.com/token" -Method Post -ContentType "application/x-www-form-urlencoded" -Body $tokenBody -TimeoutSec 20
$headers = @{ Authorization = "Bearer $($tokenResp.access_token)" }

Write-Output "2. Discovering verified Search Console property..."
$sitesResp = Invoke-RestMethod -Uri "https://www.googleapis.com/webmasters/v3/sites" -Method Get -Headers $headers -TimeoutSec 20
$entries = @($sitesResp.siteEntry)
$matched = $null
if ($SiteUrl) {
  $matched = $entries | Where-Object { $_.siteUrl -eq $SiteUrl } | Select-Object -First 1
} else {
  foreach ($cand in @("https://www.debashishpaul.in/", "sc-domain:debashishpaul.in")) {
    $matched = $entries | Where-Object { $_.siteUrl -eq $cand } | Select-Object -First 1
    if ($matched) { break }
  }
  if (-not $matched -and $entries.Count -eq 1) { $matched = $entries[0] }
}

if (-not $matched) {
  $visible = ($entries | ForEach-Object { $_.siteUrl }) -join ", "
  Write-Error "No matching GSC property found for service account $($creds.client_email). Visible properties: [$visible]. Add this email as Full user in Search Console Settings."
  exit 1
}

$targetSite = $matched.siteUrl
Write-Output "   Matched property: $targetSite ($($matched.permissionLevel))"

$encSite = [Uri]::EscapeDataString($targetSite)
$encFeed = [Uri]::EscapeDataString($sitemapUrl)

if (-not $InspectOnly) {
  Write-Output "3. Submitting sitemap: $sitemapUrl ..."
  Invoke-RestMethod -Uri "https://www.googleapis.com/webmasters/v3/sites/$encSite/sitemaps/$encFeed" -Method Put -Headers $headers -TimeoutSec 20 | Out-Null
  $smMeta = Invoke-RestMethod -Uri "https://www.googleapis.com/webmasters/v3/sites/$encSite/sitemaps/$encFeed" -Method Get -Headers $headers -TimeoutSec 20
  Write-Output "   Submitted: lastSubmitted=$($smMeta.lastSubmitted) pending=$($smMeta.isPending) warnings=$($smMeta.warnings) errors=$($smMeta.errors)"
}

$urls = Get-SitemapUrls
Write-Output "4. Parsed $($urls.Count) URLs from sitemap.xml"

if ($SubmitOnly) {
  Write-Output "Done (-SubmitOnly)."
  exit 0
}

Write-Output "5. Inspecting live Google index status for each URL..."
$indexedCount = 0
$attention = New-Object System.Collections.Generic.List[object]

foreach ($u in $urls) {
  $payload = (@{ inspectionUrl = $u; siteUrl = $targetSite; languageCode = "en-US" } | ConvertTo-Json -Compress)
  try {
    $resp = Invoke-RestMethod -Uri "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect" -Method Post -Headers $headers -ContentType "application/json" -Body $payload -TimeoutSec 25
    $idx = $resp.inspectionResult.indexStatusResult
    if ($idx.verdict -eq "PASS") {
      $indexedCount++
      Write-Output "   [INDEXED] $u ($($idx.coverageState))"
    } else {
      Write-Output "   [PENDING] $u -> $($idx.verdict) | $($idx.coverageState)"
      $attention.Add([PSCustomObject]@{ Url = $u; State = $idx.coverageState; Link = $resp.inspectionResult.inspectionResultLink })
    }
  } catch {
    Write-Output "   [ERROR]   $u -> $($_.Exception.Message)"
  }
  Start-Sleep -Milliseconds 120
}

Write-Output ""
Write-Output "=== GSC Summary: $indexedCount/$($urls.Count) Indexed | $($attention.Count) Unindexed/Pending ==="
if ($attention.Count -gt 0) {
  Write-Output "Open any URL below in Google Search Console -> Request Indexing (max ~10/day):"
  foreach ($item in $attention) {
    Write-Output " - $($item.Url) [$($item.State)] -> $($item.Link)"
  }
}

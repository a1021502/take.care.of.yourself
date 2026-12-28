# Safe Space - Turnkey Cloudflare Zero-Knowledge E2EE Sync Worker Deployer (Windows PowerShell)
# Run from workspace root: powershell -ExecutionPolicy Bypass -File .\server\deploy.ps1

$ErrorActionPreference = "Stop"
Push-Location (Join-Path $PSScriptRoot ".")

try {
    Write-Host "=== Safe Space E2EE Cloud Sync Worker Deployment (v4.5.0) ===" -ForegroundColor Green
    if (-not (Get-Command wrangler -ErrorAction SilentlyContinue)) {
        Write-Host "Installing Cloudflare Wrangler CLI globally..."
        npm install -g wrangler
        if ($LASTEXITCODE -ne 0) { throw "Failed to install Wrangler CLI." }
    }

    Write-Host "`nStep 1: Checking Cloudflare login..."
    wrangler whoami
    if ($LASTEXITCODE -ne 0) {
        wrangler login
        if ($LASTEXITCODE -ne 0) { throw "Cloudflare login did not complete." }
    }

    if (-not (Test-Path ".\wrangler.toml")) {
        Write-Host "`nStep 2: Creating KV namespace SAFE_VAULTS..."
        $prevEap = $ErrorActionPreference
        $ErrorActionPreference = "Continue"
        try {
            $out = (wrangler kv namespace create SAFE_VAULTS 2>&1) | Out-String
            $kvExit = $LASTEXITCODE
        } finally {
            $ErrorActionPreference = $prevEap
        }
        Write-Host $out
        if ($kvExit -ne 0) { throw "Failed to create KV namespace SAFE_VAULTS." }

        # Parse both Wrangler v3 TOML (`id = "..."`) and Wrangler v4 JSON (`"id": "..."`)
        $m = [regex]::Match($out, '(?:id\s*=\s*"|"id"\s*:\s*")([a-fA-F0-9]{16,64})"')
        if (-not $m.Success) {
            throw "Could not parse KV namespace id automatically. Please copy wrangler.toml.example to wrangler.toml and paste your KV id."
        }
        $kvId = $m.Groups[1].Value
        $tpl = Get-Content ".\wrangler.toml.example" -Raw
        $content = $tpl.Replace("REPLACE_WITH_YOUR_CLOUDFLARE_KV_NAMESPACE_ID", $kvId)
        $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
        [System.IO.File]::WriteAllText((Join-Path (Get-Location) "wrangler.toml"), $content, $utf8NoBom)
        Write-Host "Generated server/wrangler.toml (UTF-8 no BOM) with KV id: $kvId" -ForegroundColor Cyan
    }

    # Deploy worker BEFORE binding secrets so Cloudflare does not return Error 10007 (worker not found)
    Write-Host "`nStep 3: Deploying e2ee-sync-worker.js..."
    wrangler deploy
    if ($LASTEXITCODE -ne 0) { throw "wrangler deploy failed." }

    Write-Host "`nStep 4: Optional Bearer access token (strongly recommended)..."
    $setToken = Read-Host "Set SYNC_TOKEN secret now? (Y/n)"
    if ($setToken -ne "n" -and $setToken -ne "N") {
        wrangler secret put SYNC_TOKEN
        if ($LASTEXITCODE -ne 0) { throw "wrangler secret put SYNC_TOKEN failed." }
    }

    Write-Host "`nDone! Paste your *.workers.dev HTTPS URL into Safe Space -> Settings -> E2EE Cloud Sync." -ForegroundColor Green
} finally {
    Pop-Location
}

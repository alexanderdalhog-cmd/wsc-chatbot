#Requires -Version 5.1
# One-shot deploy of "The WSC Know it All" Apps Script project via clasp.
# Run from Windows PowerShell in the project folder:
#   .\deploy.ps1

$ErrorActionPreference = 'Stop'

function Write-Step($msg) { Write-Host "`n==> $msg" -ForegroundColor Cyan }

Write-Step "Checking prerequisites"
$clasp = Get-Command clasp -ErrorAction SilentlyContinue
if (-not $clasp) {
    Write-Host "clasp not found. Installing globally..." -ForegroundColor Yellow
    npm install -g @google/clasp
}
clasp --version

Write-Step "Checking clasp login"
$rcPath = Join-Path $env:USERPROFILE ".clasprc.json"
if (-not (Test-Path $rcPath)) {
    Write-Host "Not logged in yet. A browser window will open — sign in with your WSC Google account." -ForegroundColor Yellow
    clasp login
} else {
    Write-Host "Login credentials found at $rcPath" -ForegroundColor Green
}

Write-Step "Enable Apps Script API"
Write-Host "If this is your first clasp project, open this URL ONCE and flip the switch to ON:"
Write-Host "  https://script.google.com/home/usersettings" -ForegroundColor Yellow
Read-Host "Press Enter when the Apps Script API is enabled"

Write-Step "Creating standalone Apps Script project"
if (Test-Path ".clasp.json") {
    Write-Host ".clasp.json already exists — skipping create." -ForegroundColor Green
} else {
    clasp create --type standalone --title "WSC Know it All" --rootDir .
}

Write-Step "Pushing source files"
clasp push --force

Write-Step "Opening the Apps Script editor"
clasp open-script

Write-Host ""
Write-Host "DONE. Next manual steps in the Apps Script editor that just opened:" -ForegroundColor Green
Write-Host "  1. Run the ``setup`` function once (authorise OAuth) — it creates the Allowlist + BotLog sheets."
Write-Host "  2. Project Settings -> Script Properties -> add ANTHROPIC_API_KEY."
Write-Host "  3. Project Settings -> Google Cloud Platform -> switch to a GCP project (create ``wsc-knowitall`` if needed)."
Write-Host "  4. In that GCP project, enable the Google Chat API and the Google Drive API."
Write-Host "  5. GCP Console -> Chat API -> Configuration -> fill in app details and paste the Apps Script Deployment ID."
Write-Host "  6. In the WSC FAQ Chat Bot space, add the bot via 'Apps & integrations'."
Write-Host "  7. Test: @The WSC Know it All is there a training about Xero?"

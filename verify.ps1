# Run AFTER completing the manual steps in FINAL-STEPS.md.
# This pings the deployed Apps Script to prove:
#   1. setup() has run (sheets exist, OAuth consent granted)
#   2. ANTHROPIC_API_KEY is set (keyword extraction works)
#   3. Drive search works against the Workspaceco shared drive

$ErrorActionPreference = 'Stop'
$env:PATH = "$env:PATH;$(npm config get prefix)"

Write-Host "`n=== [1/3] Verifying setup() has been run ===" -ForegroundColor Cyan
clasp run setup 2>&1
if ($LASTEXITCODE -ne 0) {
  Write-Host "`nFAIL: setup() could not run. Have you clicked Run on ``setup`` in the Apps Script editor yet?" -ForegroundColor Red
  Write-Host "Editor: https://script.google.com/d/1CRVK54D1vq0KMykOA8BdRYCiCngSWyUylYamlJ_1B-dXYcCucZQtrobY/edit"
  exit 1
}

Write-Host "`n=== [2/3] Verifying Claude keyword extraction ===" -ForegroundColor Cyan
clasp run testSearch 2>&1
if ($LASTEXITCODE -ne 0) {
  Write-Host "`nFAIL: testSearch errored. Most likely cause: ANTHROPIC_API_KEY isn't set." -ForegroundColor Red
  Write-Host "Open Script Properties and add ANTHROPIC_API_KEY:"
  Write-Host "  https://script.google.com/d/1CRVK54D1vq0KMykOA8BdRYCiCngSWyUylYamlJ_1B-dXYcCucZQtrobY/edit -> Project Settings -> Script Properties"
  exit 1
}

Write-Host "`n=== [3/3] Full flow dry-run ===" -ForegroundColor Cyan
clasp run testFullFlow 2>&1
if ($LASTEXITCODE -ne 0) {
  Write-Host "`nFAIL: testFullFlow errored. Check Apps Script execution logs." -ForegroundColor Red
  Write-Host "  https://script.google.com/d/1CRVK54D1vq0KMykOA8BdRYCiCngSWyUylYamlJ_1B-dXYcCucZQtrobY/executions"
  exit 1
}

Write-Host "`nALL THREE CHECKS PASSED." -ForegroundColor Green
Write-Host "Apps Script side is ready. Next: configure the Chat app in Cloud Console per FINAL-STEPS.md."

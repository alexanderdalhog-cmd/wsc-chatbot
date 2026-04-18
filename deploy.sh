#!/usr/bin/env bash
# One-shot deploy of "The WSC Know it All" Apps Script project via clasp.
# Run from Git Bash in the project folder:
#   ./deploy.sh
set -euo pipefail

step() { printf "\n==> %s\n" "$1"; }

step "Checking prerequisites"
if ! command -v clasp >/dev/null 2>&1; then
  echo "clasp not found. Installing globally..."
  npm install -g @google/clasp
fi
clasp --version

step "Checking clasp login"
if [ ! -f "${HOME}/.clasprc.json" ]; then
  echo "Not logged in yet. A browser window will open — sign in with your WSC Google account."
  clasp login
else
  echo "Login credentials found at ${HOME}/.clasprc.json"
fi

step "Enable Apps Script API"
echo "If this is your first clasp project, open this URL ONCE and flip the switch to ON:"
echo "  https://script.google.com/home/usersettings"
read -rp "Press Enter when the Apps Script API is enabled: "

step "Creating standalone Apps Script project"
if [ -f ".clasp.json" ]; then
  echo ".clasp.json already exists — skipping create."
else
  clasp create --type standalone --title "WSC Know it All" --rootDir .
fi

step "Pushing source files"
clasp push --force

step "Opening the Apps Script editor"
clasp open-script

cat <<'EOF'

DONE. Next manual steps in the Apps Script editor that just opened:
  1. Run the `setup` function once (authorise OAuth) — creates the Allowlist + BotLog sheets.
  2. Project Settings -> Script Properties -> add ANTHROPIC_API_KEY.
  3. Project Settings -> Google Cloud Platform -> switch to a GCP project (create `wsc-knowitall` if needed).
  4. In that GCP project, enable the Google Chat API and the Google Drive API.
  5. GCP Console -> Chat API -> Configuration -> fill in app details and paste the Apps Script Deployment ID.
  6. In the WSC FAQ Chat Bot space, add the bot via "Apps & integrations".
  7. Test: @The WSC Know it All is there a training about Xero?
EOF

# The WSC Know it All

FAQ chat bot for Workspaceco Outsourcing. Searches the "Workspaceco Outsourcing" shared Google Drive and replies in the **WSC FAQ Chat Bot** Google Chat space with clickable file links.

- Hosting: Google Apps Script (free)
- LLM: Anthropic Claude (Haiku for keyword extraction, Sonnet for reranking + reply)
- Search: Google Drive v3 fullText + name (hybrid, no vector DB)
- Auth: bot runs as Alexander's account; only allowlisted users may query

---

## One-time deploy runbook

### 1. Rotate leaked credentials
- Revoke the OpenRouter key previously shared: https://openrouter.ai/keys
- Delete the old incoming webhook in the Chat space: *Apps & integrations → Webhooks → The WSC Know it All → Remove*
- Generate a fresh Anthropic key: https://console.anthropic.com → **API Keys** → Create key

### 2. Install `clasp` (5 minutes, one time)
```bash
npm install -g @google/clasp
clasp login
```
If you'd rather not install clasp, skip to **Manual paste** at the bottom.

### 3. Create the Apps Script project and push code
From `C:\Users\MYPC\Desktop\WSC Chatbot`:
```bash
clasp create --type standalone --title "WSC Know it All"
clasp push
```
Open the project:
```bash
clasp open
```

### 4. Run `setup()` once
In the Apps Script editor:
1. Select function **`setup`** and click **Run**.
2. Accept the OAuth consent (Drive + Sheets + external requests).
3. Open the **Execution log** (View → Logs) and copy the Allowlist + BotLog sheet URLs it printed.

### 5. Add your Anthropic API key
Apps Script editor → ⚙ **Project Settings** → **Script properties** → **Add script property**:
- name: `ANTHROPIC_API_KEY`
- value: `sk-ant-...` (the fresh key from step 1)

### 6. Link a Google Cloud project
Apps Script editor → ⚙ **Project Settings** → **Google Cloud Platform (GCP) project** → **Change project**.
- Create a new project `wsc-knowitall` (or reuse an existing WSC project).
- Paste its **Project number** back into Apps Script.

### 7. Enable APIs in Cloud Console
In the new Cloud project:
- APIs & Services → Enable APIs → enable **Google Chat API** and **Google Drive API**.

### 8. Configure the Chat app
Cloud Console → **Google Chat API → Configuration**:
- App name: `The WSC Know it All`
- Avatar URL: upload the WSC logo
- Description: `FAQ bot for the Workspaceco shared drive`
- Functionality: ✅ Receive 1:1 messages, ✅ Join spaces and group conversations
- Connection settings: **Apps Script**
  - Deployment ID: Apps Script editor → **Deploy → Test deployments → Install** → copy the Deployment ID
- Visibility: **Available to specific people and groups in your domain** → add `alexanderd@workspacecooutsourcing.com` (plus any other allowlisted users)

Save.

### 9. Add the bot to the chat space
In Google Chat → **WSC FAQ Chat Bot** space → **Apps & integrations → + Add apps** → search for *The WSC Know it All* → Add.

### 10. Smoke test
Type in the space:
- `@The WSC Know it All hi` — expect a greeting card.
- `@The WSC Know it All is there a training about Xero?`
- `@The WSC Know it All career and wellness check for VA Juan in February 2026`
- `@The WSC Know it All SOP for ServiceM8`
- `@The WSC Know it All find the CRM classroom deck for Tradify`

From a non-allowlisted test account, send any message. Expect the rejection card. Confirm in the BotLog sheet that no Drive call was made.

### 11. Promote from test to production
Apps Script → **Deploy → New deployment → Add-on / Chat app** → copy the new deployment ID → paste into Cloud Console → Chat API → Configuration → update Deployment ID.

---

## Day-to-day operations

### Grant/revoke access
Open the **WSC KnowItAll Allowlist** sheet. Add a row with `email, name, role, active=TRUE, added_on`. Set `active` to FALSE to revoke. Changes propagate within 5 minutes (cache TTL).

### Debug a bad answer
Open the **WSC KnowItAll BotLog** sheet. Each row has the question, extracted keywords, candidate file IDs, chosen IDs, summary preview, latency, cache hit, and any error. `cache_hit = yes` from the 2nd query onward confirms prompt caching is saving money.

### Update the code
Edit locally, run `clasp push`, then re-run Test deployment in Apps Script. No Cloud Console changes needed unless you change scopes in `appsscript.json`.

---

## Manual paste (if you skipped clasp)

1. Go to https://script.google.com → New project.
2. Rename to *WSC Know it All*.
3. In the editor, create one `.gs` file per file in this repo (same name, drop the extension). Paste the contents of each.
4. Click ⚙ gear → **Project settings** → **Show appsscript.json in editor** → paste the contents of `appsscript.json`.
5. Continue from step 4 of the runbook above.

---

## File map

| File | Purpose |
| --- | --- |
| [appsscript.json](appsscript.json) | Manifest: scopes, Drive Advanced Service, Chat dispatch |
| [Code.gs](Code.gs) | `onMessage`, `onAddedToSpace`, `onRemovedFromSpace` |
| [Config.gs](Config.gs) | Constants, system prompts, script-property accessors |
| [Auth.gs](Auth.gs) | `isAllowed(email)` with 5-min cache |
| [Drive.gs](Drive.gs) | Shared-drive search, query builder, Claude-friendly formatter |
| [Claude.gs](Claude.gs) | Anthropic Messages API with prompt caching |
| [Cards.gs](Cards.gs) | Chat Card v2 builders (answer, greeting, rejection, error) |
| [Log.gs](Log.gs) | `logQuery` — appends to BotLog sheet |
| [Setup.gs](Setup.gs) | `setup()` bootstrap + `testSearch`, `testFullFlow` helpers |

---

## Known limits

- Apps Script 6-min execution limit — fine, each query is 3-8 s.
- Drive `fullText contains` is already indexed by Google — no re-indexing job needed, new files become searchable within minutes of upload.
- Bot runs as Alexander's Google identity. If Alexander leaves or loses Drive access, the bot breaks. Fix when/if needed: create a shared `wsc-bot@workspacecooutsourcing.com` account, re-deploy as that account.
- Access control is "who can ask", not "who can see what". Any allowlisted user gets the same answers. Keep sensitive folders curated through allowlist discipline, not through per-user filtering.

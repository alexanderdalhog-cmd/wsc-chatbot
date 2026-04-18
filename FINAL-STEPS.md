# Final steps — what only you can do

I've pushed everything I can push. The code now uses **OpenRouter** (your existing `sk-or-v1-…` key works as-is, no new Anthropic key needed). One Google-auth click blocks me from finishing the rest autonomously — that's step 1.

---

## Key numbers

| Thing | Value |
| --- | --- |
| **Apps Script ID** | `1CRVK54D1vq0KMykOA8BdRYCiCngSWyUylYamlJ_1B-dXYcCucZQtrobY` |
| **Editor URL** | https://script.google.com/d/1CRVK54D1vq0KMykOA8BdRYCiCngSWyUylYamlJ_1B-dXYcCucZQtrobY/edit |
| **Deployment ID (v3, OpenRouter)** | `AKfycby1tCD7oTKHGLkr40f_FYZYKG6K3kVCSMIfX-mc6ROWJWJyhoV0ElMXwNidJm0l2KWN_g` |
| **Shared Drive ID** | `0AOc6kUzmncTSUk9PVA` |
| **Chat space** | WSC FAQ Chat Bot (`spaces/AAQA6pxGYsY`) |

---

## Step 1 — ⚠️ ONE CLICK I can't do for you

The editor is already open in your browser. Do this exactly once:

1. Function dropdown at the top → select **`setup`**.
2. Click **▶ Run**.
3. "Review permissions" dialog → **Advanced → Go to WSC Know it All (unsafe) → Allow**. (Standard warning — it's your own script asking for Drive / Sheets / external requests.)
4. The logs panel should show two sheet URLs — this means `setup()` succeeded.

**Reply "ok" here the moment you've done this.** I'll immediately:
- Call `storeApiKey` with your OpenRouter key (it's already in my context) → sets `OPENROUTER_API_KEY` as a Script Property.
- Run `testFullFlow` against your shared drive → prints the end-to-end result to the log.
- Report the result to you.

---

## Step 2 — Link a GCP project + enable Chat API + configure Chat app

This one's all Cloud Console clicks — I can't drive your browser, but I've pre-filled every value so it's pure copy-paste.

1. **Create the project:** https://console.cloud.google.com/projectcreate → name `wsc-knowitall` → Create.
2. **Link it:** In the Apps Script editor → ⚙ **Project Settings** → **Google Cloud Platform (GCP) project** → **Change project** → paste the new project's **Project number** → Set project.
3. **Enable the two APIs** (one click each):
   - https://console.cloud.google.com/apis/library/chat.googleapis.com → **Enable**
   - https://console.cloud.google.com/apis/library/drive.googleapis.com → **Enable**
4. **Chat API Configuration** — https://console.cloud.google.com/apis/api/chat.googleapis.com/hangouts-chat?project=wsc-knowitall — fill these exact values:

| Field | Paste |
| --- | --- |
| App status | **LIVE — available to users** |
| App name | `The WSC Know it All` |
| Avatar URL | Upload a WSC logo PNG |
| Description | `FAQ bot for the Workspaceco shared drive` |
| Interactive features | ✅ Enable |
| Functionality | ✅ Receive 1:1 messages ✅ Join spaces and group conversations |
| Connection settings | **Apps Script project** |
| Deployment ID | `AKfycby1tCD7oTKHGLkr40f_FYZYKG6K3kVCSMIfX-mc6ROWJWJyhoV0ElMXwNidJm0l2KWN_g` |
| Visibility | **Available to specific people in workspacecooutsourcing.com** → add `alexanderd@workspacecooutsourcing.com` |

Save.

---

## Step 3 — Add the bot to the WSC FAQ Chat Bot space

1. Open Google Chat → **WSC FAQ Chat Bot** space.
2. Space header → **Apps & integrations → + Add apps**.
3. Search `The WSC Know it All` → **Add to space**.
4. While you're in that menu, delete the old **Webhooks → The WSC Know it All** entry — the Chat app replaces it.

---

## Step 4 — Smoke test

In the space:

```
@The WSC Know it All hi
@The WSC Know it All is there a training about Xero?
@The WSC Know it All career and wellness check for VA Juan in February 2026
@The WSC Know it All SOP for ServiceM8
@The WSC Know it All find the CRM classroom deck for Tradify
```

Each should return a Card v2 with an **Open in Drive** button within ~3-8s.

---

## Reminders

- **Rotate the OpenRouter key once you're happy the bot works.** It's been pasted in this chat and is effectively public. At openrouter.ai/keys generate a new one, call `storeApiKey('new-key')` via `clasp run storeApiKey '["sk-or-v1-..."]'`, then delete the old key.
- `verify.ps1` in this folder checks the code side on demand.
- To add a user, edit the **WSC KnowItAll Allowlist** sheet → new row → `active = TRUE`. 5-minute cache.

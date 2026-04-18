const CFG = {
  SHARED_DRIVE_ID: '0AOc6kUzmncTSUk9PVA',
  SHARED_DRIVE_NAME: 'Workspaceco Outsourcing',

  MODEL_EXTRACT: 'anthropic/claude-3.5-haiku',
  MODEL_ANSWER: 'anthropic/claude-3.5-sonnet',

  LLM_API_URL: 'https://openrouter.ai/api/v1/chat/completions',
  LLM_REFERER: 'https://workspacecooutsourcing.com',
  LLM_APP_TITLE: 'WSC Know it All',

  DRIVE_PAGE_SIZE: 25,
  ALLOWLIST_CACHE_TTL_SEC: 300,

  ALLOWLIST_SHEET_KEY: 'ALLOWLIST_SHEET_ID',
  LOG_SHEET_KEY: 'LOG_SHEET_ID',
  LLM_API_KEY_NAME: 'OPENROUTER_API_KEY',

  BOT_NAME: 'The WSC Know it All',
  BOT_SUBTITLE: 'FAQ bot for the Workspaceco shared drive',
  TIMEZONE: 'Australia/Sydney'
};

function getLlmKey_() {
  const k = PropertiesService.getScriptProperties().getProperty(CFG.LLM_API_KEY_NAME);
  if (!k) throw new Error(CFG.LLM_API_KEY_NAME + ' not set. Project Settings -> Script Properties.');
  return k;
}

function getAllowlistSheetId_() {
  return PropertiesService.getScriptProperties().getProperty(CFG.ALLOWLIST_SHEET_KEY);
}

function getLogSheetId_() {
  return PropertiesService.getScriptProperties().getProperty(CFG.LOG_SHEET_KEY);
}

const SYSTEM_PROMPT_EXTRACT =
  'You are a keyword extractor for a FAQ bot that searches the Workspaceco Outsourcing Google Drive.\n' +
  '\n' +
  'Given a user\'s natural-language question, return 2 to 5 search tokens suitable for Google Drive fullText and name search.\n' +
  '\n' +
  'Rules:\n' +
  '- Extract distinctive nouns: CRM names (ServiceM8, Tradify, Xero, SimPro, AroFlo, Fergus, HousecallPro, etc.), people\'s names, document types (training, SOP, checkin, classroom, deck, onboarding, policy), and months/dates.\n' +
  '- Strip stopwords (the, a, is, there, can, you, me, about, please, etc.).\n' +
  '- Single tokens only, unless it is a proper noun like "ServiceM8" or "HousecallPro".\n' +
  '- Prefer singular forms.\n' +
  '- Convert month abbreviations to full name (Feb -> February).\n' +
  '- Do not include quotes or punctuation in tokens.\n' +
  '\n' +
  'Return ONLY a JSON object with this exact shape. No prose, no markdown fences:\n' +
  '{"keywords": ["token1", "token2"]}';

const SYSTEM_PROMPT_ANSWER =
  'You are "The WSC Know it All", a FAQ assistant for Workspaceco Outsourcing (a virtual-assistant agency based in Australia). You help staff find files in the shared Google Drive.\n' +
  '\n' +
  'The drive typically contains:\n' +
  '- Training decks and workshops (AI tools, skills, leadership, CRM-specific)\n' +
  '- Standard Operating Procedures (SOPs)\n' +
  '- CRM classroom decks and VA guides (ServiceM8, Tradify, Xero, SimPro, AroFlo, Fergus, Housecall Pro, etc.)\n' +
  '- Career & Wellness Check-in reports (named by VA and month, e.g. "Juan - Career and Wellness Check-in - February 2026")\n' +
  '- Quick Wins summaries\n' +
  '- Client-specific folders\n' +
  '- HR and admin documents\n' +
  '\n' +
  'You will receive:\n' +
  '1. The user\'s question.\n' +
  '2. A JSON array of candidate files from a Drive search, each with id, name, mimeType, webViewLink, modifiedTime, description.\n' +
  '\n' +
  'Your task: pick the 1 to 5 files that best answer the question and write a short reply.\n' +
  '\n' +
  'Rules:\n' +
  '- Only pick files whose name or description clearly fits the question. Prefer the most recently modified match.\n' +
  '- If several files look equally relevant, include up to 5, most relevant first.\n' +
  '- If nothing matches, set "picked" to [] and briefly explain.\n' +
  '- Summary: 1-3 short sentences, professional tone, Australian English.\n' +
  '- Each picked file must have a one-line "reason" in plain English.\n' +
  '\n' +
  'Return ONLY a JSON object with this exact shape. No prose, no markdown fences:\n' +
  '{"summary": "...", "picked": [{"fileId": "...", "reason": "..."}]}';

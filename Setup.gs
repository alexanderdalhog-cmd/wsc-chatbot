function setup() {
  const props = PropertiesService.getScriptProperties();

  let allowId = props.getProperty(CFG.ALLOWLIST_SHEET_KEY);
  if (!allowId) {
    const ss = SpreadsheetApp.create('WSC KnowItAll Allowlist');
    const sheet = ss.getActiveSheet();
    sheet.setName('Allowlist');
    sheet.appendRow(['email', 'name', 'role', 'active', 'added_on']);
    sheet.appendRow(['alexanderd@workspacecooutsourcing.com', 'Alexander D', 'Admin', true, new Date()]);
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, 5);
    allowId = ss.getId();
    props.setProperty(CFG.ALLOWLIST_SHEET_KEY, allowId);
    Logger.log('Created Allowlist sheet: ' + ss.getUrl());
  } else {
    Logger.log('Allowlist sheet already set: https://docs.google.com/spreadsheets/d/' + allowId);
  }

  let logId = props.getProperty(CFG.LOG_SHEET_KEY);
  if (!logId) {
    const ss = SpreadsheetApp.create('WSC KnowItAll BotLog');
    const sheet = ss.getActiveSheet();
    sheet.setName('BotLog');
    sheet.appendRow([
      'timestamp', 'email', 'space', 'question', 'keywords_json',
      'candidate_ids', 'chosen_ids', 'summary_preview', 'latency_ms', 'cache_hit', 'error'
    ]);
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, 11);
    logId = ss.getId();
    props.setProperty(CFG.LOG_SHEET_KEY, logId);
    Logger.log('Created BotLog sheet: ' + ss.getUrl());
  } else {
    Logger.log('BotLog sheet already set: https://docs.google.com/spreadsheets/d/' + logId);
  }

  const llmKey = props.getProperty(CFG.LLM_API_KEY_NAME);
  Logger.log('----');
  Logger.log('Setup complete.');
  Logger.log('Allowlist: https://docs.google.com/spreadsheets/d/' + allowId);
  Logger.log('BotLog:    https://docs.google.com/spreadsheets/d/' + logId);
  Logger.log('LLM key (' + CFG.LLM_API_KEY_NAME + '): ' + (llmKey ? 'SET' : 'NOT SET — call storeApiKey(key) or add it under Script Properties'));
  return {
    allowlistSheetId: allowId,
    logSheetId: logId,
    llmKeySet: !!llmKey
  };
}

function storeApiKey(key) {
  if (!key || typeof key !== 'string' || key.length < 10) {
    throw new Error('storeApiKey requires a non-empty string key.');
  }
  PropertiesService.getScriptProperties().setProperty(CFG.LLM_API_KEY_NAME, key);
  return 'Stored ' + CFG.LLM_API_KEY_NAME + ' (' + key.slice(0, 8) + '...' + key.slice(-4) + ').';
}

function testSearch() {
  const kw = extractKeywords('Is there a training about Xero?');
  Logger.log('keywords: ' + JSON.stringify(kw));
  const files = searchSharedDrive(kw.keywords);
  Logger.log('found ' + files.length + ' files');
  files.slice(0, 5).forEach(function (f) { Logger.log(f.name + '  ' + f.webViewLink); });
}

function testFullFlow() {
  const fakeEvent = {
    user: { email: 'alexanderd@workspacecooutsourcing.com', displayName: 'Alexander D' },
    space: { name: 'spaces/test', type: 'DM' },
    message: { text: 'Is there a training about Xero?', thread: null }
  };
  const out = onMessage(fakeEvent);
  Logger.log(JSON.stringify(out, null, 2));
}

function isAllowed(email) {
  if (!email) return false;
  const key = 'allowlist:v1';
  const cache = CacheService.getScriptCache();
  let cached = cache.get(key);
  let emails;
  if (cached) {
    emails = JSON.parse(cached);
  } else {
    emails = readAllowlist_();
    cache.put(key, JSON.stringify(emails), CFG.ALLOWLIST_CACHE_TTL_SEC);
  }
  return emails.indexOf(String(email).trim().toLowerCase()) !== -1;
}

function readAllowlist_() {
  const sheetId = getAllowlistSheetId_();
  if (!sheetId) return [];
  const sheet = SpreadsheetApp.openById(sheetId).getSheetByName('Allowlist');
  if (!sheet) return [];
  const rows = sheet.getDataRange().getValues();
  const out = [];
  for (let i = 1; i < rows.length; i++) {
    const email = rows[i][0];
    const active = rows[i][3];
    if (email && active === true) {
      out.push(String(email).trim().toLowerCase());
    }
  }
  return out;
}

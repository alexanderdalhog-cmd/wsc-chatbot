function logQuery(row) {
  const sheetId = getLogSheetId_();
  if (!sheetId) return;
  const sheet = SpreadsheetApp.openById(sheetId).getSheetByName('BotLog');
  if (!sheet) return;
  sheet.appendRow([
    new Date(),
    row.email || '',
    row.space || '',
    row.question || '',
    JSON.stringify(row.keywords || []),
    (row.candidateIds || []).join(','),
    (row.chosenIds || []).join(','),
    String(row.summary || '').slice(0, 500),
    row.latencyMs || 0,
    row.cacheHit ? 'yes' : '',
    row.error || ''
  ]);
}

function searchSharedDrive(keywords) {
  if (!keywords || !keywords.length) return [];
  const q = buildDriveQuery(keywords);
  const res = Drive.Files.list({
    q: q,
    corpora: 'drive',
    driveId: CFG.SHARED_DRIVE_ID,
    includeItemsFromAllDrives: true,
    supportsAllDrives: true,
    pageSize: CFG.DRIVE_PAGE_SIZE,
    fields: 'files(id,name,mimeType,webViewLink,parents,modifiedTime,description)',
    orderBy: 'modifiedTime desc'
  });
  const files = (res && res.files) || [];
  return files.map(formatFileForClaude);
}

function buildDriveQuery(keywords) {
  const clauses = keywords.map(function (k) {
    const safe = String(k).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    return "(fullText contains '" + safe + "' or name contains '" + safe + "')";
  });
  clauses.push('trashed = false');
  return clauses.join(' and ');
}

function formatFileForClaude(f) {
  return {
    id: f.id,
    name: f.name,
    mimeType: f.mimeType,
    webViewLink: f.webViewLink,
    modifiedTime: f.modifiedTime,
    description: f.description || ''
  };
}

function doGet(e) {
  return ContentService
    .createTextOutput('The WSC Know it All — bootstrap endpoint is live.')
    .setMimeType(ContentService.MimeType.TEXT);
}

function doPost(e) {
  try {
    const body = e && e.postData ? JSON.parse(e.postData.contents || '{}') : {};
    const action = body.action || '';

    if (action === 'storeApiKey') {
      if (!body.key) {
        return jsonResponse_({ ok: false, err: 'missing key' });
      }
      PropertiesService.getScriptProperties().setProperty(CFG.LLM_API_KEY_NAME, body.key);
      return jsonResponse_({ ok: true, stored: CFG.LLM_API_KEY_NAME });
    }

    if (action === 'setup') {
      const r = setup();
      return jsonResponse_({ ok: true, result: r });
    }

    if (action === 'setupAndStoreKey') {
      if (body.key) {
        PropertiesService.getScriptProperties().setProperty(CFG.LLM_API_KEY_NAME, body.key);
      }
      const r = setup();
      return jsonResponse_({ ok: true, result: r });
    }

    if (action === 'ping') {
      return jsonResponse_({ ok: true, pong: new Date().toISOString() });
    }

    if (action === 'testFullFlow') {
      const fakeEvent = {
        user: { email: 'alexanderd@workspacecooutsourcing.com', displayName: 'Alexander D' },
        space: { name: 'spaces/test', type: 'DM' },
        message: { text: body.question || 'Is there a training about Xero?', thread: null }
      };
      const out = onMessage(fakeEvent);
      return jsonResponse_({ ok: true, result: out });
    }

    if (action === 'keywordsOnly') {
      const kw = extractKeywords(body.question || 'Is there a training about Xero?');
      return jsonResponse_({ ok: true, keywords: kw.keywords, cacheHit: kw.cacheHit });
    }

    return jsonResponse_({ ok: false, err: 'unknown action: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, err: String(err && (err.stack || err.message || err)) });
  }
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

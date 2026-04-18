function buildAnswerCard(answer, candidates, event) {
  const byId = {};
  (candidates || []).forEach(function (c) { byId[c.id] = c; });

  const widgets = [
    { textParagraph: { text: '<b>Answer:</b> ' + escapeHtml_(answer.summary) } }
  ];

  const picked = (answer && answer.picked) ? answer.picked : [];
  picked.forEach(function (p) {
    const f = byId[p.fileId];
    if (!f) return;
    widgets.push({
      decoratedText: {
        topLabel: mimeTypeLabel_(f.mimeType),
        text: escapeHtml_(f.name),
        bottomLabel: formatDate_(f.modifiedTime) + ' — ' + escapeHtml_(p.reason || ''),
        wrapText: true,
        button: {
          text: 'Open in Drive',
          onClick: { openLink: { url: f.webViewLink } }
        }
      }
    });
  });

  if (!picked.length && candidates.length) {
    widgets.push({
      textParagraph: {
        text: '<i>No confident match, but here are the candidates my search returned:</i>'
      }
    });
    candidates.slice(0, 5).forEach(function (f) {
      widgets.push({
        decoratedText: {
          topLabel: mimeTypeLabel_(f.mimeType),
          text: escapeHtml_(f.name),
          bottomLabel: formatDate_(f.modifiedTime),
          wrapText: true,
          button: { text: 'Open', onClick: { openLink: { url: f.webViewLink } } }
        }
      });
    });
  }

  return {
    cardsV2: [{
      cardId: 'answer',
      card: {
        header: { title: CFG.BOT_NAME, subtitle: CFG.BOT_SUBTITLE, imageType: 'CIRCLE' },
        sections: [{ widgets: widgets }]
      }
    }]
  };
}

function buildRejectionCard(email) {
  return {
    cardsV2: [{
      cardId: 'reject',
      card: {
        header: { title: CFG.BOT_NAME, subtitle: 'Access restricted' },
        sections: [{
          widgets: [{
            textParagraph: {
              text: 'Sorry, <b>' + escapeHtml_(email) + '</b> is not on the allowlist. Ask Alexander to add you to the WSC KnowItAll Allowlist sheet.'
            }
          }]
        }]
      }
    }]
  };
}

function buildErrorCard(msg) {
  return {
    cardsV2: [{
      cardId: 'err',
      card: {
        header: { title: CFG.BOT_NAME, subtitle: 'Something went wrong' },
        sections: [{
          widgets: [{
            textParagraph: {
              text: 'I hit an error. Check the BotLog sheet for details.<br><br><font color="#888888">' + escapeHtml_(truncate_(msg, 300)) + '</font>'
            }
          }]
        }]
      }
    }]
  };
}

function buildGreetingCard(name) {
  return {
    cardsV2: [{
      cardId: 'hi',
      card: {
        header: { title: CFG.BOT_NAME, subtitle: 'Hi ' + escapeHtml_(name) },
        sections: [{
          widgets: [
            { textParagraph: { text: 'I help you find files in the Workspaceco shared drive. @mention me with a question.' } },
            { textParagraph: { text: 'Examples:<br>• <i>Is there a training about Xero?</i><br>• <i>Career and wellness check for VA Juan in February 2026</i><br>• <i>SOP for ServiceM8</i><br>• <i>CRM classroom deck for Tradify</i>' } }
          ]
        }]
      }
    }]
  };
}

function threadedResponse_(obj, event) {
  const thread = event && event.message && event.message.thread && event.message.thread.name;
  if (thread && !obj.thread) obj.thread = { name: thread };
  return obj;
}

function escapeHtml_(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function mimeTypeLabel_(m) {
  if (!m) return 'File';
  if (m.indexOf('folder') !== -1) return 'Folder';
  if (m.indexOf('presentation') !== -1) return 'Slides';
  if (m.indexOf('spreadsheet') !== -1) return 'Sheet';
  if (m.indexOf('document') !== -1) return 'Doc';
  if (m.indexOf('pdf') !== -1) return 'PDF';
  if (m.indexOf('image') !== -1) return 'Image';
  if (m.indexOf('video') !== -1) return 'Video';
  return 'File';
}

function formatDate_(iso) {
  if (!iso) return '';
  try {
    return Utilities.formatDate(new Date(iso), CFG.TIMEZONE, 'd MMM yyyy');
  } catch (_e) {
    return String(iso);
  }
}

function truncate_(s, n) {
  s = String(s == null ? '' : s);
  return s.length > n ? s.slice(0, n) + '...' : s;
}

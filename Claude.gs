function extractKeywords(question) {
  const res = callLlm_(CFG.MODEL_EXTRACT, SYSTEM_PROMPT_EXTRACT, String(question), 256);
  const parsed = parseJsonBlock_(res.text);
  const raw = parsed && Array.isArray(parsed.keywords) ? parsed.keywords : [];
  const keywords = raw
    .map(function (k) { return String(k || '').trim(); })
    .filter(function (k) { return k.length > 0 && k.length < 40; })
    .slice(0, 5);
  return { keywords: keywords, cacheHit: res.cacheHit };
}

function rerankAndSummarise(question, candidates) {
  const userTurn =
    'User question: ' + question + '\n\n' +
    'Candidate files (JSON):\n' + JSON.stringify(candidates, null, 2);
  const res = callLlm_(CFG.MODEL_ANSWER, SYSTEM_PROMPT_ANSWER, userTurn, 1024);
  const parsed = parseJsonBlock_(res.text);
  const summary = parsed && parsed.summary ? String(parsed.summary) : 'Here is what I found.';
  const picked = parsed && Array.isArray(parsed.picked) ? parsed.picked : [];
  return { summary: summary, picked: picked, cacheHit: res.cacheHit };
}

function callLlm_(model, systemPrompt, userContent, maxTokens) {
  const body = {
    model: model,
    max_tokens: maxTokens,
    temperature: 0.2,
    messages: [
      {
        role: 'system',
        content: [
          { type: 'text', text: systemPrompt, cache_control: { type: 'ephemeral' } }
        ]
      },
      { role: 'user', content: userContent }
    ]
  };

  const res = UrlFetchApp.fetch(CFG.LLM_API_URL, {
    method: 'post',
    contentType: 'application/json',
    headers: {
      'Authorization': 'Bearer ' + getLlmKey_(),
      'HTTP-Referer': CFG.LLM_REFERER,
      'X-Title': CFG.LLM_APP_TITLE
    },
    payload: JSON.stringify(body),
    muteHttpExceptions: true
  });

  const status = res.getResponseCode();
  const raw = res.getContentText();
  let json;
  try { json = JSON.parse(raw); } catch (_e) {
    throw new Error('LLM API non-JSON response ' + status + ': ' + raw.slice(0, 300));
  }
  if (status >= 400) {
    throw new Error('LLM API ' + status + ': ' + JSON.stringify(json).slice(0, 400));
  }

  const choice = json.choices && json.choices[0];
  const msg = choice && choice.message;
  let text = '';
  if (msg && typeof msg.content === 'string') {
    text = msg.content;
  } else if (msg && Array.isArray(msg.content)) {
    text = msg.content
      .filter(function (b) { return b && (b.type === 'text' || typeof b.text === 'string'); })
      .map(function (b) { return b.text || ''; })
      .join('\n');
  }

  const usage = json.usage || {};
  const cacheRead = (usage.prompt_tokens_details && usage.prompt_tokens_details.cached_tokens) ||
                    usage.cache_read_input_tokens || 0;
  return { text: text, cacheHit: cacheRead > 0 };
}

function parseJsonBlock_(text) {
  if (!text) return null;
  const m = String(text).match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]); } catch (_e) { return null; }
}

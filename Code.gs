function onMessage(event) {
  const start = Date.now();
  let email = 'unknown', question = '', space = '';
  let keywords = [], candidates = [], answer = null, error = null, cacheHit = false;

  try {
    email = (event && event.user && event.user.email) || 'unknown';
    space = (event && event.space && event.space.name) || '';
    question = extractQuestionFromEvent_(event);

    if (!question) {
      return threadedResponse_({ text: 'Ask me a question about the Workspaceco shared drive.' }, event);
    }

    if (!isAllowed(email)) {
      return threadedResponse_(buildRejectionCard(email), event);
    }

    const kw = extractKeywords(question);
    keywords = kw.keywords;
    cacheHit = cacheHit || kw.cacheHit;

    if (!keywords.length) {
      answer = { summary: 'I could not pull searchable keywords from that. Try phrasing it with the topic or VA name directly.', picked: [] };
      return threadedResponse_(buildAnswerCard(answer, [], event), event);
    }

    candidates = searchSharedDrive(keywords);

    if (!candidates.length) {
      answer = { summary: 'I searched for ' + keywords.join(', ') + ' in the shared drive but found nothing. Try different terms or a VA\'s name.', picked: [] };
      return threadedResponse_(buildAnswerCard(answer, [], event), event);
    }

    const r = rerankAndSummarise(question, candidates);
    answer = { summary: r.summary, picked: r.picked };
    cacheHit = cacheHit || r.cacheHit;

    return threadedResponse_(buildAnswerCard(answer, candidates, event), event);
  } catch (e) {
    error = String(e && (e.stack || e.message || e));
    return threadedResponse_(buildErrorCard(error), event);
  } finally {
    try {
      logQuery({
        email: email,
        space: space,
        question: question,
        keywords: keywords,
        candidateIds: candidates.map(function (f) { return f.id; }),
        chosenIds: answer && answer.picked ? answer.picked.map(function (p) { return p.fileId; }) : [],
        summary: answer ? answer.summary : '',
        latencyMs: Date.now() - start,
        cacheHit: cacheHit,
        error: error
      });
    } catch (_ignored) {}
  }
}

function onAddedToSpace(event) {
  const name = (event && event.user && (event.user.displayName || event.user.email)) || 'there';
  return buildGreetingCard(name);
}

function onRemovedFromSpace(event) {
  return;
}

function extractQuestionFromEvent_(event) {
  const raw = (event && event.message && event.message.text) || '';
  return String(raw).replace(/@[^\s]+\s*/g, '').trim();
}

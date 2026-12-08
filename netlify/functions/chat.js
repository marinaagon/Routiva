// Netlify Function: ponte segura entre a app e a API do Google Gemini.
// A chave só existe aqui, no servidor, lida de process.env.GEMINI_API_KEY.
// O browser nunca a vê — apenas chama /.netlify/functions/chat.
//
// Tarefas suportadas (campo "task" no corpo do pedido):
//   route     (por omissão) — sugere a ordem/horários de um dia
//   transport              — sugere o meio de transporte de cada troço

const MODEL = 'gemini-3.5-flash-lite';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return respond(405, { error: 'Método não permitido. Usa POST.' });
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch (e) {
    return respond(400, { error: 'Pedido inválido: o corpo tem de ser JSON.' });
  }

  const task = payload?.task === 'transport' ? 'transport' : 'route';
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const error = 'A variável de ambiente GEMINI_API_KEY não está configurada na Netlify.';
    return task === 'transport' ? transportFailure(500, error) : respond(500, { error });
  }

  const prompt = task === 'transport' ? buildTransportPrompt(payload) : buildRoutePrompt(payload || {});
  if (prompt.error) {
    return task === 'transport' ? transportFailure(400, prompt.error) : respond(400, { error: prompt.error });
  }

  const request = {
    systemInstruction: { parts: [{ text: prompt.system }] },
    contents: [{ role: 'user', parts: [{ text: prompt.user }] }]
  };
  if (task === 'transport') {
    request.generationConfig = {
      responseMimeType: 'application/json',
      responseJsonSchema: {
        type: 'object',
        required: ['legs'],
        properties: {
          legs: {
            type: 'array',
            minItems: payload.legs.length,
            maxItems: payload.legs.length,
            items: {
              type: 'object',
              required: ['mode', 'note'],
              properties: { mode: { type: 'string' }, note: { type: 'string' } }
            }
          }
        }
      }
    };
  }

  const transport = task === 'transport';
  const options = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    },
    body: JSON.stringify(request)
  };
  const maxAttempts = transport ? 3 : 1;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let res, data;
    let status = 502;
    let detail = 'Não foi possível contactar a IA.';
    try {
      const signal = transport ? AbortSignal.timeout(7000) : undefined;
      res = await fetch(GEMINI_URL, transport ? { ...options, signal } : options);
      data = await res.json().catch(() => {
        signal?.throwIfAborted();
        return {};
      });
    } catch (err) {
      res = undefined;
      if (transport) detail = String(err.message).replaceAll(apiKey, '[chave ocultada]');
    }

    if (res?.ok) {
      const parts = data?.candidates?.[0]?.content?.parts ?? [];
      const text = parts.filter(part => !part.thought && typeof part.text === 'string').map(part => part.text).join('').trim();
      if (text) {
        if (!transport) return respond(200, { suggestion: text });
        const legs = parseLegs(text, payload.legs.length);
        if (legs) return respond(200, { suggestion: text, legs });
        return transportFailure(502, 'Resposta sem a lista de troços esperada.');
      }
      detail = 'A IA não devolveu conteúdo.';
      if (transport) return transportFailure(502, detail);
    } else if (res) {
      status = res.status;
      detail = (data?.error?.message || 'Erro ' + status + ' da API do Google Gemini.').replaceAll(apiKey, '[chave ocultada]');
    }

    if (!transport) return respond(status, { error: detail });
    if (attempt === maxAttempts || ![408, 429, 500, 502, 503, 504].includes(status)) {
      return transportFailure(status, detail);
    }
    console.warn('[Gemini transport] Tentativa %d falhou (%d): %s', attempt, status, detail);
    await new Promise(resolve => setTimeout(resolve, 500 * attempt));
  }
};

function transportFailure(status, detail) {
  console.error('[Gemini transport] Falha (%d): %s', status, detail);
  return respond(status, { error: 'TRANSPORT_UNAVAILABLE' });
}

// Ordem e horários de um dia, a partir dos locais escolhidos pelo utilizador.
function buildRoutePrompt({ city, date, places }) {
  if (!city || !Array.isArray(places) || places.length === 0) {
    return { error: 'Faltam dados: indica a cidade e a lista de locais do dia.' };
  }
  const lines = places.map((p) => {
    const bits = [
      '- ' + p.name,
      p.duration ? 'duração ' + p.duration + ' min' : '',
      p.open != null && p.close != null ? 'aberto ' + p.open + 'h–' + p.close + 'h' : '',
      p.booking ? 'reserva fixa às ' + p.booking.time : '',
      p.must ? 'obrigatório' : ''
    ].filter(Boolean);
    return bits.join(' · ');
  });
  return {
    system:
      'És um assistente de planeamento de viagens. Sugeres a melhor ordem de visita para um ' +
      'único dia, respeitando duração, horas de abertura e reservas fixas. Responde em português ' +
      'de Portugal, apenas com a lista ordenada, uma visita por linha, no formato ' +
      '"HH:MM – Nome do local (N min)". Sem introduções nem comentários extra.',
    user:
      'Cidade: ' + city + '\nData: ' + (date || 'a definir') + '\nLocais a visitar:\n' +
      lines.join('\n') + '\n\nSugere a ordem e os horários para um só dia.'
  };
}

// Meio de transporte mais adequado para cada troço entre dois locais.
function buildTransportPrompt({ city, date, legs }) {
  if (!Array.isArray(legs) || legs.length === 0) {
    return { error: 'Faltam dados: indica a lista de troços a percorrer.' };
  }
  const lines = legs.map((l, i) => {
    const bits = [];
    if (typeof l.km === 'number') bits.push(l.km.toFixed(1) + ' km');
    const walk = l.walkMin != null ? l.walkMin : l.walk;
    if (walk != null) bits.push(walk + ' min a pé');
    if (l.transitMin != null) bits.push(l.transitMin + ' min em transportes públicos');
    return i + 1 + '. ' + l.from + ' → ' + l.to + ' (' + (bits.join(', ') || 'distância desconhecida') + ')';
  });
  return {
    system:
      'És um especialista em mobilidade urbana. Para cada troço entre dois locais, escolhes o ' +
      'meio de transporte mais prático — a pé, metro, autocarro, elétrico, ferry ou táxi/TVDE — ' +
      'usando as distâncias e os tempos reais fornecidos (a pé e em transportes públicos). ' +
      'Prefere andar a pé quando o tempo a pé é curto; sugere transportes quando for longo. ' +
      'Responde APENAS com JSON ' +
      'válido no formato {"legs":[{"mode":"...","note":"..."}]}, com exatamente o mesmo número ' +
      'de troços e na mesma ordem. A "note" é uma frase curta em português de Portugal. ' +
      'Sem texto antes ou depois do JSON.',
    user:
      'Cidade: ' + (city || 'Lisboa') + '\nData: ' + (date || 'a definir') +
      '\nTroços:\n' + lines.join('\n') + '\n\nIndica o meio de transporte para cada troço.'
  };
}

// Extrai a lista de troços da resposta da IA, com ou sem blocos de código markdown.
function parseLegs(text, expectedCount) {
  const cleaned = text.replace(/```(?:json)?/gi, '').trim();
  try {
    const data = JSON.parse(cleaned);
    const legs = Array.isArray(data) ? data : data.legs;
    if (!Array.isArray(legs) || legs.length !== expectedCount) return null;
    return legs.map((l) => ({
      mode: String((l && l.mode) || '').trim(),
      note: String((l && l.note) || '').trim()
    }));
  } catch (e) {
    return null;
  }
}

function respond(statusCode, body) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  };
}

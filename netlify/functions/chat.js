// Netlify Function: ponte segura entre a app e a API da OpenAI.
// A chave só existe aqui, no servidor, lida de process.env.OPENAI_API_KEY.
// O browser nunca a vê — apenas chama /.netlify/functions/chat.

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';
const MODEL = 'gpt-5.4-mini';

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return respond(405, { error: 'Método não permitido. Usa POST.' });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return respond(500, {
      error: 'A variável de ambiente OPENAI_API_KEY não está configurada na Netlify.'
    });
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch (e) {
    return respond(400, { error: 'Pedido inválido: o corpo tem de ser JSON.' });
  }

  const { city, date, places } = payload;
  if (!city || !Array.isArray(places) || places.length === 0) {
    return respond(400, { error: 'Faltam dados: indica a cidade e a lista de locais do dia.' });
  }

  const messages = [
    {
      role: 'system',
      content:
        'És um assistente de planeamento de viagens. Sugeres a melhor ordem de visita para um ' +
        'único dia, respeitando duração, horas de abertura e reservas fixas. Responde em português ' +
        'de Portugal, apenas com a lista ordenada, uma visita por linha, no formato ' +
        '"HH:MM – Nome do local (N min)". Sem introduções nem comentários extra.'
    },
    { role: 'user', content: buildPrompt({ city, date, places }) }
  ];

  try {
    const res = await fetch(OPENAI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + apiKey
      },
      body: JSON.stringify({ model: MODEL, messages })
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const detail = (data && data.error && data.error.message) || 'Erro ' + res.status + ' da API da OpenAI.';
      return respond(res.status, { error: detail });
    }

    const text = (data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || '').trim();
    if (!text) {
      return respond(502, { error: 'A IA não devolveu conteúdo.' });
    }

    return respond(200, { suggestion: text });
  } catch (err) {
    return respond(502, { error: 'Não foi possível contactar a IA: ' + err.message });
  }
};

// Constrói a descrição textual do dia a partir dos locais escolhidos pelo utilizador.
function buildPrompt({ city, date, places }) {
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
  return (
    'Cidade: ' + city + '\n' +
    'Data: ' + (date || 'a definir') + '\n' +
    'Locais a visitar:\n' + lines.join('\n') + '\n\n' +
    'Sugere a ordem e os horários para um só dia.'
  );
}

function respond(statusCode, body) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  };
}

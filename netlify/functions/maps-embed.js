// Monta o URL do iframe com a chave pública exclusiva da Maps Embed API.
exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') return respond(405, { error: 'Método não permitido.' });

  const key = process.env.GOOGLE_MAPS_EMBED_API_KEY?.trim();
  if (!key) return respond(503, { error: 'O mapa interativo não está configurado.' });

  let stops;
  try {
    ({ stops } = JSON.parse(event.body || '{}'));
  } catch {
    return respond(400, { error: 'Pedido inválido.' });
  }

  // A API aceita até 20 pontos intermédios, além da origem e do destino.
  if (!Array.isArray(stops) || stops.length < 1 || stops.length > 22 ||
      stops.some(stop => typeof stop !== 'string' || !stop.trim() || stop.length > 250 || stop.includes('|'))) {
    return respond(400, { error: 'Locais inválidos para o mapa interativo.' });
  }

  const single = stops.length === 1;
  const url = new URL('https://www.google.com/maps/embed/v1/' + (single ? 'place' : 'directions'));
  url.searchParams.set('key', key);
  url.searchParams.set('language', 'pt-PT');
  if (single) {
    url.searchParams.set('q', stops[0]);
  } else {
    url.searchParams.set('origin', stops[0]);
    url.searchParams.set('destination', stops.at(-1));
    url.searchParams.set('mode', 'walking');
    url.searchParams.set('units', 'metric');
    if (stops.length > 2) url.searchParams.set('waypoints', stops.slice(1, -1).join('|'));
  }
  return respond(200, { url: url.href });
};

function respond(statusCode, body) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    body: JSON.stringify(body)
  };
}

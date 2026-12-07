// Netlify Function: ponte segura entre a app e o Google Maps Platform.
// A chave só existe aqui, no servidor, lida de process.env.GOOGLE_MAPS_API_KEY.
// O browser nunca a vê — apenas chama /.netlify/functions/maps.
//
// Tarefas suportadas (campo "task" no corpo do pedido):
//   search  (por omissão) — pesquisa de locais reais (Places API - Text Search)
//   matrix                — tempos/distâncias entre vários locais (Routes API - Route Matrix)

const PLACES_URL = 'https://places.googleapis.com/v1/places:searchText';
const ROUTES_URL = 'https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix';

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return respond(405, { error: 'Método não permitido. Usa POST.' });
  }

  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return respond(500, {
      error: 'A variável de ambiente GOOGLE_MAPS_API_KEY não está configurada na Netlify.'
    });
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch (e) {
    return respond(400, { error: 'Pedido inválido: o corpo tem de ser JSON.' });
  }

  const task = payload.task === 'matrix' ? 'matrix' : 'search';
  return task === 'matrix' ? handleMatrix(payload, apiKey) : handleSearch(payload, apiKey);
};

// Pesquisa de locais reais, tendo em conta a cidade da viagem.
async function handleSearch({ query, city }, apiKey) {
  if (!query || !String(query).trim()) {
    return respond(400, { error: 'Falta o texto a pesquisar.' });
  }
  const textQuery = city ? String(query).trim() + ', ' + city : String(query).trim();

  let res, data;
  try {
    res = await fetch(PLACES_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.location,places.primaryTypeDisplayName'
      },
      body: JSON.stringify({ textQuery, languageCode: 'pt-PT', maxResultCount: 8 })
    });
    data = await res.json().catch(() => ({}));
  } catch (err) {
    return respond(502, { error: 'Não foi possível contactar o Google Maps: ' + err.message });
  }

  if (!res.ok) {
    return respond(res.status, { error: googleError(data, res.status) });
  }

  const places = (data.places || [])
    .map((p) => ({
      name: (p.displayName && p.displayName.text) || 'Local',
      address: p.formattedAddress || '',
      category: p.primaryTypeDisplayName?.text || '',
      lat: p.location ? p.location.latitude : null,
      lon: p.location ? p.location.longitude : null
    }))
    .filter((p) => p.lat != null && p.lon != null);

  return respond(200, { places });
}

// Matriz de tempos/distâncias entre todos os pontos indicados.
async function handleMatrix({ points, mode }, apiKey) {
  if (!Array.isArray(points) || points.length < 2) {
    return respond(400, { error: 'São precisos pelo menos dois locais para calcular distâncias.' });
  }

  const travelMode = ['WALK', 'TRANSIT', 'DRIVE', 'BICYCLE'].includes(mode) ? mode : 'WALK';
  // O Google limita o número de elementos (origens × destinos) por pedido.
  const limit = travelMode === 'TRANSIT' ? 100 : 625;
  const perRequest = Math.max(1, Math.floor(limit / points.length));

  try {
    const cells = [];
    for (let start = 0; start < points.length; start += perRequest) {
      const chunk = points.slice(start, start + perRequest);
      const batch = await routeBatch(points, chunk, travelMode, apiKey);
      (batch || []).forEach((el) => {
        const sec = parseDuration(el.duration);
        if (sec == null) return;
        cells.push({
          o: el.originIndex,
          d: start + el.destinationIndex,
          sec,
          m: el.distanceMeters || 0
        });
      });
    }
    return respond(200, { mode: travelMode, cells });
  } catch (err) {
    return respond(502, { error: err.message });
  }
}

// Um único pedido ao Google, com as origens todas e um subconjunto de destinos.
async function routeBatch(origins, destinations, travelMode, apiKey) {
  const wp = (p) => ({
    waypoint: { location: { latLng: { latitude: Number(p.lat), longitude: Number(p.lon) } } }
  });

  const res = await fetch(ROUTES_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'originIndex,destinationIndex,duration,distanceMeters,condition'
    },
    body: JSON.stringify({
      origins: origins.map(wp),
      destinations: destinations.map(wp),
      travelMode
    })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(googleError(data, res.status));
  return Array.isArray(data) ? data : [];
}

// A duração vem no formato "160s"; convertemos para segundos.
function parseDuration(d) {
  if (typeof d !== 'string') return null;
  const sec = parseInt(d.replace('s', ''), 10);
  return Number.isFinite(sec) ? sec : null;
}

function googleError(data, status) {
  return (data && data.error && data.error.message) || ('Erro ' + status + ' da API do Google Maps.');
}

function respond(statusCode, body) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  };
}

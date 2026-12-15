const BASE_URL = 'https://pro-api.coingecko.com/api/v3';

export async function handler(event) {
  const key = process.env.CG_API_KEY;
  if (!key) return reply(503, { error: 'CoinGecko API key is not configured. Add CG_API_KEY to Netlify environment variables.' });
  const p = event.queryStringParameters || {};
  const action = p.action || 'markets';
  const currency = (p.currency || 'usd').toLowerCase();
  if (!['usd', 'ngn'].includes(currency)) return reply(400, { error: 'Currency must be USD or NGN.' });
  let path;
  if (action === 'markets') {
    const page = Math.min(10, Math.max(1, Number(p.page) || 1));
    path = `/coins/markets?vs_currency=${currency}&order=market_cap_desc&per_page=50&page=${page}&sparkline=false&price_change_percentage=24h`;
  } else if (action === 'search') {
    const q = (p.q || '').trim();
    if (q.length < 2) return reply(200, { coins: [] });
    path = `/search?query=${encodeURIComponent(q)}`;
  } else if (action === 'price') {
    const ids = (p.ids || '').trim();
    if (!ids) return reply(400, { error: 'A coin ID is required.' });
    path = `/simple/price?ids=${encodeURIComponent(ids)}&vs_currencies=${currency}&include_24hr_change=true&include_last_updated_at=true`;
  } else if (action === 'history') {
    const id = (p.id || '').trim();
    const from = Number(p.from);
    const to = Number(p.to);
    if (!id || !Number.isFinite(from) || !Number.isFinite(to) || from >= to) return reply(400, { error: 'A valid coin and date range are required.' });
    path = `/coins/${encodeURIComponent(id)}/market_chart/range?vs_currency=${currency}&from=${Math.floor(from)}&to=${Math.floor(to)}`;
  } else {
    return reply(400, { error: 'Unsupported API action.' });
  }
  try {
    const upstream = await fetch(`${BASE_URL}${path}`, { headers: { 'x-cg-pro-api-key': key, accept: 'application/json' } });
    const data = await upstream.json();
    if (!upstream.ok) return reply(upstream.status, { error: data?.error || data?.status?.error_message || `CoinGecko returned ${upstream.status}.` });
    return reply(200, data, { 'Cache-Control': action === 'history' ? 'public, max-age=300' : 'public, max-age=60' });
  } catch {
    return reply(502, { error: 'Could not reach CoinGecko. Please try again.' });
  }
}
function reply(statusCode, body, headers = {}) {
  return { statusCode, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', ...headers }, body: JSON.stringify(body) };
}

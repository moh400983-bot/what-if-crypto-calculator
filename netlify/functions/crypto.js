const BASE_URL = "https://pro-api.coingecko.com/api/v3";

export async function handler(event) {
  const key = process.env.CG_API_KEY;
  if (!key) {
    return response(503, { error: "CoinGecko API key is not configured yet. Add CG_API_KEY in Netlify environment variables." });
  }

  const params = event.queryStringParameters || {};
  const action = params.action || "markets";
  let endpoint = "";

  if (action === "search") {
    const query = (params.q || "").trim();
    if (!query) return response(400, { error: "Enter a coin name or symbol." });
    endpoint = `/search?query=${encodeURIComponent(query)}`;
  } else if (action === "price") {
    const ids = (params.ids || "").trim();
    const currency = (params.currency || "usd").toLowerCase();
    if (!ids) return response(400, { error: "A coin ID is required." });
    if (!["usd", "ngn"].includes(currency)) return response(400, { error: "Currency must be USD or NGN." });
    endpoint = `/simple/price?ids=${encodeURIComponent(ids)}&vs_currencies=${currency}&include_24hr_change=true&include_last_updated_at=true`;
  } else if (action === "markets") {
    const currency = (params.currency || "usd").toLowerCase();
    if (!["usd", "ngn"].includes(currency)) return response(400, { error: "Currency must be USD or NGN." });
    endpoint = `/coins/markets?vs_currency=${currency}&order=market_cap_desc&per_page=12&page=1&sparkline=false&price_change_percentage=24h`;
  } else {
    return response(400, { error: "Unsupported API action." });
  }

  try {
    const upstream = await fetch(`${BASE_URL}${endpoint}`, {
      headers: { "x-cg-pro-api-key": key, "accept": "application/json" }
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      return response(upstream.status, { error: data?.error || data?.status?.error_message || "CoinGecko request failed." });
    }
    return response(200, data, { "Cache-Control": "public, max-age=60" });
  } catch {
    return response(502, { error: "Could not reach CoinGecko. Please try again." });
  }
};

function response(statusCode, body, extraHeaders = {}) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      ...extraHeaders
    },
    body: JSON.stringify(body)
  };
}

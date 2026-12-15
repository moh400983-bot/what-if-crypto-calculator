import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Search, ArrowUpRight, Sparkles, RefreshCw, TrendingUp, ChevronDown } from "lucide-react";
import "./styles.css";

const POPULAR = [
  { id: "bitcoin", name: "Bitcoin", symbol: "BTC", image: "₿" },
  { id: "ethereum", name: "Ethereum", symbol: "ETH", image: "Ξ" },
  { id: "solana", name: "Solana", symbol: "SOL", image: "◎" },
  { id: "binancecoin", name: "BNB", symbol: "BNB", image: "◆" },
  { id: "ripple", name: "XRP", symbol: "XRP", image: "✕" },
  { id: "dogecoin", name: "Dogecoin", symbol: "DOGE", image: "Ð" }
];

const money = (value, currency) => new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
  style: "currency", currency, maximumFractionDigits: value < 1 ? 6 : 2
}).format(Number(value || 0));

function App() {
  const [currency, setCurrency] = useState("NGN");
  const [coin, setCoin] = useState(POPULAR[0]);
  const [amount, setAmount] = useState("50000");
  const [change, setChange] = useState(50);
  const [markets, setMarkets] = useState([]);
  const [prices, setPrices] = useState({});
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  const numericAmount = Math.max(0, Number(amount) || 0);
  const projected = numericAmount * (1 + change / 100);
  const difference = projected - numericAmount;
  const currentPrice = prices[coin.id]?.[currency.toLowerCase()];
  const estimatedCoins = currentPrice > 0 ? numericAmount / currentPrice : 0;

  async function loadMarkets(selectedCurrency = currency) {
    setLoading(true); setError("");
    try {
      const res = await fetch(`/api/crypto?action=markets&currency=${selectedCurrency.toLowerCase()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Market data could not be loaded.");
      setMarkets(data);
      const ids = [...new Set([...POPULAR.map(c => c.id), ...data.map(c => c.id)])].join(",");
      const priceRes = await fetch(`/api/crypto?action=price&ids=${ids}&currency=${selectedCurrency.toLowerCase()}`);
      const priceData = await priceRes.json();
      if (!priceRes.ok) throw new Error(priceData.error || "Prices could not be loaded.");
      setPrices(priceData);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  useEffect(() => { loadMarkets(currency); }, [currency]);

  async function searchCoins(value) {
    setQuery(value);
    if (value.trim().length < 2) { setResults([]); return; }
    setSearching(true);
    try {
      const res = await fetch(`/api/crypto?action=search&q=${encodeURIComponent(value)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Search failed.");
      setResults((data.coins || []).slice(0, 7));
    } catch (e) { setError(e.message); }
    finally { setSearching(false); }
  }

  function chooseCoin(item) {
    const selected = { id: item.id, name: item.name, symbol: item.symbol?.toUpperCase(), image: item.thumb || "◈" };
    setCoin(selected); setQuery(""); setResults([]);
    fetch(`/api/crypto?action=price&ids=${encodeURIComponent(item.id)}&currency=${currency.toLowerCase()}`)
      .then(r => r.json()).then(data => setPrices(p => ({ ...p, ...data }))).catch(() => {});
  }

  const formattedChange = `${change > 0 ? "+" : ""}${change}%`;
  const topCoins = useMemo(() => markets.slice(0, 6), [markets]);

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">?</span><span>WHAT IF<span className="brand-dot">.</span></span></a>
        <div className="top-actions">
          <span className="live-dot"></span><span className="live-label">MARKET DATA</span>
          <button className="currency-toggle" onClick={() => setCurrency(c => c === "NGN" ? "USD" : "NGN")}>{currency} <ChevronDown size={14}/></button>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="eyebrow"><Sparkles size={14}/> YOUR CRYPTO WHAT-IF MACHINE</div>
          <h1>Big questions.<br/><em>Real market data.</em></h1>
          <p className="hero-copy">What could your money look like if you invested in crypto? Explore the possibilities before making a move.</p>
        </section>

        <section className="calculator-card">
          <div className="card-heading">
            <div><span className="step-label">THE SIMULATOR</span><h2>What if I invested?</h2></div>
            <span className="pill"><span className="live-dot"></span> Live prices</span>
          </div>

          <div className="field-label">CHOOSE A CRYPTOCURRENCY</div>
          <div className="coin-picker">
            <div className="coin-selected"><span className="coin-icon">{coin.image}</span><span><b>{coin.name}</b><small>{coin.symbol}</small></span></div>
            <div className="search-wrap"><Search size={17}/><input value={query} onChange={e => searchCoins(e.target.value)} placeholder="Search coins..." aria-label="Search coins"/></div>
          </div>
          {results.length > 0 && <div className="search-results">{results.map(r => <button key={r.id} onClick={() => chooseCoin(r)}><span>{r.name}</span><small>{r.symbol?.toUpperCase()}</small></button>)}</div>}
          {searching && <div className="helper">Searching CoinGecko…</div>}

          <div className="field-label amount-label">HOW MUCH WOULD YOU INVEST?</div>
          <div className="amount-input"><span>{currency === "NGN" ? "₦" : "$"}</span><input inputMode="decimal" type="number" min="0" value={amount} onChange={e => setAmount(e.target.value)} aria-label="Investment amount"/><small>{currency}</small></div>
          <div className="current-price">
            <span>Current {coin.symbol} price</span>
            <b>{currentPrice ? money(currentPrice, currency) : loading ? "Loading…" : "Price unavailable"}</b>
          </div>

          <div className="scenario-heading"><div><div className="field-label">IMAGINE THE PRICE CHANGES BY</div><strong>{formattedChange}</strong></div><span className="scenario-hint">Hypothetical scenario</span></div>
          <input className="range" type="range" min="-90" max="500" step="5" value={change} onChange={e => setChange(Number(e.target.value))}/>
          <div className="range-labels"><span>-90%</span><span>0%</span><span>+500%</span></div>

          <div className="result-panel">
            <div className="result-top"><span>YOUR HYPOTHETICAL RESULT</span><span className="result-icon"><TrendingUp size={16}/></span></div>
            <div className="result-value">{money(projected, currency)}</div>
            <div className={`result-gain ${difference < 0 ? "negative" : ""}`}>{difference >= 0 ? "+" : ""}{money(difference, currency)} <span>({formattedChange})</span></div>
            <div className="result-divider"></div>
            <div className="result-foot"><span>Starting amount</span><b>{money(numericAmount, currency)}</b></div>
            <div className="result-foot"><span>Estimated crypto amount at today's price</span><b>{estimatedCoins.toLocaleString(undefined, {maximumFractionDigits: 8})} {coin.symbol}</b></div>
          </div>
          <p className="disclaimer">This is a mathematical scenario, not a price prediction or investment recommendation. Crypto prices can rise or fall.</p>
        </section>

        <section className="market-section">
          <div className="section-title"><div><span className="step-label">A QUICK LOOK</span><h2>Market snapshot</h2></div><button className="refresh" onClick={() => loadMarkets()} disabled={loading}><RefreshCw size={15} className={loading ? "spin" : ""}/> Refresh</button></div>
          {error && <div className="error-box">{error}<p>Once deployed, add your CoinGecko API key in Netlify environment variables as <b>CG_API_KEY</b>.</p></div>}
          <div className="market-list">
            {topCoins.map((item, index) => <button className="market-row" key={item.id} onClick={() => chooseCoin({ ...item, thumb: item.image })}>
              <span className="market-rank">{String(index + 1).padStart(2, "0")}</span><img src={item.image} alt="" /><span className="market-name"><b>{item.name}</b><small>{item.symbol?.toUpperCase()}</small></span><span className="market-price">{money(item.current_price, currency)}</span><span className={`market-change ${(item.price_change_percentage_24h || 0) < 0 ? "negative" : ""}`}>{(item.price_change_percentage_24h || 0) > 0 ? "+" : ""}{(item.price_change_percentage_24h || 0).toFixed(2)}%</span><ArrowUpRight size={15} className="row-arrow"/>
            </button>)}
            {!loading && !error && markets.length === 0 && <div className="helper">Market data will appear here when the API is connected.</div>}
            {loading && <div className="helper">Loading market data from CoinGecko…</div>}
          </div>
          <div className="powered">MARKET DATA POWERED BY <b>CoinGecko</b></div>
        </section>

        <section className="next-feature"><div className="next-icon">↗</div><div><span className="step-label">COMING NEXT</span><h3>Take a trip back in time.</h3><p>Choose a date in the past and discover what your investment would be worth today.</p></div><span className="soon">NEXT</span></section>
      </main>
      <footer><span>WHAT IF<span className="brand-dot">.</span></span><span>Explore possibilities. Stay curious.</span></footer>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);

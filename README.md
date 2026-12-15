# WHAT IF? v2

A mobile-first crypto possibility simulator powered by CoinGecko market data and Solana wallet connectivity.

## MVP experiences
- **Buy crypto calculator:** Estimate how much BTC, ETH, SOL and thousands of other CoinGecko-listed assets a NGN or USD budget could buy at the current quoted market price.
- **Investment time machine:** Select an asset, amount and historical date to estimate the value today using CoinGecko market-chart history.
- **Price scenario simulator:** Model hypothetical percentage gains or losses.
- **Coin discovery:** Search CoinGecko assets and browse market-cap leaders.
- **Solana wallet:** Connect compatible wallets (including Phantom, Solflare, Backpack, Glow and Coinbase Wallet where supported) and read the public SOL balance and SPL token account count.

## Stack
- React + Vite
- Netlify Functions (CoinGecko Analyst API proxy)
- Solana Wallet Adapter + Solana Web3.js

## Environment
Set `CG_API_KEY` in Netlify environment variables. The value must be your CoinGecko Analyst API key. Never put it in frontend code or commit a real `.env` file.

The function uses `https://pro-api.coingecko.com/api/v3` and the `x-cg-pro-api-key` header.

## Netlify deployment
- Build command: `npm run build`
- Publish directory: `dist`
- Functions directory: `netlify/functions`
- Add `CG_API_KEY` as an environment variable, then trigger a fresh deploy after changing it.

## Local development
```bash
npm install
npm run dev
```
For Netlify Functions locally, use Netlify CLI and `netlify dev` after setting `CG_API_KEY` in a local `.env` file (never commit it).

## Solana wallet notes
Wallet availability depends on installed wallet apps, browser and device support. The app uses Solana Wallet Adapter. Wallet connection is read-only in this MVP: it reads public SOL balance and the number of SPL token accounts with non-zero balances. It does not request seed phrases, private keys or transaction signatures. Token-by-token valuation and broader mobile wallet compatibility need further testing.

## Calculation notes
- Buy calculator: budget divided by current quoted coin price.
- Time machine: budget divided by the first historical price point returned for the selected range, multiplied by the latest returned point.
- Price scenario: current hypothetical value = starting amount × (1 + scenario percentage).
- Estimates exclude fees, spreads, slippage and taxes. They are not predictions or investment recommendations.

## Attribution
Market data powered by CoinGecko. This is an independent hackathon project and is not affiliated with CoinGecko or Solana.

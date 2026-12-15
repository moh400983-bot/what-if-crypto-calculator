# WHAT IF? — Crypto What-if Calculator

A mobile-first crypto scenario calculator powered by CoinGecko market data.

## Included in this first build

- CoinGecko coin search
- Live market snapshot
- Current prices in NGN and USD
- Hypothetical percentage-change calculator
- Netlify Function proxy so the CoinGecko API key stays server-side
- Responsive mobile-first interface

## Requirements

- Node.js 18+
- A CoinGecko Analyst API key
- GitHub account
- Netlify account

## Run locally (optional)

```bash
npm install
```

Set `CG_API_KEY` in your local environment, then run:

```bash
npm run dev
```

The local Vite server does not emulate Netlify Functions by itself. For a full local preview, install the Netlify CLI and use `netlify dev`.

## Deploy

1. Upload this project to a new public GitHub repository.
2. In Netlify, choose **Add new project** → **Import an existing project**.
3. Select the GitHub repository.
4. Build command: `npm run build`
5. Publish directory: `dist`
6. Deploy the site.
7. In Netlify, open **Site configuration** → **Environment variables**.
8. Add `CG_API_KEY` with your private CoinGecko Analyst API key.
9. Trigger a new deploy.

The Netlify Function uses the CoinGecko Pro API base URL and sends the key in the `x-cg-pro-api-key` request header. If your hackathon-issued key is a Demo key rather than an Analyst/Pro key, tell us before deploying and we will switch the backend configuration to the correct API host and header.

## Important

- Never put your real API key in `src/`, `index.html`, GitHub, or any `VITE_` environment variable.
- The app's calculations are hypothetical and are not price predictions or investment recommendations.
- CoinGecko attribution is displayed in the app.
- NGN availability depends on CoinGecko's supported currency list and your plan access.

## Next build milestones

1. Historical investment / time-machine calculator using CoinGecko market chart data.
2. Recurring investment (DCA) simulator.
3. Compare two coins over the same historical period.
4. Meaningful Solana integration for the hackathon submission.

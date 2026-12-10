# Test results — Long Tail Lens

Tested 2026-12-10 ~03:40–03:45 UTC, live app via `npm run dev`
(dev server on port 3100; port 3000 was in use), public CoinGecko API,
no API key. All figures below are the real API responses at that time;
prices will differ at recording time — do not quote them as fixed.

## SOL — input `SOL` — success

- Price $60.96, +2.98% 24h, −14.06% 7d
- Market cap $36.21B, 24h volume $3.90B
- Liquidity: unknown (null, 0 pools — native SOL has no pool)
- Risk 25/100, safety 75/100 (Moderate)
- Flags: liquidity unknown; no pools found; mint authority not verified;
  freeze authority not verified.

## BONK — input `BONK` — success

- Price $0.0000019, +1.67% 24h, −10.67% 7d
- Market cap $167.07M, 24h volume $18.99M
- Liquidity $1.31M, 3 pools — top: Bonk / SOL on Orca ($186,025)
- Risk 0/100, safety 100/100
- Flags: only mint/freeze authority not verified.
- Contract-address path also tested: mint
  `DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263` resolves to Bonk.

## Barking Puppy (long-tail) — input by contract address — success

- Address: `3B1ijcocM5EDga6XxQ7JLW7weocQPWWjuhBYG8Vepump`
- Price $0.002576, −3.42% 24h, −17.86% 7d
- Market cap $2.51M, 24h volume $47,723
- Liquidity $133,416, 3 pools — top: BP / SOL on PumpSwap ($251,530)
- Risk 15/100, safety 85/100
- Flags: modest liquidity (<$1M); low 24h volume (<$100k);
  mint/freeze authority not verified.
- Ticker ambiguity: ticker `BP` alone resolves to Backpack
  ($162.24M mcap, risk 0/100), not Barking Puppy — use the contract
  address for long-tail tokens.

## Negative cases

- `ZZZNOTATOKEN123` → 404, "No token found matching …"
- Empty input → 400, "Provide a token ticker (e.g. BONK) or a Solana
  mint address."
- `GET /` renders title, search, "Data by CoinGecko".
- `GET /api/health` → ok, public mode.

## Build

- `npm run build` verified passing 2026-12-10 (Next.js 14.2.5, 5 routes:
  `/`, `/_not-found`, `/api/analyze`, `/api/health`, `/wallet-test`).
- Earlier build failures (WalletConnect `select("Phantom")` type error,
  WalletProvider React 18/19 JSX error, missing Solana deps in
  `package.json`) were fixed in Agent 3's files; `package.json` now lists
  `@solana/web3.js`, `@solana/wallet-adapter-react`, `-react-ui`,
  `-phantom`, `bs58`, `tweetnacl`.

## Screenshots

None saved. Blocked: no headless browser in the build environment;
Playwright Chromium download (`npx playwright-core install chromium
--with-deps`) needs a user approval that timed out 09:55 Dhaka,
10 Dec 2026. Planned shots are listed in README.md.

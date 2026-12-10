# Long Tail Lens — Solana Token Due-Diligence Agent

Paste a ticker or a Solana mint address; the agent pulls live market data,
scores risk, lists red flags and liquidity pools, and writes a plain-English
memo where every figure links to its data source. No invented prices — if the
API is unavailable or a field is missing, the app says so.

Built for anyone who wants five minutes of due diligence before touching a
Solana token — from well-known memecoins to long-tail tokens almost nobody
is watching.

## What it does

- **Live market data** — price, 24h/7d change, market cap, 24h volume, from
  CoinGecko, plus on-chain pools and liquidity from GeckoTerminal.
- **Risk score 0–100** — a mechanical score from the data in front of it
  (liquidity, market cap, trading activity), not from a token's reputation.
- **Red flags in plain English** — thin liquidity, small market cap,
  unverified mint/freeze authority, and more.
- **Sourced memo** — a short report on the token where every figure links
  back to its source.
- **Wallet connect** — connect Phantom to save tokens to a watchlist
  (stored in your browser only) and to sign a memo attestation — an
  off-chain message signature, no transaction, no fee, no SOL needed.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build — verified passing 2026-12-10
npm start          # serve the production build
```

No API key is required — the public CoinGecko API works without one.
Copy `.env.example` to `.env.local` only if you have a key to raise rate limits.

## How to use

1. Type a ticker (e.g. `BONK`) or a Solana contract address, click **Analyze**.
2. Read the token card (price, 24h change, market cap, volume, liquidity),
   the risk gauge, red flags, pools, and the memo.
3. Connect Phantom to save the token to your watchlist (stored in your
   browser's localStorage only).
4. On `/wallet-test`, you can also sign a memo attestation with Phantom —
   an off-chain message signature, no transaction, no fee, no SOL needed,
   verified locally. See "How Solana is used" below.

## How CoinGecko API is used

CoinGecko data is the core of the agent — every figure in a memo comes from
it. `lib/coingecko.ts` calls the public REST API at
`https://api.coingecko.com/api/v3` (optional key via `COINGECKO_API_KEY`,
sent as `x-cg-demo-api-key` only when set, never hardcoded):

- `GET /search?query={q}` — resolve a ticker/name to a CoinGecko coin id.
- `GET /coins/{id}` — price, market cap, 24h volume, 24h/7d price change.
- `GET /coins/solana/contract/{address}` — resolve a Solana mint address.
- `GET /coins/{id}/market_chart?vs_currency=usd&days=7` — 7-day price history.
- GeckoTerminal `GET https://api.geckoterminal.com/api/v2/networks/solana/tokens/{address}`
  — on-chain pools, per-pool liquidity and price, token-level liquidity.

Rate limits (HTTP 429) surface as a clear error and the API route returns
502 with a human-readable message. Nothing is invented when data is missing.

Data by CoinGecko — https://www.coingecko.com

## How Solana is used

- **On-chain data:** pools and liquidity come from GeckoTerminal's Solana
  network data (above); token identity is checked against the Solana
  platform / mint address.
- **Wallet connect:** Phantom via `@solana/wallet-adapter-react`
  (`components/WalletConnect.tsx`, `components/WalletProvider.tsx`,
  mainnet-beta, `autoConnect: false`).
- **Watchlist:** saving an analysed token requires a connected wallet and
  stores `{symbol, address, riskScore, date}` in localStorage only
  (`longtail-watchlist`) — no server, no on-chain write
  (`components/Watchlist.tsx`, wired into the main dashboard via
  `components/WalletSlot.tsx`).
- **Memo attestation:** `lib/attestation.ts` signs the message
  `Long Tail Lens memo reviewed: {SYMBOL} risk {score}/100 at {ISO date}`
  with Phantom `signMessage` and verifies it locally with tweetnacl/bs58.
  **Off-chain only — no transaction, no fee, no SOL needed, nothing is
  written on chain.** Wired into the main dashboard
  (`components/MemoAttestation.tsx`, via `WalletSlot`): after analysing a
  token, the attestation button appears under the watchlist for that token.
  The same demo also remains on the `/wallet-test` harness page.

## API contract

`POST /api/analyze` `{input: string}` →
`{token, priceUsd, priceChange24h, priceChange7d, marketCap, volume24h,
liquidityUsd, pools[], riskScore, safetyScore, redFlags[], memo, sources[],
mintAuthority, freezeAuthority, analyzedAt}`.
- 400 empty input, 404 token not found, 502 CoinGecko/GeckoTerminal unavailable.
- `riskScore` 0–100 (higher = riskier); `safetyScore = 100 − riskScore`.
- Missing values render as "—" / "unknown" — the UI never invents prices.

`GET /api/health` → `{status: "ok", coingecko: {mode: "public"|"key"}}`.

## Screenshots

Captured 2026-12-10 from the live app at 1920×1080 (real captures, not mockups):

1. `public/screenshots/01-dashboard.png` — landing page, search box, example chips.
2. `public/screenshots/02-bonk-result.png` — BONK analysis: $0.000002, $167.07M market cap, $1.31M liquidity, risk 0/100.
3. `public/screenshots/03-long-tail-result.png` — Barking Puppy by contract address: $0.002642, $2.57M market cap, $133.84K liquidity, risk 15/100, red flags.
4. `public/screenshots/04-wallet-watchlist.png` — pools, sources, wallet/watchlist and memo-attestation section (Phantom not installed in the capture browser, so no wallet was connected and no token was saved — the attestation button is shown, not a completed signature).

## Demo video

`demo-video.mp4` — 1 min 53 s, 1920×1080, H.264 + AAC. Real screen recording of the app (SOL, BONK, Barking Puppy by contract address, memo, wallet section) with a human-like English voiceover and on-screen section captions, following `DEMO_SCRIPT.md`. No face, no live interview, no generated video. Narration audio on its own: `narration.mp3` (1 min 50 s). Note: the wallet section shows the connect/save flow, not a completed Phantom connection — Phantom was not installed in the capture browser.

## Known limitations

- Mint/freeze authority cannot be verified from CoinGecko/GeckoTerminal
  data — it is always reported as "not verified via available data".
- Native SOL has no liquidity pool, so its liquidity reads as unknown and
  its risk score is 25/100 (Moderate) — lower than BONK's 0/100 in our test.
  The score measures only the data in front of it, not reputation.
- Ticker ambiguity is real: ticker `BP` resolves to Backpack, not Barking
  Puppy — use the contract address for long-tail tokens.
- Public CoinGecko API is rate-limited; heavy use returns a 502 with a
  rate-limit message. A CoinGecko API key raises the limits.
- Public Solana mainnet-beta RPC is rate-limited; set
  `NEXT_PUBLIC_SOLANA_RPC_URL` to a dedicated provider for production use.
- Memo attestation is wired into the main dashboard (under the watchlist,
  for the analysed token) — no need to visit `/wallet-test` for it.

## Structure

- `app/page.tsx` — dashboard: search, loading / error / results states
- `app/layout.tsx` — shell, title, CoinGecko attribution footer, wallet provider
- `app/api/analyze/route.ts`, `app/api/health/route.ts` — backend routes
- `components/` — TokenCard, RiskGauge, RedFlags, MemoCard, PoolsTable,
  SourcesList, WalletConnect, WalletProvider, WalletSlot, Watchlist
- `lib/` — coingecko.ts, scoring.ts, agent.ts, types.ts, format.ts,
  solana.ts, attestation.ts
- `DEMO_SCRIPT.md` — timed 3-minute demo video script
- `docs/TEST_RESULTS.md` — live test results (SOL, BONK, Barking Puppy)
- `docs/solana-wallet.md` — Solana integration guide

## Disclaimer

Long Tail Lens is a research tool, not financial advice. A low risk score
does not mean a token is safe — always read the memo and do your own research
before buying anything.

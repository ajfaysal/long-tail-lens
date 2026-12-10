# Long Tail Lens — Solana Token Due-Diligence Agent

**Long Tail: AI Agents with CoinGecko Data** — AI Agents track, via Superteam Earn.
Deadline: 15 Dec 2026 23:59 UTC. Built 1–15 Dec 2026, new project.

Paste a ticker or a Solana mint address; the agent pulls live market data,
scores risk, lists red flags and liquidity pools, and writes a plain-English
memo where every figure links to its data source. No invented prices — if the
API is unavailable or a field is missing, the app says so.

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
  written on chain.** Wired into the main dashboard 2026-12-10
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

Pending — no screenshots are included yet. No headless browser was
available in the build environment: taking them via Playwright requires
`npx playwright-core install chromium --with-deps`, which installs system
packages and needs a user approval that timed out while the user was offline
(09:55 Dhaka, 10 Dec 2026). Planned shots, to be taken from the live app at
1920×1080 and saved under `public/screenshots/`:
1. `01-dashboard.png` — landing page, search box, example chips.
2. `02-bonk-result.png` — BONK analysis: token card, risk gauge 0/100, pools.
3. `03-long-tail-result.png` — Barking Puppy by contract address, red flags.
4. `04-wallet-watchlist.png` — Phantom connected, watchlist with a saved token.
Capture steps are in `DEMO_SCRIPT.md`. A browser-capable agent can take
these; do not fabricate screenshots.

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

## Submission checklist (for the owner, at submission time only)

- [ ] Superteam Earn account + submission at
      https://superteam.fun/earn/listing/long-tail-ai-agents-with-coingecko-data/
- [ ] Public GitHub repo — this folder is prepared locally only, not pushed
- [ ] Demo video ≤ 3 min, recorded from the live app per `DEMO_SCRIPT.md`
- [ ] 2–4 screenshots in `public/screenshots/` (see above)
- [ ] CoinGecko Analyst API key claimed by 12 Dec 23:59 UTC (needs the
      owner's email — not included here)
- [ ] Live demo link stays up during judging

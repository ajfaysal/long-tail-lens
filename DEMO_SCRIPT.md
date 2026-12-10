# Demo Video Script — Long Tail: Solana Token Due-Diligence Agent

**Target length:** 3:00 (180 seconds)
**Format:** Screen recording of the live app at `http://localhost:3000`, with voiceover.
**Hackathon:** Long Tail — AI Agents with CoinGecko Data (Superteam Earn)
**Track:** AI Agents
**What to show, in order:** analyze SOL, then BONK, then a long-tail token; generate a risk
memo; save a token to the wallet watchlist.

> Recording notes: record at 1920×1080, browser zoom 100%, dark or light theme as-is.
> Do not narrate anything the app does not actually do. If a step fails during the take,
> keep the failure in the recording or re-record — do not fake the result in editing.
> The numbers shown will be live CoinGecko data at recording time; do not quote fixed
> prices in the narration.

---

## 0:00–0:30 — Intro / the problem

**On screen:** Landing page of the app (hero + search box visible).

**Narration (approx. 30 s):**
> "Solana has thousands of long-tail tokens — most of them you've never heard of, and
> some of them are traps. Prices move fast, liquidity is thin, and the information you
> need is scattered across five different sites. This is Long Tail: a due-diligence
> agent for Solana tokens. Type a ticker or a contract address, and it pulls live
> market data from CoinGecko, checks the token onchain, and gives you a risk score
> and a plain-English memo — before you ape in."

**Actions:** None — hold on the landing page, cursor resting on the search box.

## 0:30–1:30 — Live demo: SOL, then BONK, then a long-tail token

**On screen:** The analyzer view.

### SOL (0:30–0:50)
**Narration:**
> "First, the baseline — SOL itself."
**Actions:** Type `SOL` in the search box, click **Analyze**. Wait for the result card.
Point at the price, 24h change, market cap, and the risk score.
**Narration:**
> "SOL scores 25 out of 100 risk in our test run — moderate, not low. Huge market
> cap, years of trading history — but watch this: the app reports SOL's liquidity
> as unknown, because native SOL has no liquidity pool, and that costs it points.
> The score is mechanical — it only rewards what the data actually shows."

### BONK (0:50–1:10)
**Narration:**
> "Now a memecoin everyone knows — BONK."
**Actions:** Clear the search, type `BONK`, click **Analyze**. Point at the risk score
and any flags shown (in our test run: risk 0/100, with only the mint/freeze
authority "not verified" flags).
**Narration:**
> "BONK is liquid and heavily traded — and it actually scored 0 out of 100 risk,
> lower than SOL, because its liquidity is measurable while SOL's isn't. That's
> the score doing exactly what it's built to do: it measures the data in front of
> it, not the token's reputation. A memecoin scoring zero is a reminder to read
> the memo, not just the number."

### Long-tail token (1:10–1:30)
**Narration:**
> "And this is the point of the tool — a token almost nobody is watching."
**Actions:** Clear the search and paste the long-tail token's Solana contract
address — do not use its ticker if the ticker is shared with a bigger token.
In our test run the token was **Barking Puppy** (`3B1ijcocM5EDga6XxQ7JLW7weocQPWWjuhBYG8Vepump`):
its ticker `BP` resolves to Backpack instead, so the address is the reliable
input. Click **Analyze**. Point at the thin liquidity ($133K in the test run),
low market cap ($2.51M), and the red flags the agent raises.
**Narration:**
> "Thin liquidity, small market cap, and the flags are right there in plain English.
> This is the token where five minutes of due diligence actually matters."

**Which long-tail token?** Pick one live at recording time from CoinGecko's Solana
ecosystem list — a small-cap token with a CoinGecko page. Use its real ticker/address
from the recording session and note it in the video description. Do not rehearse with
a token that has no CoinGecko listing; the app needs one to analyze it.

## 1:30–2:30 — Risk memo + wallet watchlist

**On screen:** The long-tail token's result, then the memo view, then the watchlist.

### Risk memo (1:30–2:00)
**Narration:**
> "The score is the headline, but the memo is the work. The agent turns the market
> data and the onchain checks into a short report: what's risky, what's fine, and
> what to verify before touching it."
**Actions:** Click **Generate memo** (or scroll to the memo section) on the long-tail
token's result. Scroll slowly through the memo so each section is readable for at
least 2–3 seconds.

### Wallet watchlist (2:00–2:30)
**Narration:**
> "If you still want to watch it, connect your wallet and save it — no trade, no
> signature to buy anything. The watchlist lives in your browser's local storage,
> and saving is gated on a connected wallet. Then there's the memo attestation:
> you sign the memo text itself with Phantom — an off-chain message signature,
> not a transaction. No fee, no SOL needed, nothing is written on chain. Anyone
> can verify the signature locally against the memo text and your public key."

**Actions:** On the long-tail token's result, scroll to the wallet section
below the results. Click **Connect Wallet**, connect Phantom, then click
**Sign memo attestation**. Approve the message-signature request in the
Phantom popup — note on camera that this is a message signature, not a
transaction, and costs nothing. Show the result: the signed message, the
base58 signature, and **Local verification: VALID ✓**. Then show the
watchlist section with the sample token saved, or the saved list if items
are already there. (The attestation is wired into the main dashboard
2026-12-10; it also remains on the `/wallet-test` harness page.)

> Do NOT narrate the attestation as "anchored onchain", "a memo transaction", or
> "recorded on Solana" — it is an off-chain `signMessage` signature, verified
> locally, with no transaction and no fee. Do not claim it needs SOL.

## 2:30–3:00 — Wrap + links

**On screen:** Back to the landing page or the watchlist view.

**Narration (approx. 30 s):**
> "Long Tail is built on the CoinGecko API for market data and on Solana for the
> wallet connection, the local watchlist, and the optional off-chain memo
> attestation — a message you sign with Phantom, verified locally, with no
> transaction and no fee. It's open source — the repo and the live demo are linked below. Built for the Long Tail
> hackathon, AI Agents track. Do your own research — and let the agent do the boring
> part first."

**On screen (end card, hold 5 s):** Project name, GitHub repo URL, live demo URL,
"Data by CoinGecko".

---

## Pre-recording checklist

- [ ] `npm install` and `npm run dev` run clean; app loads at `http://localhost:3000`
- [ ] CoinGecko public API reachable (no key needed)
- [ ] SOL, BONK, and the chosen long-tail token all return results — verify in a
      rehearsal run and note the exact inputs in `docs/TEST_RESULTS.md`
- [ ] Wallet extension installed in the recording browser (Phantom),
      on Solana mainnet. The memo attestation is an off-chain message signature —
      it needs no SOL and pays no fee, so do not fund the wallet for it.
- [ ] Know that the attestation button is on the main results view, under the
      watchlist, for the analysed token — record it there, not on `/wallet-test`
- [ ] Close notifications / other tabs; hide bookmarks bar if it shows personal data
- [ ] Do a full timed rehearsal; cut narration that runs over its slot

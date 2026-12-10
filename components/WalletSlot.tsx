"use client";

import dynamic from "next/dynamic";

/**
 * Wallet / watchlist slot — Agent 3's components (Solana Integration).
 *
 * Agent 3's `components/WalletConnect.tsx` and `components/Watchlist.tsx`
 * exist in this project, so they are loaded here with `next/dynamic`
 * (ssr: false — wallet-adapter code is client-only). If Agent 3's files are
 * ever removed, swap the two dynamic imports below for the placeholder div
 * (a static import of a missing file breaks `next build`).
 *
 * `currentToken` is passed through from the analysis result so the
 * watchlist can offer "Save to watchlist" for the token on screen, and
 * so the memo attestation can sign that token's risk memo.
 * Attestation wired into the main dashboard 2026-12-10 (it previously
 * lived only on the /wallet-test harness).
 */

export interface WalletSlotToken {
  symbol: string;
  address: string;
  riskScore: number;
}

const WalletConnect = dynamic(
  () => import("@/components/WalletConnect"),
  {
    ssr: false,
    loading: () => (
      <div className="rounded-2xl border border-ink-700/60 bg-ink-900/60 p-5 text-center text-sm text-slate-500">
        Loading wallet…
      </div>
    ),
  },
);

const Watchlist = dynamic(
  () => import("@/components/Watchlist"),
  {
    ssr: false,
    loading: () => (
      <div className="rounded-2xl border border-ink-700/60 bg-ink-900/60 p-5 text-center text-sm text-slate-500">
        Loading watchlist…
      </div>
    ),
  },
);

const MemoAttestation = dynamic(
  () => import("@/components/MemoAttestation"),
  {
    ssr: false,
    loading: () => (
      <div className="rounded-2xl border border-ink-700/60 bg-ink-900/60 p-5 text-center text-sm text-slate-500">
        Loading attestation…
      </div>
    ),
  },
);

export default function WalletSlot({
  currentToken,
}: {
  currentToken?: WalletSlotToken | null;
}) {
  return (
    <section aria-label="Wallet and watchlist" className="space-y-4">
      <div id="wallet-slot">
        <WalletConnect />
      </div>
      <Watchlist currentToken={currentToken ?? null} />
      <MemoAttestation
        currentToken={
          currentToken
            ? { symbol: currentToken.symbol, riskScore: currentToken.riskScore }
            : null
        }
      />
    </section>
  );
}

/**
 * app/wallet-test/page.tsx — Agent 3 test harness (NOT part of the product).
 * Exercises WalletProvider, WalletConnect, Watchlist and the memo
 * attestation flow end-to-end in a real browser with Phantom.
 * Safe to delete before submission; it is not linked from anywhere.
 */
"use client";

import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import WalletProvider from "@/components/WalletProvider";
import WalletConnect from "@/components/WalletConnect";
import Watchlist from "@/components/Watchlist";
import {
  signMemoAttestation,
  verifyAttestationLocally,
  type Attestation,
} from "@/lib/attestation";
import { isValidSolanaAddress } from "@/lib/solana";

const SAMPLE_TOKEN = {
  symbol: "BONK",
  // Real BONK mint address, used only as sample data for the harness.
  address: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
  riskScore: 42,
};

function AttestationDemo() {
  const wallet = useWallet();
  const [attestation, setAttestation] = useState<Attestation | null>(null);
  const [verified, setVerified] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSign() {
    setError(null);
    setBusy(true);
    try {
      const att = await signMemoAttestation(
        wallet,
        SAMPLE_TOKEN.symbol,
        SAMPLE_TOKEN.riskScore,
      );
      setAttestation(att);
      setVerified(verifyAttestationLocally(att));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signing failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-label="Attestation demo">
      <h2>Memo attestation demo</h2>
      <p>
        Signs the memo &ldquo;Long Tail Lens memo reviewed: BONK risk 42/100 at
        …&rdquo; with your wallet. Off-chain only — no transaction, no fee.
      </p>
      <button type="button" onClick={handleSign} disabled={busy || !wallet.connected}>
        {busy ? "Waiting for signature…" : "Sign memo attestation"}
      </button>
      {error ? <p role="alert">{error}</p> : null}
      {attestation ? (
        <div>
          <p>
            <strong>Message:</strong> {attestation.message}
          </p>
          <p>
            <strong>Signature (base58):</strong>{" "}
            <span style={{ wordBreak: "break-all" }}>{attestation.signature}</span>
          </p>
          <p>
            <strong>Local verification:</strong>{" "}
            {verified === null ? "—" : verified ? "VALID ✓" : "INVALID ✗"}
          </p>
        </div>
      ) : null}
    </section>
  );
}

export default function WalletTestPage() {
  return (
    <WalletProvider>
      <main style={{ padding: 24, fontFamily: "system-ui, sans-serif" }}>
        <h1>Wallet test harness (Agent 3)</h1>
        <p>
          Sample address valid:{" "}
          {isValidSolanaAddress(SAMPLE_TOKEN.address) ? "yes" : "no"}
        </p>
        <WalletConnect />
        <Watchlist currentToken={SAMPLE_TOKEN} />
        <AttestationDemo />
      </main>
    </WalletProvider>
  );
}

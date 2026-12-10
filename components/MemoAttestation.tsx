/**
 * components/MemoAttestation.tsx — sign the analysed token's risk memo
 * with the connected Phantom wallet, from the main dashboard.
 *
 * Off-chain `signMessage` only: NO transaction, NO fee, NO SOL needed,
 * nothing written on chain. The signature is verified locally against
 * the memo text and the signer's public key.
 */
"use client";

import { useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import {
  signMemoAttestation,
  verifyAttestationLocally,
  type Attestation,
} from "@/lib/attestation";

export interface MemoAttestationToken {
  symbol: string;
  riskScore: number;
}

export default function MemoAttestation({
  currentToken,
}: {
  currentToken?: MemoAttestationToken | null;
}) {
  const wallet = useWallet();
  const [attestation, setAttestation] = useState<Attestation | null>(null);
  const [verified, setVerified] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // No analysed token yet — nothing to attest to.
  if (!currentToken) return null;

  async function handleSign() {
    setError(null);
    setBusy(true);
    try {
      const att = await signMemoAttestation(
        wallet,
        currentToken!.symbol,
        currentToken!.riskScore,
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
    <section
      aria-label="Memo attestation"
      className="rounded-2xl border border-ink-700/60 bg-ink-800/60 p-5 sm:p-6"
    >
      <h3 className="text-xs font-medium uppercase tracking-wider text-slate-400">
        Memo attestation
      </h3>
      <p className="mt-3 text-sm leading-relaxed text-slate-200">
        Sign this memo — “{currentToken.symbol} risk {currentToken.riskScore}
        /100” — with your connected wallet to show you reviewed it.
      </p>
      <button
        type="button"
        onClick={handleSign}
        disabled={busy || !wallet.connected}
        className="mt-4 h-11 rounded-xl bg-accent px-5 text-sm font-bold text-ink-950 transition hover:bg-accent-dim hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy
          ? "Waiting for signature…"
          : wallet.connected
            ? "Sign memo attestation"
            : "Connect Phantom to sign"}
      </button>
      {error ? (
        <p role="alert" className="mt-3 text-sm text-red-300">
          {error}
        </p>
      ) : null}
      {attestation ? (
        <div className="mt-4 space-y-2 border-t border-ink-700/60 pt-4 text-sm text-slate-200">
          <p className="break-words">
            <strong className="text-slate-400">Message: </strong>
            {attestation.message}
          </p>
          <p className="break-all">
            <strong className="text-slate-400">Signature: </strong>
            {attestation.signature}
          </p>
          <p>
            <strong className="text-slate-400">Local verification: </strong>
            {verified === null ? "—" : verified ? "VALID ✓" : "INVALID ✗"}
          </p>
        </div>
      ) : null}
      <p className="mt-4 border-t border-ink-700/60 pt-3 text-[11px] leading-relaxed text-slate-500">
        Off-chain message signature only — no transaction, no fee, no SOL
        needed, nothing written on chain.
      </p>
    </section>
  );
}

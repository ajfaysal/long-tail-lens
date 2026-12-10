/**
 * lib/attestation.ts — off-chain memo attestation for the Long Tail agent.
 *
 * A reviewer signs a short human-readable memo with their wallet. This is
 * an off-chain `signMessage` signature: NO transaction is built, NO fee is
 * paid, and nothing is written on chain. The signature can be verified
 * locally by anyone with the memo text and the signer's public key.
 *
 * Owner: Agent 3 (Solana Integration + Wallet)
 */

import bs58 from "bs58";
import { verifySignature } from "./solana";

export const ATTESTATION_PREFIX = "Long Tail Lens memo reviewed:";

/** The exact memo text that gets signed. */
export function buildAttestationMessage(
  symbol: string,
  riskScore: number,
  isoDate: string = new Date().toISOString(),
): string {
  return `${ATTESTATION_PREFIX} ${symbol} risk ${riskScore}/100 at ${isoDate}`;
}

/** Minimal wallet shape needed for signing (subset of useWallet()). */
export interface SigningWallet {
  publicKey: { toBase58: () => string } | null;
  signMessage?: (message: Uint8Array) => Promise<Uint8Array>;
}

export interface Attestation {
  /** Exact memo text that was signed. */
  message: string;
  /** Base58-encoded ed25519 signature. */
  signature: string;
  /** Base58-encoded public key of the signer. */
  publicKey: string;
  /** Token symbol the memo refers to. */
  symbol: string;
  /** Risk score the memo refers to (0-100). */
  riskScore: number;
  /** ISO timestamp embedded in the memo. */
  isoDate: string;
}

/**
 * Sign a review memo with the connected wallet.
 * Throws if the wallet is not connected or does not support signMessage
 * (Phantom does). Never creates a transaction.
 */
export async function signMemoAttestation(
  wallet: SigningWallet,
  symbol: string,
  riskScore: number,
): Promise<Attestation> {
  if (!wallet.publicKey) {
    throw new Error("Wallet is not connected.");
  }
  if (typeof wallet.signMessage !== "function") {
    throw new Error(
      "This wallet does not support message signing. Use Phantom.",
    );
  }
  if (!Number.isFinite(riskScore) || riskScore < 0 || riskScore > 100) {
    throw new Error("riskScore must be a number between 0 and 100.");
  }

  const isoDate = new Date().toISOString();
  const message = buildAttestationMessage(symbol, riskScore, isoDate);
  const signatureBytes = await wallet.signMessage(
    new TextEncoder().encode(message),
  );

  return {
    message,
    signature: bs58.encode(signatureBytes),
    publicKey: wallet.publicKey.toBase58(),
    symbol,
    riskScore,
    isoDate,
  };
}

/**
 * Verify an attestation locally, offline — no RPC, no network.
 * Returns true only if the signature matches the memo and public key.
 */
export function verifyAttestationLocally(attestation: Attestation): boolean {
  // The memo must be exactly the canonical format for its fields, so a
  // tampered symbol/score/date cannot pass with a signature for other text.
  const expected = buildAttestationMessage(
    attestation.symbol,
    attestation.riskScore,
    attestation.isoDate,
  );
  if (attestation.message !== expected) return false;
  return verifySignature(
    new TextEncoder().encode(attestation.message),
    attestation.signature,
    attestation.publicKey,
  );
}

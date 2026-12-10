/**
 * lib/solana.ts — Solana helpers for the Long Tail due-diligence agent.
 * Read-only on-chain access only. Nothing in this file signs, sends, or
 * pays for a transaction.
 *
 * Owner: Agent 3 (Solana Integration + Wallet)
 */

import { Connection, PublicKey, clusterApiUrl } from "@solana/web3.js";
import bs58 from "bs58";
import nacl from "tweetnacl";

/** Default RPC: public mainnet-beta endpoint. Override with env. */
export const DEFAULT_RPC_URL =
  process.env.NEXT_PUBLIC_SOLANA_RPC_URL ?? clusterApiUrl("mainnet-beta");

/** Cluster used across the app. */
export const SOLANA_CLUSTER = "mainnet-beta" as const;

let connectionCache: Connection | null = null;

/** Shared read-only Connection (cached; safe to reuse across calls). */
export function getConnection(rpcUrl: string = DEFAULT_RPC_URL): Connection {
  if (!connectionCache || connectionCache.rpcEndpoint !== rpcUrl) {
    connectionCache = new Connection(rpcUrl, "confirmed");
  }
  return connectionCache;
}

/**
 * Validate a base58 Solana address string.
 * Returns true only if it decodes to a valid 32-byte public key.
 */
export function isValidSolanaAddress(address: string): boolean {
  if (!address || typeof address !== "string") return false;
  try {
    const key = new PublicKey(address);
    // Round-trip check: a PublicKey built from the string must re-encode
    // to the exact same string (guards against weird-but-parseable input).
    return key.toBase58() === address.trim();
  } catch {
    return false;
  }
}

/** Parsed info for an SPL token mint account. */
export interface TokenMintInfo {
  kind: "mint";
  address: string;
  decimals: number;
  supply: string; // raw base-unit supply as a decimal string
  supplyUi: number | null;
  mintAuthority: string | null;
  freezeAuthority: string | null;
}

/** Parsed info for an SPL token account (holds a balance of some mint). */
export interface TokenAccountInfo {
  kind: "tokenAccount";
  address: string;
  mint: string;
  owner: string;
  amount: string; // raw base-unit balance as a decimal string
  amountUi: number | null;
  state: string;
}

/** Parsed info for any other account type (program, system account, ...). */
export interface OtherAccountInfo {
  kind: "other";
  address: string;
  owner: string; // program id that owns the account
  lamports: number;
  executable: boolean;
}

export type AccountInfoResult =
  | TokenMintInfo
  | TokenAccountInfo
  | OtherAccountInfo;

/**
 * Read-only lookup of any Solana account by address.
 * - SPL mint  -> mint info (decimals, supply, authorities)
 * - SPL token account -> mint, owner, balance
 * - Anything else -> owner program, lamports, executable flag
 * Returns null when the account does not exist on chain.
 * Throws on invalid address or RPC/network errors.
 */
export async function getTokenAccountInfo(
  address: string,
  rpcUrl: string = DEFAULT_RPC_URL,
): Promise<AccountInfoResult | null> {
  if (!isValidSolanaAddress(address)) {
    throw new Error(`Invalid Solana address: ${address}`);
  }
  const connection = getConnection(rpcUrl);
  const pubkey = new PublicKey(address);
  const parsed = await connection.getParsedAccountInfo(pubkey);
  if (!parsed.value) return null;

  const { owner, lamports, executable } = parsed.value;
  const data = parsed.value.data;

  // Parsed SPL data comes back as { program: "spl-token", parsed: {...} }
  if (
    data &&
    typeof data === "object" &&
    "parsed" in data &&
    data.program === "spl-token"
  ) {
    const info = (data.parsed as { info: Record<string, unknown> }).info;
    const type = (data.parsed as { type: string }).type;
    if (type === "mint") {
      return {
        kind: "mint",
        address,
        decimals: info.decimals as number,
        supply: String(info.supply),
        supplyUi: (info.tokenAmount as { uiAmount?: number } | undefined)
          ?.uiAmount ?? null,
        mintAuthority: (info.mintAuthority as string | null) ?? null,
        freezeAuthority: (info.freezeAuthority as string | null) ?? null,
      };
    }
    if (type === "account") {
      return {
        kind: "tokenAccount",
        address,
        mint: info.mint as string,
        owner: info.owner as string,
        amount: String((info.tokenAmount as { amount: string }).amount),
        amountUi: (info.tokenAmount as { uiAmount?: number }).uiAmount ?? null,
        state: info.state as string,
      };
    }
  }

  return {
    kind: "other",
    address,
    owner: owner.toBase58(),
    lamports,
    executable,
  };
}

/**
 * Verify an ed25519 signature offline (no RPC call).
 * @param message - the exact bytes that were signed
 * @param signatureBase58 - base58-encoded signature
 * @param publicKeyBase58 - base58-encoded signer public key
 * @returns true only if the signature is valid for this message + key.
 */
export function verifySignature(
  message: Uint8Array,
  signatureBase58: string,
  publicKeyBase58: string,
): boolean {
  try {
    const signature = bs58.decode(signatureBase58);
    const publicKey = bs58.decode(publicKeyBase58);
    if (signature.length !== 64 || publicKey.length !== 32) return false;
    return nacl.sign.detached.verify(message, signature, publicKey);
  } catch {
    return false;
  }
}

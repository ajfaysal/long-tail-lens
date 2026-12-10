/**
 * components/Watchlist.tsx — local watchlist for analysed tokens.
 * Stored in the browser's localStorage only (key "longtail-watchlist").
 * No server storage, no account, no on-chain write. Saving requires a
 * connected wallet (gating is a product choice, not a technical need —
 * localStorage itself needs no wallet).
 *
 * Owner: Agent 3 (Solana Integration + Wallet)
 */
"use client";

import { useCallback, useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";

export const WATCHLIST_KEY = "longtail-watchlist";

export interface WatchlistItem {
  symbol: string;
  address: string;
  riskScore: number; // 0-100
  /** ISO date string of when the token was saved. */
  date: string;
}

/** Read the watchlist from localStorage. Returns [] on any error/empty. */
export function loadWatchlist(): WatchlistItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(WATCHLIST_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is WatchlistItem =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as WatchlistItem).symbol === "string" &&
        typeof (item as WatchlistItem).address === "string" &&
        typeof (item as WatchlistItem).riskScore === "number" &&
        typeof (item as WatchlistItem).date === "string",
    );
  } catch {
    return [];
  }
}

function persist(items: WatchlistItem[]): void {
  window.localStorage.setItem(WATCHLIST_KEY, JSON.stringify(items));
}

/**
 * Save (or update, by address) one analysed token.
 * Returns the updated list.
 */
export function saveToWatchlist(item: WatchlistItem): WatchlistItem[] {
  const items = loadWatchlist();
  const existingIdx = items.findIndex((i) => i.address === item.address);
  const next =
    existingIdx >= 0
      ? items.map((i, idx) => (idx === existingIdx ? item : i))
      : [...items, item];
  persist(next);
  return next;
}

/** Remove one token by address. Returns the updated list. */
export function removeFromWatchlist(address: string): WatchlistItem[] {
  const next = loadWatchlist().filter((i) => i.address !== address);
  persist(next);
  return next;
}

export interface WatchlistProps {
  /**
   * The token currently being analysed on the page (from Agent 2's
   * analysis UI). When set, a "Save to watchlist" button appears.
   * When omitted, the component just renders the saved list.
   */
  currentToken?: {
    symbol: string;
    address: string;
    riskScore: number;
  } | null;
}

export default function Watchlist({ currentToken }: WatchlistProps) {
  const { connected } = useWallet();
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setItems(loadWatchlist());
  }, []);

  const handleSave = useCallback(() => {
    if (!currentToken) return;
    if (!connected) {
      setNotice("Connect your wallet to save to the watchlist.");
      return;
    }
    const saved = saveToWatchlist({
      ...currentToken,
      date: new Date().toISOString(),
    });
    setItems(saved);
    setNotice(`Saved ${currentToken.symbol} to your watchlist.`);
  }, [currentToken, connected]);

  const handleRemove = useCallback((address: string) => {
    setItems(removeFromWatchlist(address));
  }, []);

  return (
    <section aria-label="Watchlist">
      <h2>Watchlist</h2>

      {currentToken ? (
        <button type="button" onClick={handleSave}>
          Save {currentToken.symbol} to watchlist
        </button>
      ) : null}
      {notice ? <p role="status">{notice}</p> : null}

      {items.length === 0 ? (
        <p>No tokens saved yet. Analyse a token and save it here.</p>
      ) : (
        <ul>
          {items.map((item) => (
            <li key={item.address}>
              <span>
                {item.symbol} — risk {item.riskScore}/100 — saved{" "}
                {new Date(item.date).toLocaleDateString()}
              </span>{" "}
              <button
                type="button"
                onClick={() => handleRemove(item.address)}
                aria-label={`Remove ${item.symbol} from watchlist`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

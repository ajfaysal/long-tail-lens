/**
 * components/WalletConnect.tsx — Connect / Disconnect button (Phantom).
 * Shows the truncated public key when connected. If Phantom is not
 * installed, shows a clear message with a link to phantom.app instead of
 * a dead button.
 *
 * Owner: Agent 3 (Solana Integration + Wallet)
 */
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";

const PHANTOM_DOWNLOAD_URL = "https://phantom.app/";

/** "AbC1...xYz9" style truncation. */
export function truncateAddress(address: string, chars = 4): string {
  if (address.length <= chars * 2 + 3) return address;
  return `${address.slice(0, chars)}...${address.slice(-chars)}`;
}

declare global {
  interface Window {
    solana?: { isPhantom?: boolean };
  }
}

export default function WalletConnect() {
  const { publicKey, connected, connecting, disconnect, select, connect, wallet, wallets } =
    useWallet();
  const [phantomInstalled, setPhantomInstalled] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  // select() updates state asynchronously, so connect() must wait until the
  // Phantom adapter is actually selected — otherwise it would connect the
  // previously-selected (or no) wallet.
  const pendingConnect = useRef(false);

  // Detect Phantom extension after mount (window is not available on server).
  useEffect(() => {
    setPhantomInstalled(Boolean(window?.solana?.isPhantom));
  }, []);

  useEffect(() => {
    if (!pendingConnect.current) return;
    if (!wallet || wallet.adapter.name !== "Phantom") return;
    pendingConnect.current = false;
    connect().catch((err: unknown) => {
      setError(
        err instanceof Error ? err.message : "Failed to connect wallet.",
      );
    });
  }, [wallet, connect]);

  const handleConnect = useCallback(async () => {
    setError(null);
    if (wallet?.adapter.name === "Phantom") {
      try {
        await connect();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to connect wallet.",
        );
      }
      return;
    }
    // Select Phantom first; the effect above connects once selected.
    // Use the registered adapter instance's name: it is already typed as
    // WalletName, so no string cast (and no import) is needed.
    const phantom = wallets.find((w) => w.adapter.name === "Phantom");
    if (!phantom) {
      setError("Phantom wallet adapter is not available.");
      return;
    }
    pendingConnect.current = true;
    select(phantom.adapter.name);
  }, [connect, select, wallet, wallets]);

  const handleDisconnect = useCallback(async () => {
    setError(null);
    try {
      await disconnect();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to disconnect wallet.",
      );
    }
  }, [disconnect]);

  if (connected && publicKey) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span title={publicKey.toBase58()}>
          Connected: {truncateAddress(publicKey.toBase58())}
        </span>
        <button type="button" onClick={handleDisconnect}>
          Disconnect
        </button>
      </div>
    );
  }

  // Phantom not installed — say so clearly, link to the download.
  if (phantomInstalled === false) {
    return (
      <div>
        <p>
          Phantom wallet is not installed in this browser. Install it to
          connect your wallet.
        </p>
        <a
          href={PHANTOM_DOWNLOAD_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          Get Phantom at phantom.app
        </a>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <button type="button" onClick={handleConnect} disabled={connecting}>
        {connecting ? "Connecting…" : "Connect Phantom"}
      </button>
      {error ? <p role="alert">{error}</p> : null}
    </div>
  );
}

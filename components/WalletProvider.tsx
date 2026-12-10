/**
 * components/WalletProvider.tsx — Solana wallet context for the app.
 * Phantom only, mainnet-beta cluster, autoConnect: false (user must click
 * Connect — no silent wallet connection on page load).
 *
 * Owner: Agent 3 (Solana Integration + Wallet)
 */
"use client";

import { useMemo, type ComponentType, type ReactNode } from "react";
import {
  ConnectionProvider,
  WalletProvider as AdapterWalletProvider,
  type ConnectionProviderProps,
} from "@solana/wallet-adapter-react";
import {
  WalletModalProvider,
  type WalletModalProviderProps,
} from "@solana/wallet-adapter-react-ui";
import { PhantomWalletAdapter } from "@solana/wallet-adapter-phantom";
import { DEFAULT_RPC_URL } from "@/lib/solana";

// Wallet-adapter-react-ui styles (button/modal). Required import.
import "@solana/wallet-adapter-react-ui/styles.css";

/**
 * React 18/19 type shim (type-only, no runtime effect).
 *
 * wallet-adapter-react 0.15.40 and wallet-adapter-react-ui 0.9.40 ship
 * `.d.ts` files compiled against React 19 types (@types/react ^19), so
 * their `FC<...>` components resolve to a return type that includes
 * `Promise<ReactNode>`. This app runs React 18 (@types/react 18), whose
 * JSX checking rejects those components ("'ConnectionProvider' cannot be
 * used as a JSX component"). At runtime the providers are plain function
 * components and work fine under React 18, so narrow them to React 18
 * component types with the exact same props. Revisit if the app moves to
 * React 19 — then the casts can be dropped.
 */
const ConnectionProvider18 =
  ConnectionProvider as unknown as ComponentType<ConnectionProviderProps>;
const WalletModalProvider18 =
  WalletModalProvider as unknown as ComponentType<WalletModalProviderProps>;

export default function WalletProvider({ children }: { children: ReactNode }) {
  const wallets = useMemo(() => [new PhantomWalletAdapter()], []);

  return (
    <ConnectionProvider18 endpoint={DEFAULT_RPC_URL}>
      <AdapterWalletProvider wallets={wallets} autoConnect={false}>
        <WalletModalProvider18>{children}</WalletModalProvider18>
      </AdapterWalletProvider>
    </ConnectionProvider18>
  );
}

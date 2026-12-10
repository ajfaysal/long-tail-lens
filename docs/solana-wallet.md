# Agent 3 — Solana Integration + Wallet

## Files owned by Agent 3

| File | Purpose |
| --- | --- |
| `lib/solana.ts` | Read-only Solana connection + helpers (`isValidSolanaAddress`, `getTokenAccountInfo`, `verifySignature`) |
| `lib/attestation.ts` | Off-chain memo attestation (`signMemoAttestation`, `verifyAttestationLocally`) |
| `components/WalletProvider.tsx` | Wallet-adapter providers, Phantom only, mainnet-beta, `autoConnect: false` |
| `components/WalletConnect.tsx` | Connect/Disconnect button, truncated pubkey, "Phantom not installed" message + phantom.app link |
| `components/Watchlist.tsx` | localStorage watchlist (`longtail-watchlist`), save/list/remove, wallet-gated save |
| `app/wallet-test/page.tsx` | Test harness only — not linked from the app, safe to delete before submission |

## Integration steps for Agent 2 (not yet applied — layout/page are yours)

1. **Wrap the app in the provider** — in `app/layout.tsx`, import
   `WalletProvider` from `@/components/WalletProvider` and wrap `{children}`:
   ```tsx
   import WalletProvider from "@/components/WalletProvider";
   // inside RootLayout's <body>:
   <WalletProvider>{children}</WalletProvider>
   ```
   Without this, `useWallet()` in any component throws.
2. **Replace `components/WalletSlot.tsx`** with the dynamic imports it
   already documents (ssr: false):
   ```tsx
   import dynamic from "next/dynamic";
   const WalletConnect = dynamic(() => import("@/components/WalletConnect"), { ssr: false });
   const Watchlist = dynamic(() => import("@/components/Watchlist"), { ssr: false });
   ```
   Render `<WalletConnect />` in the header area and `<Watchlist
   currentToken={...} />` under the results. Pass the analysed token:
   ```tsx
   {result?.token?.symbol && result?.token?.address && result?.riskScore != null && (
     <Watchlist currentToken={{
       symbol: result.token.symbol,
       address: result.token.address,
       riskScore: result.riskScore,
     }} />
   )}
   ```
3. **Attestation (optional)** — call `signMemoAttestation(useWallet(),
   symbol, riskScore)` from a button handler; verify with
   `verifyAttestationLocally(attestation)`. No transaction, no fee.

## Config

- RPC: `NEXT_PUBLIC_SOLANA_RPC_URL`, default
  `https://api.mainnet-beta.solana.com` (already in `.env.example`).
- Cluster: mainnet-beta everywhere. No devnet/testnet switch in the UI.
- Watchlist storage: browser `localStorage` key `longtail-watchlist`.
  No server storage, no account.

## Manual test (browser + Phantom)

1. `npm run dev`, open http://localhost:3000/wallet-test
2. Without Phantom: page shows "Phantom wallet is not installed" + link.
3. With Phantom: click "Connect Phantom", approve in the popup,
   truncated key appears, "Disconnect" works.
4. Click "Save BONK to watchlist" (requires connected wallet), reload —
   item persists; "Remove" deletes it.
5. Click "Sign memo attestation", approve in Phantom — signature shows
   and "Local verification: VALID ✓" appears. No SOL spent, no transaction
   in Phantom activity.

## Limitations

- Phantom only; no Solflare/Backpack/etc. (adapter list is one line in
  `WalletProvider.tsx` if the team wants more).
- `wallet-adapter-react` 0.15.40 / `react-ui` 0.9.40 ship `.d.ts` files
  compiled against React 19 types, while the app runs React 18. Two
  type-only shims in Agent 3's files work around this (no runtime effect):
  `WalletProvider.tsx` casts the two `FC`-typed providers to React 18
  `ComponentType`s, and `WalletConnect.tsx` selects Phantom via the
  registered adapter instance's `name` instead of a `WalletName` string
  cast (`WalletName` is not exported from `wallet-adapter-react`
  0.15.40). If the app moves to React 19, the casts can be dropped.
- `getTokenAccountInfo` reads SPL mint / token-account parsed data; it
  does not resolve token metadata (name/symbol) — that comes from
  CoinGecko in this app.
- The public mainnet-beta RPC is rate-limited; for production use set
  `NEXT_PUBLIC_SOLANA_RPC_URL` to a dedicated provider.
- Attestation is an off-chain signed message, not an on-chain record —
  it proves the signer reviewed the memo, nothing more.

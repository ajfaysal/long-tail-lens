/**
 * POST /api/analyze
 * Body: { "input": string } — a ticker, a token name, or a Solana
 * contract (mint) address.
 *
 * Success (200): AnalyzeResponse JSON.
 *  - 400: missing / empty input, or malformed JSON.
 *  - 404: no (Solana) token found for the input.
 *  - 502: CoinGecko / GeckoTerminal unavailable (network error, 5xx,
 *    or rate limit 429). The message says which.
 *
 * Never invents data: fields the upstream APIs did not return are null,
 * and the memo says so instead of guessing.
 */

import { NextResponse } from "next/server";
import {
  CoinGeckoError,
  coinPageUrl,
  geckoTerminalTokenUrl,
  getCoin,
  getOnchainToken,
  getPriceHistory,
  getTokenByContract,
  searchToken,
  type CoinMarketData,
} from "@/lib/coingecko";
import { buildMemo } from "@/lib/agent";
import { computeScore, NOT_VERIFIED } from "@/lib/scoring";
import type { AnalyzeResponse, TokenAnalysis, TokenInfo } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Base58, no 0/O/I/l — Solana mint addresses are 32-44 chars. */
const SOLANA_ADDRESS_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

function err(message: string, status: number) {
  return NextResponse.json({ error: message } satisfies AnalyzeResponse, { status });
}

/** Map an upstream failure to the API's error contract. */
function upstreamError(e: unknown): ReturnType<typeof err> {
  if (e instanceof CoinGeckoError) {
    if (e.status === 404) {
      return err("Token not found on CoinGecko.", 404);
    }
    return err(
      `Upstream data source unavailable: ${e.message} (HTTP ${e.status || "network"}). Please try again shortly.`,
      502,
    );
  }
  return err(
    `Upstream data source unavailable: ${e instanceof Error ? e.message : "unknown error"}. Please try again shortly.`,
    502,
  );
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return err("Request body must be valid JSON with an \"input\" string.", 400);
  }
  const input = typeof (body as { input?: unknown })?.input === "string"
    ? ((body as { input: string }).input ?? "").trim()
    : "";
  if (!input) {
    return err("Provide a token ticker (e.g. BONK) or a Solana mint address.", 400);
  }

  try {
    let coin: CoinMarketData;
    let address: string | null = null;

    if (SOLANA_ADDRESS_RE.test(input)) {
      /* --- Contract address path --- */
      try {
        coin = await getTokenByContract(input);
      } catch (e) {
        if (e instanceof CoinGeckoError && e.status === 404) {
          return err(
            `No token found on Solana for contract address ${input}. Check the address and try again.`,
            404,
          );
        }
        throw e;
      }
      address = coin.platforms.solana ?? input;
    } else {
      /* --- Ticker / name path --- */
      const candidates = await searchToken(input);
      if (candidates.length === 0) {
        return err(
          `No token found matching "${input}". Check the ticker or name and try again.`,
          404,
        );
      }
      // Exact ticker matches first, then by market-cap rank.
      const ordered = [...candidates].sort((a, b) => {
        const aExact = a.symbol.toLowerCase() === input.toLowerCase() ? 0 : 1;
        const bExact = b.symbol.toLowerCase() === input.toLowerCase() ? 0 : 1;
        if (aExact !== bExact) return aExact - bExact;
        return (a.marketCapRank ?? 999_999) - (b.marketCapRank ?? 999_999);
      });

      let resolved: CoinMarketData | null = null;
      let lastError: unknown = null;
      for (const candidate of ordered.slice(0, 5)) {
        try {
          const c = await getCoin(candidate.id);
          // Accept Solana tokens, plus SOL itself (native asset, id "solana").
          if (c.platforms.solana || c.id === "solana") {
            resolved = c;
            break;
          }
        } catch (e) {
          lastError = e;
          // 404 for one candidate: try the next. Anything else: keep going
          // too, and fail at the end if nothing resolved.
          continue;
        }
      }
      if (!resolved) {
        if (lastError instanceof CoinGeckoError && lastError.status !== 404) {
          throw lastError;
        }
        return err(
          `No Solana token found matching "${input}". Tokens with that name exist on other chains, but none were found on Solana.`,
          404,
        );
      }
      coin = resolved;
      // Native SOL has no `platforms.solana` entry; use the wrapped-SOL
      // mint for the on-chain (GeckoTerminal) lookup.
      address =
        coin.platforms.solana ??
        (coin.id === "solana"
          ? "So11111111111111111111111111111111111111112"
          : null);
    }

    /* --- Market data (already fetched with the coin) --- */
    const md = coin.marketData;

    /* --- 7d history: prefer market_data, fall back to market_chart --- */
    let change7d = md.priceChange7dPct;
    if (change7d === null) {
      try {
        const history = await getPriceHistory(coin.id, 7);
        change7d = history.changePct;
      } catch {
        change7d = null; // non-fatal: reported as unknown
      }
    }

    /* --- On-chain pools / liquidity (non-fatal if it fails) --- */
    let liquidityUsd: number | null = null;
    let onchainVolume24h: number | null = null;
    let pools: TokenAnalysis["pools"] = [];
    let onchainName: string | null = null;
    if (address) {
      try {
        const onchain = await getOnchainToken(address);
        liquidityUsd = onchain.totalReserveUsd;
        onchainVolume24h = onchain.volume24hUsd;
        onchainName = onchain.name;
        pools = onchain.pools.map((p) => ({
          name: p.name,
          dex: p.dex,
          liquidityUsd: p.liquidityUsd,
          priceUsd: p.priceUsd,
          url: p.url,
        }));
      } catch {
        // GeckoTerminal down / token has no pools: liquidity stays unknown.
      }
    }

    const token: TokenInfo = {
      id: coin.id || null,
      symbol: coin.symbol || null,
      name: coin.name || onchainName,
      address,
      platform: address ? "solana" : null,
    };

    const analysis: TokenAnalysis = {
      token,
      priceUsd: md.currentPriceUsd,
      priceChange24h: md.priceChange24hPct,
      priceChange7d: change7d,
      marketCap: md.marketCapUsd,
      volume24h: md.totalVolumeUsd ?? onchainVolume24h,
      liquidityUsd,
      pools,
      safetyScore: null,
      riskScore: null,
      redFlags: [],
      memo: null,
      sources: [],
      mintAuthority: NOT_VERIFIED,
      freezeAuthority: NOT_VERIFIED,
      analyzedAt: new Date().toISOString(),
    };

    const { safetyScore, riskScore, redFlags } = computeScore({
      priceUsd: analysis.priceUsd,
      priceChange24h: analysis.priceChange24h,
      priceChange7d: analysis.priceChange7d,
      marketCap: analysis.marketCap,
      volume24h: analysis.volume24h,
      liquidityUsd: analysis.liquidityUsd,
      poolCount: pools.length,
      mintAuthorityKnown: false,
      freezeAuthorityKnown: false,
    });
    analysis.safetyScore = safetyScore;
    analysis.riskScore = riskScore;
    analysis.redFlags = redFlags;

    analysis.sources = [
      { label: "CoinGecko", url: coinPageUrl(coin.id) },
      ...(address
        ? [{ label: "GeckoTerminal", url: geckoTerminalTokenUrl(address) }]
        : []),
    ];
    analysis.memo = buildMemo(analysis);

    const response: AnalyzeResponse = {
      token: analysis.token,
      priceUsd: analysis.priceUsd,
      priceChange24h: analysis.priceChange24h,
      priceChange7d: analysis.priceChange7d,
      marketCap: analysis.marketCap,
      volume24h: analysis.volume24h,
      liquidityUsd: analysis.liquidityUsd,
      pools: analysis.pools,
      riskScore: analysis.riskScore,
      safetyScore: analysis.safetyScore,
      redFlags: analysis.redFlags.map((f) => f.message),
      memo: analysis.memo,
      sources: analysis.sources,
      mintAuthority: analysis.mintAuthority,
      freezeAuthority: analysis.freezeAuthority,
      analyzedAt: analysis.analyzedAt,
    };
    return NextResponse.json(response, { status: 200 });
  } catch (e) {
    return upstreamError(e);
  }
}

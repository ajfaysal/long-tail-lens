/**
 * buildMemo — plain-English analyst memo, 5-8 sentences.
 *
 * Hard rule: every figure in the memo is copied from the analysis data
 * and cited to its source URL. Nothing is invented, estimated or
 * rounded into existence. When a figure is missing, the memo says it
 * is unknown instead of guessing.
 *
 * The memo is returned as plain text (sentences separated by blank
 * lines); the frontend renders it with whitespace-pre-line.
 */

import type { TokenAnalysis } from "./types";

function fmtUsd(value: number | null): string | null {
  if (value === null) return null;
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(2)}K`;
  if (value >= 1) return `$${value.toFixed(2)}`;
  return `$${value.toFixed(6)}`;
}

function fmtPrice(value: number | null): string | null {
  if (value === null) return null;
  if (value >= 1) return `$${value.toLocaleString("en-US", { maximumFractionDigits: 4 })}`;
  return `$${value.toFixed(6)}`;
}

function sourceUrl(a: TokenAnalysis, label: string): string {
  const hit = a.sources.find((s) => s.label === label);
  return hit?.url ?? "";
}

export function buildMemo(a: TokenAnalysis): string {
  const name = a.token.name ?? a.token.symbol ?? "This token";
  const symbol = a.token.symbol ? `$${a.token.symbol.toUpperCase()}` : name;
  const cg = sourceUrl(a, "CoinGecko");
  const gt = sourceUrl(a, "GeckoTerminal");
  const sentences: string[] = [];

  /* 1 — identity + price. */
  const price = fmtPrice(a.priceUsd);
  if (price) {
    sentences.push(
      `${name} (${symbol}) is trading at ${price} at the time of this analysis. (Source: ${cg})`,
    );
  } else {
    sentences.push(
      `${name} (${symbol}) was found, but no current price was returned by the data sources, so no price can be quoted here. (Source: ${cg})`,
    );
  }

  /* 2 — market size / activity. */
  const mcap = fmtUsd(a.marketCap);
  const vol = fmtUsd(a.volume24h);
  if (mcap && vol) {
    sentences.push(
      `It has a market cap of ${mcap} with ${vol} traded in the last 24 hours. (Source: ${cg})`,
    );
  } else if (mcap) {
    sentences.push(
      `It has a market cap of ${mcap}, but 24h trading volume was not reported, so activity cannot be judged from volume. (Source: ${cg})`,
    );
  } else if (vol) {
    sentences.push(
      `It traded ${vol} in the last 24 hours, but market cap was not reported, so its size cannot be judged. (Source: ${cg})`,
    );
  } else {
    sentences.push(
      `Neither market cap nor 24h volume was reported, so the token's size and trading activity are unknown. (Source: ${cg})`,
    );
  }

  /* 3 — momentum. */
  if (a.priceChange24h !== null && a.priceChange7d !== null) {
    sentences.push(
      `The price moved ${a.priceChange24h.toFixed(2)}% in the last 24h and ${a.priceChange7d.toFixed(2)}% over the last 7 days. (Source: ${cg})`,
    );
  } else if (a.priceChange24h !== null) {
    sentences.push(
      `The price moved ${a.priceChange24h.toFixed(2)}% in the last 24h; the 7-day move was not reported. (Source: ${cg})`,
    );
  } else {
    sentences.push(
      `No recent price-change data was reported, so momentum cannot be assessed. (Source: ${cg})`,
    );
  }

  /* 4 — liquidity / pools. */
  const liq = fmtUsd(a.liquidityUsd);
  if (liq && a.pools.length > 0) {
    const top = a.pools[0];
    const topDesc = top.dex
      ? `${top.name ?? "top pool"} on ${top.dex}`
      : (top.name ?? "the largest pool");
    sentences.push(
      `On-chain liquidity totals about ${liq} (token-level reserve reported by GeckoTerminal); the largest pool listed is ${topDesc}. (Source: ${gt})`,
    );
  } else if (liq) {
    sentences.push(
      `On-chain liquidity totals about ${liq}, but no individual pool breakdown was returned. (Source: ${gt})`,
    );
  } else {
    sentences.push(
      `No on-chain liquidity data was returned, so it is unknown how easily this token can be bought or sold. (Source: ${gt})`,
    );
  }

  /* 5 — score. */
  if (a.safetyScore !== null && a.riskScore !== null) {
    const verdict =
      a.safetyScore >= 75
        ? "relatively few warning signs in the available data"
        : a.safetyScore >= 50
          ? "some caution warranted"
          : a.safetyScore >= 25
            ? "multiple warning signs"
            : "severe warning signs";
    sentences.push(
      `The safety score is ${a.safetyScore}/100 (risk score ${a.riskScore}/100), meaning ${verdict}. The score is computed only from the figures above.`,
    );
  } else {
    sentences.push(
      `No safety score could be computed because too little data was returned — an unknown token is not the same as a safe one.`,
    );
  }

  /* 6 — top flag, if any. */
  const topFlag = a.redFlags.find((f) => f.severity === "high") ??
    a.redFlags.find((f) => f.severity === "medium");
  if (topFlag) {
    sentences.push(`Main concern: ${topFlag.message}`);
  } else if (a.redFlags.some((f) => f.severity === "unknown")) {
    sentences.push(
      `No high or medium risks were measured, but several facts are unverified — notably mint and freeze authority, which the available data sources do not report.`,
    );
  } else {
    sentences.push(`No high or medium risks were found in the available data.`);
  }

  /* 7 — closing / not advice. */
  sentences.push(
    `This is an automated summary of public market data, not financial advice — verify the figures at the sources linked below before acting on them.`,
  );

  return sentences.join("\n\n");
}

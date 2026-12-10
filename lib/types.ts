/**
 * Shared types for the /api/analyze contract.
 *
 * Two layers:
 *  - `TokenAnalysis` — the full internal analysis (Agent 1 / backend).
 *    `safetyScore` follows the task spec: 0-100, 100 = safest.
 *  - `AnalyzeResponse` — the JSON the API route returns. The frontend
 *    gauge was already built as "0 = safer, 100 = riskier", so the
 *    response carries `riskScore = 100 - safetyScore` AND `safetyScore`,
 *    both documented, so neither side has to guess.
 *
 * Every field is optional/nullable by design: the UI must never invent
 * data, so missing values render as "—" / "unknown".
 */

export interface PoolInfo {
  name?: string | null;
  dex?: string | null;
  liquidityUsd?: number | null;
  priceUsd?: number | null;
  url?: string | null;
}

export interface SourceLink {
  label?: string | null;
  url?: string | null;
}

/** Frontend alias for SourceLink (same shape). */
export type SourceInfo = SourceLink;

export interface TokenInfo {
  id?: string | null;
  symbol?: string | null;
  name?: string | null;
  address?: string | null;
  platform?: string | null;
}

export type RiskSeverity = "high" | "medium" | "low" | "unknown";

export interface RiskFlag {
  severity: RiskSeverity;
  message: string;
  detail?: string | null;
}

/**
 * Full internal analysis. All figures come from live CoinGecko /
 * GeckoTerminal responses — never invented. `null` means "not returned
 * by the data source".
 */
export interface TokenAnalysis {
  token: TokenInfo;
  priceUsd: number | null;
  priceChange24h: number | null;
  priceChange7d: number | null;
  marketCap: number | null;
  volume24h: number | null;
  /** Summed USD reserves of the top GeckoTerminal pools, or null. */
  liquidityUsd: number | null;
  pools: PoolInfo[];
  /** 0-100, 100 = safest. Null when there is no usable data to score. */
  safetyScore: number | null;
  /** 0-100, higher = riskier. Always `100 - safetyScore` when scored. */
  riskScore: number | null;
  redFlags: RiskFlag[];
  memo: string | null;
  sources: SourceLink[];
  /**
   * Mint / freeze authority. CoinGecko and GeckoTerminal do not return
   * these, so this is "not verified via available data" unless a source
   * actually provides them. Never inferred.
   */
  mintAuthority: string | null;
  freezeAuthority: string | null;
  analyzedAt: string;
}

/**
 * What POST /api/analyze returns. Mirrors TokenAnalysis but with
 * `redFlags` flattened to plain strings for the frontend, which renders
 * them as a list.
 */
export interface AnalyzeResponse {
  token?: TokenInfo | null;
  priceUsd?: number | null;
  priceChange24h?: number | null;
  priceChange7d?: number | null;
  marketCap?: number | null;
  volume24h?: number | null;
  liquidityUsd?: number | null;
  pools?: PoolInfo[] | null;
  /** 0-100, higher = riskier (frontend gauge convention). */
  riskScore?: number | null;
  /** 0-100, 100 = safest. `riskScore = 100 - safetyScore`. */
  safetyScore?: number | null;
  redFlags?: string[] | null;
  memo?: string | null;
  sources?: SourceInfo[] | null;
  mintAuthority?: string | null;
  freezeAuthority?: string | null;
  analyzedAt?: string | null;
  error?: string | null;
}

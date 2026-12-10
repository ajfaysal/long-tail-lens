/**
 * GET /api/health — liveness check. No secrets, no upstream calls.
 * Reports only whether a CoinGecko API key is configured (boolean),
 * never the key itself.
 */
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "long-tail-lens",
    timestamp: new Date().toISOString(),
    coingecko: {
      apiKeyConfigured: Boolean(process.env.COINGECKO_API_KEY),
      mode: process.env.COINGECKO_API_KEY ? "key" : "public",
    },
  });
}

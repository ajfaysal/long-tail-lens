"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import TokenCard from "@/components/TokenCard";
import RiskGauge from "@/components/RiskGauge";
import RedFlags from "@/components/RedFlags";
import MemoCard from "@/components/MemoCard";
import PoolsTable from "@/components/PoolsTable";
import SourcesList from "@/components/SourcesList";
import WalletSlot from "@/components/WalletSlot";
import type { AnalyzeResponse } from "@/lib/types";

type Status = "idle" | "loading" | "error" | "success";

const EXAMPLES = ["BONK", "WIF", "JUP"];

function LoadingSkeleton() {
  return (
    <div aria-label="Loading analysis" className="space-y-4">
      <div className="h-44 animate-pulse rounded-2xl bg-ink-800/60" />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="h-64 animate-pulse rounded-2xl bg-ink-800/60" />
        <div className="h-64 animate-pulse rounded-2xl bg-ink-800/60 lg:col-span-2" />
      </div>
      <div className="h-40 animate-pulse rounded-2xl bg-ink-800/60" />
      <p className="text-center text-sm text-slate-400">
        Analyzing token… fetching live market data.
      </p>
    </div>
  );
}

export default function Home() {
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);

  async function analyze(value: string) {
    const query = value.trim();
    if (!query) {
      setStatus("error");
      setError("Enter a token ticker (e.g. BONK) or a Solana mint address.");
      return;
    }
    setStatus("loading");
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: query }),
      });
      let data: AnalyzeResponse | null = null;
      try {
        data = (await res.json()) as AnalyzeResponse;
      } catch {
        data = null;
      }
      if (!res.ok) {
        setStatus("error");
        setError(
          data?.error ||
            `Analysis failed (HTTP ${res.status}). The API may be unavailable — please try again.`,
        );
        return;
      }
      if (!data || (!data.token && data.priceUsd == null && !data.memo)) {
        setStatus("error");
        setError(
          "Token not found. Check the ticker or Solana address and try again — no data was returned for this input.",
        );
        return;
      }
      setResult(data);
      setStatus("success");
    } catch {
      setStatus("error");
      setError(
        "Could not reach the analysis API. Check your connection and that the app server is running, then try again.",
      );
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void analyze(input);
  }

  return (
    <div className="space-y-6">
      {/* Intro */}
      <section className="max-w-3xl">
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Due diligence for Solana&apos;s long tail
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400 sm:text-base">
          Paste a ticker or Solana mint address. The agent pulls live market
          data, checks liquidity and warning signs, and writes a plain-English
          memo — so you can size up a low-cap token before you ape in.
        </p>
      </section>

      {/* Search */}
      <section aria-label="Token search">
        <form
          onSubmit={onSubmit}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <label htmlFor="token-input" className="sr-only">
            Token ticker or Solana address
          </label>
          <input
            id="token-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ticker (e.g. BONK) or Solana mint address…"
            autoComplete="off"
            spellCheck={false}
            disabled={status === "loading"}
            className="h-12 flex-1 rounded-xl border border-ink-600 bg-ink-900 px-4 font-mono text-sm text-white placeholder:text-slate-500 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="h-12 rounded-xl bg-accent px-6 text-sm font-bold text-ink-950 transition hover:bg-accent-dim hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "loading" ? "Analyzing…" : "Analyze"}
          </button>
        </form>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <span>Try:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => {
                setInput(ex);
                void analyze(ex);
              }}
              disabled={status === "loading"}
              className="rounded-full border border-ink-600 bg-ink-800 px-3 py-1 font-mono font-medium text-slate-200 transition hover:border-accent hover:text-accent disabled:opacity-60"
            >
              {ex}
            </button>
          ))}
        </div>
      </section>

      {/* Error state */}
      {status === "error" && error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-4"
        >
          <p className="text-sm font-semibold text-red-300">
            Analysis unavailable
          </p>
          <p className="mt-1 text-sm leading-relaxed text-red-100/90">
            {error}
          </p>
          <p className="mt-2 text-xs text-red-200/70">
            No prices or scores are shown here — nothing is guessed when the
            data is missing.
          </p>
        </div>
      )}

      {/* Loading state */}
      {status === "loading" && <LoadingSkeleton />}

      {/* Results */}
      {status === "success" && result && (
        <div className="space-y-4">
          <TokenCard data={result} />
          <div className="grid gap-4 lg:grid-cols-3">
            <RiskGauge score={result.riskScore} />
            <div className="lg:col-span-2">
              <RedFlags flags={result.redFlags} />
            </div>
          </div>
          <MemoCard memo={result.memo} />
          <PoolsTable pools={result.pools} />
          <SourcesList sources={result.sources} />
        </div>
      )}

      {/* Wallet / watchlist slot (Agent 3) */}
      <WalletSlot
        currentToken={
          result?.token?.symbol && result?.token?.address
            ? {
                symbol: result.token.symbol,
                address: result.token.address,
                riskScore:
                  typeof result.riskScore === "number"
                    ? result.riskScore
                    : 0,
              }
            : null
        }
      />

      {/* Empty state hint */}
      {status === "idle" && (
        <p className="rounded-2xl border border-dashed border-ink-600 bg-ink-900/40 px-5 py-6 text-center text-sm text-slate-500">
          Results will appear here after you analyze a token.
        </p>
      )}
    </div>
  );
}

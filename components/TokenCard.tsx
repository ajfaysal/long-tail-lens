import type { AnalyzeResponse } from "@/lib/types";
import { fmtPct, fmtPrice, fmtText, fmtUsd, shortAddress } from "@/lib/format";

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "up" | "down" | "neutral";
}) {
  const color =
    tone === "up"
      ? "text-accent"
      : tone === "down"
        ? "text-red-400"
        : "text-white";
  return (
    <div className="rounded-xl border border-ink-700/60 bg-ink-900 px-4 py-3">
      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
        {label}
      </p>
      <p className={`mt-1 truncate font-mono text-base font-semibold sm:text-lg ${color}`} title={value}>
        {value}
      </p>
    </div>
  );
}

export default function TokenCard({ data }: { data: AnalyzeResponse }) {
  const token = data.token ?? {};
  const change = data.priceChange24h;
  const changeTone =
    change === null || change === undefined
      ? "neutral"
      : change > 0
        ? "up"
        : change < 0
          ? "down"
          : "neutral";

  return (
    <section
      aria-label="Token overview"
      className="rounded-2xl border border-ink-700/60 bg-ink-800/60 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            aria-hidden
            className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-accent to-solana font-mono text-xl font-bold text-ink-950"
          >
            {(token.symbol ?? "?").slice(0, 1).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white sm:text-2xl">
              {fmtText(token.name)}{" "}
              <span className="font-mono text-base font-semibold text-accent sm:text-lg">
                {token.symbol ? `$${token.symbol.toUpperCase()}` : ""}
              </span>
            </h2>
            <p className="mt-0.5 font-mono text-xs text-slate-400">
              {token.address ? shortAddress(token.address) : "address unknown"}
              {token.platform ? ` · ${token.platform}` : ""}
              {token.id ? ` · ${token.id}` : ""}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-mono text-2xl font-bold text-white sm:text-3xl">
            {fmtPrice(data.priceUsd)}
          </p>
          <p
            className={`font-mono text-sm font-semibold ${
              changeTone === "up"
                ? "text-accent"
                : changeTone === "down"
                  ? "text-red-400"
                  : "text-slate-400"
            }`}
          >
            {fmtPct(change)} / 24h
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Market cap" value={fmtUsd(data.marketCap)} />
        <Stat label="24h volume" value={fmtUsd(data.volume24h)} />
        <Stat label="Total liquidity" value={fmtUsd(data.liquidityUsd)} />
        <Stat
          label="24h change"
          value={fmtPct(change)}
          tone={changeTone}
        />
      </div>
    </section>
  );
}

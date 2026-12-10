import type { SourceInfo } from "@/lib/types";

export default function SourcesList({
  sources,
}: {
  sources: SourceInfo[] | null | undefined;
}) {
  const list = (sources ?? []).filter((s) => s && (s.label || s.url));
  return (
    <section
      aria-label="Sources"
      className="rounded-2xl border border-ink-700/60 bg-ink-800/60 p-5 sm:p-6"
    >
      <h3 className="text-xs font-medium uppercase tracking-wider text-slate-400">
        Sources
      </h3>
      {list.length === 0 ? (
        <p className="mt-3 text-sm text-slate-400">
          No sources were returned for this analysis.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {list.map((source, i) => (
            <li key={i} className="text-sm">
              {source.url ? (
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent underline-offset-2 hover:underline"
                >
                  {source.label || source.url}
                </a>
              ) : (
                <span className="text-slate-300">{source.label}</span>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-xs text-slate-500">
        Market data via CoinGecko. Verify key figures at the source before
        acting on them.
      </p>
    </section>
  );
}

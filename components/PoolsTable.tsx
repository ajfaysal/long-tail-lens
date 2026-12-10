import type { PoolInfo } from "@/lib/types";
import { fmtPrice, fmtText, fmtUsd } from "@/lib/format";

export default function PoolsTable({
  pools,
}: {
  pools: PoolInfo[] | null | undefined;
}) {
  const list = (pools ?? []).filter(Boolean);
  return (
    <section
      aria-label="Liquidity pools"
      className="rounded-2xl border border-ink-700/60 bg-ink-800/60 p-5 sm:p-6"
    >
      <h3 className="text-xs font-medium uppercase tracking-wider text-slate-400">
        Liquidity pools
      </h3>
      {list.length === 0 ? (
        <p className="mt-3 rounded-xl border border-ink-700/60 bg-ink-900 px-4 py-3 text-sm text-slate-400">
          No pool data was returned for this token.
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-xl border border-ink-700/60">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-ink-700/60 bg-ink-900 text-xs uppercase tracking-wider text-slate-400">
                <th scope="col" className="px-4 py-3 font-medium">Pool</th>
                <th scope="col" className="px-4 py-3 font-medium">DEX</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Liquidity</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Price</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Link</th>
              </tr>
            </thead>
            <tbody>
              {list.map((pool, i) => (
                <tr
                  key={i}
                  className="border-b border-ink-700/40 last:border-0 hover:bg-ink-900/60"
                >
                  <td className="px-4 py-3 font-medium text-white">
                    {fmtText(pool.name)}
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {fmtText(pool.dex)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-slate-200">
                    {fmtUsd(pool.liquidityUsd)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-slate-200">
                    {fmtPrice(pool.priceUsd)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {pool.url ? (
                      <a
                        href={pool.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent underline-offset-2 hover:underline"
                      >
                        View ↗
                      </a>
                    ) : (
                      <span className="text-slate-500">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

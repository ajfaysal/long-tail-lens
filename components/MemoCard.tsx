export default function MemoCard({
  memo,
}: {
  memo: string | null | undefined;
}) {
  return (
    <section
      aria-label="Analyst memo"
      className="rounded-2xl border border-ink-700/60 bg-ink-800/60 p-5 sm:p-6"
    >
      <h3 className="text-xs font-medium uppercase tracking-wider text-slate-400">
        Analyst memo
      </h3>
      {memo && memo.trim() !== "" ? (
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-200">
          {memo}
        </p>
      ) : (
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          No memo was returned for this token.
        </p>
      )}
      <p className="mt-4 border-t border-ink-700/60 pt-3 text-[11px] leading-relaxed text-slate-500">
        This memo is an automated summary of public market data, not
        financial advice. Always verify before trading.
      </p>
    </section>
  );
}

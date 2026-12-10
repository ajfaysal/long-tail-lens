export default function RedFlags({
  flags,
}: {
  flags: string[] | null | undefined;
}) {
  const list = (flags ?? []).filter((f) => f && f.trim() !== "");
  return (
    <section
      aria-label="Red flags"
      className="rounded-2xl border border-ink-700/60 bg-ink-800/60 p-5 sm:p-6"
    >
      <h3 className="text-xs font-medium uppercase tracking-wider text-slate-400">
        Red flags
      </h3>
      {list.length === 0 ? (
        <p className="mt-3 rounded-xl border border-ink-700/60 bg-ink-900 px-4 py-3 text-sm text-slate-400">
          No red flags reported for this token — or none were returned by the
          analysis. Absence of flags is not proof of safety.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {list.map((flag, i) => (
            <li
              key={i}
              className="flex items-start gap-2.5 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm leading-relaxed text-red-100"
            >
              <span aria-hidden className="mt-0.5 shrink-0 text-red-400">
                ⚠
              </span>
              <span>{flag}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

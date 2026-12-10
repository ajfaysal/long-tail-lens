function riskLabel(score: number | null | undefined): {
  label: string;
  color: string;
  blurb: string;
} {
  if (score === null || score === undefined || Number.isNaN(score)) {
    return {
      label: "Unknown",
      color: "#64748b",
      blurb: "No risk score was returned for this token.",
    };
  }
  if (score < 25)
    return {
      label: "Low risk",
      color: "#14f195",
      blurb: "Few warning signs in the data available.",
    };
  if (score < 50)
    return {
      label: "Moderate risk",
      color: "#facc15",
      blurb: "Some caution warranted — check the red flags.",
    };
  if (score < 75)
    return {
      label: "High risk",
      color: "#fb923c",
      blurb: "Multiple warning signs. Trade with care.",
    };
  return {
    label: "Extreme risk",
    color: "#f87171",
    blurb: "Severe warning signs. Strong caution advised.",
  };
}

export default function RiskGauge({
  score,
}: {
  score: number | null | undefined;
}) {
  const { label, color, blurb } = riskLabel(score);
  const pct = score === null || score === undefined ? 0 : Math.max(0, Math.min(100, score));
  const r = 52;
  const circumference = 2 * Math.PI * r;
  const dash = (pct / 100) * circumference;

  return (
    <section
      aria-label="Risk score"
      className="flex flex-col items-center rounded-2xl border border-ink-700/60 bg-ink-800/60 p-5 text-center sm:p-6"
    >
      <h3 className="text-xs font-medium uppercase tracking-wider text-slate-400">
        Risk score
      </h3>
      <div className="relative mt-3 h-36 w-36">
        <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
          <circle cx="64" cy="64" r={r} fill="none" stroke="#1a2742" strokeWidth="10" />
          <circle
            cx="64"
            cy="64"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circumference}`}
            strokeDashoffset={0}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-mono text-3xl font-bold text-white">
            {score === null || score === undefined ? "—" : Math.round(score)}
          </span>
          <span className="text-xs text-slate-400">/ 100</span>
        </div>
      </div>
      <p className="mt-2 text-base font-bold" style={{ color }}>
        {label}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-slate-400">{blurb}</p>
      <div className="mt-4 flex w-full justify-between text-[10px] font-medium text-slate-500">
        <span>0 · Safer</span>
        <span>100 · Riskier</span>
      </div>
    </section>
  );
}

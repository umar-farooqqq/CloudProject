const StatCard = ({ label, value, hint }) => (
  <div className="rounded-2xl border border-border bg-white/80 p-5 shadow-lift">
    <p className="text-xs uppercase tracking-[0.25em] text-moss/70">{label}</p>
    <p className="mt-3 text-2xl font-semibold text-ink">{value}</p>
    {hint ? <p className="mt-2 text-sm text-ink/60">{hint}</p> : null}
  </div>
);

export default StatCard;

export default function StatCard({ label, value, hint }) {
  return (
    <div className="bg-white border border-ink/10 rounded-sm p-5">
      <p className="text-xs uppercase tracking-wide text-slate font-medium">{label}</p>
      <p className="font-display text-3xl text-ink mt-2 tabular">{value}</p>
      {hint && <p className="text-xs text-slate mt-1">{hint}</p>}
    </div>
  );
}

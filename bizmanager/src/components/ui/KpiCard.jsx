export default function KpiCard({ label, value, sub, up }) {
  return (
    <div className="kpi-card">
      <p className="text-[11px] text-gray-400 uppercase tracking-widest mb-1.5">{label}</p>
      <p className="text-2xl font-semibold text-gray-900 tracking-tight font-mono">{value}</p>
      {sub && (
        <p className={`text-[11px] mt-1 ${up ? 'text-brand-400' : 'text-danger-400'}`}>
          {sub}
        </p>
      )}
    </div>
  )
}

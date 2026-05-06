import MpesaFeed from '../features/payments/MpesaFeed'
import useStore   from '../store/useStore'
import { formatKES } from '../utils/format'

export default function Payments() {
  const payments = useStore((s) => s.payments)
  const unmatched = payments.filter((p) => !p.matched)
  const matched   = payments.filter((p) =>  p.matched)
  const total     = payments.reduce((s, p) => s + p.amount, 0)

  return (
    <div className="flex flex-col gap-4 p-5 min-h-screen bg-gray-50">
      <h1 className="text-base font-semibold text-gray-900 tracking-tight">M-Pesa payments</h1>

      <div className="grid grid-cols-3 gap-3">
        <div className="kpi-card">
          <p className="text-[11px] text-gray-400 uppercase tracking-widest mb-1">Total received</p>
          <p className="text-xl font-semibold font-mono text-gray-900">{formatKES(total)}</p>
        </div>
        <div className="kpi-card">
          <p className="text-[11px] text-gray-400 uppercase tracking-widest mb-1">Matched</p>
          <p className="text-xl font-semibold font-mono text-brand-400">{matched.length}</p>
        </div>
        <div className="kpi-card">
          <p className="text-[11px] text-gray-400 uppercase tracking-widest mb-1">Unmatched</p>
          <p className="text-xl font-semibold font-mono text-danger-400">{unmatched.length}</p>
        </div>
      </div>

      <MpesaFeed />
    </div>
  )
}

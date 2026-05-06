import useStore from '../../store/useStore'
import { formatKES } from '../../utils/format'

export default function MpesaFeed() {
  const payments = useStore((s) => s.payments)

  return (
    <div className="card">
      <p className="card-title">M-Pesa feed</p>
      <div className="flex flex-col divide-y divide-gray-50">
        {payments.map((p) => (
          <div key={p.id} className="flex justify-between items-center py-2">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-mono text-gray-800">{p.phone}</span>
                <span className={p.matched ? 'badge-matched' : 'badge-unmatched'}>
                  {p.matched ? '✔ matched' : '⚠ unmatched'}
                </span>
              </div>
              <p className="text-[10px] text-gray-400 mt-0.5">{p.time} today</p>
            </div>
            <span className="text-sm font-mono font-medium text-brand-400">
              {formatKES(p.amount)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

import useStore from '../../store/useStore'
import { stockColour } from '../../utils/format'

export default function LowStockAlerts() {
  const inventory = useStore((s) => s.inventory)

  const alerts = inventory
    .filter((i) => i.qty / i.maxQty <= 0.3)
    .sort((a, b) => a.qty / a.maxQty - b.qty / b.maxQty)

  return (
    <div className="card">
      <p className="card-title">Low stock alerts</p>
      <div className="flex flex-col divide-y divide-gray-50">
        {alerts.map((item) => {
          const pct = item.qty / item.maxQty
          const colour = stockColour(item.qty, item.maxQty)
          return (
            <div key={item.id} className="flex items-center gap-3 py-2">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-800 truncate">{item.name}</p>
                <p className="text-[10px] text-gray-400 font-mono">{item.sku}</p>
              </div>
              {/* Stock bar */}
              <div className="w-20 h-1 bg-gray-100 rounded-full overflow-hidden flex-shrink-0">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${Math.round(pct * 100)}%`, background: colour.bar }}
                />
              </div>
              <p className={`text-[11px] font-mono font-medium w-12 text-right ${colour.text}`}>
                {item.qty} left
              </p>
            </div>
          )
        })}
        {alerts.length === 0 && (
          <p className="text-xs text-gray-400 py-4 text-center">All items well stocked ✓</p>
        )}
      </div>
    </div>
  )
}

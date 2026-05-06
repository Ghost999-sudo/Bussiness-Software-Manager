import KpiCard      from '../components/ui/KpiCard'
import SalesChart   from '../components/charts/SalesChart'
import MpesaFeed    from '../features/payments/MpesaFeed'
import AIChat       from '../features/ai/AIChat'
import LowStockAlerts from '../features/inventory/LowStockAlerts'
import useStore     from '../store/useStore'
import { formatKES, todayLabel } from '../utils/format'

export default function Dashboard() {
  const kpis = useStore((s) => s.kpis)

  return (
    <div className="flex flex-col gap-4 p-5 min-h-screen bg-gray-50">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-base font-semibold text-gray-900 tracking-tight">Dashboard</h1>
        <span className="text-[11px] font-mono text-gray-400 bg-white border border-gray-100 rounded-lg px-3 py-1.5">
          {todayLabel()}
        </span>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-3">
        <KpiCard
          label="Revenue (MTD)"
          value={formatKES(kpis.revenue, true)}
          sub={`+${kpis.revenueChange}% vs last month`}
          up
        />
        <KpiCard
          label="Net Profit"
          value={formatKES(kpis.profit, true)}
          sub={`+${kpis.profitMargin}% margin`}
          up
        />
        <KpiCard
          label="Sales Today"
          value={kpis.salesToday}
          sub={`${kpis.salesChange > 0 ? '+' : ''}${kpis.salesChange} vs yesterday`}
          up={kpis.salesChange >= 0}
        />
        <KpiCard
          label="M-Pesa In"
          value={formatKES(kpis.mpesaIn, true)}
          sub={`${kpis.mpesaTxns} txns today`}
          up
        />
      </div>

      {/* Chart + M-Pesa Feed */}
      <div className="grid grid-cols-[1fr_300px] gap-4">
        <SalesChart />
        <MpesaFeed />
      </div>

      {/* AI Chat + Low Stock */}
      <div className="grid grid-cols-2 gap-4">
        <AIChat />
        <LowStockAlerts />
      </div>
    </div>
  )
}

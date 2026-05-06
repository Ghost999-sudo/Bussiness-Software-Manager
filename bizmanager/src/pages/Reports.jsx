import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts'
import useStore    from '../store/useStore'
import { formatKES } from '../utils/format'

const profitData = [
  { month: 'Jan', revenue: 620000, profit: 148000 },
  { month: 'Feb', revenue: 710000, profit: 171000 },
  { month: 'Mar', revenue: 680000, profit: 163000 },
  { month: 'Apr', revenue: 790000, profit: 196000 },
  { month: 'May', revenue: 847000, profit: 214000 },
]

export default function Reports() {
  const inventory = useStore((s) => s.inventory)
  const totalGMV  = profitData.reduce((s, d) => s + d.revenue, 0)
  const totalProfit = profitData.reduce((s, d) => s + d.profit, 0)
  const avgMargin = Math.round((totalProfit / totalGMV) * 100)

  return (
    <div className="flex flex-col gap-4 p-5 min-h-screen bg-gray-50">
      <h1 className="text-base font-semibold text-gray-900 tracking-tight">Reports</h1>

      <div className="grid grid-cols-3 gap-3">
        <div className="kpi-card">
          <p className="text-[11px] text-gray-400 uppercase tracking-widest mb-1">Total revenue (YTD)</p>
          <p className="text-xl font-semibold font-mono text-gray-900">{formatKES(totalGMV, true)}</p>
        </div>
        <div className="kpi-card">
          <p className="text-[11px] text-gray-400 uppercase tracking-widest mb-1">Total profit (YTD)</p>
          <p className="text-xl font-semibold font-mono text-brand-400">{formatKES(totalProfit, true)}</p>
        </div>
        <div className="kpi-card">
          <p className="text-[11px] text-gray-400 uppercase tracking-widest mb-1">Avg profit margin</p>
          <p className="text-xl font-semibold font-mono text-gray-900">{avgMargin}%</p>
        </div>
      </div>

      <div className="card">
        <p className="card-title">Revenue vs profit — 2026</p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={profitData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000}K`} />
            <Tooltip formatter={(v) => formatKES(v)} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="revenue" fill="#9FE1CB" radius={[4, 4, 0, 0]} name="Revenue" />
            <Bar dataKey="profit"  fill="#1D9E75" radius={[4, 4, 0, 0]} name="Profit"  />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <div className="flex justify-between items-center mb-3">
          <p className="card-title mb-0">Product margins</p>
          <button
            onClick={() => {
              const csv = [
                'Product,SKU,Selling,Buying,Margin%',
                ...inventory.map((i) => {
                  const m = Math.round(((i.price - i.buyPrice) / i.price) * 100)
                  return `${i.name},${i.sku},${i.price},${i.buyPrice},${m}`
                }),
              ].join('\n')
              const blob = new Blob([csv], { type: 'text/csv' })
              const url  = URL.createObjectURL(blob)
              const a    = document.createElement('a')
              a.href = url; a.download = 'margins.csv'; a.click()
            }}
            className="btn-ghost text-xs"
          >
            Export CSV
          </button>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-[11px] text-gray-400 uppercase tracking-wider border-b border-gray-100">
              {['Product', 'Selling', 'Buying', 'Margin'].map((h) => (
                <th key={h} className="text-left px-3 py-2 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {inventory.map((i) => {
              const margin = Math.round(((i.price - i.buyPrice) / i.price) * 100)
              return (
                <tr key={i.id} className="hover:bg-gray-50">
                  <td className="px-3 py-2 text-gray-800">{i.name}</td>
                  <td className="px-3 py-2 font-mono text-xs">{formatKES(i.price)}</td>
                  <td className="px-3 py-2 font-mono text-xs text-gray-500">{formatKES(i.buyPrice)}</td>
                  <td className="px-3 py-2">
                    <span className={`text-xs font-medium ${margin >= 20 ? 'text-brand-400' : 'text-warn-400'}`}>
                      {margin}%
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

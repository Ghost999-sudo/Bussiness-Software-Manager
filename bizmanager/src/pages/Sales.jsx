import { startTransition, useEffect, useState } from 'react'
import useStore from '../store/useStore'
import { formatKES } from '../utils/format'
import { useOfflineSync } from '../hooks/useOfflineSync'
import api from '../services/api'

function RecordSaleModal({ onClose }) {
  const inventory = useStore((s) => s.inventory)
  const addSale   = useStore((s) => s.addSale)
  const isOnline  = useStore((s) => s.isOnline)
  const { saveOfflineSale } = useOfflineSync()

  const [productId, setProductId] = useState('')
  const [qty,       setQty]       = useState(1)
  const [method,    setMethod]    = useState('Cash')

  const product = inventory.find((i) => i.id === Number(productId))
  const total   = product ? product.price * qty : 0

  const submit = async () => {
    if (!product) return
    const sale = {
      productId: Number(productId),
      product: product.name,
      qty,
      total,
      method,
    }

    if (isOnline) {
      try {
        const { data } = await api.post('/sales', sale)
        addSale(data.sale ?? sale)
        onClose()
        return
      } catch {
        saveOfflineSale(sale)
      }
    } else {
      saveOfflineSale(sale)
    }

    addSale(sale)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-80 shadow-xl">
        <h2 className="text-sm font-semibold mb-4 text-gray-900">Record sale</h2>
        <div className="flex flex-col gap-3">
          <div>
            <label className="text-[11px] text-gray-400 mb-1 block">Product</label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-brand-400"
            >
              <option value="">Select product…</option>
              {inventory.map((i) => (
                <option key={i.id} value={i.id}>{i.name} — {formatKES(i.price)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11px] text-gray-400 mb-1 block">Quantity</label>
            <input
              type="number" min={1} value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-brand-400"
            />
          </div>
          <div>
            <label className="text-[11px] text-gray-400 mb-1 block">Payment method</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-brand-400"
            >
              <option>Cash</option>
              <option>M-Pesa</option>
              <option>Card</option>
            </select>
          </div>
          {product && (
            <div className="bg-brand-50 rounded-xl px-4 py-3">
              <p className="text-[11px] text-brand-600">Total</p>
              <p className="text-lg font-semibold font-mono text-brand-800">{formatKES(total)}</p>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button onClick={submit} className="btn-primary" disabled={!product}>Record sale</button>
        </div>
      </div>
    </div>
  )
}

export default function Sales() {
  const sales = useStore((s) => s.sales)
  const setSales = useStore((s) => s.setSales)
  const [showModal, setShowModal] = useState(false)
  const [loadState, setLoadState] = useState('loading')

  const totalToday = sales.reduce((sum, s) => sum + s.total, 0)
  const topMethod = sales.reduce((counts, sale) => {
    counts[sale.method] = (counts[sale.method] || 0) + 1
    return counts
  }, {})
  const topMethodLabel =
    Object.entries(topMethod).sort(([, a], [, b]) => b - a)[0]?.[0] || 'No sales'

  useEffect(() => {
    let cancelled = false

    const loadSales = async () => {
      try {
        const { data } = await api.get('/sales')
        if (cancelled) return

        startTransition(() => {
          setSales(data)
        })
        setLoadState('ready')
      } catch {
        if (!cancelled) {
          setLoadState('fallback')
        }
      }
    }

    loadSales()

    return () => {
      cancelled = true
    }
  }, [setSales])

  return (
    <div className="flex flex-col gap-4 p-5 min-h-screen bg-gray-50">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-base font-semibold text-gray-900 tracking-tight">Sales</h1>
          <p className="text-xs text-gray-400 mt-1">
            {loadState === 'loading' && 'Loading the latest sales from the API...'}
            {loadState === 'ready' && 'Connected to the backend sales API.'}
            {loadState === 'fallback' && 'Backend unavailable, showing local sales data.'}
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary text-sm">
          + Record sale
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="kpi-card">
          <p className="text-[11px] text-gray-400 uppercase tracking-widest mb-1">Txns today</p>
          <p className="text-2xl font-semibold font-mono text-gray-900">{sales.length}</p>
        </div>
        <div className="kpi-card">
          <p className="text-[11px] text-gray-400 uppercase tracking-widest mb-1">Revenue today</p>
          <p className="text-2xl font-semibold font-mono text-gray-900">{formatKES(totalToday, true)}</p>
        </div>
        <div className="kpi-card">
          <p className="text-[11px] text-gray-400 uppercase tracking-widest mb-1">Top method</p>
          <p className="text-2xl font-semibold font-mono text-gray-900">{topMethodLabel}</p>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 text-[11px] text-gray-400 uppercase tracking-wider">
              {['Time', 'Product', 'Qty', 'Total', 'Method'].map((h) => (
                <th key={h} className="text-left px-4 py-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {sales.map((s) => (
              <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-mono text-[11px] text-gray-400">{s.time}</td>
                <td className="px-4 py-3 text-gray-800">{s.product}</td>
                <td className="px-4 py-3 font-mono text-xs text-gray-600">{s.qty}</td>
                <td className="px-4 py-3 font-mono text-xs font-medium text-gray-900">{formatKES(s.total)}</td>
                <td className="px-4 py-3">
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded ${
                    s.method === 'M-Pesa' ? 'bg-brand-50 text-brand-600' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {s.method}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && <RecordSaleModal onClose={() => setShowModal(false)} />}
    </div>
  )
}

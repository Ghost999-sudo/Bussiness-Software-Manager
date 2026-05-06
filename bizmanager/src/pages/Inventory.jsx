import { useState } from 'react'
import useStore from '../store/useStore'
import { formatKES, stockColour } from '../utils/format'

function AddItemModal({ onClose }) {
  const addItem = useStore((s) => s.addInventoryItem)
  const [form, setForm] = useState({ name: '', sku: '', qty: '', maxQty: '', price: '', buyPrice: '', supplier: '' })

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = () => {
    if (!form.name || !form.sku) return
    addItem({
      ...form,
      qty:      Number(form.qty),
      maxQty:   Number(form.maxQty),
      price:    Number(form.price),
      buyPrice: Number(form.buyPrice),
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-96 shadow-xl">
        <h2 className="text-sm font-semibold mb-4 text-gray-900">Add product</h2>
        <div className="flex flex-col gap-3">
          {[
            ['name',      'Product name',   'text'],
            ['sku',       'SKU',            'text'],
            ['qty',       'Current qty',    'number'],
            ['maxQty',    'Max qty',        'number'],
            ['price',     'Selling price',  'number'],
            ['buyPrice',  'Buying price',   'number'],
            ['supplier',  'Supplier',       'text'],
          ].map(([key, label, type]) => (
            <div key={key}>
              <label className="text-[11px] text-gray-400 mb-1 block">{label}</label>
              <input
                name={key}
                type={type}
                value={form[key]}
                onChange={handle}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-brand-400"
              />
            </div>
          ))}
        </div>
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button onClick={submit} className="btn-primary">Add product</button>
        </div>
      </div>
    </div>
  )
}

export default function Inventory() {
  const inventory = useStore((s) => s.inventory)
  const [showModal, setShowModal] = useState(false)
  const [search, setSearch]       = useState('')

  const filtered = inventory.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.sku.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="flex flex-col gap-4 p-5 min-h-screen bg-gray-50">
      <div className="flex justify-between items-center">
        <h1 className="text-base font-semibold text-gray-900 tracking-tight">Inventory</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary text-sm">
          + Add product
        </button>
      </div>

      <input
        type="text"
        placeholder="Search by name or SKU…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-brand-400 bg-white"
      />

      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 text-[11px] text-gray-400 uppercase tracking-wider">
              {['Product', 'SKU', 'Stock', 'Selling', 'Buying', 'Margin', 'Supplier'].map((h) => (
                <th key={h} className="text-left px-4 py-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map((item) => {
              const colour  = stockColour(item.qty, item.maxQty)
              const margin  = Math.round(((item.price - item.buyPrice) / item.price) * 100)
              return (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-800">{item.name}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-gray-400">{item.sku}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.round((item.qty / item.maxQty) * 100)}%`,
                            background: colour.bar,
                          }}
                        />
                      </div>
                      <span className={`text-xs font-mono ${colour.text}`}>{item.qty}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{formatKES(item.price)}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{formatKES(item.buyPrice)}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs font-medium text-brand-400">{margin}%</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">{item.supplier}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {showModal && <AddItemModal onClose={() => setShowModal(false)} />}
    </div>
  )
}

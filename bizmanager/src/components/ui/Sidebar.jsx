import useStore from '../../store/useStore'

const NAV = [
  { id: 'dashboard', label: 'Dashboard'  },
  { id: 'inventory', label: 'Inventory'  },
  { id: 'sales',     label: 'Sales'      },
  { id: 'payments',  label: 'M-Pesa'     },
  { id: 'reports',   label: 'Reports'    },
  { id: 'settings',  label: 'Settings'   },
]

export default function Sidebar() {
  const activePage  = useStore((s) => s.activePage)
  const setPage     = useStore((s) => s.setActivePage)
  const isOnline    = useStore((s) => s.isOnline)

  return (
    <aside className="w-[200px] bg-white border-r border-gray-100 flex flex-col min-h-screen">
      {/* Brand */}
      <div className="px-4 py-5 border-b border-gray-100">
        <p className="text-sm font-semibold text-gray-900 tracking-tight">BizManager</p>
        <p className="text-[11px] text-gray-400 mt-0.5">Nairobi, KE</p>
      </div>

      {/* Nav links */}
      <nav className="flex-1 py-2">
        {NAV.map((item) => (
          <button
            key={item.id}
            onClick={() => setPage(item.id)}
            className={`nav-item w-full text-left ${activePage === item.id ? 'active' : ''}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                activePage === item.id ? 'bg-brand-400' : 'bg-gray-300'
              }`}
            />
            {item.label}
          </button>
        ))}
      </nav>

      {/* Sync status */}
      <div className="px-4 py-3 border-t border-gray-100">
        <p className="text-[10px] text-gray-400 mb-1">Sync status</p>
        <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
          <span
            className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-brand-400' : 'bg-danger-400'}`}
          />
          {isOnline ? 'Online' : 'Offline'}
        </div>
      </div>
    </aside>
  )
}

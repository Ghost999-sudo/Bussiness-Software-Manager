import { useEffect } from 'react'
import Sidebar   from './components/ui/Sidebar'
import Dashboard from './pages/Dashboard'
import Inventory from './pages/Inventory'
import Sales     from './pages/Sales'
import Payments  from './pages/Payments'
import Reports   from './pages/Reports'
import Settings  from './pages/Settings'
import useStore  from './store/useStore'
import { useOfflineSync } from './hooks/useOfflineSync'

const PAGES = {
  dashboard: Dashboard,
  inventory: Inventory,
  sales:     Sales,
  payments:  Payments,
  reports:   Reports,
  settings:  Settings,
}

export default function App() {
  const activePage = useStore((s) => s.activePage)
  const setOnline  = useStore((s) => s.setOnline)

  // Boot offline sync listener
  useOfflineSync()

  // Keep isOnline in sync
  useEffect(() => {
    const on  = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online',  on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online',  on)
      window.removeEventListener('offline', off)
    }
  }, [setOnline])

  const Page = PAGES[activePage] || Dashboard

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <Page />
      </main>
    </div>
  )
}

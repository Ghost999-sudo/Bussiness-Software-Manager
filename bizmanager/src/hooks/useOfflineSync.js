import { useEffect, useCallback } from 'react'
import useStore from '../store/useStore'
import api from '../services/api'

const OFFLINE_SALES_KEY = 'biz_offline_sales'

/**
 * useOfflineSync — stores sales locally when offline,
 * syncs them to the backend when the connection is restored.
 */
export function useOfflineSync() {
  const setOnline = useStore((s) => s.setOnline)

  const syncData = useCallback(async () => {
    setOnline(true)
    try {
      const raw = localStorage.getItem(OFFLINE_SALES_KEY)
      if (!raw) return
      const offlineSales = JSON.parse(raw)
      if (!offlineSales?.length) return

      await api.post('/sales/sync', { sales: offlineSales })
      localStorage.removeItem(OFFLINE_SALES_KEY)
      console.info('[OfflineSync] Synced', offlineSales.length, 'offline sale(s).')
    } catch (err) {
      console.warn('[OfflineSync] Sync failed, will retry on next reconnect.', err)
    }
  }, [setOnline])

  useEffect(() => {
    const handleOnline  = () => syncData()
    const handleOffline = () => setOnline(false)

    window.addEventListener('online',  handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online',  handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [syncData, setOnline])

  /**
   * Save a sale locally if offline.
   * Call this whenever you record a sale while navigator.onLine is false.
   */
  const saveOfflineSale = useCallback((sale) => {
    const existing = JSON.parse(localStorage.getItem(OFFLINE_SALES_KEY) || '[]')
    existing.push({ ...sale, savedAt: new Date().toISOString() })
    localStorage.setItem(OFFLINE_SALES_KEY, JSON.stringify(existing))
  }, [])

  return { saveOfflineSale }
}

import { useCallback, useEffect, useState } from 'react'
import { api } from '../api/client'
import { TRADES_DEFAULT } from '../agent/constants'

export function useTrades() {
  const [trades, setTrades] = useState<string[]>(TRADES_DEFAULT)
  const [loading, setLoading] = useState(true)

  const reload = useCallback(async () => {
    setLoading(true)
    try {
      const t = await api.trades()
      if (Array.isArray(t) && t.length) setTrades(t)
    } catch {
      /* keep TRADES_DEFAULT */
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  return { trades, loading, reload }
}
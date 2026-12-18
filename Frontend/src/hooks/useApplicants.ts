import { useCallback, useEffect, useState } from 'react'
import { api, type Applicant } from '../api/client'

export function useApplicants() {
  const [list, setList] = useState<Applicant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const rows = await api.applicants()
      setList(Array.isArray(rows) ? rows : [])
    } catch (e) {
      setList([])
      setError(e instanceof Error ? e.message : 'Failed to load')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  return { list, loading, error, reload }
}
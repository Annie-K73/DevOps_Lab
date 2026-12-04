import { useEffect, useState } from 'react'
import { api } from '../api.js'

async function fetchDashboard () {
  const [tasks, plants, gardens, logs] = await Promise.all([
    api('/api/care-tasks?status=pending'),
    api('/api/plants'),
    api('/api/gardens'),
    api('/api/care-logs')
  ])
  return { tasks, plants, gardens, logs }
}

// Pending tasks and care history, plus the done / later / skip actions
function useDashboard () {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    fetchDashboard()
      .then(setData)
      .catch(err => setError(err.message))
  }, [])

  // action: 'complete', 'snooze' or 'skip'
  async function actOnTask (taskId, action) {
    setBusy(true) // the disabled buttons prevent a double action
    setError('')
    try {
      const body = action === 'snooze' ? { hours: 24 } : undefined
      await api(`/api/care-tasks/${taskId}/${action}`, { method: 'POST', body })
    } catch (err) {
      setError(err.message)
    }
    // Reload in every case: the server also plans the next task
    try {
      setData(await fetchDashboard())
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return { data, error, busy, actOnTask }
}

export default useDashboard

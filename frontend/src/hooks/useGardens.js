import { useEffect, useState } from 'react'
import { api } from '../api.js'

// All the garden data logic (load, create, update, delete) in one place
function useGardens () {
  const [gardens, setGardens] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/api/gardens')
      .then(setGardens)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  // Errors are left to the caller, so the form can show them
  async function createGarden (data) {
    const garden = await api('/api/gardens', { method: 'POST', body: data })
    setGardens(prev => [...prev, garden])
  }

  async function updateGarden (id, data) {
    const garden = await api(`/api/gardens/${id}`, { method: 'PUT', body: data })
    setGardens(prev => prev.map(g => (g.id === id ? garden : g)))
  }

  async function deleteGarden (id) {
    setError('')
    try {
      await api(`/api/gardens/${id}`, { method: 'DELETE' })
      setGardens(prev => prev.filter(g => g.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  return { gardens, loading, error, createGarden, updateGarden, deleteGarden }
}

export default useGardens

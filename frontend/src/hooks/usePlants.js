import { useEffect, useState } from 'react'
import { api } from '../api.js'

// A garden and its plants: load, add, archive and delete
function usePlants (gardenId) {
  const [garden, setGarden] = useState(null)
  const [plants, setPlants] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const id = encodeURIComponent(gardenId)
    Promise.all([api(`/api/gardens/${id}`), api(`/api/plants?gardenId=${id}`)])
      .then(([garden, plants]) => {
        setGarden(garden)
        setPlants(plants)
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [gardenId])

  // Errors are left to the caller, so the form can show them
  async function addPlant (data) {
    // The grid is not shown yet: each new plant takes the next free column
    const gridX = Math.max(0, ...plants.map(p => p.gridX)) + 1
    const plant = await api('/api/plants', { method: 'POST', body: { ...data, gardenId, gridX, gridY: 1 } })
    setPlants(prev => [...prev, plant])
  }

  async function toggleArchive (plant) {
    setError('')
    try {
      const status = plant.status === 'active' ? 'archived' : 'active'
      const updated = await api(`/api/plants/${plant.id}`, { method: 'PUT', body: { status } })
      setPlants(prev => prev.map(p => (p.id === plant.id ? updated : p)))
    } catch (err) {
      setError(err.message)
    }
  }

  async function deletePlant (id) {
    setError('')
    try {
      await api(`/api/plants/${id}`, { method: 'DELETE' })
      setPlants(prev => prev.filter(p => p.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  return { garden, plants, loading, error, addPlant, toggleArchive, deletePlant }
}

export default usePlants

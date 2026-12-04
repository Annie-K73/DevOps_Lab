import { useEffect, useState } from 'react'
import { api } from '../api.js'
import GardenForm from '../components/GardenForm.jsx'

const TYPE_LABELS = { outdoor: 'Extérieur', indoor: 'Intérieur' }

function GardensPage () {
  const [gardens, setGardens] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/api/gardens')
      .then(setGardens)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  function handleCreated (garden) {
    setGardens(prev => [...prev, garden])
  }

  async function handleDelete (garden) {
    if (!window.confirm(`Supprimer le jardin « ${garden.name} » et toutes ses plantes ?`)) return
    setError('')
    try {
      await api(`/api/gardens/${garden.id}`, { method: 'DELETE' })
      setGardens(prev => prev.filter(g => g.id !== garden.id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <h1>Mes jardins</h1>
      <GardenForm onCreated={handleCreated} />
      {error && <p className='error'>{error}</p>}
      {loading && <p>Chargement...</p>}
      {!loading && !error && gardens.length === 0 && <p>Aucun jardin pour le moment.</p>}
      <ul className='list'>
        {gardens.map(garden => (
          <li key={garden.id}>
            <span>
              <strong>{garden.name}</strong> · {TYPE_LABELS[garden.type]}
              {garden.city && ` · ${garden.city}`}
            </span>
            <button onClick={() => handleDelete(garden)}>Supprimer</button>
          </li>
        ))}
      </ul>
    </>
  )
}

export default GardensPage

import { useState } from 'react'
import { api } from '../api.js'

// Controlled form: creates a garden, then calls onCreated(garden)
function GardenForm ({ onCreated }) {
  const [name, setName] = useState('')
  const [type, setType] = useState('outdoor')
  const [city, setCity] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit (e) {
    e.preventDefault()
    setError('')
    setSending(true) // the disabled button prevents a double creation
    try {
      const garden = await api('/api/gardens', { method: 'POST', body: { name, type, city } })
      setName('')
      setCity('')
      onCreated(garden)
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input placeholder='Nom du jardin' value={name} onChange={e => setName(e.target.value)} required />
      <select aria-label='Type' value={type} onChange={e => setType(e.target.value)}>
        <option value='outdoor'>Extérieur</option>
        <option value='indoor'>Intérieur</option>
      </select>
      <input placeholder='Ville (facultatif)' value={city} onChange={e => setCity(e.target.value)} />
      <button type='submit' disabled={sending}>Ajouter</button>
      {error && <p className='error'>{error}</p>}
    </form>
  )
}

export default GardenForm

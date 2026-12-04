import { useState } from 'react'
import PropTypes from 'prop-types'

// Controlled form used to create a garden, or to edit one when `garden` is given
function GardenForm ({ garden, onSubmit, onCancel }) {
  const [name, setName] = useState(garden?.name ?? '')
  const [type, setType] = useState(garden?.type ?? 'outdoor')
  const [city, setCity] = useState(garden?.city ?? '')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit (e) {
    e.preventDefault()
    setError('')
    setSending(true) // the disabled button prevents a double submit
    try {
      await onSubmit({ name, type, city })
      if (!garden) {
        setName('')
        setCity('')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        placeholder='Nom du jardin' value={name} onChange={e => setName(e.target.value)}
        required pattern='.*\S.*' title='Le nom ne peut pas être vide'
      />
      <select aria-label='Type' value={type} onChange={e => setType(e.target.value)}>
        <option value='outdoor'>Extérieur</option>
        <option value='indoor'>Intérieur</option>
      </select>
      <input placeholder='Ville (facultatif)' value={city} onChange={e => setCity(e.target.value)} />
      <button type='submit' disabled={sending}>{garden ? 'Enregistrer' : 'Ajouter'}</button>
      {onCancel && <button type='button' onClick={onCancel}>Annuler</button>}
      {error && <p className='error'>{error}</p>}
    </form>
  )
}

GardenForm.propTypes = {
  garden: PropTypes.shape({
    name: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    city: PropTypes.string
  }),
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func
}

export default GardenForm

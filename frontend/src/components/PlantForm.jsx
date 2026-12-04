import { useState } from 'react'
import PropTypes from 'prop-types'
import SpeciesSearch from './SpeciesSearch.jsx'

const today = () => new Date().toLocaleDateString('sv-SE') // YYYY-MM-DD, local time

// Adds a plant, from the database (species) or by hand
function PlantForm ({ onSubmit }) {
  const [species, setSpecies] = useState(null)
  const [nickname, setNickname] = useState('')
  const [plantedAt, setPlantedAt] = useState(today)
  const [isPotted, setIsPotted] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  function selectSpecies (selected) {
    setSpecies(selected)
    if (!nickname) setNickname(selected.commonName)
  }

  async function handleSubmit (e) {
    e.preventDefault()
    setError('')
    setSending(true)
    try {
      await onSubmit({ speciesId: species?.plantId, nickname, plantedAt, isPotted })
      setSpecies(null)
      setNickname('')
      setIsPotted(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {species
        ? (
          <p className='full'>
            Espèce : <strong>{species.commonName}</strong> <em>({species.botanicalName})</em>{' '}
            <button type='button' onClick={() => setSpecies(null)}>Changer</button>
          </p>
          )
        : <SpeciesSearch onSelect={selectSpecies} />}
      <input
        placeholder='Surnom de la plante' value={nickname} onChange={e => setNickname(e.target.value)}
        required pattern='.*\S.*' title='Le surnom ne peut pas être vide'
      />
      <label>
        Plantée le <input type='date' value={plantedAt} onChange={e => setPlantedAt(e.target.value)} required />
      </label>
      <label>
        <input type='checkbox' checked={isPotted} onChange={e => setIsPotted(e.target.checked)} /> En pot
      </label>
      <button type='submit' disabled={sending}>Ajouter la plante</button>
      {!species && <p className='full muted'>Sans espèce choisie, la plante sera arrosée tous les 3 jours.</p>}
      {error && <p className='error'>{error}</p>}
    </form>
  )
}

PlantForm.propTypes = {
  onSubmit: PropTypes.func.isRequired
}

export default PlantForm

import { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { api } from '../api.js'

// Search field on the plant database, with suggestions while typing
function SpeciesSearch ({ onSelect }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState({ search: '', list: [], error: '' })
  const search = query.trim()

  useEffect(() => {
    if (search.length < 2) return
    let outdated = false
    // Wait for a short pause in typing before calling the server
    const timer = setTimeout(() => {
      api(`/api/species/search?limit=8&q=${encodeURIComponent(search)}`)
        .then(res => { if (!outdated) setResults({ search, list: res.data, error: '' }) })
        .catch(err => { if (!outdated) setResults({ search, list: [], error: err.message }) })
    }, 300)
    return () => {
      outdated = true
      clearTimeout(timer)
    }
  }, [search])

  const upToDate = search.length >= 2 && results.search === search

  return (
    <div className='search'>
      <input
        placeholder='Chercher une espèce en anglais (ex : tomato)'
        value={query}
        onChange={e => setQuery(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') e.preventDefault() }}
      />
      {upToDate && results.error && <p className='error'>{results.error}</p>}
      {upToDate && !results.error && results.list.length === 0 && <p>Aucune espèce trouvée.</p>}
      {upToDate && (
        <ul className='suggestions'>
          {results.list.map(species => (
            <li key={species.plantId}>
              <button type='button' onClick={() => { onSelect(species); setQuery('') }}>
                {species.commonName} <em>({species.botanicalName})</em>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

SpeciesSearch.propTypes = {
  onSelect: PropTypes.func.isRequired
}

export default SpeciesSearch

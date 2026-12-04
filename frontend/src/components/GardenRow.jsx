import { useState } from 'react'
import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import GardenForm from './GardenForm.jsx'

const TYPE_LABELS = { outdoor: 'Extérieur', indoor: 'Intérieur' }

function GardenRow ({ garden, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false)

  async function handleUpdate (data) {
    await onUpdate(garden.id, data)
    setEditing(false)
  }

  function handleDelete () {
    if (window.confirm(`Supprimer le jardin « ${garden.name} » et toutes ses plantes ?`)) {
      onDelete(garden.id)
    }
  }

  if (editing) {
    return (
      <li>
        <GardenForm garden={garden} onSubmit={handleUpdate} onCancel={() => setEditing(false)} />
      </li>
    )
  }

  return (
    <li>
      <span>
        <strong><Link to={`/gardens/${garden.id}`}>{garden.name}</Link></strong> · {TYPE_LABELS[garden.type]}
        {garden.city && ` · ${garden.city}`}
      </span>
      <span className='actions'>
        <button onClick={() => setEditing(true)}>Modifier</button>
        <button onClick={handleDelete}>Supprimer</button>
      </span>
    </li>
  )
}

GardenRow.propTypes = {
  garden: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    type: PropTypes.oneOf(['indoor', 'outdoor']).isRequired,
    city: PropTypes.string
  }).isRequired,
  onUpdate: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired
}

export default GardenRow

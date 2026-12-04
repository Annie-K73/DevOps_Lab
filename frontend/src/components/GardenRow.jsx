import PropTypes from 'prop-types'

const TYPE_LABELS = { outdoor: 'Extérieur', indoor: 'Intérieur' }

function GardenRow ({ garden, onDelete }) {
  function handleClick () {
    if (window.confirm(`Supprimer le jardin « ${garden.name} » et toutes ses plantes ?`)) {
      onDelete(garden.id)
    }
  }

  return (
    <li>
      <span>
        <strong>{garden.name}</strong> · {TYPE_LABELS[garden.type]}
        {garden.city && ` · ${garden.city}`}
      </span>
      <button onClick={handleClick}>Supprimer</button>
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
  onDelete: PropTypes.func.isRequired
}

export default GardenRow

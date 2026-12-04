import PropTypes from 'prop-types'
import { formatDay } from '../utils/dates.js'

function PlantRow ({ plant, onToggleArchive, onDelete }) {
  const archived = plant.status === 'archived'
  const every = plant.species?.waterEveryDays ?? 3

  function handleDelete () {
    if (window.confirm(`Supprimer la plante « ${plant.nickname} » et son historique ?`)) {
      onDelete(plant.id)
    }
  }

  return (
    <li className={archived ? 'muted' : undefined}>
      <span>
        <strong>{plant.nickname}</strong>
        {plant.species && ` · ${plant.species.commonName}`}
        {' · '}{plant.isPotted ? 'en pot' : 'en pleine terre'}
        {' · '}plantée le {formatDay(plant.plantedAt)}
        {' · '}{archived ? 'archivée' : `arrosage tous les ${every} j`}
      </span>
      <span className='actions'>
        <button onClick={() => onToggleArchive(plant)}>{archived ? 'Réactiver' : 'Archiver'}</button>
        <button onClick={handleDelete}>Supprimer</button>
      </span>
    </li>
  )
}

PlantRow.propTypes = {
  plant: PropTypes.shape({
    id: PropTypes.number.isRequired,
    nickname: PropTypes.string.isRequired,
    plantedAt: PropTypes.string.isRequired,
    isPotted: PropTypes.bool,
    status: PropTypes.oneOf(['active', 'archived']).isRequired,
    species: PropTypes.shape({
      commonName: PropTypes.string.isRequired,
      waterEveryDays: PropTypes.number
    })
  }).isRequired,
  onToggleArchive: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired
}

export default PlantRow

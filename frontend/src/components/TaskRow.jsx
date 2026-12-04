import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'
import { formatDate } from '../utils/dates.js'
import { TASK_LABELS } from '../utils/care.js'

// A care task. Without onAction (upcoming tasks), no buttons are shown.
function TaskRow ({ task, plant, gardenName, busy, onAction }) {
  return (
    <li>
      <span>
        <strong>{TASK_LABELS[task.type]} {plant.nickname}</strong>
        {' · '}<Link to={`/gardens/${plant.gardenId}`}>{gardenName}</Link>
        {' · '}prévu le {formatDate(task.dueAt)}
      </span>
      {onAction && (
        <span className='actions'>
          <button disabled={busy} onClick={() => onAction(task.id, 'complete')}>Fait</button>
          <button disabled={busy} onClick={() => onAction(task.id, 'snooze')}>Plus tard (+1 j)</button>
          <button disabled={busy} onClick={() => onAction(task.id, 'skip')}>Sauter</button>
        </span>
      )}
    </li>
  )
}

TaskRow.propTypes = {
  task: PropTypes.shape({
    id: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    dueAt: PropTypes.string.isRequired
  }).isRequired,
  plant: PropTypes.shape({
    nickname: PropTypes.string.isRequired,
    gardenId: PropTypes.string.isRequired
  }).isRequired,
  gardenName: PropTypes.string,
  busy: PropTypes.bool,
  onAction: PropTypes.func
}

export default TaskRow

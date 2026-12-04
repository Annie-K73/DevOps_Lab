import { Link } from 'react-router-dom'
import useDashboard from '../hooks/useDashboard.js'
import TaskRow from '../components/TaskRow.jsx'
import { LOG_LABELS, splitTasks } from '../utils/care.js'
import { formatDate } from '../utils/dates.js'

const HISTORY_SIZE = 20
const UPCOMING_SIZE = 10

function DashboardPage () {
  const { data, error, busy, actOnTask } = useDashboard()

  if (!data) {
    return error ? <p className='error'>{error}</p> : <p>Chargement...</p>
  }

  const plants = new Map(data.plants.map(p => [p.id, p]))
  const gardenNames = new Map(data.gardens.map(g => [g.id, g.name]))
  // Archived plants need no care any more
  const tasks = splitTasks(data.tasks.filter(t => plants.get(t.plantId)?.status === 'active'))

  function renderTasks (list, withActions) {
    return (
      <ul className='list'>
        {list.map(task => {
          const plant = plants.get(task.plantId)
          return (
            <TaskRow
              key={task.id} task={task} plant={plant} gardenName={gardenNames.get(plant.gardenId)}
              busy={busy} onAction={withActions ? actOnTask : undefined}
            />
          )
        })}
      </ul>
    )
  }

  return (
    <>
      <h1>Tableau de bord</h1>
      {error && <p className='error'>{error}</p>}
      {data.plants.length === 0 && (
        <p>Aucune plante pour le moment. <Link to='/gardens'>Ajoutez-en dans un jardin.</Link></p>
      )}

      {tasks.late.length > 0 && (
        <section aria-label='En retard'>
          <h2>En retard</h2>
          {renderTasks(tasks.late, true)}
        </section>
      )}

      <section aria-label="Aujourd'hui">
        <h2>Aujourd&apos;hui</h2>
        {tasks.today.length === 0 ? <p>Rien à faire aujourd&apos;hui.</p> : renderTasks(tasks.today, true)}
      </section>

      {tasks.upcoming.length > 0 && (
        <section aria-label='À venir'>
          <h2>À venir</h2>
          {renderTasks(tasks.upcoming.slice(0, UPCOMING_SIZE), false)}
        </section>
      )}

      <section aria-label='Historique'>
        <h2>Historique</h2>
        {data.logs.length === 0 && <p>Aucun soin enregistré.</p>}
        <ul className='list'>
          {data.logs.slice(0, HISTORY_SIZE).map(log => (
            <li key={log.id}>
              <span>
                {formatDate(log.date)} · {LOG_LABELS[log.action] ?? 'Observation'} · {plants.get(log.plantId)?.nickname}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

export default DashboardPage

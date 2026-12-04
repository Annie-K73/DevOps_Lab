// French labels of the care actions known by the backend
export const TASK_LABELS = {
  water: 'Arroser',
  feed: 'Nourrir',
  cut: 'Tailler',
  repot: 'Rempoter',
  treat: 'Traiter',
  pick: 'Récolter'
}

export const LOG_LABELS = {
  water: 'Arrosage',
  feed: 'Engrais',
  cut: 'Taille',
  repot: 'Rempotage',
  treat: 'Traitement',
  pick: 'Récolte'
}

// Splits the pending tasks into late, due today and upcoming (local time)
export function splitTasks (tasks, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  return {
    late: tasks.filter(t => new Date(t.dueAt) < today),
    today: tasks.filter(t => new Date(t.dueAt) >= today && new Date(t.dueAt) < tomorrow),
    upcoming: tasks.filter(t => new Date(t.dueAt) >= tomorrow)
  }
}

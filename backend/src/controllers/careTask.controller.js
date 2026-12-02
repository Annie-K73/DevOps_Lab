import mongoose from 'mongoose'
import CareTask from '../models/careTask.model.js'
import CareLog from '../models/careLogs.model.js'
import { myPlantIds } from '../utils/ownership.js'
import { addDays, nextTask } from '../utils/carePlan.js'

async function findMyPendingTask (req, res) {
  const task = mongoose.isValidObjectId(req.params.id) && await CareTask.findOne({
    _id: req.params.id,
    plantId: { $in: await myPlantIds(req.user) }
  })
  if (!task) {
    res.status(404).json({ error: 'Task not found' })
    return null
  }
  if (task.status !== 'pending') {
    res.status(400).json({ error: 'Task is already ' + task.status })
    return null
  }
  return task
}

async function planNext (task) {
  const next = nextTask(task)
  return next ? CareTask.create(next) : null
}

export async function listTasks (req, res, next) {
  try {
    const plantIds = await myPlantIds(req.user)
    const { plantId, status } = req.query

    if (plantId !== undefined && !plantIds.includes(Number(plantId))) {
      return res.status(404).json({ error: 'Plant not found' })
    }

    const filter = { plantId: plantId === undefined ? { $in: plantIds } : Number(plantId) }
    if (status) filter.status = status

    const tasks = await CareTask.find(filter).sort({ dueAt: 1 })
    res.status(200).json(tasks)
  } catch (err) {
    next(err)
  }
}

export async function completeTask (req, res, next) {
  try {
    const task = await findMyPendingTask(req, res)
    if (!task) return

    task.status = 'done'
    await task.save()
    const careLog = await CareLog.create({ plantId: task.plantId, action: task.type })
    res.status(200).json({ task, careLog, next: await planNext(task) })
  } catch (err) {
    next(err)
  }
}

export async function snoozeTask (req, res, next) {
  try {
    const hours = req.body?.hours ?? 24
    if (typeof hours !== 'number' || hours <= 0 || hours > 24 * 30) {
      return res.status(400).json({ error: 'hours must be a number between 1 and 720' })
    }

    const task = await findMyPendingTask(req, res)
    if (!task) return

    const now = new Date()
    const from = task.dueAt > now ? task.dueAt : now
    task.dueAt = addDays(from, hours / 24)
    task.postponeReason = req.body?.reason ?? ''
    await task.save()
    res.status(200).json(task)
  } catch (err) {
    next(err)
  }
}

export async function skipTask (req, res, next) {
  try {
    const task = await findMyPendingTask(req, res)
    if (!task) return

    task.status = 'skipped'
    await task.save()
    res.status(200).json({ task, next: await planNext(task) })
  } catch (err) {
    next(err)
  }
}

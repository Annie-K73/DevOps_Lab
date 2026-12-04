import mongoose from 'mongoose'
import CareLog from '../models/careLogs.model.js'
import { isValidSymptoms } from '../utils/careLogValidation.js'
import { myPlantIds } from '../utils/ownership.js'

const editableFields = ['kind', 'action', 'heightCm', 'symptoms', 'notes', 'photoUrl', 'date']

const handleError = (err, res, next) => {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message })
  }
  return next(err)
}

const invalidSymptoms = (res) =>
  res.status(400).json({ error: 'Invalid symptoms. Every symptoms need to be strings' })

const findMyLog = async (req) => {
  if (!mongoose.isValidObjectId(req.params.id)) return null
  return CareLog.findOne({ _id: req.params.id, plantId: { $in: await myPlantIds(req.user) } })
}

// GET /api/care-logs            → historique de toutes mes plantes
// GET /api/care-logs?plantId=1  → historique d'une plante, du plus récent au plus ancien
export const getCareLogs = async (req, res, next) => {
  try {
    const plantIds = await myPlantIds(req.user)
    const { plantId } = req.query

    if (plantId !== undefined && !plantIds.includes(Number(plantId))) {
      return res.status(404).json({ error: 'Plant not found' })
    }

    const filter = { plantId: plantId === undefined ? { $in: plantIds } : Number(plantId) }
    const logs = await CareLog.find(filter).sort({ date: -1 })
    return res.status(200).json(logs)
  } catch (err) {
    return handleError(err, res, next)
  }
}

// POST /api/care-logs   → { plantId: 1, action: 'water' } suffit
export const createCareLog = async (req, res, next) => {
  try {
    const body = req.body ?? {}
    if (!isValidSymptoms(body.symptoms)) return invalidSymptoms(res)

    const plantIds = await myPlantIds(req.user)
    if (!plantIds.includes(Number(body.plantId))) {
      return res.status(404).json({ error: 'Plant not found' })
    }

    const data = { plantId: body.plantId }
    for (const field of editableFields) data[field] = body[field]
    const log = await CareLog.create(data)
    return res.status(201).json(log)
  } catch (err) {
    return handleError(err, res, next)
  }
}

// PUT /api/care-logs/:id
export const updateCareLog = async (req, res, next) => {
  try {
    const body = req.body ?? {}
    if (!isValidSymptoms(body.symptoms)) return invalidSymptoms(res)

    const log = await findMyLog(req)
    if (!log) return res.status(404).json({ error: 'No record found' })

    for (const field of editableFields) {
      if (body[field] !== undefined) log[field] = body[field]
    }
    await log.save()
    return res.status(200).json(log)
  } catch (err) {
    return handleError(err, res, next)
  }
}

// DELETE /api/care-logs/:id
export const deleteCareLog = async (req, res, next) => {
  try {
    const log = await findMyLog(req)
    if (!log) return res.status(404).json({ error: 'No record found' })

    await log.deleteOne()
    return res.status(204).end()
  } catch (err) {
    return handleError(err, res, next)
  }
}

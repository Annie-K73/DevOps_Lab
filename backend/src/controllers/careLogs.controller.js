import mongoose from 'mongoose'
import CareLog from '../models/careLogs.model.js'
import { isValidSymptoms } from '../utils/careLogValidation.js'

// Les erreurs de validation Mongoose (enum, min, required, cast) → 400
// Le reste part dans le errorHandler global
const handleError = (err, res, next) => {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message })
  }
  return next(err)
}

const invalidSymptoms = (res) =>
  res.status(400).json({ error: 'Invalid symptoms. Every symptoms need to be strings' })

// GET /api/care-logs            → tous les logs
// GET /api/care-logs?plantId=1  → historique d'une plante
export const getCareLogs = async (req, res, next) => {
  try {
    const { plantId } = req.query
    const filter = plantId === undefined ? {} : { plantId: Number(plantId) }
    const logs = await CareLog.find(filter)
    return res.status(200).json(logs)
  } catch (err) {
    return handleError(err, res, next)
  }
}

// POST /api/care-logs
export const createCareLog = async (req, res, next) => {
  try {
    const body = req.body ?? {}
    if (!isValidSymptoms(body.symptoms)) return invalidSymptoms(res)

    const log = await CareLog.create(body)
    return res.status(201).json(log)
  } catch (err) {
    return handleError(err, res, next)
  }
}

// PUT /api/care-logs/:id
export const updateCareLog = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ error: 'No record found' })
    }

    const body = req.body ?? {}
    if (!isValidSymptoms(body.symptoms)) return invalidSymptoms(res)

    const log = await CareLog.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true
    })
    if (!log) {
      return res.status(404).json({ error: 'No record found' })
    }
    return res.status(200).json(log)
  } catch (err) {
    return handleError(err, res, next)
  }
}

// DELETE /api/care-logs/:id
export const deleteCareLog = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ error: 'No record found' })
    }

    const log = await CareLog.findByIdAndDelete(id)
    if (!log) {
      return res.status(404).json({ error: 'No record found' })
    }
    return res.status(204).end()
  } catch (err) {
    return handleError(err, res, next)
  }
}

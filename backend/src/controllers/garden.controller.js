import mongoose from 'mongoose'
import Garden from '../models/garden.model.js'
import Plant from '../models/plants.model.js'
import CareLog from '../models/careLogs.model.js'
import CareTask from '../models/careTask.model.js'
import { isValidGarden } from '../utils/gardenValidation.js'

const isValidId = id => mongoose.isObjectIdOrHexString(id)
const editableFields = ['name', 'type', 'city']

function handleError (err, res, next) {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message })
  }
  next(err)
}

export async function listGardens (req, res, next) {
  try {
    const gardens = await Garden.find({ ownerId: req.user._id })
    res.status(200).json(gardens)
  } catch (err) {
    next(err)
  }
}

export async function createGarden (req, res, next) {
  try {
    const { name, type, city } = req.body ?? {}
    if (!isValidGarden({ name, type, city })) {
      return res.status(400).json({
        error: "Invalid garden: name is required and type must be 'indoor' or 'outdoor'"
      })
    }
    const garden = await Garden.create({ name, type, city, ownerId: req.user._id })
    res.status(201).json(garden)
  } catch (err) {
    handleError(err, res, next)
  }
}

export async function getGarden (req, res, next) {
  try {
    if (!isValidId(req.params.id)) return res.status(404).json({ error: 'Garden not found' })
    const garden = await Garden.findOne({ _id: req.params.id, ownerId: req.user._id })
    if (!garden) return res.status(404).json({ error: 'Garden not found' })
    res.json(garden)
  } catch (err) {
    next(err)
  }
}

export async function updateGarden (req, res, next) {
  try {
    if (!isValidId(req.params.id)) return res.status(404).json({ error: 'Garden not found' })
    // liste blanche : empêche de passer ownerId, y compris via $set
    const updates = {}
    for (const field of editableFields) {
      if (req.body?.[field] !== undefined) updates[field] = req.body[field]
    }
    const garden = await Garden.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.user._id },
      updates,
      { returnDocument: 'after', runValidators: true }
    )
    if (!garden) return res.status(404).json({ error: 'Garden not found' })
    res.json(garden)
  } catch (err) {
    handleError(err, res, next)
  }
}

export async function deleteGarden (req, res, next) {
  try {
    if (!isValidId(req.params.id)) return res.status(404).json({ error: 'Garden not found' })
    const garden = await Garden.findOneAndDelete({ _id: req.params.id, ownerId: req.user._id })
    if (!garden) return res.status(404).json({ error: 'Garden not found' })
    const plantIds = await Plant.find({ gardenId: garden._id }).distinct('id')
    await CareLog.deleteMany({ plantId: { $in: plantIds } })
    await CareTask.deleteMany({ plantId: { $in: plantIds } })
    await Plant.deleteMany({ gardenId: garden._id })
    res.status(204).end()
  } catch (err) {
    next(err)
  }
}

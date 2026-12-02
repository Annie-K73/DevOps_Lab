<<<<<<< HEAD
import mongoose from 'mongoose'
import Garden from '../models/garden.model.js'

const isValidId = id => mongoose.isObjectIdOrHexString(id)

function handleError (err, res, next) {
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message })
  }
  next(err)
}

export async function listGardens (req, res, next) {
  try {
    const gardens = await Garden.find()
    res.status(200).json(gardens)
  } catch (err) {
    next(err)
  }
}

export async function createGarden (req, res, next) {
  try {
    const { name, type, city } = req.body ?? {}
    const garden = await Garden.create({ name, type, city })
    res.status(201).json(garden)
  } catch (err) {
    handleError(err, res, next)
  }
}

export async function getGarden (req, res, next) {
  try {
    if (!isValidId(req.params.id)) return res.status(404).json({ error: 'Garden not found' })
    const garden = await Garden.findById(req.params.id)
    if (!garden) return res.status(404).json({ error: 'Garden not found' })
    res.json(garden)
  } catch (err) {
    next(err)
  }
}

export async function updateGarden (req, res, next) {
  try {
    if (!isValidId(req.params.id)) return res.status(404).json({ error: 'Garden not found' })
    const { id, _id, ...updates } = req.body ?? {}
    const garden = await Garden.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: 'after',
      runValidators: true
    })
    if (!garden) return res.status(404).json({ error: 'Garden not found' })
    res.json(garden)
  } catch (err) {
    handleError(err, res, next)
  }
}

export async function deleteGarden (req, res, next) {
  try {
    if (!isValidId(req.params.id)) return res.status(404).json({ error: 'Garden not found' })
    const garden = await Garden.findByIdAndDelete(req.params.id)
    if (!garden) return res.status(404).json({ error: 'Garden not found' })
    res.status(204).end()
  } catch (err) {
    next(err)
  }
}
=======
import mongoose from 'mongoose'
import Garden from '../models/garden.model.js'
import { isValidGarden } from '../utils/gardenValidation.js'

const isValidId = id => mongoose.isObjectIdOrHexString(id)

function handleError (err, res, next) {
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message })
  }
  next(err)
}

export async function listGardens (req, res, next) {
  try {
    const gardens = await Garden.find()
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
    const garden = await Garden.create({ name, type, city })
    res.status(201).json(garden)
  } catch (err) {
    handleError(err, res, next)
  }
}

export async function getGarden (req, res, next) {
  try {
    if (!isValidId(req.params.id)) return res.status(404).json({ error: 'Garden not found' })
    const garden = await Garden.findById(req.params.id)
    if (!garden) return res.status(404).json({ error: 'Garden not found' })
    res.json(garden)
  } catch (err) {
    next(err)
  }
}

export async function updateGarden (req, res, next) {
  try {
    if (!isValidId(req.params.id)) return res.status(404).json({ error: 'Garden not found' })
    const { id, _id, ...updates } = req.body ?? {}
    const garden = await Garden.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: 'after',
      runValidators: true
    })
    if (!garden) return res.status(404).json({ error: 'Garden not found' })
    res.json(garden)
  } catch (err) {
    handleError(err, res, next)
  }
}

export async function deleteGarden (req, res, next) {
  try {
    if (!isValidId(req.params.id)) return res.status(404).json({ error: 'Garden not found' })
    const garden = await Garden.findByIdAndDelete(req.params.id)
    if (!garden) return res.status(404).json({ error: 'Garden not found' })
    res.status(204).end()
  } catch (err) {
    next(err)
  }
}
>>>>>>> bc0b20478a4635a53fce62a67906e12778894276

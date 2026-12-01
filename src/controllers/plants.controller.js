// src/controllers/plants.controller.js

import Plant from '../models/plants.model.js'
import mongoose from 'mongoose'

const isValidId = id => mongoose.isObjectIdOrHexString(id)

export async function listPlants (req, res, next) {
  try {
    const docs = await Plant.find().lean()
    res.status(200).json(docs)
  } catch (err) {
    next(err)
  }
}
export async function createPlant (req, res, next) {
  try {
    const { id, name, plantedAtgridX, gridY, createdAt } = req.body
    const created = await Plant.create({ id, name, plantedAtgridX, gridY, createdAt })
    res.status(201).json(created)
  } catch (e) {
    next(e)
  }
}

export async function deletePlant (req, res, next) {
  try {
    if (!isValidId(req.params.id)) return res.status(404).json({ error: 'Plant not found' })
    const plant = await Plant.findByIdAndDelete(req.params.id)
    if (!plant) return res.status(404).json({ error: 'Plant not found' })
    res.status(204).end()
  } catch (err) {
    next(err)
  }
}

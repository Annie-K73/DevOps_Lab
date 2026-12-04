import mongoose from 'mongoose'
import Plant from '../models/plants.model.js'
import Garden from '../models/garden.model.js'
import Species from '../models/species.model.js'
import CareLog from '../models/careLogs.model.js'
import CareTask from '../models/careTask.model.js'
import { myGardenIds } from '../utils/ownership.js'
import { buildCarePlan } from '../utils/carePlan.js'

const editableFields = ['nickname', 'plantedAt', 'gridX', 'gridY', 'isPotted', 'growthStage', 'status', 'photoUrl']

function handleError (err, res, next) {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message })
  }
  next(err)
}

async function findMyPlant (req) {
  const id = Number(req.params.id)
  if (!Number.isInteger(id)) return null
  return Plant.findOne({
    id,
    gardenId: { $in: await myGardenIds(req.user) }
  })
}

export async function listPlants (req, res, next) {
  try {
    let gardenIds = await myGardenIds(req.user)
    if (req.query.gardenId) {
      gardenIds = gardenIds.filter(id => id.toString() === req.query.gardenId)
    }
    const plants = await Plant.find({ gardenId: { $in: gardenIds } }).populate('species')
    res.status(200).json(plants)
  } catch (err) {
    next(err)
  }
}

export async function getPlant (req, res, next) {
  try {
    const plant = await findMyPlant(req)
    if (!plant) return res.status(404).json({ error: 'Plant not found' })
    res.status(200).json(await plant.populate('species'))
  } catch (err) {
    next(err)
  }
}

export async function createPlant (req, res, next) {
  try {
    const { gardenId, speciesId, nickname, plantedAt, gridX, gridY, isPotted, growthStage, photoUrl } = req.body ?? {}
    if (!gardenId || !nickname || !plantedAt || gridX === undefined || gridY === undefined) {
      return res.status(400).json({ error: 'gardenId, nickname, plantedAt, gridX and gridY are required' })
    }

    const isMyGarden = mongoose.isObjectIdOrHexString(gardenId) &&
      await Garden.exists({ _id: gardenId, ownerId: req.user._id })
    if (!isMyGarden) return res.status(404).json({ error: 'Garden not found' })

    const species = speciesId ? await Species.findOne({ plantId: speciesId }) : null
    if (speciesId && !species) {
      return res.status(404).json({ error: 'Species not found' })
    }

    const plant = await Plant.create({
      gardenId, speciesId, nickname, plantedAt, gridX, gridY, isPotted, growthStage, photoUrl
    })
    await CareTask.insertMany(buildCarePlan(plant, species))
    res.status(201).json(await plant.populate('species'))
  } catch (err) {
    handleError(err, res, next)
  }
}

export async function updatePlant (req, res, next) {
  try {
    const plant = await findMyPlant(req)
    if (!plant) return res.status(404).json({ error: 'Plant not found' })

    for (const field of editableFields) {
      if (req.body?.[field] !== undefined) plant[field] = req.body[field]
    }
    await plant.save()
    res.status(200).json(await plant.populate('species'))
  } catch (err) {
    handleError(err, res, next)
  }
}

export async function deletePlant (req, res, next) {
  try {
    const plant = await findMyPlant(req)
    if (!plant) return res.status(404).json({ error: 'Plant not found' })
    await CareLog.deleteMany({ plantId: plant.id })
    await CareTask.deleteMany({ plantId: plant.id })
    await plant.deleteOne()
    res.status(204).end()
  } catch (err) {
    next(err)
  }
}

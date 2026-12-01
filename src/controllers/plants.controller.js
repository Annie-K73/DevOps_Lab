import Plant from '../models/plants.model.js'

// Monotonic ID: max existing id + 1, so deleted ids are never reused.
async function nextPlantId () {
  const max = await Plant.findOne().sort({ id: -1 }).lean()
  return max ? max.id + 1 : 1
}

// Map Mongoose validation errors to 400, pass anything else on.
function handleError (err, res, next) {
  if (err.name === 'ValidationError' || err.name === 'CastError' || err.name === 'BadRequestError') {
    return res.status(400).json({ error: err.message })
  }
  next(err)
}

export async function listPlants (req, res, next) {
  try {
    res.status(200).json(await Plant.find().lean())
  } catch (err) {
    next(err)
  }
}

export async function getPlant (req, res, next) {
  try {
    const plant = await Plant.findOne({ id: Number(req.params.id) }).lean()
    if (!plant) return res.status(404).json({ error: 'Plant not found' })
    res.status(200).json(plant)
  } catch (err) {
    next(err)
  }
}

export async function createPlant (req, res, next) {
  try {
    const { name, plantedAt, gridX, gridY, ...optional } = req.body
    if (!name || !plantedAt || gridX === undefined || gridY === undefined) {
      return res.status(400).json({ error: 'name, plantedAt, gridX and gridY are required' })
    }
    const created = await Plant.create({
      id: await nextPlantId(),
      name,
      plantedAt,
      gridX,
      gridY,
      createdAt: optional.createdAt ?? new Date(),
      ...optional
    })
    res.status(201).json(created)
  } catch (err) {
    handleError(err, res, next)
  }
}

export async function updatePlant (req, res, next) {
  try {
    // 'id' and the Mongo _id are never changeable via PUT
    const { id: _ignored, _id: _alsoIgnored, ...updates } = req.body
    const plant = await Plant.findOneAndUpdate(
      { id: Number(req.params.id) },
      updates,
      { new: true, runValidators: true }
    ).lean()
    if (!plant) return res.status(404).json({ error: 'Plant not found' })
    res.status(200).json(plant)
  } catch (err) {
    handleError(err, res, next)
  }
}

export async function deletePlant (req, res, next) {
  try {
    const plant = await Plant.findOneAndDelete({ id: Number(req.params.id) })
    if (!plant) return res.status(404).json({ error: 'Plant not found' })
    res.status(204).end()
  } catch (err) {
    next(err)
  }
}

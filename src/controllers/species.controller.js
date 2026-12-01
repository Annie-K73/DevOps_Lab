
import Species from '../models/species.model.js'

export async function listSpecies(req, res, next) {
  try {
    const species = await Species.find().lean()

    res.status(200).json(species)
  } catch (error) {
    next(error)
  }
}

export async function getSpeciesById(req, res, next) {
  try {
    const species = await Species.findOne({
      plantId: req.params.id
    }).lean()

    if (!species) {
      return res.status(404).json({
        error: 'Species not found'
      })
    }

    res.status(200).json(species)
  } catch (error) {
    next(error)
  }
}

export async function createSpecies(req, res, next) {
  try {
    const created = await Species.create(req.body)

    res.status(201).json(created)
  } catch (error) {
    next(error)
  }
}

export async function updateSpecies(req, res, next) {
  try {
    const updated = await Species.findOneAndUpdate(
      { plantId: req.params.id },
      req.body,
      {
        new: true,
        runValidators: true
      }
    )

    if (!updated) {
      return res.status(404).json({
        error: 'Species not found'
      })
    }

    res.status(200).json(updated)
  } catch (error) {
    next(error)
  }
}

export async function deleteSpecies(req, res, next) {
  try {
    const deleted = await Species.findOneAndDelete({
      plantId: req.params.id
    })

    if (!deleted) {
      return res.status(404).json({
        error: 'Species not found'
      })
    }

    res.status(204).send()
  } catch (error) {
    next(error)
  }
}

import Species from '../models/species.model.js'

const requiredFields = ['plantId', 'botanicalName', 'commonName']

const allowedUpdateFields = [
  'code',
  'botanicalName',
  'commonName',
  'plantType',
  'waterNeeds',
  'lightNeeds',
  'climateZones',
  'waterEveryDays',
  'tempMinC',
  'tempMaxC',
  'soilPh',
  'spacingCm',
  'companions',
  'incompatibles'
]

function isValidObjectBody (body) {
  return body !== null &&
    typeof body === 'object' &&
    !Array.isArray(body)
}

function handleSpeciesError (error, res, next) {
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      error: 'Species already exists'
    })
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: error.message
    })
  }

  return next(error)
}

export async function listSpecies (req, res, next) {
  try {
    const species = await Species.find().lean()

    res.status(200).json(species)
  } catch (error) {
    next(error)
  }
}

export async function getSpeciesById (req, res, next) {
  try {
    const species = await Species.findOne({
      plantId: req.params.id
    }).lean()

    if (!species) {
      return res.status(404).json({
        success: false,
        error: 'Species not found'
      })
    }

    res.status(200).json(species)
  } catch (error) {
    next(error)
  }
}

export async function createSpecies (req, res, next) {
  if (!isValidObjectBody(req.body)) {
    return res.status(400).json({
      success: false,
      error: 'Request body must be an object'
    })
  }

  const missingFields = requiredFields.filter(field => {
    return typeof req.body[field] !== 'string' ||
      !req.body[field].trim()
  })

  if (missingFields.length > 0) {
    return res.status(400).json({
      success: false,
      error: 'Required fields are missing',
      missingFields
    })
  }

  try {
    const created = await Species.create(req.body)

    res.status(201).json(created)
  } catch (error) {
    handleSpeciesError(error, res, next)
  }
}

export async function updateSpecies (req, res, next) {
  if (!isValidObjectBody(req.body)) {
    return res.status(400).json({
      success: false,
      error: 'Request body must be an object'
    })
  }

  const updateData = {}

  for (const field of allowedUpdateFields) {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field]
    }
  }

  try {
    const updated = await Species.findOneAndUpdate(
      { plantId: req.params.id },
      { $set: updateData },
      { returnDocument: 'after', runValidators: true }
    )

    if (!updated) {
      return res.status(404).json({
        success: false,
        error: 'Species not found'
      })
    }

    res.status(200).json(updated)
  } catch (error) {
    handleSpeciesError(error, res, next)
  }
}

export async function deleteSpecies (req, res, next) {
  try {
    const deleted = await Species.findOneAndDelete({
      plantId: req.params.id
    })

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Species not found'
      })
    }

    res.status(204).send()
  } catch (error) {
    next(error)
  }
}

export async function searchSpecies (req, res, next) {
  try {
    const { q, limit = 20 } = req.query

    if (typeof q !== 'string' || !q.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Query parameter q is required'
      })
    }

    const parsedLimit = Number(limit)

    if (
      !Number.isInteger(parsedLimit) ||
      parsedLimit < 1 ||
      parsedLimit > 100
    ) {
      return res.status(400).json({
        success: false,
        error: 'Limit must be an integer between 1 and 100'
      })
    }

    const search = q.trim()
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const regex = new RegExp(escapedSearch, 'i')

    const results = await Species.find({
      $or: [
        { commonName: regex },
        { botanicalName: regex }
      ]
    }).lean()

    results.sort((a, b) => {
      const aExact =
        a.commonName.toLowerCase() === search.toLowerCase() ||
        a.botanicalName.toLowerCase() === search.toLowerCase()

      const bExact =
        b.commonName.toLowerCase() === search.toLowerCase() ||
        b.botanicalName.toLowerCase() === search.toLowerCase()

      return Number(bExact) - Number(aExact)
    })

    const limitedResults = results.slice(0, parsedLimit)

    res.status(200).json({
      success: true,
      query: search,
      totalMatches: results.length,
      returned: limitedResults.length,
      data: limitedResults
    })
  } catch (error) {
    next(error)
  }
}

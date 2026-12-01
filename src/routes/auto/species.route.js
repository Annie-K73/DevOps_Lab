
import express from 'express'

import {
  listSpecies,
  getSpeciesById,
  createSpecies,
  updateSpecies,
  deleteSpecies,
  searchSpecies
} from '../../controllers/species.controller.js'

const router = express.Router()

router.get('/', listSpecies)

// Important : /search doit être déclaré avant /:id
router.get('/search', searchSpecies)

router.get('/:id', getSpeciesById)
router.post('/', createSpecies)
router.put('/:id', updateSpecies)
router.delete('/:id', deleteSpecies)

export default router

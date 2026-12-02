import express from 'express'

import {
  listSpecies,
  getSpeciesById,
  createSpecies,
  updateSpecies,
  deleteSpecies,
  searchSpecies
} from '../../controllers/species.controller.js'
import { requireAuth, requireAdmin } from '../../middleware/auth.js'

const router = express.Router()

router.get('/', listSpecies)

// Important : /search doit être déclaré avant /:id
router.get('/search', searchSpecies)

router.get('/:id', getSpeciesById)
router.post('/', requireAuth, requireAdmin, createSpecies)
router.put('/:id', requireAuth, requireAdmin, updateSpecies)
router.delete('/:id', requireAuth, requireAdmin, deleteSpecies)

export default router

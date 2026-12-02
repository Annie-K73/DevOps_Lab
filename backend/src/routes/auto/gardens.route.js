import express from 'express'
import {
  listGardens,
  createGarden,
  getGarden,
  updateGarden,
  deleteGarden
} from '../../controllers/garden.controller.js'
import { requireAuth } from '../../middleware/auth.js'

const router = express.Router()

router.use(requireAuth)

router.get('/', listGardens)
router.post('/', createGarden)
router.get('/:id', getGarden)
router.put('/:id', updateGarden)
router.delete('/:id', deleteGarden)

export default router

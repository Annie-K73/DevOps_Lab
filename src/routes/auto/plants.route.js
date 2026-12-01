import express from 'express'
import {
  listPlants,
  getPlant,
  createPlant,
  updatePlant,
  deletePlant
} from '../../controllers/plants.controller.js'

const router = express.Router()

router.get('/', listPlants)
router.get('/:id', getPlant)
router.post('/', createPlant)
router.put('/:id', updatePlant)
router.delete('/:id', deletePlant)

export default router

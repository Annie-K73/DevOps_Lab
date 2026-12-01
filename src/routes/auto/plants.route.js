import express from 'express'
import {
  listPlants,
  createPlant,
  deletePlant
} from '../../controllers/plants.controller.js'

const router = express.Router()

router.get('/', listPlants)
router.post('/', createPlant)
router.delete('/:id', deletePlant)

export default router

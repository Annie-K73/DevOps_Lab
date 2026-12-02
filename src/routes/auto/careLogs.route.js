
import express from 'express'

import {
  listCareLogs,
  createCareLog,
  updateCareLog,
  deleteCareLog
} from '../controllers/careLogs.controller.js'

const router = express.Router()

// GET all care logs or filter by plantId
router.get('/', listCareLogs)

// POST create a care log
router.post('/', createCareLog)

// PUT update a care log
router.put('/:id', updateCareLog)

// DELETE a care log
router.delete('/:id', deleteCareLog)

export default router


import express from 'express'
import {
  getCareLogs,
  createCareLog,
  updateCareLog,
  deleteCareLog
} from '../../controllers/careLogs.controller.js'

const router = express.Router()

router.get('/', getCareLogs)
router.post('/', createCareLog)
router.put('/:id', updateCareLog)
router.delete('/:id', deleteCareLog)

export default router

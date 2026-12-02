import express from 'express'
import {
  getCareLogs,
  createCareLog,
  updateCareLog,
  deleteCareLog
} from '../../controllers/careLogs.controller.js'
import { requireAuth } from '../../middleware/auth.js'

const router = express.Router()

router.use(requireAuth)

router.get('/', getCareLogs)
router.post('/', createCareLog)
router.put('/:id', updateCareLog)
router.delete('/:id', deleteCareLog)

export default router

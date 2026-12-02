import express from 'express'
import {
  listTasks,
  completeTask,
  snoozeTask,
  skipTask
} from '../../controllers/careTask.controller.js'
import { requireAuth } from '../../middleware/auth.js'

const router = express.Router()

router.use(requireAuth)

router.get('/', listTasks)
router.post('/:id/complete', completeTask)
router.post('/:id/snooze', snoozeTask)
router.post('/:id/skip', skipTask)

export default router

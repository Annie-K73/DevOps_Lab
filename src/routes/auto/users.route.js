import express from 'express'
import { getMe, updateMe, exportMe, deleteMe } from '../../controllers/user.controller.js'
import { requireAuth } from '../../middleware/auth.js'

const router = express.Router()

router.use(requireAuth)

router.get('/me', getMe)
router.patch('/me', updateMe)
router.get('/me/export', exportMe)
router.delete('/me', deleteMe)

export default router

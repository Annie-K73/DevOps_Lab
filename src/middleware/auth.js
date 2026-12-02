import User from '../models/user.model.js'
import { verifyToken } from '../utils/token.js'

export async function requireAuth (req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' })
  }

  try {
    const payload = verifyToken(header.slice(7))
    const user = await User.findById(payload.sub)
    if (!user) return res.status(401).json({ error: 'Invalid or expired token' })

    req.user = user
    next()
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token' })
  }
}

export function requireAdmin (req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin only' })
  }
  next()
}

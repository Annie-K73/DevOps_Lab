import User from '../models/user.model.js'
import { signToken } from '../utils/token.js'
import { isValidUser } from '../utils/userValidation.js'

export async function register (req, res, next) {
  try {
    const { name, email, password } = req.body ?? {}
    if (!isValidUser({ name, email, password })) {
      return res.status(400).json({
        error: 'Invalid user: name, a valid email and a password of 8+ characters are required'
      })
    }

    if (await User.exists({ email: email.trim().toLowerCase() })) {
      return res.status(409).json({ error: 'Email already in use' })
    }

    const user = new User({ name, email })
    await user.setPassword(password)
    await user.save()

    res.status(201).json({ user, token: signToken(user) })
  } catch (err) {
    next(err)
  }
}

export async function login (req, res, next) {
  try {
    const { email, password } = req.body ?? {}
    if (!email || typeof password !== 'string' || !password) {
      return res.status(400).json({ error: 'email and password are required' })
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() })
    if (!user || !(await user.checkPassword(password))) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    res.status(200).json({ user, token: signToken(user) })
  } catch (err) {
    next(err)
  }
}

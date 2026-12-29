import jwt from 'jsonwebtoken'
import User from './models/User.js'

export const signToken = (user) => jwt.sign({ id: String(user._id) }, process.env.JWT_SECRET, { expiresIn: '7d' })

export async function requireAuth(req, res, next) {
  let id
  try {
    id = jwt.verify((req.headers.authorization ?? '').replace('Bearer ', ''), process.env.JWT_SECRET).id
  } catch {
    return res.status(401).json({ error: 'Please log in again.' })
  }
  req.user = await User.findById(id)
  if (!req.user) return res.status(401).json({ error: 'Please log in again.' })
  next()
}

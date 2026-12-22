import jwt from 'jsonwebtoken'
import User from '../models/User.js'

// Checks the "Authorization: Bearer <token>" header sent by the frontend.
// If the token is valid, the logged-in user is put on req.user.
export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ message: 'Please log in.' })

  try {
    const { userId } = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(userId)
    if (!user) return res.status(401).json({ message: 'Account not found. Please log in again.' })
    if (user.status === 'suspended') {
      return res.status(403).json({ message: 'Your account is suspended. Contact support.' })
    }
    req.user = user
    next()
  } catch {
    res.status(401).json({ message: 'Your session has expired. Please log in again.' })
  }
}

// Use after requireAuth on admin-only routes.
export function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admins only.' })
  next()
}

export function createToken(user) {
  return jwt.sign({ userId: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '7d' })
}

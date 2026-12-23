import { getSessionUser } from '../services/session.js'

// Put this in front of any route that needs a logged-in user.
export async function requireAuth(req, res, next) {
  req.user = await getSessionUser(req)
  if (!req.user) return res.status(401).json({ error: 'Please log in' })
  next()
}

import jwt from 'jsonwebtoken'
import User from '../models/User.js'

// checks the login cookie and adds the user to req.user
const auth = async (req, res, next) => {
  try {
    const decoded = jwt.verify(req.cookies.token, process.env.JWT_SECRET)
    req.user = await User.findById(decoded.id)
  } catch {
    return res.status(401).json({ message: 'Please log in' })
  }

  if (!req.user) {
    return res.status(401).json({ message: 'Please log in' })
  }

  next()
}

export default auth

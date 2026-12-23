import jwt from 'jsonwebtoken'
import { getJwtSecret, isProduction } from '../config/env.js'
import User from '../models/User.js'

const COOKIE = 'session'
const WEEK_IN_SECONDS = 7 * 24 * 60 * 60

const cookieOptions = {
  httpOnly: true, // JavaScript in the page cannot read it
  sameSite: 'lax', // other sites cannot send it with POST requests
  secure: isProduction, // HTTPS only once deployed
  path: '/',
}

export function startSession(res, user) {
  const token = jwt.sign({ version: user.sessionVersion }, getJwtSecret(), {
    subject: user.id,
    expiresIn: WEEK_IN_SECONDS,
  })
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: WEEK_IN_SECONDS * 1000 })
}

export function endSession(res) {
  res.clearCookie(COOKIE, cookieOptions)
}

// Returns the logged-in user, or null if there is no valid session.
export async function getSessionUser(req) {
  const token = req.cookies[COOKIE]
  if (!token) return null

  const secret = getJwtSecret()
  let payload
  try {
    payload = jwt.verify(token, secret, { algorithms: ['HS256'] })
  } catch {
    return null // expired or tampered with
  }

  const user = await User.findById(payload.sub)
  return user && user.sessionVersion === payload.version ? user : null
}

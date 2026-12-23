import { rateLimit } from 'express-rate-limit'

// Counts are kept in memory, so on Vercel each function instance has its own.
// Move them to a shared store before launch (milestone 7).
function limit(minutes, max, options) {
  return rateLimit({
    windowMs: minutes * 60 * 1000,
    limit: max,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Too many attempts. Please try again later.' },
    ...options,
  })
}

// Only failed logins count, so normal use is never blocked.
export const loginLimit = limit(15, 10, { skipSuccessfulRequests: true })
export const signupLimit = limit(60, 20)
export const emailLimit = limit(60, 5)
export const tokenLimit = limit(15, 20)

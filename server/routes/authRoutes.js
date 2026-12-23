import express from 'express'
import { rateLimit } from 'express-rate-limit'
import {
  signup,
  login,
  logout,
  getMe,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js'
import auth from '../middleware/auth.js'

const router = express.Router()

// max 30 requests in 15 minutes, so nobody can keep guessing passwords
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: { message: 'Too many attempts, please try again later' },
})

router.post('/signup', limiter, signup)
router.post('/login', limiter, login)
router.post('/logout', logout)
router.get('/me', auth, getMe)
router.post('/verify-email', limiter, verifyEmail)
router.post('/resend-verification', limiter, auth, resendVerification)
router.post('/forgot-password', limiter, forgotPassword)
router.post('/reset-password', limiter, resetPassword)

export default router

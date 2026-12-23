import express from 'express'
import { rateLimit } from 'express-rate-limit'
import {
  createCapsule,
  getMyCapsules,
  getCapsule,
  addLetter,
  completeGoal,
  openWithCode,
} from '../controllers/capsuleController.js'
import auth from '../middleware/auth.js'

const router = express.Router()

// max 10 tries in 15 minutes, so nobody can guess the secret code
const codeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { message: 'Too many tries, please try again later' },
})

router.post('/', auth, createCapsule)
router.get('/', auth, getMyCapsules)
router.get('/:id', auth, getCapsule)
router.post('/:id/letters', auth, addLetter)
router.post('/:id/complete', auth, completeGoal)
router.post('/:id/open', codeLimiter, openWithCode)

export default router

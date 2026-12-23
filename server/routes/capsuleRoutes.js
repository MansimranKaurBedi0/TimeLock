import express from 'express'
import { createCapsule, getMyCapsules, getCapsule, addLetter } from '../controllers/capsuleController.js'
import auth from '../middleware/auth.js'

const router = express.Router()

router.post('/', auth, createCapsule)
router.get('/', auth, getMyCapsules)
router.get('/:id', auth, getCapsule)
router.post('/:id/letters', auth, addLetter)

export default router

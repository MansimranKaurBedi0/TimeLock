import { Router } from 'express'
import { connectDB } from '../config/db.js'

const router = Router()

// GET /api/health: is the server up, and can it reach the database?
router.get('/', async (req, res) => {
  if (!process.env.MONGODB_URI) {
    return res.json({ status: 'ok', database: 'not configured' })
  }

  try {
    await connectDB()
    res.json({ status: 'ok', database: 'connected' })
  } catch (error) {
    // Details stay in the server log, never in the response.
    console.error('Database connection failed:', error.message)
    res.status(503).json({ status: 'error', database: 'unreachable' })
  }
})

export default router

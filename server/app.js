import express from 'express'
import cookieParser from 'cookie-parser'
import connectDB from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import capsuleRoutes from './routes/capsuleRoutes.js'

const app = express()

connectDB()

app.set('trust proxy', 1) // needed on Vercel to get the real IP for rate limiting
app.use(express.json())
app.use(cookieParser())

app.get('/api/health', (req, res) => {
  res.json({ message: 'Server is running' })
})

app.use('/api/auth', authRoutes)
app.use('/api/capsules', capsuleRoutes)

// runs when any route throws an error
app.use((err, req, res, next) => {
  console.log(err)
  res.status(500).json({ message: 'Something went wrong' })
})

export default app

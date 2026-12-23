import cookieParser from 'cookie-parser'
import express from 'express'
import { connectDB } from './config/db.js'
import { errorHandler, notFound } from './middleware/errors.js'
import authRoutes from './routes/auth.js'
import healthRoutes from './routes/health.js'

// The Express app itself. Vercel imports this file directly;
// server.js starts it on a port for local development.
const app = express()

app.disable('x-powered-by')
// Behind Vercel's proxy, the visitor's real IP is in X-Forwarded-For.
// Rate limits need it. Locally there is no proxy, so the header is not trusted.
if (process.env.VERCEL) app.set('trust proxy', 1)

app.use(express.json())
app.use(cookieParser())

app.use('/api/health', healthRoutes)

// Everything below needs the database.
app.use('/api/auth', async (req, res, next) => {
  await connectDB()
  next()
})
app.use('/api/auth', authRoutes)

app.use(notFound)
app.use(errorHandler)

export default app

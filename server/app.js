import express from 'express'
import { errorHandler, notFound } from './middleware/errors.js'
import healthRoutes from './routes/health.js'

// The Express app itself. Vercel imports this file directly;
// server.js starts it on a port for local development.
const app = express()

app.disable('x-powered-by')
app.use(express.json())

app.use('/api/health', healthRoutes)

app.use(notFound)
app.use(errorHandler)

export default app

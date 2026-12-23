import app from './app.js'
import { getJwtSecret } from './config/env.js'

getJwtSecret() // stop now with a clear message instead of failing at the first login

const port = process.env.SERVER_PORT || 5001

app.listen(port, (error) => {
  if (error) throw error
  console.log(`Server running at http://localhost:${port}`)
})

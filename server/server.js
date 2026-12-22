import app from './app.js'

const port = process.env.SERVER_PORT || 5001

app.listen(port, (error) => {
  if (error) throw error
  console.log(`Server running at http://localhost:${port}`)
})

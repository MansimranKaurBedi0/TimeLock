import { useEffect, useState } from 'react'
import { getHealth } from './api/health.js'

export default function App() {
  const [health, setHealth] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    getHealth()
      .then(setHealth)
      .catch(() => setFailed(true))
  }, [])

  return (
    <main>
      <h1>⏳ Time Lock</h1>
      <p>A digital capsule that unlocks only when you achieve your goal.</p>
      {failed && <p role="alert">Server: not reachable</p>}
      {!failed && !health && <p>Checking server…</p>}
      {health && (
        <p>
          Server: {health.status} · Database: {health.database}
        </p>
      )}
    </main>
  )
}

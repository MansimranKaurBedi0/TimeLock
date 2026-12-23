import { useEffect, useState } from 'react'
import { getMe } from '../api/auth.js'
import { AuthContext } from './auth.js'

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    getMe()
      .then((data) => {
        setUser(data.user)
        setStatus('ready')
      })
      .catch(() => setStatus('failed'))
  }, [])

  if (status === 'loading') return <p className="page-message">Loading…</p>
  if (status === 'failed') {
    return (
      <div className="page-message" role="alert">
        <p>Time Lock is not responding right now.</p>
        <button type="button" onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
    )
  }

  return <AuthContext value={{ user, setUser }}>{children}</AuthContext>
}

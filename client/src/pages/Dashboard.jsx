import { useState } from 'react'
import { logout } from '../api/auth.js'
import VerifyBanner from '../components/VerifyBanner.jsx'
import { useAuth } from '../context/auth.js'

export default function Dashboard() {
  const { user, setUser } = useAuth()
  const [error, setError] = useState('')

  async function handleLogout() {
    try {
      await logout()
      setUser(null)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <header className="topbar">
        <span className="brand">⏳ Time Lock</span>
        <button type="button" className="secondary" onClick={handleLogout}>
          Log out
        </button>
      </header>
      <main className="dashboard">
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {!user.emailVerified && <VerifyBanner email={user.email} />}
        <h1>Hello, {user.name}</h1>
        <p className="muted">You have no capsules yet.</p>
      </main>
    </>
  )
}

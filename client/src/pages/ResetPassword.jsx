import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { apiRequest } from '../api.js'

const ResetPassword = () => {
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') // from the link in the email

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    try {
      const data = await apiRequest('/auth/reset-password', 'POST', { token, password })
      setMessage(data.message)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="form-page">
      <h2>⏳ Time Lock</h2>
      <form onSubmit={handleSubmit}>
        <h1>Choose a new password</h1>

        <label htmlFor="password">New password (at least 8 characters)</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />

        {message && <p>{message}</p>}
        {error && <p className="error">{error}</p>}
        <button type="submit">Save password</button>
      </form>
      <Link to="/login">Go to log in</Link>
    </div>
  )
}

export default ResetPassword

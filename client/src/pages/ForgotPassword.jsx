import { useState } from 'react'
import { Link } from 'react-router'
import { apiRequest } from '../api.js'

const ForgotPassword = () => {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    try {
      const data = await apiRequest('/auth/forgot-password', 'POST', { email })
      setMessage(data.message)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="form-page">
      <h2>⏳ Time Lock</h2>
      <form onSubmit={handleSubmit}>
        <h1>Forgot password</h1>

        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

        {message && <p>{message}</p>}
        {error && <p className="error">{error}</p>}
        <button type="submit">Send reset link</button>
      </form>
      <Link to="/login">Back to log in</Link>
    </div>
  )
}

export default ForgotPassword

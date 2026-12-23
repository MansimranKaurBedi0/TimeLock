import { useContext, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { apiRequest } from '../api.js'
import { AuthContext } from '../context/AuthContext.jsx'

const VerifyEmail = () => {
  const [message, setMessage] = useState('')
  const { user, setUser } = useContext(AuthContext)
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') // from the link in the email

  const handleVerify = async () => {
    try {
      const data = await apiRequest('/auth/verify-email', 'POST', { token })
      setMessage(data.message)

      if (user) {
        setUser({ ...user, emailVerified: true })
      }
    } catch (err) {
      setMessage(err.message)
    }
  }

  return (
    <div className="form-page">
      <h2>⏳ Time Lock</h2>
      <h1>Verify your email</h1>
      {message ? <p>{message}</p> : <button onClick={handleVerify}>Verify my email</button>}
      <Link to="/">Go to home</Link>
    </div>
  )
}

export default VerifyEmail

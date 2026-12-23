import { useState } from 'react'
import { apiRequest } from '../api.js'

const VerifyBanner = () => {
  const [message, setMessage] = useState('')

  const handleResend = async () => {
    try {
      const data = await apiRequest('/auth/resend-verification', 'POST')
      setMessage(data.message)
    } catch (err) {
      setMessage(err.message)
    }
  }

  return (
    <div className="banner">
      <p>Please verify your email. We sent you a link.</p>
      <button onClick={handleResend}>Send again</button>
      {message && <p>{message}</p>}
    </div>
  )
}

export default VerifyBanner

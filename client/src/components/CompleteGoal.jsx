import { useState } from 'react'
import { apiRequest } from '../api.js'

// shown on a locked goal capsule, onOpen runs when the capsule opens
const CompleteGoal = ({ capsuleId, onOpen }) => {
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    try {
      const data = await apiRequest(`/capsules/${capsuleId}/complete`, 'POST', { message })
      onOpen(data)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h3>Completed your goal?</h3>

      <label htmlFor="message">Write how you did it (at least 20 characters)</label>
      <textarea
        id="message"
        rows={4}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        minLength={20}
        maxLength={2000}
        required
      />
      <p className="note">This will open the capsule. You cannot lock it again.</p>

      {error && <p className="error">{error}</p>}
      <button type="submit">Open capsule</button>
    </form>
  )
}

export default CompleteGoal

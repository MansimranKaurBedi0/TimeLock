import { useState } from 'react'
import { useParams } from 'react-router'
import { apiRequest } from '../api.js'
import LetterList from '../components/LetterList.jsx'

// anyone with the link and the code can use this page, no login needed
const OpenWithCode = () => {
  const { id } = useParams()
  const [secretCode, setSecretCode] = useState('')
  const [capsule, setCapsule] = useState(null)
  const [letters, setLetters] = useState([])
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    try {
      const data = await apiRequest(`/capsules/${id}/open`, 'POST', { secretCode })
      setLetters(data.letters)
      setCapsule(data.capsule)
    } catch (err) {
      setError(err.message)
    }
  }

  if (capsule) {
    return (
      <div className="page">
        <h2>⏳ Time Lock</h2>
        <h1>🔓 {capsule.title}</h1>
        <LetterList letters={letters} />
      </div>
    )
  }

  return (
    <div className="form-page">
      <h2>⏳ Time Lock</h2>
      <form onSubmit={handleSubmit}>
        <h1>🎁 Someone sent you a capsule</h1>

        <label htmlFor="secretCode">Enter the secret code to open it</label>
        <input
          id="secretCode"
          value={secretCode}
          onChange={(e) => setSecretCode(e.target.value)}
          autoComplete="off"
          required
        />

        {error && <p className="error">{error}</p>}
        <button type="submit">Open capsule</button>
      </form>
    </div>
  )
}

export default OpenWithCode

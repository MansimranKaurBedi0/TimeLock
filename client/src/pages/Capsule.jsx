import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { apiRequest } from '../api.js'
import CompleteGoal from '../components/CompleteGoal.jsx'
import LetterList from '../components/LetterList.jsx'
import Navbar from '../components/Navbar.jsx'
import ShareLink from '../components/ShareLink.jsx'
import { formatDate } from '../formatDate.js'

const Capsule = () => {
  const { id } = useParams()
  const [capsule, setCapsule] = useState(null)
  const [letters, setLetters] = useState([])
  const [letterCount, setLetterCount] = useState(0)
  const [completionMessage, setCompletionMessage] = useState('')
  const [newLetter, setNewLetter] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const getCapsule = async () => {
      try {
        const data = await apiRequest('/capsules/' + id)
        setCapsule(data.capsule)
        setLetterCount(data.letterCount)
        setLetters(data.letters || []) // the backend sends letters only when the capsule is open
        setCompletionMessage(data.completionMessage || '')
      } catch (err) {
        setError(err.message)
      }
    }

    getCapsule()
  }, [id])

  // runs after the user completes the goal
  const handleOpen = (data) => {
    setCapsule(data.capsule)
    setLetters(data.letters)
    setCompletionMessage(data.completionMessage)
  }

  const handleAddLetter = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    try {
      const data = await apiRequest(`/capsules/${id}/letters`, 'POST', { letter: newLetter })
      setMessage(data.message)
      setLetterCount(letterCount + 1)
      setNewLetter('')
    } catch (err) {
      setError(err.message)
    }
  }

  if (!capsule) {
    return (
      <div>
        <Navbar />
        <div className="page">{error ? <p className="error">{error}</p> : <p>Loading...</p>}</div>
      </div>
    )
  }

  return (
    <div>
      <Navbar />
      <div className="page">
        <Link to="/">Back to my capsules</Link>
        <h1>
          {capsule.isOpen ? '🔓' : '🔒'} {capsule.title}
        </h1>
        <p>Made on {formatDate(capsule.createdAt)}</p>

        {capsule.unlockType === 'goal' && <p>Goal: {capsule.goal}</p>}
        {!capsule.isOpen && capsule.unlockAt && <p>Opens by itself on {formatDate(capsule.unlockAt)}</p>}
        {!capsule.isOpen && capsule.unlockType === 'code' && <p>Opens with a secret code</p>}

        {capsule.unlockType === 'code' && <ShareLink capsuleId={capsule.id} />}

        {completionMessage && (
          <div className="banner">
            <p className="letter-text">🎉 How you did it: {completionMessage}</p>
          </div>
        )}

        {capsule.isOpen && <LetterList letters={letters} />}

        {!capsule.isOpen && (
          <>
            <p>Letters inside: {letterCount}</p>

            {capsule.unlockType === 'goal' && <CompleteGoal capsuleId={capsule.id} onOpen={handleOpen} />}

            <form onSubmit={handleAddLetter}>
              <label htmlFor="newLetter">Add another letter</label>
              <textarea
                id="newLetter"
                rows={6}
                value={newLetter}
                onChange={(e) => setNewLetter(e.target.value)}
                maxLength={10000}
                required
              />
              <p className="note">You cannot read it again until the capsule opens.</p>

              {message && <p>{message}</p>}
              {error && <p className="error">{error}</p>}
              <button type="submit">Add letter</button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}

export default Capsule

import { useState } from 'react'
import { useNavigate } from 'react-router'
import { apiRequest } from '../api.js'
import Navbar from '../components/Navbar.jsx'

const CreateCapsule = () => {
  const [title, setTitle] = useState('')
  const [letter, setLetter] = useState('')
  const [unlockType, setUnlockType] = useState('goal')
  const [goal, setGoal] = useState('')
  const [expectedMonths, setExpectedMonths] = useState('')
  const [openDate, setOpenDate] = useState('')
  const [secretCode, setSecretCode] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)

    try {
      await apiRequest('/capsules', 'POST', {
        title,
        letter,
        unlockType,
        goal,
        expectedMonths,
        openDate,
        secretCode,
      })
      navigate('/')
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <div>
      <Navbar />
      <div className="page">
        <form onSubmit={handleSubmit}>
          <h1>New capsule</h1>

          <label htmlFor="title">Title (you can see this while it is locked)</label>
          <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} required />

          <label htmlFor="letter">Your letter</label>
          <textarea
            id="letter"
            rows={8}
            value={letter}
            onChange={(e) => setLetter(e.target.value)}
            maxLength={10000}
            required
          />

          <label htmlFor="unlockType">How will it open?</label>
          <select id="unlockType" value={unlockType} onChange={(e) => setUnlockType(e.target.value)}>
            <option value="goal">When I complete a goal</option>
            <option value="time">On a date</option>
            <option value="code">With a secret code (gift)</option>
          </select>

          {unlockType === 'goal' && (
            <>
              <label htmlFor="goal">Your goal</label>
              <input id="goal" value={goal} onChange={(e) => setGoal(e.target.value)} maxLength={200} required />

              <label htmlFor="months">How many months will it take?</label>
              <input
                id="months"
                type="number"
                min={1}
                max={600}
                value={expectedMonths}
                onChange={(e) => setExpectedMonths(e.target.value)}
                required
              />
              <p className="note">
                If the goal is not completed, the capsule opens by itself after this time + 50% extra.
              </p>
            </>
          )}

          {unlockType === 'time' && (
            <>
              <label htmlFor="openDate">Opening date</label>
              <input
                id="openDate"
                type="date"
                value={openDate}
                onChange={(e) => setOpenDate(e.target.value)}
                required
              />
            </>
          )}

          {unlockType === 'code' && (
            <>
              <label htmlFor="secretCode">Secret code (at least 6 characters)</label>
              <input
                id="secretCode"
                value={secretCode}
                onChange={(e) => setSecretCode(e.target.value)}
                minLength={6}
                maxLength={50}
                autoComplete="off"
                required
              />
              <p className="note">Write this code down. We cannot show it to you again.</p>
            </>
          )}

          <p className="note">After locking, you cannot read the letter or change these settings.</p>

          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={saving}>
            {saving ? 'Locking...' : 'Lock capsule'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default CreateCapsule

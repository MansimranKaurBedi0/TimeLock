import { useState } from 'react'

const ShareLink = ({ capsuleId }) => {
  const [message, setMessage] = useState('')
  const link = `${window.location.origin}/open/${capsuleId}`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setMessage('Link copied')
    } catch {
      setMessage('Could not copy, please select the link and copy it')
    }
  }

  return (
    <div className="banner">
      <p>Send this link and the secret code to the person who will open this gift.</p>
      <p>{link}</p>
      <button onClick={handleCopy}>Copy link</button>
      {message && <p>{message}</p>}
    </div>
  )
}

export default ShareLink

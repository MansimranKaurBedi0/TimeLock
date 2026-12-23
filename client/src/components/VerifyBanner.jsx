import { useState } from 'react'
import { resendVerification } from '../api/auth.js'

export default function VerifyBanner({ email }) {
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function resend() {
    setBusy(true)
    try {
      setMessage((await resendVerification()).message)
    } catch (err) {
      setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <aside className="banner">
      <p>
        Verify <strong>{email}</strong> so we can tell you when a capsule opens. Check your inbox for the link.
      </p>
      <button type="button" className="secondary" onClick={resend} disabled={busy}>
        Send again
      </button>
      <p role="status">{message}</p>
    </aside>
  )
}

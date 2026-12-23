import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { getMe, verifyEmail } from '../api/auth.js'
import AuthCard from '../components/AuthCard.jsx'
import Form from '../components/Form.jsx'
import { useAuth } from '../context/auth.js'

export default function VerifyEmail() {
  const { user, setUser } = useAuth()
  const [params] = useSearchParams()
  const [done, setDone] = useState(false)

  async function handleSubmit() {
    await verifyEmail(params.get('token') ?? '')
    setDone(true)
    setUser((await getMe()).user)
  }

  // The link needs a click here because some email apps open every link
  // to scan it, which would use up the one-time token.
  return (
    <AuthCard
      title={done ? 'Email verified' : 'Verify your email'}
      footer={<Link to="/">{user ? 'Go to your capsules' : 'Go to log in'}</Link>}
    >
      {done ? (
        <p role="status">We can now reach you when a capsule opens.</p>
      ) : (
        <Form submitLabel="Verify my email" onSubmit={handleSubmit} />
      )}
    </AuthCard>
  )
}

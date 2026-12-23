import { Link, useNavigate, useSearchParams } from 'react-router'
import { resetPassword } from '../api/auth.js'
import AuthCard from '../components/AuthCard.jsx'
import Field from '../components/Field.jsx'
import Form from '../components/Form.jsx'
import { useAuth } from '../context/auth.js'

export default function ResetPassword() {
  const { setUser } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''

  async function handleSubmit({ password }) {
    const { message } = await resetPassword({ token, password })
    setUser(null) // the reset ended every session, including this one
    navigate('/login', { replace: true, state: { message } })
  }

  return (
    <AuthCard title="Choose a new password" footer={<Link to="/forgot-password">Get a new link</Link>}>
      <Form submitLabel="Save password" onSubmit={handleSubmit}>
        <Field
          label="New password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          hint="At least 8 characters."
          required
        />
      </Form>
    </AuthCard>
  )
}

import { Link, useLocation } from 'react-router'
import { login } from '../api/auth.js'
import AuthCard from '../components/AuthCard.jsx'
import Field from '../components/Field.jsx'
import Form from '../components/Form.jsx'
import { useAuth } from '../context/auth.js'

export default function Login() {
  const { setUser } = useAuth()
  const { state } = useLocation()

  return (
    <AuthCard
      title="Log in"
      intro={state?.message}
      footer={
        <>
          New here? <Link to="/signup">Create an account</Link>
        </>
      }
    >
      <Form submitLabel="Log in" onSubmit={async (values) => setUser((await login(values)).user)}>
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field label="Password" name="password" type="password" autoComplete="current-password" required />
        <Link className="small" to="/forgot-password">
          Forgot your password?
        </Link>
      </Form>
    </AuthCard>
  )
}

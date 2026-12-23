import { Link } from 'react-router'
import { signup } from '../api/auth.js'
import AuthCard from '../components/AuthCard.jsx'
import Field from '../components/Field.jsx'
import Form from '../components/Form.jsx'
import { useAuth } from '../context/auth.js'

export default function Signup() {
  const { setUser } = useAuth()

  return (
    <AuthCard
      title="Create your account"
      intro="Write to your future self. Open it when you get there."
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    >
      <Form submitLabel="Create account" onSubmit={async (values) => setUser((await signup(values)).user)}>
        <Field label="Name" name="name" autoComplete="name" maxLength={80} required />
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          hint="Use one you will still have in a few years."
          required
        />
        <Field
          label="Password"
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

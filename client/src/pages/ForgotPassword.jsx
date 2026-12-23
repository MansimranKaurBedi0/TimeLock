import { useState } from 'react'
import { Link } from 'react-router'
import { forgotPassword } from '../api/auth.js'
import AuthCard from '../components/AuthCard.jsx'
import Field from '../components/Field.jsx'
import Form from '../components/Form.jsx'

export default function ForgotPassword() {
  const [message, setMessage] = useState('')

  return (
    <AuthCard
      title="Reset your password"
      intro={message ? null : 'Enter your email and we will send you a link.'}
      footer={<Link to="/login">Back to log in</Link>}
    >
      {message ? (
        <p role="status">{message}</p>
      ) : (
        <Form
          submitLabel="Send link"
          onSubmit={async ({ email }) => setMessage((await forgotPassword(email)).message)}
        >
          <Field label="Email" name="email" type="email" autoComplete="email" required />
        </Form>
      )}
    </AuthCard>
  )
}

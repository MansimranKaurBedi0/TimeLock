import { Resend } from 'resend'

const sendEmail = async (to, subject, text) => {
  // if there is no API key, just print the email in the terminal
  if (!process.env.RESEND_API_KEY) {
    console.log('\nEmail to:', to)
    console.log(subject)
    console.log(text)
    return
  }

  const resend = new Resend(process.env.RESEND_API_KEY)
  const { error } = await resend.emails.send({
    from: process.env.EMAIL_FROM || 'onboarding@resend.dev',
    to,
    subject,
    text,
  })

  if (error) {
    console.log('Email not sent:', error.message)
  }
}

export default sendEmail

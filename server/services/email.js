import { Resend } from 'resend'
import { getAppUrl, isProduction } from '../config/env.js'

async function sendEmail({ to, subject, message, buttonText, link }) {
  const apiKey = process.env.RESEND_API_KEY

  if (!apiKey) {
    if (isProduction) throw new Error('RESEND_API_KEY is not set')
    // No email account needed in development: the link shows up in the terminal.
    console.log(`\n📧 ${subject} (to ${to})\n   ${link}\n`)
    return
  }

  const { error } = await new Resend(apiKey).emails.send({
    from: process.env.EMAIL_FROM || 'Time Lock <onboarding@resend.dev>',
    to,
    subject,
    text: `${message}\n\n${link}`,
    html: `<p>${message}</p><p><a href="${link}">${buttonText}</a></p>`,
  })
  if (error) throw new Error(`Resend: ${error.message}`)
}

export function sendVerificationEmail(to, token) {
  return sendEmail({
    to,
    subject: 'Verify your email for Time Lock',
    message: 'Confirm your email so we can tell you when a capsule opens. This link works for 24 hours.',
    buttonText: 'Verify my email',
    link: `${getAppUrl()}/verify-email?token=${token}`,
  })
}

export function sendPasswordResetEmail(to, token) {
  return sendEmail({
    to,
    subject: 'Reset your Time Lock password',
    message:
      'Choose a new password with the link below. It works for 1 hour. If you did not ask for this, ignore this email.',
    buttonText: 'Reset my password',
    link: `${getAppUrl()}/reset-password?token=${token}`,
  })
}

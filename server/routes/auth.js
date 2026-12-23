import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { z } from 'zod'
import { emailLimit, loginLimit, signupLimit, tokenLimit } from '../middleware/rateLimits.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { validate } from '../middleware/validate.js'
import User from '../models/User.js'
import { sendPasswordResetEmail, sendVerificationEmail } from '../services/email.js'
import { endSession, getSessionUser, startSession } from '../services/session.js'
import { createToken, hashToken } from '../services/tokens.js'

const router = Router()

const HOUR = 60 * 60 * 1000
const BCRYPT_ROUNDS = 12
// Compared against when an email is unknown, so both cases take the same time.
const DUMMY_HASH = bcrypt.hashSync('no such user', BCRYPT_ROUNDS)

const email = z
  .string('Enter your email')
  .trim()
  .toLowerCase()
  .max(254, 'Enter a valid email')
  .pipe(z.email('Enter a valid email'))
const newPassword = z
  .string('Enter a password')
  .min(8, 'Password must be at least 8 characters')
  // bcrypt ignores everything after 72 bytes, so refuse it instead of cutting it off.
  .refine((value) => Buffer.byteLength(value) <= 72, 'Password is too long')
const token = z.string('This link is not valid').min(1, 'This link is not valid').max(200, 'This link is not valid')

const signupBody = z.object({
  name: z.string('Enter your name').trim().min(1, 'Enter your name').max(80, 'Name is too long'),
  email,
  password: newPassword,
})
const loginBody = z.object({
  email,
  password: z.string('Enter your password').min(1, 'Enter your password').max(200, 'Email or password is incorrect'),
})

// Sending can fail for reasons outside the user's control. The account must
// still work, and they can ask for another email later.
async function trySend(send) {
  try {
    await send()
    return true
  } catch (error) {
    console.error('Email not sent:', error.message)
    return false
  }
}

router.post('/signup', signupLimit, validate(signupBody), async (req, res) => {
  const { name, email, password } = req.valid
  const verify = createToken(24 * HOUR)

  let user
  try {
    user = await User.create({
      name,
      email,
      passwordHash: await bcrypt.hash(password, BCRYPT_ROUNDS),
      verifyTokenHash: verify.hash,
      verifyTokenExpires: verify.expires,
    })
  } catch (error) {
    // 11000 = the unique index on email already has this value
    if (error.code === 11000) {
      return res.status(409).json({ error: 'An account with this email already exists' })
    }
    throw error
  }

  const emailSent = await trySend(() => sendVerificationEmail(user.email, verify.token))
  startSession(res, user)
  res.status(201).json({ user: user.toPublic(), emailSent })
})

router.post('/login', loginLimit, validate(loginBody), async (req, res) => {
  const { email, password } = req.valid
  const user = await User.findOne({ email }).select('+passwordHash')
  const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH)

  if (!user || !matches) {
    return res.status(401).json({ error: 'Email or password is incorrect' })
  }

  startSession(res, user)
  res.json({ user: user.toPublic() })
})

router.post('/logout', (req, res) => {
  endSession(res)
  res.status(204).end()
})

// Who is logged in? Returns { user: null } for visitors.
router.get('/me', async (req, res) => {
  const user = await getSessionUser(req)
  res.set('Cache-Control', 'no-store')
  res.json({ user: user?.toPublic() ?? null })
})

router.post('/verify-email', tokenLimit, validate(z.object({ token })), async (req, res) => {
  // Finding and clearing the token in one step means a link works only once.
  const user = await User.findOneAndUpdate(
    { verifyTokenHash: hashToken(req.valid.token), verifyTokenExpires: { $gt: new Date() } },
    { $set: { emailVerified: true }, $unset: { verifyTokenHash: 1, verifyTokenExpires: 1 } },
  )
  if (!user) return res.status(400).json({ error: 'This link has expired or was already used' })
  res.json({ message: 'Email verified' })
})

router.post('/resend-verification', emailLimit, requireAuth, async (req, res) => {
  if (req.user.emailVerified) return res.json({ message: 'Your email is already verified' })

  const verify = createToken(24 * HOUR)
  req.user.set({ verifyTokenHash: verify.hash, verifyTokenExpires: verify.expires })
  await req.user.save()

  const sent = await trySend(() => sendVerificationEmail(req.user.email, verify.token))
  if (!sent) return res.status(502).json({ error: 'We could not send the email. Please try again later.' })
  res.json({ message: 'Verification email sent' })
})

router.post('/forgot-password', emailLimit, validate(z.object({ email })), async (req, res) => {
  const reset = createToken(HOUR)
  const user = await User.findOneAndUpdate(
    { email: req.valid.email },
    { $set: { resetTokenHash: reset.hash, resetTokenExpires: reset.expires } },
  )
  if (user) await trySend(() => sendPasswordResetEmail(user.email, reset.token))

  // Same answer either way, so nobody can use this to find out who has an account.
  res.json({ message: 'If that email has an account, a reset link is on its way' })
})

router.post(
  '/reset-password',
  tokenLimit,
  validate(z.object({ token, password: newPassword })),
  async (req, res) => {
    const passwordHash = await bcrypt.hash(req.valid.password, BCRYPT_ROUNDS)
    const user = await User.findOneAndUpdate(
      { resetTokenHash: hashToken(req.valid.token), resetTokenExpires: { $gt: new Date() } },
      {
        // Opening the link also proves the email address is theirs.
        $set: { passwordHash, emailVerified: true },
        $inc: { sessionVersion: 1 },
        $unset: { resetTokenHash: 1, resetTokenExpires: 1, verifyTokenHash: 1, verifyTokenExpires: 1 },
      },
    )
    if (!user) return res.status(400).json({ error: 'This link has expired or was already used' })

    endSession(res)
    res.json({ message: 'Password changed. Please log in.' })
  },
)

export default router

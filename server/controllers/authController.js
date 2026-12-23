import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import sendEmail from '../utils/sendEmail.js'

const ONE_HOUR = 60 * 60 * 1000
const ONE_DAY = 24 * ONE_HOUR

// makes a JWT and saves it in a cookie
const setLoginCookie = (res, user) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' })

  res.cookie('token', token, {
    httpOnly: true, // frontend JavaScript cannot read this cookie
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * ONE_DAY,
  })
}

// only send these fields to the frontend, never the password
const getUserData = (user) => {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified,
  }
}

const sendVerifyEmail = async (user) => {
  user.verifyToken = crypto.randomBytes(32).toString('hex')
  user.verifyTokenExpires = Date.now() + ONE_DAY
  await user.save()

  const link = `${process.env.APP_URL}/verify-email?token=${user.verifyToken}`
  await sendEmail(user.email, 'Verify your email', `Click this link to verify your email: ${link}`)
}

// POST /api/auth/signup
export const signup = async (req, res) => {
  const { name, email, password } = req.body

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Please fill all fields' })
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters' })
  }

  const userEmail = String(email).trim().toLowerCase()

  const existingUser = await User.findOne({ email: userEmail })
  if (existingUser) {
    return res.status(400).json({ message: 'Email is already registered' })
  }

  const hashedPassword = await bcrypt.hash(password, 10)
  const user = await User.create({ name, email: userEmail, password: hashedPassword })

  await sendVerifyEmail(user)
  setLoginCookie(res, user)
  res.status(201).json({ user: getUserData(user) })
}

// POST /api/auth/login
export const login = async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ message: 'Please fill all fields' })
  }

  const user = await User.findOne({ email: String(email).trim().toLowerCase() })
  if (!user) {
    return res.status(400).json({ message: 'Wrong email or password' })
  }

  const isMatch = await bcrypt.compare(String(password), user.password)
  if (!isMatch) {
    return res.status(400).json({ message: 'Wrong email or password' })
  }

  setLoginCookie(res, user)
  res.json({ user: getUserData(user) })
}

// POST /api/auth/logout
export const logout = (req, res) => {
  res.clearCookie('token')
  res.json({ message: 'Logged out' })
}

// GET /api/auth/me
export const getMe = (req, res) => {
  res.json({ user: getUserData(req.user) })
}

// POST /api/auth/verify-email
export const verifyEmail = async (req, res) => {
  const user = await User.findOne({
    verifyToken: String(req.body.token),
    verifyTokenExpires: { $gt: Date.now() },
  })
  if (!user) {
    return res.status(400).json({ message: 'Link is invalid or expired' })
  }

  user.emailVerified = true
  user.verifyToken = undefined
  user.verifyTokenExpires = undefined
  await user.save()

  res.json({ message: 'Email verified' })
}

// POST /api/auth/resend-verification
export const resendVerification = async (req, res) => {
  if (req.user.emailVerified) {
    return res.status(400).json({ message: 'Email is already verified' })
  }

  await sendVerifyEmail(req.user)
  res.json({ message: 'Email sent' })
}

// POST /api/auth/forgot-password
export const forgotPassword = async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email).trim().toLowerCase() })

  if (user) {
    user.resetToken = crypto.randomBytes(32).toString('hex')
    user.resetTokenExpires = Date.now() + ONE_HOUR
    await user.save()

    const link = `${process.env.APP_URL}/reset-password?token=${user.resetToken}`
    await sendEmail(user.email, 'Reset your password', `Click this link to reset your password: ${link}`)
  }

  // same message every time, so nobody can check which emails are registered
  res.json({ message: 'If this email is registered, we have sent a reset link' })
}

// POST /api/auth/reset-password
export const resetPassword = async (req, res) => {
  const { token, password } = req.body

  if (!password || password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters' })
  }

  const user = await User.findOne({
    resetToken: String(token),
    resetTokenExpires: { $gt: Date.now() },
  })
  if (!user) {
    return res.status(400).json({ message: 'Link is invalid or expired' })
  }

  user.password = await bcrypt.hash(password, 10)
  user.resetToken = undefined
  user.resetTokenExpires = undefined
  await user.save()

  res.json({ message: 'Password changed. Please log in.' })
}

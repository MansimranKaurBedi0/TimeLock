import { test, before, after } from 'node:test'
import assert from 'node:assert'
import mongoose from 'mongoose'
import app from './app.js'
import User from './models/User.js'

// these tests use a separate database (see the test script in package.json)
let server
let cookie
const url = 'http://localhost:5055/api/auth'
const email = 'test@example.com'

const post = (path, body) => {
  return fetch(url + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie || '' },
    body: JSON.stringify(body),
  })
}

const getMe = () => fetch(url + '/me', { headers: { Cookie: cookie || '' } })

before(async () => {
  await User.deleteMany()
  server = app.listen(5055)
})

after(async () => {
  await mongoose.connection.dropDatabase()
  await mongoose.disconnect()
  server.close()
})

test('signup creates a user with a hashed password', async () => {
  const res = await post('/signup', { name: 'Test', email: 'Test@Example.com', password: 'password123' })
  const data = await res.json()
  cookie = res.headers.get('set-cookie').split(';')[0]

  assert.equal(res.status, 201)
  assert.equal(data.user.email, email)
  assert.equal(data.user.password, undefined)

  const user = await User.findOne({ email })
  assert.notEqual(user.password, 'password123')
})

test('signup fails with wrong details', async () => {
  const duplicate = await post('/signup', { name: 'Test', email, password: 'password123' })
  const shortPassword = await post('/signup', { name: 'Test', email: 'a@example.com', password: '123' })
  const empty = await post('/signup', {})

  assert.equal(duplicate.status, 400)
  assert.equal(shortPassword.status, 400)
  assert.equal(empty.status, 400)
})

test('login works only with the right password', async () => {
  const right = await post('/login', { email, password: 'password123' })
  const wrong = await post('/login', { email, password: 'wrong' })
  const mongoQuery = await post('/login', { email: { $gt: '' }, password: 'password123' })

  assert.equal(right.status, 200)
  assert.equal(wrong.status, 400)
  assert.equal(mongoQuery.status, 400)
})

test('only a logged in user can open /me', async () => {
  const loggedIn = await getMe()
  const loggedOut = await fetch(url + '/me')

  assert.equal(loggedIn.status, 200)
  assert.equal(loggedOut.status, 401)
})

test('verify email link works only once', async () => {
  const { verifyToken } = await User.findOne({ email })
  const first = await post('/verify-email', { token: verifyToken })
  const second = await post('/verify-email', { token: verifyToken })
  const noToken = await post('/verify-email', {})

  assert.equal(first.status, 200)
  assert.equal(second.status, 400)
  assert.equal(noToken.status, 400)

  const user = await User.findOne({ email })
  assert.equal(user.emailVerified, true)
})

test('reset password works', async () => {
  await post('/forgot-password', { email })
  const { resetToken } = await User.findOne({ email })

  const reset = await post('/reset-password', { token: resetToken, password: 'newpassword' })
  const oldLogin = await post('/login', { email, password: 'password123' })
  const newLogin = await post('/login', { email, password: 'newpassword' })

  assert.equal(reset.status, 200)
  assert.equal(oldLogin.status, 400)
  assert.equal(newLogin.status, 200)
})

test('expired reset link does not work', async () => {
  await post('/forgot-password', { email })
  const user = await User.findOne({ email })
  user.resetTokenExpires = Date.now() - 1000
  await user.save()

  const res = await post('/reset-password', { token: user.resetToken, password: 'newpassword' })
  assert.equal(res.status, 400)
})

import assert from 'node:assert/strict'
import { after, before, mock, test } from 'node:test'
import mongoose from 'mongoose'

// A throwaway database, separate from the one used in development.
process.env.MONGODB_URI = process.env.TEST_MONGODB_URI || `mongodb://127.0.0.1:27017/timelock_test_${process.pid}`
process.env.JWT_SECRET = 'test-secret-that-is-long-enough-to-pass'
process.env.APP_URL = 'http://app.test'
delete process.env.RESEND_API_KEY

const { default: app } = await import('./app.js')
const { default: User } = await import('./models/User.js')
const { connectDB } = await import('./config/db.js')

let server
let base
const log = mock.method(console, 'log', () => {})

before(async () => {
  await connectDB()
  await User.init() // wait for the unique email index
  await new Promise((resolve) => {
    server = app.listen(0, resolve)
  })
  base = `http://localhost:${server.address().port}/api/auth`
})

after(async () => {
  await mongoose.connection.dropDatabase()
  await mongoose.disconnect()
  server.close()
})

async function call(path, body, cookie) {
  const res = await fetch(base + path, {
    method: body ? 'POST' : 'GET',
    headers: { ...(body && { 'Content-Type': 'application/json' }), ...(cookie && { Cookie: cookie }) },
    body: body && JSON.stringify(body),
  })
  const setCookie = res.headers.get('set-cookie')
  return {
    status: res.status,
    body: res.status === 204 ? null : await res.json(),
    setCookie,
    cookie: setCookie?.split(';')[0],
  }
}

// Without an email key the link is printed, so read it from there.
const lastEmailToken = () => log.mock.calls.at(-1).arguments[0].match(/token=([\w-]+)/)[1]
const signup = (email, extra) => call('/signup', { name: 'Asha', email, password: 'correct horse', ...extra })

test('signup logs in, and never returns or stores the raw password', async () => {
  const res = await signup('  Asha@Example.com ')
  assert.equal(res.status, 201)
  assert.deepEqual(Object.keys(res.body.user).sort(), ['email', 'emailVerified', 'id', 'name'])
  assert.equal(res.body.user.email, 'asha@example.com')
  assert.equal(res.body.user.emailVerified, false)
  assert.match(res.setCookie, /HttpOnly/)
  assert.match(res.setCookie, /SameSite=Lax/)

  const stored = await User.findOne({ email: 'asha@example.com' }).select('+passwordHash +verifyTokenHash')
  assert.match(stored.passwordHash, /^\$2/)
  assert.notEqual(stored.verifyTokenHash, lastEmailToken())

  const me = await call('/me', null, res.cookie)
  assert.equal(me.body.user.email, 'asha@example.com')
})

test('signup rejects duplicates and bad input', async () => {
  assert.equal((await signup('ASHA@example.com')).status, 409)
  assert.equal((await signup('not-an-email')).status, 400)
  assert.equal((await signup('a@example.com', { password: 'short' })).status, 400)
  assert.equal((await signup('a@example.com', { password: 'é'.repeat(37) })).status, 400)
  assert.equal((await signup('a@example.com', { name: '  ' })).status, 400)
})

test('login works, and gives the same error for a wrong password or unknown email', async () => {
  const ok = await call('/login', { email: 'asha@example.com', password: 'correct horse' })
  assert.equal(ok.status, 200)

  const wrong = await call('/login', { email: 'asha@example.com', password: 'nope' })
  const unknown = await call('/login', { email: 'nobody@example.com', password: 'nope' })
  assert.equal(wrong.status, 401)
  assert.deepEqual(wrong.body, unknown.body)
})

test('login refuses query objects in place of strings', async () => {
  const res = await call('/login', { email: { $gt: '' }, password: { $gt: '' } })
  assert.equal(res.status, 400)
})

test('no session or a forged session means no user', async () => {
  assert.equal((await call('/me')).body.user, null)
  assert.equal((await call('/me', null, 'session=forged.token.here')).body.user, null)
  assert.equal((await call('/resend-verification', {})).status, 401)
})

test('logout clears the cookie', async () => {
  const res = await call('/logout', {})
  assert.equal(res.status, 204)
  assert.match(res.setCookie, /session=;/)
})

test('an email link verifies once', async () => {
  const { cookie } = await signup('verify@example.com')
  const token = lastEmailToken()
  assert.equal((await call('/verify-email', { token })).status, 200)
  assert.equal((await call('/me', null, cookie)).body.user.emailVerified, true)
  assert.equal((await call('/verify-email', { token })).status, 400)
})

test('resending replaces the old verification link', async () => {
  const { cookie } = await signup('resend@example.com')
  const oldToken = lastEmailToken()
  assert.equal((await call('/resend-verification', {}, cookie)).status, 200)
  const newToken = lastEmailToken()
  assert.equal((await call('/verify-email', { token: oldToken })).status, 400)
  assert.equal((await call('/verify-email', { token: newToken })).status, 200)
})

test('password reset changes the password and ends old sessions', async () => {
  const { cookie } = await signup('reset@example.com')

  const known = await call('/forgot-password', { email: 'reset@example.com' })
  const token = lastEmailToken()
  const emailsSent = log.mock.callCount()
  const unknown = await call('/forgot-password', { email: 'nobody@example.com' })
  assert.deepEqual(known.body, unknown.body)
  assert.equal(log.mock.callCount(), emailsSent)

  assert.equal((await call('/reset-password', { token, password: 'a new password' })).status, 200)
  assert.equal((await call('/reset-password', { token, password: 'another one!' })).status, 400)
  assert.equal((await call('/me', null, cookie)).body.user, null)
  assert.equal((await call('/login', { email: 'reset@example.com', password: 'correct horse' })).status, 401)
  assert.equal((await call('/login', { email: 'reset@example.com', password: 'a new password' })).status, 200)
})

test('expired links are refused', async () => {
  await signup('late@example.com')
  const token = lastEmailToken()
  await User.updateOne({ email: 'late@example.com' }, { verifyTokenExpires: new Date(Date.now() - 1000) })
  assert.equal((await call('/verify-email', { token })).status, 400)
})

// Keep this last: it uses up the login limit.
test('repeated failed logins are blocked', async () => {
  let res
  for (let i = 0; i < 11; i++) res = await call('/login', { email: 'asha@example.com', password: 'nope' })
  assert.equal(res.status, 429)
})

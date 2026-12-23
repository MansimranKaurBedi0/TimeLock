import { test, before, after } from 'node:test'
import assert from 'node:assert'
import mongoose from 'mongoose'
import app from './app.js'
import Capsule from './models/Capsule.js'
import CapsuleItem from './models/CapsuleItem.js'
import User from './models/User.js'

let server
let myCookie
let otherCookie
const url = 'http://localhost:5056/api'

const request = async (method, path, body, cookie = myCookie) => {
  const res = await fetch(url + path, {
    method,
    headers: { 'Content-Type': 'application/json', Cookie: cookie || '' },
    body: JSON.stringify(body),
  })
  return { status: res.status, data: await res.json(), cookie: res.headers.get('set-cookie') }
}

const signup = async (email) => {
  const res = await request('POST', '/auth/signup', { name: 'Test', email, password: 'password123' })
  return res.cookie.split(';')[0]
}

const timeCapsule = { title: 'Later', letter: 'my secret letter', unlockType: 'time', openDate: '2090-01-01' }

before(async () => {
  await mongoose.connection.asPromise()
  await User.deleteMany()
  await Capsule.deleteMany()
  await CapsuleItem.deleteMany()
  server = app.listen(5056)
  myCookie = await signup('me@example.com')
  otherCookie = await signup('other@example.com')
})

after(async () => {
  await mongoose.connection.dropDatabase()
  await mongoose.disconnect()
  server.close()
})

test('email must be verified before making a capsule', async () => {
  const res = await request('POST', '/capsules', timeCapsule)
  assert.equal(res.status, 403)

  await User.updateMany({}, { emailVerified: true })
})

test('locked capsule never sends its letters', async () => {
  const created = await request('POST', '/capsules', timeCapsule)
  assert.equal(created.status, 201)

  const res = await request('GET', '/capsules/' + created.data.capsule.id)
  assert.equal(res.data.capsule.isOpen, false)
  assert.equal(res.data.letterCount, 1)
  assert.equal(JSON.stringify(res.data).includes('my secret letter'), false)
})

test('letters are encrypted in the database', async () => {
  const item = await CapsuleItem.findOne()
  assert.equal(item.text.includes('my secret letter'), false)
})

test('letters can be added while locked, and read after the date passes', async () => {
  const created = await request('POST', '/capsules', timeCapsule)
  const id = created.data.capsule.id

  const added = await request('POST', `/capsules/${id}/letters`, { letter: 'दूसरा letter 🎉' })
  assert.equal(added.status, 201)

  // pretend the date has passed
  await Capsule.updateOne({ _id: id }, { unlockAt: new Date('2020-01-01') })

  const res = await request('GET', '/capsules/' + id)
  assert.equal(res.data.capsule.isOpen, true)
  assert.equal(res.data.letters[0].text, 'my secret letter')
  assert.equal(res.data.letters[1].text, 'दूसरा letter 🎉')

  const late = await request('POST', `/capsules/${id}/letters`, { letter: 'too late' })
  assert.equal(late.status, 400)
})

test('goal capsule opens after expected time + 50%', async () => {
  const res = await request('POST', '/capsules', {
    title: 'Degree',
    letter: 'hi',
    unlockType: 'goal',
    goal: 'Finish B.Tech',
    expectedMonths: 48,
  })

  const days = (new Date(res.data.capsule.unlockAt) - new Date()) / (1000 * 60 * 60 * 24)
  assert.equal(Math.round(days / 365.25), 6)
})

test('secret code is hashed and never sent back', async () => {
  const res = await request('POST', '/capsules', {
    title: 'Gift',
    letter: 'hi',
    unlockType: 'code',
    secretCode: 'open-sesame',
  })
  const capsule = await Capsule.findById(res.data.capsule.id)

  assert.equal(res.status, 201)
  assert.equal(res.data.capsule.secretCode, undefined)
  assert.notEqual(capsule.secretCode, 'open-sesame')
})

test('wrong details are rejected', async () => {
  const pastDate = await request('POST', '/capsules', { ...timeCapsule, openDate: '2020-01-01' })
  const noDate = await request('POST', '/capsules', { ...timeCapsule, openDate: '' })
  const noLetter = await request('POST', '/capsules', { ...timeCapsule, letter: '' })
  const noType = await request('POST', '/capsules', { title: 'a', letter: 'b' })
  const noMonths = await request('POST', '/capsules', { title: 'a', letter: 'b', unlockType: 'goal', goal: 'c' })
  const shortCode = await request('POST', '/capsules', { title: 'a', letter: 'b', unlockType: 'code', secretCode: '12' })

  for (const res of [pastDate, noDate, noLetter, noType, noMonths, shortCode]) {
    assert.equal(res.status, 400)
  }
})

test('other people cannot see or change my capsule', async () => {
  const mine = await Capsule.findOne()

  const open = await request('GET', '/capsules/' + mine._id, undefined, otherCookie)
  const add = await request('POST', `/capsules/${mine._id}/letters`, { letter: 'hi' }, otherCookie)
  const list = await request('GET', '/capsules', undefined, otherCookie)
  const wrongId = await request('GET', '/capsules/abc')
  const loggedOut = await fetch(url + '/capsules')

  assert.equal(open.status, 404)
  assert.equal(add.status, 404)
  assert.equal(list.data.capsules.length, 0)
  assert.equal(wrongId.status, 404)
  assert.equal(loggedOut.status, 401)
})

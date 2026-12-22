import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import app from './app.js'

let server
let url

before(async () => {
  delete process.env.MONGODB_URI
  await new Promise((resolve) => {
    server = app.listen(0, resolve)
  })
  url = `http://localhost:${server.address().port}`
})

after(() => server.close())

test('health reports ok when no database is configured', async () => {
  const res = await fetch(`${url}/api/health`)
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { status: 'ok', database: 'not configured' })
})

test('unknown routes return a JSON 404', async () => {
  const res = await fetch(`${url}/api/nope`)
  assert.equal(res.status, 404)
  assert.deepEqual(await res.json(), { error: 'Route not found' })
})

test('malformed JSON returns 400, not 500', async () => {
  const res = await fetch(`${url}/api/health`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{bad',
  })
  assert.equal(res.status, 400)
})

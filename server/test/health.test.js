import assert from 'node:assert/strict'
import test from 'node:test'
import { app } from '../server.js'

test('health endpoint stays available while MongoDB is disconnected', async (context) => {
  const server = app.listen(0, '127.0.0.1')
  context.after(() => new Promise((resolve) => server.close(resolve)))
  await new Promise((resolve) => server.once('listening', resolve))
  const baseUrl = `http://127.0.0.1:${server.address().port}/api`

  const health = await fetch(`${baseUrl}/health`)
  const ready = await fetch(`${baseUrl}/ready`)
  const login = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'student@example.test', password: 'not-a-real-password' })
  })

  assert.equal(health.status, 200)
  assert.equal((await health.json()).database, 'unavailable')
  assert.equal(ready.status, 503)
  assert.equal(login.status, 503)
})

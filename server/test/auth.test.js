import assert from 'node:assert/strict'
import test from 'node:test'
import express from 'express'
import { authenticate, authorizeRoles } from '../middleware/auth.js'
import authRoutes from '../routes/authRoutes.js'

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code
      return this
    },
    json(body) {
      this.body = body
      return this
    }
  }
}

test('authenticate rejects requests without a bearer token', async () => {
  const response = createResponse()
  let nextCalled = false

  await authenticate({ get: () => undefined }, response, () => { nextCalled = true })

  assert.equal(response.statusCode, 401)
  assert.equal(response.body.message, 'Authentication required')
  assert.equal(nextCalled, false)
})

test('role guard denies users outside the allowed role', () => {
  const response = createResponse()
  let nextCalled = false

  authorizeRoles('Admin')({ user: { role: 'Student' } }, response, () => { nextCalled = true })

  assert.equal(response.statusCode, 403)
  assert.equal(nextCalled, false)
})

test('role guard allows a matching role', () => {
  const response = createResponse()
  let nextCalled = false

  authorizeRoles('Student')({ user: { role: 'Student' } }, response, () => { nextCalled = true })

  assert.equal(nextCalled, true)
})

test('auth endpoints validate login input and require a token for the current user', async (context) => {
  const app = express()
  app.use(express.json())
  app.use('/api/auth', authRoutes)
  const server = app.listen(0, '127.0.0.1')
  context.after(() => new Promise((resolve) => server.close(resolve)))
  await new Promise((resolve) => server.once('listening', resolve))
  const baseUrl = `http://127.0.0.1:${server.address().port}/api/auth`

  const invalidLogin = await fetch(`${baseUrl}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'not-an-email', password: '' })
  })
  const currentUser = await fetch(`${baseUrl}/me`)

  assert.equal(invalidLogin.status, 400)
  assert.equal(currentUser.status, 401)
})

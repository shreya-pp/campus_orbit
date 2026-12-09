import assert from 'node:assert/strict'
import test from 'node:test'
import express from 'express'
import academicRoutes from '../routes/academicRoutes.js'
import { authenticate } from '../middleware/auth.js'

test('academic data and report routes require a bearer token', async (context) => {
  const app = express()
  app.use('/api/academics', authenticate, academicRoutes)
  const server = app.listen(0, '127.0.0.1')
  context.after(() => new Promise((resolve) => server.close(resolve)))
  await new Promise((resolve) => server.once('listening', resolve))
  const baseUrl = `http://127.0.0.1:${server.address().port}/api/academics`

  const academicData = await fetch(`${baseUrl}/me`)
  const report = await fetch(`${baseUrl}/me/reports/attendance.csv`)
  const helpdesk = await fetch(`${baseUrl}/me/helpdesk`, { method: 'POST' })

  assert.equal(academicData.status, 401)
  assert.equal(report.status, 401)
  assert.equal(helpdesk.status, 401)
})

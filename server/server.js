import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import mongoose from 'mongoose'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import connectDB from './config/db.js'
import { authenticate } from './middleware/auth.js'
import authRoutes from './routes/authRoutes.js'
import academicRoutes from './routes/academicRoutes.js'
import studentRoutes from './routes/studentRoutes.js'

const app = express()

app.use(helmet())
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json({ limit: '2mb' }))
app.use(morgan('dev'))

app.get('/api/health', (_req, res) => res.status(200).json({
  success: true,
  message: 'CampusOrbit API is running',
  database: mongoose.connection.readyState === 1 ? 'connected' : 'unavailable',
  timestamp: new Date().toISOString()
}))
app.get('/api/ready', (_req, res) => {
  const ready = mongoose.connection.readyState === 1
  res.status(ready ? 200 : 503).json({ success: ready, database: ready ? 'connected' : 'unavailable' })
})

function requireDatabase(_req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ success: false, message: 'Database is unavailable. Academic data cannot be loaded right now.' })
  }
  next()
}

app.use('/api/auth', requireDatabase, authRoutes)
app.use('/api/students', requireDatabase, authenticate, studentRoutes)
app.use('/api/academics', requireDatabase, authenticate, academicRoutes)

app.use((req, res) => res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` }))
app.use((err, _req, res, _next) => {
  const status = err.status || 500
  console.error(`API request failed (${err.name || 'Error'}, status ${status}).`)
  res.status(status).json({ success: false, message: status < 500 ? err.message : 'Internal server error' })
})

const PORT = process.env.PORT || 5000

function startServer() {
  const server = app.listen(PORT, () => console.log(`CampusOrbit API running on port ${PORT}`))
  server.on('error', (error) => {
    console.error(`CampusOrbit API could not listen (${error.code || 'server error'}).`)
    process.exitCode = 1
  })

  connectDB().catch((error) => {
    console.error(error.message)
    console.error('The API remains available for health checks; database-backed routes return 503 until MongoDB connects.')
  })
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  startServer()
}

export { app }

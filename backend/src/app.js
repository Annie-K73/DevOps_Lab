/**
 * Express app configuration.
 * Responsibilities:
 *  - Base routes (/, /health)
 *  - IGGT API routes (/api/auth, /api/users, /api/gardens, /api/species, /api/plants, /api/care-logs)
 *  - Auto-mount all routers in src/routes/auto/*.route.js
 *  - Global error handler (consistent JSON for errors)
 */
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { errorHandler } from './utils/errorHandler.js'

// IGGT routes (Lab 5)
import authRouter from './routes/auto/auth.route.js'
import usersRouter from './routes/auto/users.route.js'
import gardensRouter from './routes/auto/gardens.route.js'
import speciesRouter from './routes/auto/species.route.js'
import plantsRouter from './routes/auto/plants.route.js'
import careLogsRouter from './routes/auto/careLogs.route.js'
import careTasksRouter from './routes/auto/careTasks.route.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

// Parse JSON bodies before handling requests (needed for POST)
app.use(express.json())

// Simple root + health endpoints
const hello = (_req, res) => res.json({ ok: true, message: 'Hello from CI/CD demo 👋' })
app.get('/', hello)
app.get('/api', hello) // used by the frontend (Vite proxy /api -> :3000)
app.get('/health', (_req, res) => res.status(200).send('OK'))

// IGGT API routes
app.use('/api/auth', authRouter)
app.use('/api/users', usersRouter)
app.use('/api/gardens', gardensRouter)
app.use('/api/species', speciesRouter)
app.use('/api/plants', plantsRouter)
app.use('/api/care-logs', careLogsRouter)
app.use('/api/care-tasks', careTasksRouter)

// Auto-mount additional routers, excluding explicitly mounted routers
const autoDir = path.join(__dirname, 'routes', 'auto')

const explicitlyMounted = new Set([
  'auth.route.js',
  'users.route.js',
  'gardens.route.js',
  'species.route.js',
  'plants.route.js',
  'careLogs.route.js',
  'careTasks.route.js'
])

if (fs.existsSync(autoDir)) {
  const files = fs.readdirSync(autoDir).filter(
    file => file.endsWith('.route.js') && !explicitlyMounted.has(file)
  )

  for (const file of files) {
    const full = path.join(autoDir, file)
    // import() (not require) so routes go through the same ESM loader as the
    // rest of the app — this lets Vitest measure their coverage.
    const mod = await import(pathToFileURL(full).href)
    const router = mod.default || mod

    if (router) {
      app.use('/', router)
    }
  }
}

// Global error middleware last
app.use(errorHandler)

export default app

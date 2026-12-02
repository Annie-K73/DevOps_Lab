import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'

describe('Base routes', () => {
  it('GET / returns a greeting', async () => {
    const res = await request(app).get('/')
    expect(res.status).toBe(200)
    expect(res.body.ok).toBe(true)
  })

  it('GET /api returns the greeting used by the frontend', async () => {
    const res = await request(app).get('/api')
    expect(res.status).toBe(200)
    expect(res.body.message).toBeTruthy()
  })

  it('GET /health returns OK', async () => {
    const res = await request(app).get('/health')
    expect(res.status).toBe(200)
    expect(res.text).toBe('OK')
  })

  it('GET /version returns the package version', async () => {
    const res = await request(app).get('/version')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ version: expect.any(String) })
  })

  it('GET /info returns name, version, node and uptime', async () => {
    const res = await request(app).get('/info')
    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('name')
    expect(res.body).toHaveProperty('version')
    expect(typeof res.body.node).toBe('string')
    expect(typeof res.body.uptime).toBe('number')
  })

  it('GET /boom goes through the global error handler', async () => {
    const res = await request(app).get('/boom')
    expect(res.status).toBe(500)
    expect(res.body).toEqual({ error: true, message: 'Boom!' })
  })
})

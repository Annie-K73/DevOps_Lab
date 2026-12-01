import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'

describe('Species API', () => {
  it('should load the CSV successfully', async () => {
    const res = await request(app)
      .get('/api/species/search?q=lavender')

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
    expect(Array.isArray(res.body.data)).toBe(true)
  })

  it('should search by common name', async () => {
    const res = await request(app)
      .get('/api/species/search?q=lavender')

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })

  it('should search by botanical name', async () => {
    const res = await request(app)
      .get('/api/species/search?q=Lavandula')

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })

  it('should support case-insensitive searches', async () => {
    const res = await request(app)
      .get('/api/species/search?q=LAVENDER')

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })

  it('should support partial searches', async () => {
    const res = await request(app)
      .get('/api/species/search?q=lav')

    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })

  it('should return an empty array when no species match', async () => {
    const res = await request(app)
      .get('/api/species/search?q=nonexistentplant123')

    expect(res.status).toBe(200)
    expect(res.body.data).toEqual([])
    expect(res.body.totalMatches).toBe(0)
  })

  it('should reject an empty search query', async () => {
    const res = await request(app)
      .get('/api/species/search')

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })

  it('should reject an invalid limit', async () => {
    const res = await request(app)
      .get('/api/species/search?q=lavender&limit=500')

    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })

  it('should respect the result limit', async () => {
    const res = await request(app)
      .get('/api/species/search?q=a&limit=2')

    expect(res.status).toBe(200)
    expect(res.body.returned).toBeLessThanOrEqual(2)
  })

  it('should rank exact matches first', async () => {
    const res = await request(app)
      .get('/api/species/search?q=Abelia')

    expect(res.status).toBe(200)
    expect(res.body.data[0].commonName).toBe('Abelia')
  })
})

describe('Species CRUD', () => {
  const newSpecies = {
    'Plant ID': 'TEST-1',
    'Botanical Name': 'Testus plantus',
    'Common Name': 'Test plant'
  }

  it('GET /api/species returns all species', async () => {
    const res = await request(app).get('/api/species')
    expect(res.status).toBe(200)
    expect(res.body.length).toBeGreaterThan(0)
  })

  it('GET /api/species/:id returns a species', async () => {
    const res = await request(app).get('/api/species/2')
    expect(res.status).toBe(200)
    expect(res.body['Botanical Name']).toBe('Abelia chinensis')
  })

  it('GET /api/species/:id returns 404 if not found', async () => {
    const res = await request(app).get('/api/species/does-not-exist')
    expect(res.status).toBe(404)
  })

  it('POST /api/species creates a species', async () => {
    const res = await request(app).post('/api/species').send(newSpecies)
    expect(res.status).toBe(201)
    expect(res.body['Plant ID']).toBe('TEST-1')
  })

  it('POST /api/species returns 409 if the ID already exists', async () => {
    const res = await request(app).post('/api/species').send(newSpecies)
    expect(res.status).toBe(409)
  })

  it('POST /api/species returns 400 if required fields are missing', async () => {
    const res = await request(app).post('/api/species').send({ 'Plant ID': 'TEST-2' })
    expect(res.status).toBe(400)
    expect(res.body.missingFields).toEqual(['Botanical Name', 'Common Name'])
  })

  it('POST /api/species returns 400 if the body is an array', async () => {
    const res = await request(app).post('/api/species').send([newSpecies])
    expect(res.status).toBe(400)
  })

  it('PUT /api/species/:id updates a species but keeps its ID', async () => {
    const res = await request(app)
      .put('/api/species/TEST-1')
      .send({ 'Plant ID': 'OTHER', 'Common Name': 'Renamed plant' })
    expect(res.status).toBe(200)
    expect(res.body['Common Name']).toBe('Renamed plant')
    expect(res.body['Plant ID']).toBe('TEST-1')
  })

  it('PUT /api/species/:id returns 400 if the body is an array', async () => {
    const res = await request(app).put('/api/species/TEST-1').send([1, 2])
    expect(res.status).toBe(400)
  })

  it('PUT /api/species/:id returns 404 if not found', async () => {
    const res = await request(app).put('/api/species/does-not-exist').send({ 'Common Name': 'x' })
    expect(res.status).toBe(404)
  })

  it('DELETE /api/species/:id deletes a species', async () => {
    const res = await request(app).delete('/api/species/TEST-1')
    expect(res.status).toBe(204)

    const check = await request(app).get('/api/species/TEST-1')
    expect(check.status).toBe(404)
  })

  it('DELETE /api/species/:id returns 404 if not found', async () => {
    const res = await request(app).delete('/api/species/does-not-exist')
    expect(res.status).toBe(404)
  })
})

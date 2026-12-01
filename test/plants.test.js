import request from 'supertest'
import app from '../src/app.js'
import mongoose from 'mongoose'
import Plant from '../src/models/plants.model.js'
import { beforeAll, beforeEach, afterAll, describe, it, expect } from 'vitest'

const validPlant = {
  name: 'Tulip',
  plantedAt: '2026-03-15',
  gridX: 2.5,
  gridY: 4,
  isPotted: false,
  healthScore: 90
}

async function seedCamellia () {
  return Plant.create({ ...validPlant, name: 'Camellia', gridX: 1 })
}

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URL ?? 'mongodb://127.0.0.1:27017/plants_test')
})

beforeEach(async () => {
  await Plant.deleteMany({})
  await seedCamellia() // becomes id 1
})

afterAll(async () => {
  await mongoose.disconnect()
})

describe('Plants API', () => {
  it('GET /api/plants should return an array', async () => {
    const res = await request(app).get('/api/plants')
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
  })

  it('POST /api/plants should add a new plant', async () => {
    const res = await request(app).post('/api/plants').send(validPlant)
    expect(res.status).toBe(201)
    expect(res.body).toHaveProperty('id')
  })

  it('POST /api/plants returns 400 if a field is missing', async () => {
    const { plantedAt, ...incomplete } = validPlant
    const res = await request(app).post('/api/plants').send(incomplete)
    expect(res.status).toBe(400)
  })

  it('GET /api/plants/:id returns the plant', async () => {
    const res = await request(app).get('/api/plants/1')
    expect(res.status).toBe(200)
    expect(res.body).toHaveProperty('name', 'Camellia')
  })

  it('GET /api/plants/:id returns 404 if not found', async () => {
    const res = await request(app).get('/api/plants/9999')
    expect(res.status).toBe(404)
  })

  it('PUT /api/plants/:id updates a plant', async () => {
    const res = await request(app).put('/api/plants/1').send({ gridY: 10 })
    expect(res.status).toBe(200)
    expect(res.body.gridY).toBe(10)
    expect(res.body.name).toBe('Camellia')
  })

  it('PUT /api/plants/:id cannot change the ID', async () => {
    const res = await request(app).put('/api/plants/1').send({ id: 999 })
    expect(res.status).toBe(200)
    expect(res.body.id).toBe(1)
  })

  it('PUT /api/plants/:id returns 404 if not found', async () => {
    const res = await request(app).put('/api/plants/9999').send({ gridY: 10 })
    expect(res.status).toBe(404)
  })

  it('DELETE /api/plants/:id deletes a plant', async () => {
    const created = await request(app).post('/api/plants').send({ ...validPlant, name: 'Iris' })
    expect(created.status).toBe(201)

    const res = await request(app).delete(`/api/plants/${created.body.id}`)
    expect(res.status).toBe(204)

    const check = await request(app).get(`/api/plants/${created.body.id}`)
    expect(check.status).toBe(404)
  })

  it('DELETE /api/plants/:id returns 404 if not found', async () => {
    const res = await request(app).delete('/api/plants/9999')
    expect(res.status).toBe(404)
  })

  it('never reuses an ID after a DELETE', async () => {
    const a = await request(app).post('/api/plants').send({ ...validPlant, name: 'A' })
    const b = await request(app).post('/api/plants').send({ ...validPlant, name: 'B' })
    await request(app).delete(`/api/plants/${a.body.id}`)
    const c = await request(app).post('/api/plants').send({ ...validPlant, name: 'C' })

    expect(c.body.id).not.toBe(b.body.id)
    const stillB = await request(app).get(`/api/plants/${b.body.id}`)
    expect(stillB.body.name).toBe('B')
  })
})

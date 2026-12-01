import request from 'supertest'
import app from '../src/app.js'
import { describe, it, expect } from 'vitest'

describe('Plants API', () => {
  it('GET/api/plants should return an array', async () => {
    const res = await request(app).get('/api/plants')
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
  })

  it('POST/api/plants should add a new plant', async () => {
    const res = await request(app).post('/api/plants').send({ name: 'Tulip', color: '#FF0000' })
    expect(res.status).toBe(201)
    expect(res.body).toHaveProperty('id')
  })

  it('POST /api/plants returns 400 if a field is missing', async () => {
    const res = await request(app).post('/api/plants').send({ name: 'Rose' })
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
    const res = await request(app).put('/api/plants/1').send({ color: '#000000' })
    expect(res.status).toBe(200)
    expect(res.body.color).toBe('#000000')
    expect(res.body.name).toBe('Camellia')
  })

  it('PUT /api/plants/:id cannot change the ID', async () => {
    const res = await request(app).put('/api/plants/2').send({ id: 999 })
    expect(res.status).toBe(200)
    expect(res.body.id).toBe(2)
  })

  it('PUT /api/plants/:id returns 404 if not found', async () => {
    const res = await request(app).put('/api/plants/9999').send({ color: '#000000' })
    expect(res.status).toBe(404)
  })

  it('DELETE /api/plants/:id deletes a plant', async () => {
    const created = await request(app).post('/api/plants').send({ name: 'Iris', color: '#5500FF' })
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
    const a = await request(app).post('/api/plants').send({ name: 'A', color: '#111111' })
    const b = await request(app).post('/api/plants').send({ name: 'B', color: '#222222' })
    await request(app).delete(`/api/plants/${a.body.id}`)
    const c = await request(app).post('/api/plants').send({ name: 'C', color: '#333333' })

    expect(c.body.id).not.toBe(b.body.id)
    const stillB = await request(app).get(`/api/plants/${b.body.id}`)
    expect(stillB.body.name).toBe('B')
  })
})

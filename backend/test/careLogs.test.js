/**
 * Integration tests for /api/care-logs.
 */

import request from 'supertest'
import app from '../src/app.js'
import { describe, it, expect, beforeEach } from 'vitest'
import { useTestDb } from './helpers/db.js'
import { createUser, authHeader } from './helpers/auth.js'

useTestDb()

let token
let plant

const get = (url, t = token) => request(app).get(url).set(authHeader(t))
const post = (url, t = token) => request(app).post(url).set(authHeader(t))
const put = (url, t = token) => request(app).put(url).set(authHeader(t))
const del = (url, t = token) => request(app).delete(url).set(authHeader(t))

const createPlant = async (nickname = 'Tomato', t = token) => {
  const garden = await post('/api/gardens', t).send({ name: 'Backyard', type: 'outdoor' })
  const res = await post('/api/plants', t).send({
    gardenId: garden.body.id, nickname, plantedAt: '2026-04-01', gridX: 1, gridY: 1
  })
  return res.body
}

const createLog = async (overrides = {}) => {
  const res = await post('/api/care-logs').send({ plantId: plant.id, action: 'water', ...overrides })
  return res.body
}

beforeEach(async () => {
  ({ token } = await createUser())
  plant = await createPlant()
})

describe('POST /api/care-logs', () => {
  it('saves a care action in one click (plantId + action)', async () => {
    const res = await post('/api/care-logs').send({ plantId: plant.id, action: 'water' })
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ plantId: plant.id, kind: 'care', action: 'water', source: 'user' })
    expect(res.body).toHaveProperty('id')
    expect(res.body).toHaveProperty('date')
  })

  it('accepts every care action of the SRS', async () => {
    for (const action of ['water', 'feed', 'cut', 'repot', 'treat', 'pick']) {
      const res = await post('/api/care-logs').send({ plantId: plant.id, action })
      expect(res.status).toBe(201)
    }
  })

  it('saves an observation without action', async () => {
    const res = await post('/api/care-logs').send({
      plantId: plant.id,
      kind: 'observation',
      heightCm: 30,
      symptoms: ['yellow leaves'],
      notes: 'Bottom leaves only'
    })
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ kind: 'observation', heightCm: 30, symptoms: ['yellow leaves'], notes: 'Bottom leaves only' })
  })

  it('always sets the source to user', async () => {
    const log = await createLog({ source: 'sensor' })
    expect(log.source).toBe('user')
  })

  it('ignores the fields the client is not allowed to set', async () => {
    const log = await createLog({ createdAt: '2000-01-01' })
    expect(log.createdAt).not.toContain('2000')
  })

  it('returns 400 if a care action has no action', async () => {
    const res = await post('/api/care-logs').send({ plantId: plant.id })
    expect(res.status).toBe(400)
  })

  it('returns 400 if action is unknown', async () => {
    const res = await post('/api/care-logs').send({ plantId: plant.id, action: 'arrosage' })
    expect(res.status).toBe(400)
  })

  it('returns 400 if kind, symptoms or heightCm are invalid', async () => {
    const invalidBodies = [
      { kind: 'inconnu' },
      { symptoms: 'dryness' },
      { heightCm: -5 },
      { heightCm: 12.5 }
    ]
    for (const invalid of invalidBodies) {
      const res = await post('/api/care-logs').send({ plantId: plant.id, action: 'water', ...invalid })
      expect(res.status).toBe(400)
    }
  })

  it('returns 404 if the plant does not exist', async () => {
    const res = await post('/api/care-logs').send({ plantId: 999, action: 'water' })
    expect(res.status).toBe(404)
  })

  it("returns 404 for another user's plant", async () => {
    const other = await createUser()
    const otherPlant = await createPlant('Rose', other.token)

    const res = await post('/api/care-logs').send({ plantId: otherPlant.id, action: 'water' })
    expect(res.status).toBe(404)
  })

  it('returns 401 without a token', async () => {
    const res = await request(app).post('/api/care-logs').send({ plantId: plant.id, action: 'water' })
    expect(res.status).toBe(401)
  })
})

describe('GET /api/care-logs', () => {
  it('returns the history of a plant, most recent first', async () => {
    await createLog({ action: 'feed', date: '2026-04-10' })
    await createLog({ action: 'water', date: '2026-05-01' })
    await createLog({ action: 'cut', date: '2026-04-20' })

    const res = await get(`/api/care-logs?plantId=${plant.id}`)
    expect(res.status).toBe(200)
    expect(res.body.map(l => l.action)).toEqual(['water', 'cut', 'feed'])
  })

  it('only returns the history of the requested plant', async () => {
    const otherPlant = await createPlant('Basil')
    await createLog()
    await createLog({ plantId: otherPlant.id })

    const res = await get(`/api/care-logs?plantId=${plant.id}`)
    expect(res.body).toHaveLength(1)
    expect(res.body[0].plantId).toBe(plant.id)
  })

  it('returns an empty array for a plant without logs', async () => {
    const res = await get(`/api/care-logs?plantId=${plant.id}`)
    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
  })

  it('returns the history of all my plants when plantId is not provided', async () => {
    const otherPlant = await createPlant('Basil')
    await createLog()
    await createLog({ plantId: otherPlant.id })

    const res = await get('/api/care-logs')
    expect(res.body).toHaveLength(2)
  })

  it("does not show another user's history", async () => {
    await createLog()
    const other = await createUser()

    const all = await get('/api/care-logs', other.token)
    const onePlant = await get(`/api/care-logs?plantId=${plant.id}`, other.token)
    expect(all.body).toEqual([])
    expect(onePlant.status).toBe(404)
  })

  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/care-logs')
    expect(res.status).toBe(401)
  })
})

describe('PUT /api/care-logs/:id', () => {
  it('returns 200 and the updated log', async () => {
    const log = await createLog({ kind: 'observation', heightCm: 20 })
    const res = await put(`/api/care-logs/${log.id}`).send({ heightCm: 50, notes: 'Growing fast' })
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ id: log.id, heightCm: 50, notes: 'Growing fast' })
  })

  it('cannot move the log to another plant', async () => {
    const otherPlant = await createPlant('Basil')
    const log = await createLog()

    const res = await put(`/api/care-logs/${log.id}`).send({ plantId: otherPlant.id })
    expect(res.body.plantId).toBe(plant.id)
  })

  it('returns 400 if the update is invalid', async () => {
    const log = await createLog()
    const res = await put(`/api/care-logs/${log.id}`).send({ action: 'danse' })
    expect(res.status).toBe(400)
  })

  it('returns 404 if the log does not exist', async () => {
    const res = await put('/api/care-logs/99999').send({ action: 'cut' })
    expect(res.status).toBe(404)
  })

  it("returns 404 for another user's log", async () => {
    const log = await createLog()
    const other = await createUser()

    const res = await put(`/api/care-logs/${log.id}`, other.token).send({ notes: 'Not mine' })
    expect(res.status).toBe(404)
  })
})

describe('DELETE /api/care-logs/:id', () => {
  it('returns 204 and removes the log', async () => {
    const log = await createLog()
    const res = await del(`/api/care-logs/${log.id}`)
    expect(res.status).toBe(204)

    const history = await get(`/api/care-logs?plantId=${plant.id}`)
    expect(history.body).toEqual([])
  })

  it('returns 404 if the log does not exist', async () => {
    const res = await del('/api/care-logs/99999')
    expect(res.status).toBe(404)
  })

  it("returns 404 for another user's log", async () => {
    const log = await createLog()
    const other = await createUser()

    const res = await del(`/api/care-logs/${log.id}`, other.token)
    expect(res.status).toBe(404)
  })
})

describe('Deleting a plant or a garden', () => {
  it('deleting a plant also deletes its history', async () => {
    await createLog()
    await del(`/api/plants/${plant.id}`)

    const res = await get('/api/care-logs')
    expect(res.body).toEqual([])
  })

  it('deleting a garden also deletes the history of its plants', async () => {
    await createLog()
    await del(`/api/gardens/${plant.gardenId}`)

    const res = await get('/api/care-logs')
    expect(res.body).toEqual([])
  })
})

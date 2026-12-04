import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import mongoose from 'mongoose'
import app from '../../src/app.js'
import { useTestDb } from '../helpers/db.js'
import { createUser, authHeader } from '../helpers/auth.js'

useTestDb()

let token

beforeEach(async () => {
  ({ token } = await createUser())
})

const get = (url, t = token) => request(app).get(url).set(authHeader(t))
const post = (url, t = token) => request(app).post(url).set(authHeader(t))
const put = (url, t = token) => request(app).put(url).set(authHeader(t))
const del = (url, t = token) => request(app).delete(url).set(authHeader(t))

async function createGarden (data = { name: 'Backyard', type: 'outdoor', city: 'Paris' }, t = token) {
  const res = await post('/api/gardens', t).send(data)
  return res.body
}

const unknownId = () => new mongoose.Types.ObjectId().toString()

describe('Gardens API', () => {
  it('GET /api/gardens returns an empty array when there is no garden', async () => {
    const res = await get('/api/gardens')
    expect(res.status).toBe(200)
    expect(res.body).toEqual([])
  })

  it('GET /api/gardens returns the saved gardens', async () => {
    await createGarden()
    await createGarden({ name: 'Living room', type: 'indoor' })

    const res = await get('/api/gardens')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(2)
  })

  it('POST /api/gardens adds a new garden', async () => {
    const res = await post('/api/gardens').send({ name: 'Balcony', type: 'outdoor', city: 'Lyon' })
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ name: 'Balcony', type: 'outdoor', city: 'Lyon' })
    expect(res.body).toHaveProperty('id')
    expect(res.body).not.toHaveProperty('_id')
  })

  it('POST /api/gardens sets city to null when not given', async () => {
    const res = await post('/api/gardens').send({ name: 'Roof', type: 'outdoor' })
    expect(res.status).toBe(201)
    expect(res.body.city).toBeNull()
  })

  it('POST /api/gardens returns 400 if a field is missing', async () => {
    const res = await post('/api/gardens').send({ name: 'Balcony' })
    expect(res.status).toBe(400)
  })

  it('POST /api/gardens returns 400 if type is invalid', async () => {
    const res = await post('/api/gardens').send({ name: 'Roof', type: 'garage' })
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/Invalid garden/)
  })

  it('POST /api/gardens returns 400 if city is not a string', async () => {
    const res = await post('/api/gardens').send({ name: 'Roof', type: 'outdoor', city: 75000 })
    expect(res.status).toBe(400)
  })

  it('formats the city before saving (middleware on create)', async () => {
    const created = await createGarden({ name: 'Roof', type: 'outdoor', city: '  saint-étienne ' })
    expect(created.city).toBe('Saint-Étienne')

    const res = await get(`/api/gardens/${created.id}`)
    expect(res.body.city).toBe('Saint-Étienne')
  })

  it('formats the city before updating (middleware on update)', async () => {
    const garden = await createGarden()
    const res = await put(`/api/gardens/${garden.id}`).send({ city: 'LYON' })
    expect(res.status).toBe(200)
    expect(res.body.city).toBe('Lyon')
  })

  it('creates a garden and then returns it in the list', async () => {
    const createRes = await post('/api/gardens').send({ name: 'Integration garden', type: 'indoor' })
    expect(createRes.status).toBe(201)
    expect(createRes.body).toHaveProperty('id')

    const listRes = await get('/api/gardens')
    expect(listRes.status).toBe(200)
    expect(listRes.body).toHaveLength(1)
    expect(listRes.body[0].name).toBe('Integration garden')
  })

  it('GET /api/gardens/:id returns the garden', async () => {
    const garden = await createGarden()
    const res = await get(`/api/gardens/${garden.id}`)
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ id: garden.id, name: 'Backyard' })
  })

  it('GET /api/gardens/:id returns 404 if not found', async () => {
    const res = await get(`/api/gardens/${unknownId()}`)
    expect(res.status).toBe(404)
  })

  it('GET /api/gardens/:id returns 404 if the id is malformed', async () => {
    const res = await get('/api/gardens/9999')
    expect(res.status).toBe(404)
  })

  it('PUT /api/gardens/:id updates a garden', async () => {
    const garden = await createGarden()
    const res = await put(`/api/gardens/${garden.id}`).send({ city: 'Lyon' })
    expect(res.status).toBe(200)
    expect(res.body.city).toBe('Lyon')
    expect(res.body.name).toBe('Backyard')
  })

  it('PUT /api/gardens/:id cannot change the ID', async () => {
    const garden = await createGarden()
    const res = await put(`/api/gardens/${garden.id}`).send({ id: unknownId(), name: 'Salon' })
    expect(res.status).toBe(200)
    expect(res.body.id).toBe(garden.id)
    expect(res.body.name).toBe('Salon')
  })

  it('PUT /api/gardens/:id returns 400 if type is invalid', async () => {
    const garden = await createGarden()
    const res = await put(`/api/gardens/${garden.id}`).send({ type: 'garage' })
    expect(res.status).toBe(400)
  })

  it('PUT /api/gardens/:id returns 404 if not found', async () => {
    const res = await put(`/api/gardens/${unknownId()}`).send({ city: 'Lyon' })
    expect(res.status).toBe(404)
  })

  it('PUT /api/gardens/:id returns 404 if the id is malformed', async () => {
    const res = await put('/api/gardens/9999').send({ city: 'Lyon' })
    expect(res.status).toBe(404)
  })

  it('DELETE /api/gardens/:id deletes a garden', async () => {
    const garden = await createGarden()
    const res = await del(`/api/gardens/${garden.id}`)
    expect(res.status).toBe(204)

    const check = await get(`/api/gardens/${garden.id}`)
    expect(check.status).toBe(404)
  })

  it('DELETE /api/gardens/:id also deletes the plants of the garden', async () => {
    const garden = await createGarden()
    const other = await createGarden({ name: 'Balcony', type: 'outdoor' })
    const plant = { nickname: 'Tomato', plantedAt: '2026-04-01', gridX: 1, gridY: 1 }
    await post('/api/plants').send({ ...plant, gardenId: garden.id })
    await post('/api/plants').send({ ...plant, gardenId: other.id })

    await del(`/api/gardens/${garden.id}`)

    const plants = await get('/api/plants')
    expect(plants.body).toHaveLength(1)
    expect(plants.body[0].gardenId).toBe(other.id)
  })

  it('DELETE /api/gardens/:id returns 404 if not found', async () => {
    const res = await del(`/api/gardens/${unknownId()}`)
    expect(res.status).toBe(404)
  })

  it('DELETE /api/gardens/:id returns 404 if the id is malformed', async () => {
    const res = await del('/api/gardens/9999')
    expect(res.status).toBe(404)
  })
})

describe('Gardens API: authentication and ownership', () => {
  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/gardens')
    expect(res.status).toBe(401)
  })

  it('returns 401 when creating a garden without a token', async () => {
    const res = await request(app).post('/api/gardens').send({ name: 'Roof', type: 'outdoor' })
    expect(res.status).toBe(401)
  })

  it('sets the logged-in user as owner', async () => {
    const { user, token: ownerToken } = await createUser()
    const garden = await createGarden(undefined, ownerToken)
    expect(garden.ownerId).toBe(user.id)
  })

  it('only lists the gardens of the logged-in user', async () => {
    const other = await createUser()
    await createGarden({ name: 'Mine', type: 'outdoor' })
    await createGarden({ name: 'Not mine', type: 'indoor' }, other.token)

    const res = await get('/api/gardens')
    expect(res.body).toHaveLength(1)
    expect(res.body[0].name).toBe('Mine')
  })

  it("returns 404 when reading another user's garden", async () => {
    const other = await createUser()
    const garden = await createGarden(undefined, other.token)

    const res = await get(`/api/gardens/${garden.id}`)
    expect(res.status).toBe(404)
  })

  it("cannot update another user's garden", async () => {
    const other = await createUser()
    const garden = await createGarden(undefined, other.token)

    const res = await put(`/api/gardens/${garden.id}`).send({ name: 'Stolen' })
    expect(res.status).toBe(404)

    const check = await get(`/api/gardens/${garden.id}`, other.token)
    expect(check.body.name).toBe('Backyard')
  })

  it("cannot delete another user's garden", async () => {
    const other = await createUser()
    const garden = await createGarden(undefined, other.token)

    const res = await del(`/api/gardens/${garden.id}`)
    expect(res.status).toBe(404)

    const check = await get(`/api/gardens/${garden.id}`, other.token)
    expect(check.status).toBe(200)
  })

  it('cannot give a garden to someone else with PUT', async () => {
    const other = await createUser()
    const garden = await createGarden()

    const res = await put(`/api/gardens/${garden.id}`).send({ ownerId: other.user.id })
    expect(res.status).toBe(200)
    expect(res.body.ownerId).toBe(garden.ownerId)
  })

  it('cannot give a garden to someone else with $set', async () => {
    const other = await createUser()
    const garden = await createGarden()

    const res = await put(`/api/gardens/${garden.id}`).send({ $set: { ownerId: other.user.id } })
    expect(res.body.ownerId).toBe(garden.ownerId)

    const list = await get('/api/gardens', other.token)
    expect(list.body).toEqual([])
  })
})

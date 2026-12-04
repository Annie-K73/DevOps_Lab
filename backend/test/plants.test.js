import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
import Species from '../src/models/species.model.js'
import { useTestDb } from './helpers/db.js'
import { createUser, authHeader } from './helpers/auth.js'

useTestDb()

let token
let garden

const get = (url, t = token) => request(app).get(url).set(authHeader(t))
const post = (url, t = token) => request(app).post(url).set(authHeader(t))
const put = (url, t = token) => request(app).put(url).set(authHeader(t))
const del = (url, t = token) => request(app).delete(url).set(authHeader(t))

async function createGarden (name, t = token) {
  const res = await post('/api/gardens', t).send({ name, type: 'outdoor' })
  return res.body
}

const plantData = () => ({
  gardenId: garden.id,
  nickname: 'My tomato',
  plantedAt: '2026-04-01',
  gridX: 1,
  gridY: 2
})

async function createPlant (data = {}, t = token) {
  const res = await post('/api/plants', t).send({ ...plantData(), ...data })
  return res.body
}

beforeEach(async () => {
  ({ token } = await createUser())
  garden = await createGarden('Backyard')
  await Species.create({
    plantId: '4054',
    botanicalName: 'Solanum lycopersicum',
    commonName: 'Tomato',
    waterEveryDays: 2
  })
})

describe('POST /api/plants', () => {
  it('adds a plant from the species database', async () => {
    const res = await post('/api/plants').send({ ...plantData(), speciesId: '4054' })
    expect(res.status).toBe(201)
    expect(res.body).toMatchObject({ id: 1, nickname: 'My tomato', speciesId: '4054', gardenId: garden.id })
    expect(res.body.species).toMatchObject({ commonName: 'Tomato', waterEveryDays: 2 })
  })

  it('adds a plant by hand, without species', async () => {
    const res = await post('/api/plants').send(plantData())
    expect(res.status).toBe(201)
    expect(res.body.speciesId).toBeNull()
  })

  it('sets the default values', async () => {
    const plant = await createPlant()
    expect(plant).toMatchObject({ status: 'active', healthScore: 100, isPotted: false })
  })

  it('gives increasing ids', async () => {
    const first = await createPlant()
    const second = await createPlant({ nickname: 'Second' })
    expect(second.id).toBe(first.id + 1)
  })

  it('returns 400 if a required field is missing', async () => {
    const { nickname, ...data } = plantData()
    const res = await post('/api/plants').send(data)
    expect(res.status).toBe(400)
  })

  it('returns 404 if the species does not exist', async () => {
    const res = await post('/api/plants').send({ ...plantData(), speciesId: 'UNKNOWN' })
    expect(res.status).toBe(404)
    expect(res.body.error).toBe('Species not found')
  })

  it('returns 404 if the garden does not exist', async () => {
    const res = await post('/api/plants').send({ ...plantData(), gardenId: 'not-an-id' })
    expect(res.status).toBe(404)
    expect(res.body.error).toBe('Garden not found')
  })

  it("returns 404 when adding a plant to another user's garden", async () => {
    const other = await createUser()
    const otherGarden = await createGarden('Not mine', other.token)

    const res = await post('/api/plants').send({ ...plantData(), gardenId: otherGarden.id })
    expect(res.status).toBe(404)
  })

  it('ignores the healthScore and status sent by the client', async () => {
    const plant = await createPlant({ healthScore: 3, status: 'archived' })
    expect(plant.healthScore).toBe(100)
    expect(plant.status).toBe('active')
  })
})

describe('GET /api/plants', () => {
  it('returns the plants of my gardens with their species', async () => {
    await createPlant({ speciesId: '4054' })
    await createPlant({ nickname: 'By hand' })

    const res = await get('/api/plants')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(2)
    expect(res.body.find(p => p.nickname === 'My tomato').species.commonName).toBe('Tomato')
  })

  it('filters by garden', async () => {
    const otherGarden = await createGarden('Balcony')
    await createPlant()
    await createPlant({ nickname: 'On the balcony', gardenId: otherGarden.id })

    const res = await get(`/api/plants?gardenId=${otherGarden.id}`)
    expect(res.body).toHaveLength(1)
    expect(res.body[0].nickname).toBe('On the balcony')
  })

  it('does not return the plants of other users', async () => {
    const other = await createUser()
    await createPlant()

    const res = await get('/api/plants', other.token)
    expect(res.body).toEqual([])
  })

  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/plants')
    expect(res.status).toBe(401)
  })
})

describe('GET /api/plants/:id', () => {
  it('returns the plant with its species', async () => {
    const plant = await createPlant({ speciesId: '4054' })
    const res = await get(`/api/plants/${plant.id}`)
    expect(res.status).toBe(200)
    expect(res.body.nickname).toBe('My tomato')
    expect(res.body.species.commonName).toBe('Tomato')
  })

  it('returns 404 if not found', async () => {
    const res = await get('/api/plants/9999')
    expect(res.status).toBe(404)
  })

  it('returns 404 if the id is not a number', async () => {
    expect((await get('/api/plants/abc')).status).toBe(404)
    expect((await del('/api/plants/abc')).status).toBe(404)
  })

  it("returns 404 for another user's plant", async () => {
    const other = await createUser()
    const plant = await createPlant()

    const res = await get(`/api/plants/${plant.id}`, other.token)
    expect(res.status).toBe(404)
  })
})

describe('PUT /api/plants/:id', () => {
  it('updates a plant', async () => {
    const plant = await createPlant()
    const res = await put(`/api/plants/${plant.id}`).send({ nickname: 'Big tomato', gridX: 5 })
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ nickname: 'Big tomato', gridX: 5, gridY: 2 })
  })

  it('archives a plant', async () => {
    const plant = await createPlant()
    const res = await put(`/api/plants/${plant.id}`).send({ status: 'archived' })
    expect(res.body.status).toBe('archived')
  })

  it('returns 400 for an unknown status', async () => {
    const plant = await createPlant()
    const res = await put(`/api/plants/${plant.id}`).send({ status: 'dead' })
    expect(res.status).toBe(400)
  })

  it('cannot change the id, the garden, the species or the health score', async () => {
    const otherGarden = await createGarden('Balcony')
    const plant = await createPlant()

    const res = await put(`/api/plants/${plant.id}`).send({
      id: 99, gardenId: otherGarden.id, speciesId: '4054', healthScore: 3
    })
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ id: plant.id, gardenId: garden.id, speciesId: null, healthScore: 100 })
  })

  it("returns 404 for another user's plant", async () => {
    const other = await createUser()
    const plant = await createPlant()

    const res = await put(`/api/plants/${plant.id}`, other.token).send({ nickname: 'Stolen' })
    expect(res.status).toBe(404)
  })
})

describe('DELETE /api/plants/:id', () => {
  it('deletes a plant', async () => {
    const plant = await createPlant()
    const res = await del(`/api/plants/${plant.id}`)
    expect(res.status).toBe(204)

    const check = await get(`/api/plants/${plant.id}`)
    expect(check.status).toBe(404)
  })

  it('returns 404 if not found', async () => {
    const res = await del('/api/plants/9999')
    expect(res.status).toBe(404)
  })

  it("cannot delete another user's plant", async () => {
    const other = await createUser()
    const plant = await createPlant()

    const res = await del(`/api/plants/${plant.id}`, other.token)
    expect(res.status).toBe(404)
    expect((await get(`/api/plants/${plant.id}`)).status).toBe(200)
  })
})

import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import jwt from 'jsonwebtoken'
import app from '../../src/app.js'
import User from '../../src/models/user.model.js'
import Garden from '../../src/models/garden.model.js'
import Plant from '../../src/models/plants.model.js'
import CareLog from '../../src/models/careLogs.model.js'
import { useTestDb } from '../helpers/db.js'
import { createUser, authHeader } from '../helpers/auth.js'

useTestDb()

let token
let user
let credentials

beforeEach(async () => {
  ({ token, user, credentials } = await createUser({ name: 'Nils' }))
})

async function addGarden (name, t = token) {
  const res = await request(app).post('/api/gardens').set(authHeader(t)).send({ name, type: 'outdoor' })
  return res.body
}

async function addPlant (gardenId, t = token) {
  const res = await request(app)
    .post('/api/plants')
    .set(authHeader(t))
    .send({ gardenId, nickname: 'Tomato', plantedAt: '2026-04-01', gridX: 1, gridY: 1 })
  return res.body
}

async function addCareLog (plantId, t = token) {
  await request(app).post('/api/care-logs').set(authHeader(t)).send({ plantId, action: 'water' })
}

describe('requireAuth', () => {
  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/users/me')
    expect(res.status).toBe(401)
    expect(res.body.error).toBe('Authentication required')
  })

  it('returns 401 if the header is not "Bearer <token>"', async () => {
    const res = await request(app).get('/api/users/me').set('Authorization', token)
    expect(res.status).toBe(401)
  })

  it('returns 401 with an invalid token', async () => {
    const res = await request(app).get('/api/users/me').set(authHeader('not-a-token'))
    expect(res.status).toBe(401)
    expect(res.body.error).toBe('Invalid or expired token')
  })

  it('returns 401 with an expired token', async () => {
    const expired = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: -10 })
    const res = await request(app).get('/api/users/me').set(authHeader(expired))
    expect(res.status).toBe(401)
  })
})

describe('GET /api/users/me', () => {
  it('returns the logged-in user', async () => {
    const res = await request(app).get('/api/users/me').set(authHeader(token))
    expect(res.status).toBe(200)
    expect(res.body).toMatchObject({ id: user.id, name: 'Nils', role: 'gardener' })
    expect(res.body).not.toHaveProperty('passwordHash')
  })

  it('has default notification preferences', async () => {
    const res = await request(app).get('/api/users/me').set(authHeader(token))
    expect(res.body.notifPrefs).toEqual({
      channels: ['email', 'app'],
      quietHours: { start: null, end: null },
      summary: 'none'
    })
  })
})

describe('PATCH /api/users/me', () => {
  it('updates the name and formats the city', async () => {
    const res = await request(app)
      .patch('/api/users/me')
      .set(authHeader(token))
      .send({ name: 'Nils D.', city: 'saint-étienne' })
    expect(res.status).toBe(200)
    expect(res.body.name).toBe('Nils D.')
    expect(res.body.city).toBe('Saint-Étienne')
  })

  it('updates some notification preferences and keeps the others', async () => {
    await request(app)
      .patch('/api/users/me')
      .set(authHeader(token))
      .send({ notifPrefs: { summary: 'weekly' } })
    const res = await request(app)
      .patch('/api/users/me')
      .set(authHeader(token))
      .send({ notifPrefs: { quietHours: { start: '22:00', end: '07:30' } } })

    expect(res.status).toBe(200)
    expect(res.body.notifPrefs).toEqual({
      channels: ['email', 'app'],
      quietHours: { start: '22:00', end: '07:30' },
      summary: 'weekly'
    })
  })

  it('returns 400 for an unknown notification channel', async () => {
    const res = await request(app)
      .patch('/api/users/me')
      .set(authHeader(token))
      .send({ notifPrefs: { channels: ['email', 'pigeon'] } })
    expect(res.status).toBe(400)
  })

  it('cannot change the role, email or password', async () => {
    const res = await request(app)
      .patch('/api/users/me')
      .set(authHeader(token))
      .send({ role: 'admin', email: 'hacker@example.com', password: 'newpassword' })
    expect(res.body.role).toBe('gardener')
    expect(res.body.email).toBe(credentials.email)

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: credentials.email, password: credentials.password })
    expect(login.status).toBe(200)
  })
})

describe('GET /api/users/me/export', () => {
  it('downloads the user and their gardens as a JSON file', async () => {
    await addGarden('Backyard')

    const res = await request(app).get('/api/users/me/export').set(authHeader(token))
    expect(res.status).toBe(200)
    expect(res.headers['content-disposition']).toMatch(/attachment; filename="iggt-export.json"/)
    expect(res.body.user.id).toBe(user.id)
    expect(res.body.gardens).toHaveLength(1)
    expect(res.body.gardens[0].name).toBe('Backyard')
  })

  it('includes the plants of the user', async () => {
    const garden = await addGarden('Backyard')
    await addPlant(garden.id)

    const res = await request(app).get('/api/users/me/export').set(authHeader(token))
    expect(res.body.plants).toHaveLength(1)
    expect(res.body.plants[0].nickname).toBe('Tomato')
  })

  it('includes the care history of the user', async () => {
    const plant = await addPlant((await addGarden('Backyard')).id)
    await addCareLog(plant.id)

    const res = await request(app).get('/api/users/me/export').set(authHeader(token))
    expect(res.body.careLogs).toHaveLength(1)
    expect(res.body.careLogs[0].action).toBe('water')
  })

  it('does not include the gardens of other users', async () => {
    const other = await createUser()
    await addGarden('Not mine', other.token)

    const res = await request(app).get('/api/users/me/export').set(authHeader(token))
    expect(res.body.gardens).toEqual([])
  })
})

describe('DELETE /api/users/me', () => {
  it('deletes the account and the user gardens', async () => {
    await addGarden('Backyard')

    const res = await request(app).delete('/api/users/me').set(authHeader(token))
    expect(res.status).toBe(204)
    expect(await User.countDocuments({ _id: user.id })).toBe(0)
    expect(await Garden.countDocuments({ ownerId: user.id })).toBe(0)
  })

  it('deletes the plants of the user but not those of other users', async () => {
    const other = await createUser()
    await addPlant((await addGarden('Mine')).id)
    await addPlant((await addGarden('Theirs', other.token)).id, other.token)

    await request(app).delete('/api/users/me').set(authHeader(token))
    expect(await Plant.countDocuments()).toBe(1)
  })

  it('deletes the care history of the user but not that of other users', async () => {
    const other = await createUser()
    await addCareLog((await addPlant((await addGarden('Mine')).id)).id)
    const otherPlant = await addPlant((await addGarden('Theirs', other.token)).id, other.token)
    await addCareLog(otherPlant.id, other.token)

    await request(app).delete('/api/users/me').set(authHeader(token))
    expect(await CareLog.countDocuments()).toBe(1)
  })

  it('does not delete the gardens of other users', async () => {
    const other = await createUser()
    await addGarden('Still here', other.token)

    await request(app).delete('/api/users/me').set(authHeader(token))
    expect(await Garden.countDocuments({ ownerId: other.user.id })).toBe(1)
  })

  it('makes the token and the password unusable', async () => {
    await request(app).delete('/api/users/me').set(authHeader(token))

    const me = await request(app).get('/api/users/me').set(authHeader(token))
    expect(me.status).toBe(401)

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: credentials.email, password: credentials.password })
    expect(login.status).toBe(401)
  })
})

import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
import Species from '../src/models/species.model.js'
import { useTestDb } from './helpers/db.js'
import { createUser, authHeader } from './helpers/auth.js'

useTestDb()

let adminToken
const admin = () => authHeader(adminToken)

const testSpecies = [
  {
    plantId: 'ABELIA-1',
    botanicalName: 'Abelia chinensis',
    commonName: 'Abelia',
    plantType: 'Shrub',
    waterNeeds: 'Low',
    lightNeeds: 'Full sun',
    climateZones: 'Temperate'
  },
  {
    plantId: 'LAVENDER-1',
    botanicalName: 'Lavandula angustifolia',
    commonName: 'English lavender',
    plantType: 'Shrub',
    waterNeeds: 'Low',
    lightNeeds: 'Full sun',
    climateZones: 'Mediterranean'
  }
]

describe('Species API', () => {
  beforeEach(async () => {
    await Species.deleteMany({})
    await Species.insertMany(testSpecies)

    const adminUser = await createUser({ role: 'admin' })
    adminToken = adminUser.token
  })

  describe('Search', () => {
    it('should search by common name', async () => {
      const res = await request(app)
        .get('/api/species/search?q=lavender')

      expect(res.status).toBe(200)
      expect(res.body.success).toBe(true)
      expect(res.body.data.length).toBeGreaterThan(0)
    })

    it('should search by botanical name', async () => {
      const res = await request(app)
        .get('/api/species/search?q=Lavandula')

      expect(res.status).toBe(200)
      expect(res.body.data[0].botanicalName).toBe('Lavandula angustifolia')
    })

    it('should support case-insensitive searches', async () => {
      const res = await request(app)
        .get('/api/species/search?q=LAVENDER')

      expect(res.status).toBe(200)
      expect(res.body.data.length).toBeGreaterThan(0)
    })

    it('should support partial searches', async () => {
      const res = await request(app)
        .get('/api/species/search?q=lav')

      expect(res.status).toBe(200)
      expect(res.body.data.length).toBeGreaterThan(0)
    })

    it('should return an empty array when no species match', async () => {
      const res = await request(app)
        .get('/api/species/search?q=unknownplant')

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
        .get('/api/species/search?q=a&limit=1')

      expect(res.status).toBe(200)
      expect(res.body.returned).toBeLessThanOrEqual(1)
    })

    it('should rank exact matches first', async () => {
      const res = await request(app)
        .get('/api/species/search?q=Abelia')

      expect(res.status).toBe(200)
      expect(res.body.data[0].commonName).toBe('Abelia')
    })
  })

  describe('CRUD', () => {
    const newSpecies = {
      plantId: 'TEST-1',
      botanicalName: 'Testus plantus',
      commonName: 'Test plant'
    }

    it('GET /api/species returns all species', async () => {
      const res = await request(app)
        .get('/api/species')

      expect(res.status).toBe(200)
      expect(res.body).toHaveLength(2)
    })

    it('GET /api/species/:id returns a species', async () => {
      const res = await request(app)
        .get('/api/species/ABELIA-1')

      expect(res.status).toBe(200)
      expect(res.body.botanicalName).toBe('Abelia chinensis')
    })

    it('GET /api/species/:id returns 404 if not found', async () => {
      const res = await request(app)
        .get('/api/species/UNKNOWN')

      expect(res.status).toBe(404)
    })

    it('POST /api/species creates a species', async () => {
      const res = await request(app)
        .post('/api/species').set(admin())
        .send(newSpecies)

      expect(res.status).toBe(201)
      expect(res.body.plantId).toBe('TEST-1')
      expect(res.body.commonName).toBe('Test plant')
    })

    it('POST /api/species returns 409 if the ID already exists', async () => {
      await request(app)
        .post('/api/species').set(admin())
        .send(newSpecies)

      const res = await request(app)
        .post('/api/species').set(admin())
        .send(newSpecies)

      expect(res.status).toBe(409)
    })

    it('POST /api/species returns 400 if required fields are missing', async () => {
      const res = await request(app)
        .post('/api/species').set(admin())
        .send({ plantId: 'TEST-2' })

      expect(res.status).toBe(400)
      expect(res.body.missingFields).toEqual([
        'botanicalName',
        'commonName'
      ])
    })

    it('POST /api/species returns 400 if the body is an array', async () => {
      const res = await request(app)
        .post('/api/species').set(admin())
        .send([newSpecies])

      expect(res.status).toBe(400)
    })

    it('PUT /api/species/:id updates a species but keeps its ID', async () => {
      const res = await request(app)
        .put('/api/species/ABELIA-1').set(admin())
        .send({
          plantId: 'OTHER',
          commonName: 'Renamed plant'
        })

      expect(res.status).toBe(200)
      expect(res.body.commonName).toBe('Renamed plant')
      expect(res.body.plantId).toBe('ABELIA-1')
    })

    it('PUT /api/species/:id returns 400 if the body is an array', async () => {
      const res = await request(app)
        .put('/api/species/ABELIA-1').set(admin())
        .send([1, 2])

      expect(res.status).toBe(400)
    })

    it('PUT /api/species/:id returns 404 if not found', async () => {
      const res = await request(app)
        .put('/api/species/UNKNOWN').set(admin())
        .send({ commonName: 'Unknown' })

      expect(res.status).toBe(404)
    })

    it('DELETE /api/species/:id deletes a species', async () => {
      const res = await request(app)
        .delete('/api/species/ABELIA-1').set(admin())

      expect(res.status).toBe(204)

      const check = await request(app)
        .get('/api/species/ABELIA-1')

      expect(check.status).toBe(404)
    })

    it('DELETE /api/species/:id returns 404 if not found', async () => {
      const res = await request(app)
        .delete('/api/species/UNKNOWN').set(admin())

      expect(res.status).toBe(404)
    })
  })

  describe('Care information', () => {
    const careInfo = {
      waterEveryDays: 2,
      tempMinC: 10,
      tempMaxC: 30,
      soilPh: 6.5,
      spacingCm: 50,
      companions: ['LAVENDER-1'],
      incompatibles: ['FENNEL-1']
    }

    it('is empty by default', async () => {
      const res = await request(app)
        .get('/api/species/ABELIA-1')

      expect(res.body.waterEveryDays).toBeUndefined()
      expect(res.body.companions).toEqual([])
      expect(res.body.incompatibles).toEqual([])
    })

    it('can be filled in by an admin', async () => {
      const res = await request(app)
        .put('/api/species/ABELIA-1').set(admin())
        .send(careInfo)

      expect(res.status).toBe(200)
      expect(res.body).toMatchObject(careInfo)
    })

    it('rejects a soil pH outside 0-14', async () => {
      const res = await request(app)
        .put('/api/species/ABELIA-1').set(admin())
        .send({ soilPh: 20 })

      expect(res.status).toBe(400)
    })

    it('rejects watering less than every day', async () => {
      const res = await request(app)
        .put('/api/species/ABELIA-1').set(admin())
        .send({ waterEveryDays: 0 })

      expect(res.status).toBe(400)
    })

    it('rejects a negative spacing', async () => {
      const res = await request(app)
        .put('/api/species/ABELIA-1').set(admin())
        .send({ spacingCm: -5 })

      expect(res.status).toBe(400)
    })
  })

  describe('Permissions', () => {
    const newSpecies = { plantId: 'TEST-1', botanicalName: 'Testus plantus', commonName: 'Test plant' }

    it('lets a visitor read and search species without an account', async () => {
      const list = await request(app).get('/api/species')
      const search = await request(app).get('/api/species/search?q=lav')
      expect(list.status).toBe(200)
      expect(search.status).toBe(200)
    })

    it('returns 401 when creating a species without a token', async () => {
      const res = await request(app).post('/api/species').send(newSpecies)
      expect(res.status).toBe(401)
    })

    it('returns 403 when a gardener tries to create a species', async () => {
      const { token } = await createUser()
      const res = await request(app).post('/api/species').set(authHeader(token)).send(newSpecies)
      expect(res.status).toBe(403)
    })

    it('returns 403 when a gardener tries to update or delete a species', async () => {
      const { token } = await createUser()
      const update = await request(app)
        .put('/api/species/ABELIA-1')
        .set(authHeader(token))
        .send({ commonName: 'Hacked' })
      const remove = await request(app).delete('/api/species/ABELIA-1').set(authHeader(token))

      expect(update.status).toBe(403)
      expect(remove.status).toBe(403)
      expect((await Species.findOne({ plantId: 'ABELIA-1' })).commonName).toBe('Abelia')
    })
  })
})

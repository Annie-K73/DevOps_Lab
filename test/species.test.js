
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import request from 'supertest'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import app from '../src/app.js'
import Species from '../src/models/species.model.js'

dotenv.config()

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
  beforeAll(async () => {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not defined')
    }

    await mongoose.connect(process.env.MONGO_URI)
  })

  beforeEach(async () => {
    await Species.deleteMany({})
    await Species.insertMany(testSpecies)
  })

  afterAll(async () => {
    await mongoose.disconnect()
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
        .post('/api/species')
        .send(newSpecies)

      expect(res.status).toBe(201)
      expect(res.body.plantId).toBe('TEST-1')
      expect(res.body.commonName).toBe('Test plant')
    })

    it('POST /api/species returns 409 if the ID already exists', async () => {
      await request(app)
        .post('/api/species')
        .send(newSpecies)

      const res = await request(app)
        .post('/api/species')
        .send(newSpecies)

      expect(res.status).toBe(409)
    })

    it('POST /api/species returns 400 if required fields are missing', async () => {
      const res = await request(app)
        .post('/api/species')
        .send({ plantId: 'TEST-2' })

      expect(res.status).toBe(400)
      expect(res.body.missingFields).toEqual([
        'botanicalName',
        'commonName'
      ])
    })

    it('POST /api/species returns 400 if the body is an array', async () => {
      const res = await request(app)
        .post('/api/species')
        .send([newSpecies])

      expect(res.status).toBe(400)
    })

    it('PUT /api/species/:id updates a species but keeps its ID', async () => {
      const res = await request(app)
        .put('/api/species/ABELIA-1')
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
        .put('/api/species/ABELIA-1')
        .send([1, 2])

      expect(res.status).toBe(400)
    })

    it('PUT /api/species/:id returns 404 if not found', async () => {
      const res = await request(app)
        .put('/api/species/UNKNOWN')
        .send({ commonName: 'Unknown' })

      expect(res.status).toBe(404)
    })

    it('DELETE /api/species/:id deletes a species', async () => {
      const res = await request(app)
        .delete('/api/species/ABELIA-1')

      expect(res.status).toBe(204)

      const check = await request(app)
        .get('/api/species/ABELIA-1')

      expect(check.status).toBe(404)
    })

    it('DELETE /api/species/:id returns 404 if not found', async () => {
      const res = await request(app)
        .delete('/api/species/UNKNOWN')

      expect(res.status).toBe(404)
    })
  })
})

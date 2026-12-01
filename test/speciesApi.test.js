
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import request from 'supertest'
import mongoose from 'mongoose'
import dotenv from 'dotenv'

import app from '../../src/app.js'
import Species from '../../src/models/species.model.js'

dotenv.config()

describe('Species API integration tests', () => {
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_TEST_URI)
  })

  beforeEach(async () => {
    await Species.deleteMany({})
  })

  afterAll(async () => {
    await mongoose.disconnect()
  })

  it('creates a species and then returns it in the list', async () => {
    const speciesData = {
      plantId: 'TEST001',
      botanicalName: 'Lavandula test',
      commonName: 'Test lavender',
      plantType: 'Shrub',
      waterNeeds: 'Low',
      lightNeeds: 'Full sun',
      climateZones: 'Mediterranean'
    }

    const createRes = await request(app)
      .post('/api/species')
      .send(speciesData)

    expect(createRes.status).toBe(201)
    expect(createRes.body).toHaveProperty('_id')
    expect(createRes.body.plantId).toBe('TEST001')

    const listRes = await request(app)
      .get('/api/species')

    expect(listRes.status).toBe(200)
    expect(Array.isArray(listRes.body)).toBe(true)
    expect(listRes.body.length).toBe(1)
    expect(listRes.body[0].commonName).toBe('Test lavender')
  })

  it('returns 404 when a species does not exist', async () => {
    const res = await request(app)
      .get('/api/species/UNKNOWN')

    expect(res.status).toBe(404)
  })
})

import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import app from '../../src/app.js'
import Species from '../../src/models/species.model.js'
import CareTask from '../../src/models/careTask.model.js'
import { useTestDb } from '../helpers/db.js'
import { createUser, authHeader } from '../helpers/auth.js'

useTestDb()

const DAY = 24 * 60 * 60 * 1000
const HOUR = 60 * 60 * 1000

let token
let garden

const get = (url, t = token) => request(app).get(url).set(authHeader(t))
const post = (url, t = token) => request(app).post(url).set(authHeader(t))
const del = (url, t = token) => request(app).delete(url).set(authHeader(t))

async function createPlant (data = {}, t = token, gardenId = garden.id) {
  const res = await post('/api/plants', t).send({
    gardenId, nickname: 'Tomato', plantedAt: '2026-04-01', gridX: 1, gridY: 1, ...data
  })
  return res.body
}

async function firstTask (plantId) {
  const res = await get(`/api/care-tasks?plantId=${plantId}`)
  return res.body[0]
}

beforeEach(async () => {
  ({ token } = await createUser())
  garden = (await post('/api/gardens').send({ name: 'Backyard', type: 'outdoor' })).body
  await Species.create({
    plantId: '4054', botanicalName: 'Solanum lycopersicum', commonName: 'Tomato', waterEveryDays: 2
  })
})

describe('Care plan created with a new plant', () => {
  it('creates a watering task every waterEveryDays of the species', async () => {
    const plant = await createPlant({ speciesId: '4054' })
    const res = await get(`/api/care-tasks?plantId=${plant.id}`)
    expect(res.body).toHaveLength(1)
    expect(res.body[0]).toMatchObject({ plantId: plant.id, type: 'water', recurrenceDays: 2, status: 'pending' })
  })

  it('waters every 3 days by default when there is no species', async () => {
    const plant = await createPlant()
    const task = await firstTask(plant.id)
    expect(task.recurrenceDays).toBe(3)
  })

  it('makes the first task due now', async () => {
    const plant = await createPlant()
    const task = await firstTask(plant.id)
    expect(Math.abs(new Date(task.dueAt) - Date.now())).toBeLessThan(HOUR)
  })
})

describe('GET /api/care-tasks', () => {
  it('returns my tasks, the most urgent first', async () => {
    const first = await createPlant({ nickname: 'First' })
    const second = await createPlant({ nickname: 'Second' })
    await CareTask.updateOne({ plantId: first.id }, { dueAt: new Date(Date.now() + 2 * DAY) })

    const res = await get('/api/care-tasks')
    expect(res.status).toBe(200)
    expect(res.body.map(t => t.plantId)).toEqual([second.id, first.id])
  })

  it('filters by status', async () => {
    const plant = await createPlant()
    await post(`/api/care-tasks/${(await firstTask(plant.id)).id}/complete`)

    const pending = await get('/api/care-tasks?status=pending')
    const done = await get('/api/care-tasks?status=done')
    expect(pending.body).toHaveLength(1)
    expect(done.body).toHaveLength(1)
  })

  it("returns 404 when filtering on another user's plant", async () => {
    const plant = await createPlant()
    const other = await createUser()

    const res = await get(`/api/care-tasks?plantId=${plant.id}`, other.token)
    expect(res.status).toBe(404)
  })

  it("does not return another user's tasks", async () => {
    await createPlant()
    const other = await createUser()

    const res = await get('/api/care-tasks', other.token)
    expect(res.body).toEqual([])
  })

  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/care-tasks')
    expect(res.status).toBe(401)
  })
})

describe('POST /api/care-tasks/:id/complete', () => {
  it('marks the task as done', async () => {
    const plant = await createPlant()
    const task = await firstTask(plant.id)

    const res = await post(`/api/care-tasks/${task.id}/complete`)
    expect(res.status).toBe(200)
    expect(res.body.task.status).toBe('done')
  })

  it('saves the care action in the plant history', async () => {
    const plant = await createPlant()
    await post(`/api/care-tasks/${(await firstTask(plant.id)).id}/complete`)

    const history = await get(`/api/care-logs?plantId=${plant.id}`)
    expect(history.body).toHaveLength(1)
    expect(history.body[0]).toMatchObject({ kind: 'care', action: 'water' })
  })

  it('plans the next task recurrenceDays later', async () => {
    const plant = await createPlant({ speciesId: '4054' })
    const res = await post(`/api/care-tasks/${(await firstTask(plant.id)).id}/complete`)

    expect(res.body.next).toMatchObject({ type: 'water', status: 'pending', recurrenceDays: 2 })
    const inDays = (new Date(res.body.next.dueAt) - Date.now()) / DAY
    expect(Math.round(inDays)).toBe(2)
  })

  it('returns 400 if the task is already done', async () => {
    const plant = await createPlant()
    const task = await firstTask(plant.id)
    await post(`/api/care-tasks/${task.id}/complete`)

    const res = await post(`/api/care-tasks/${task.id}/complete`)
    expect(res.status).toBe(400)
  })

  it('returns 404 for an unknown task', async () => {
    const res = await post('/api/care-tasks/unknown/complete')
    expect(res.status).toBe(404)
  })

  it("returns 404 for another user's task", async () => {
    const plant = await createPlant()
    const task = await firstTask(plant.id)
    const other = await createUser()

    const res = await post(`/api/care-tasks/${task.id}/complete`, other.token)
    expect(res.status).toBe(404)
  })
})

describe('POST /api/care-tasks/:id/snooze', () => {
  it('moves the task 24 hours later by default', async () => {
    const plant = await createPlant()
    const task = await firstTask(plant.id)

    const res = await post(`/api/care-tasks/${task.id}/snooze`)
    expect(res.status).toBe(200)
    expect(Math.round((new Date(res.body.dueAt) - Date.now()) / HOUR)).toBe(24)
  })

  it('moves the task by the given hours and saves the reason', async () => {
    const plant = await createPlant()
    const task = await firstTask(plant.id)

    const res = await post(`/api/care-tasks/${task.id}/snooze`).send({ hours: 6, reason: 'Rain is coming' })
    expect(Math.round((new Date(res.body.dueAt) - Date.now()) / HOUR)).toBe(6)
    expect(res.body.postponeReason).toBe('Rain is coming')
  })

  it('counts from the planned date for a future task', async () => {
    const plant = await createPlant()
    const task = await firstTask(plant.id)
    const planned = new Date(Date.now() + 2 * DAY)
    await CareTask.updateOne({ _id: task.id }, { dueAt: planned })

    const res = await post(`/api/care-tasks/${task.id}/snooze`).send({ hours: 6 })
    expect(new Date(res.body.dueAt) - planned).toBe(6 * HOUR)
  })

  it('returns 400 for an invalid number of hours', async () => {
    const plant = await createPlant()
    const task = await firstTask(plant.id)

    for (const hours of [-2, 0, 1000, 'tomorrow']) {
      const res = await post(`/api/care-tasks/${task.id}/snooze`).send({ hours })
      expect(res.status).toBe(400)
    }
  })
})

describe('POST /api/care-tasks/:id/skip', () => {
  it('skips the task and plans the next one', async () => {
    const plant = await createPlant()
    const res = await post(`/api/care-tasks/${(await firstTask(plant.id)).id}/skip`)

    expect(res.status).toBe(200)
    expect(res.body.task.status).toBe('skipped')
    expect(res.body.next.status).toBe('pending')
  })

  it('does not add anything to the history', async () => {
    const plant = await createPlant()
    await post(`/api/care-tasks/${(await firstTask(plant.id)).id}/skip`)

    const history = await get(`/api/care-logs?plantId=${plant.id}`)
    expect(history.body).toEqual([])
  })
})

describe('Deleting', () => {
  it('deleting a plant also deletes its tasks', async () => {
    const plant = await createPlant()
    await del(`/api/plants/${plant.id}`)
    expect(await CareTask.countDocuments()).toBe(0)
  })

  it('deleting a garden also deletes the tasks of its plants', async () => {
    await createPlant()
    await del(`/api/gardens/${garden.id}`)
    expect(await CareTask.countDocuments()).toBe(0)
  })

  it('deleting the account also deletes the tasks, and the export includes them', async () => {
    await createPlant()

    const exported = await get('/api/users/me/export')
    expect(exported.body.careTasks).toHaveLength(1)

    await del('/api/users/me')
    expect(await CareTask.countDocuments()).toBe(0)
  })
})

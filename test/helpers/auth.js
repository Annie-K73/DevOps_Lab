import request from 'supertest'
import app from '../../src/app.js'
import User from '../../src/models/user.model.js'

let counter = 0

export async function createUser ({ role = 'gardener', ...data } = {}) {
  counter += 1
  const credentials = {
    name: 'Test user',
    email: `user${counter}@test.com`,
    password: 'password123',
    ...data
  }

  const res = await request(app).post('/api/auth/register').send(credentials)
  if (role === 'admin') {
    await User.updateOne({ _id: res.body.user.id }, { role: 'admin' })
  }

  return { user: res.body.user, token: res.body.token, credentials }
}

export const authHeader = token => ({ Authorization: `Bearer ${token}` })

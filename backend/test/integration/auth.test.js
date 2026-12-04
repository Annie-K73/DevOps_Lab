import { describe, it, expect } from 'vitest'
import request from 'supertest'
import app from '../../src/app.js'
import User from '../../src/models/user.model.js'
import { useTestDb } from '../helpers/db.js'
import { authHeader } from '../helpers/auth.js'

useTestDb()

const newUser = { name: 'Nils', email: 'nils@example.com', password: 'password123' }

describe('POST /api/auth/register', () => {
  it('creates an account and returns the user and a token', async () => {
    const res = await request(app).post('/api/auth/register').send(newUser)
    expect(res.status).toBe(201)
    expect(res.body.token).toEqual(expect.any(String))
    expect(res.body.user).toMatchObject({ name: 'Nils', email: 'nils@example.com', role: 'gardener' })
    expect(res.body.user).toHaveProperty('id')
  })

  it('never returns the password', async () => {
    const res = await request(app).post('/api/auth/register').send(newUser)
    expect(res.body.user).not.toHaveProperty('passwordHash')
    expect(res.body.user).not.toHaveProperty('password')
  })

  it('stores the password hashed', async () => {
    await request(app).post('/api/auth/register').send(newUser)
    const stored = await User.findOne({ email: newUser.email })
    expect(stored.passwordHash).not.toBe(newUser.password)
    expect(stored.passwordHash).toMatch(/^\$2[aby]\$/)
  })

  it('stores the email in lowercase', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...newUser, email: 'Nils@Example.COM' })
    expect(res.status).toBe(201)
    expect(res.body.user.email).toBe('nils@example.com')
  })

  it('always creates a gardener, even if the request asks for admin', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...newUser, role: 'admin' })
    expect(res.body.user.role).toBe('gardener')
  })

  it('returns 409 if the email is already used', async () => {
    await request(app).post('/api/auth/register').send(newUser)
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...newUser, email: 'NILS@example.com' })
    expect(res.status).toBe(409)
  })

  it('returns 400 if the email is invalid', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...newUser, email: 'nope' })
    expect(res.status).toBe(400)
  })

  it('returns 400 if the password is too short', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...newUser, password: 'short' })
    expect(res.status).toBe(400)
  })

  it('returns 400 if the body is empty', async () => {
    const res = await request(app).post('/api/auth/register').send({})
    expect(res.status).toBe(400)
  })
})

describe('POST /api/auth/login', () => {
  it('logs in with the right email and password', async () => {
    await request(app).post('/api/auth/register').send(newUser)
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: newUser.email, password: newUser.password })
    expect(res.status).toBe(200)
    expect(res.body.token).toEqual(expect.any(String))
    expect(res.body.user.email).toBe(newUser.email)
  })

  it('accepts the email with different case', async () => {
    await request(app).post('/api/auth/register').send(newUser)
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'NILS@EXAMPLE.COM', password: newUser.password })
    expect(res.status).toBe(200)
  })

  it('returns a token that gives access to protected routes', async () => {
    await request(app).post('/api/auth/register').send(newUser)
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: newUser.email, password: newUser.password })

    const me = await request(app).get('/api/users/me').set(authHeader(login.body.token))
    expect(me.status).toBe(200)
  })

  it('returns 401 with a wrong password', async () => {
    await request(app).post('/api/auth/register').send(newUser)
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: newUser.email, password: 'wrong-password' })
    expect(res.status).toBe(401)
    expect(res.body.error).toBe('Invalid email or password')
  })

  it('returns the same 401 for an unknown email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'unknown@example.com', password: 'password123' })
    expect(res.status).toBe(401)
    expect(res.body.error).toBe('Invalid email or password')
  })

  it('returns 400 if the password is not a string', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: newUser.email, password: { a: 1 } })
    expect(res.status).toBe(400)
  })

  it('returns 400 if the password is missing', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: newUser.email })
    expect(res.status).toBe(400)
  })
})

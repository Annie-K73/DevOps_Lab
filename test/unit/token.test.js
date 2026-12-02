import { describe, it, expect } from 'vitest'
import jwt from 'jsonwebtoken'
import { signToken, verifyToken } from '../../src/utils/token.js'

const user = { id: '665f1c2e8a3b4c5d6e7f8a9b' }

describe('signToken / verifyToken', () => {
  it('creates a token that can be read back', () => {
    const payload = verifyToken(signToken(user))
    expect(payload.sub).toBe(user.id)
  })

  it('only puts the user id in the token', () => {
    const payload = verifyToken(signToken({ ...user, email: 'a@b.com', passwordHash: 'x' }))
    expect(Object.keys(payload).sort()).toEqual(['exp', 'iat', 'sub'])
  })

  it('rejects a token whose content was modified', () => {
    const [header, , signature] = signToken(user).split('.')
    const fakePayload = Buffer.from(JSON.stringify({ sub: 'someone-else' })).toString('base64url')
    expect(() => verifyToken(`${header}.${fakePayload}.${signature}`)).toThrow('invalid signature')
  })

  it('rejects a token signed with another secret', () => {
    const token = jwt.sign({ sub: user.id }, 'another-secret')
    expect(() => verifyToken(token)).toThrow('invalid signature')
  })

  it('rejects an expired token', () => {
    const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: -10 })
    expect(() => verifyToken(token)).toThrow('jwt expired')
  })
})

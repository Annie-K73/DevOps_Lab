import { describe, it, expect } from 'vitest'
import { isValidUser } from '../../src/utils/userValidation.js'

const validUser = { name: 'Nils', email: 'nils@example.com', password: 'password123' }

describe('isValidUser', () => {
  it('returns true for a valid user', () => {
    expect(isValidUser(validUser)).toBe(true)
  })

  it('returns true when the email has spaces around it', () => {
    expect(isValidUser({ ...validUser, email: '  nils@example.com ' })).toBe(true)
  })

  it('returns false if name is missing', () => {
    expect(isValidUser({ ...validUser, name: undefined })).toBe(false)
  })

  it('returns false if name is empty', () => {
    expect(isValidUser({ ...validUser, name: '   ' })).toBe(false)
  })

  it('returns false if email has no @', () => {
    expect(isValidUser({ ...validUser, email: 'nils.example.com' })).toBe(false)
  })

  it('returns false if email has no domain extension', () => {
    expect(isValidUser({ ...validUser, email: 'nils@example' })).toBe(false)
  })

  it('returns false if password is shorter than 8 characters', () => {
    expect(isValidUser({ ...validUser, password: '1234567' })).toBe(false)
  })

  it('returns false if password is not a string', () => {
    expect(isValidUser({ ...validUser, password: 12345678 })).toBe(false)
  })

  it('returns false if there is no data', () => {
    expect(isValidUser(undefined)).toBe(false)
    expect(isValidUser(null)).toBe(false)
  })
})

<<<<<<< HEAD
/**
 * Test database helper.
 * Starts a throwaway MongoDB in memory, so tests never touch Atlas
 * and run the same way locally and in CI (no internet, no password).
 *
 * Usage, at the top of a test file that needs the database:
 *   import { useTestDb } from './helpers/db.js'
 *   useTestDb()
 */
import { beforeAll, afterAll, afterEach } from 'vitest'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'

export function useTestDb () {
  let mongo

  // First run downloads the MongoDB binary (cached afterwards): allow time
  beforeAll(async () => {
    mongo = await MongoMemoryServer.create()
    await mongoose.connect(mongo.getUri())
  }, 120_000)

  // Each test starts from an empty database: tests don't depend on each other
  afterEach(async () => {
    const collections = await mongoose.connection.db.collections()
    for (const collection of collections) {
      await collection.deleteMany({})
    }
  })

  afterAll(async () => {
    await mongoose.disconnect()
    await mongo.stop()
  })
}
=======
/**
 * Test database helper.
 * Starts a throwaway MongoDB in memory, so tests never touch Atlas
 * and run the same way locally and in CI (no internet, no password).
 *
 * Usage, at the top of a test file that needs the database:
 *   import { useTestDb } from './helpers/db.js'
 *   useTestDb()
 */
import { beforeAll, afterAll, afterEach } from 'vitest'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'

export function useTestDb () {
  let mongo

  // First run downloads the MongoDB binary (cached afterwards): allow time
  beforeAll(async () => {
    mongo = await MongoMemoryServer.create()
    await mongoose.connect(mongo.getUri())
  }, 120_000)

  // Each test starts from an empty database: tests don't depend on each other
  afterEach(async () => {
    const collections = await mongoose.connection.db.collections()
    for (const collection of collections) {
      await collection.deleteMany({})
    }
  })

  afterAll(async () => {
    await mongoose.disconnect()
    await mongo.stop()
  })
}
>>>>>>> bc0b20478a4635a53fce62a67906e12778894276

/**
 * Vitest configuration.
 * Coverage thresholds act as a quality gate: `npm test -- --coverage`
 * exits with an error (and CI fails) if coverage drops below them.
 */
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    env: {
      JWT_SECRET: 'test-secret',
      BCRYPT_ROUNDS: '4'
    },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.js'],
      // Server entrypoint only opens a port; tests import app.js directly
      exclude: ['src/index.js'],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 70,
        statements: 80
      }
    }
  }
})

// Vitest configuration file for running unit tests
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // Use jsdom environment for testing React components
    environment: 'jsdom',
    // Global test utilities available without imports
    globals: true,
  },
})

import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'
export default defineConfig({
  plugins: [vue()],
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    // Node 26 exposes a disabled localStorage that shadows happy-dom's per-test storage.
    execArgv: ['--no-experimental-webstorage'],
    testTimeout: 12000,
  },
})

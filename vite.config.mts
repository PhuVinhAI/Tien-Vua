import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const root = fileURLToPath(new URL('.', import.meta.url))
export default defineConfig(({ mode }) => ({
  base: './',
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
    outDir: mode === 'studio' ? '.build/studio' : 'dist',
    emptyOutDir: true,
    rollupOptions: { input: resolve(root, mode === 'studio' ? 'studio/index.html' : 'index.html') },
  },
  server: { host: '127.0.0.1' },
  plugins: [vue()],
}))

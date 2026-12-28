import { defineConfig } from 'vitest/config'
import { join } from 'node:path'
import react from '@vitejs/plugin-react'

const jsx = join(import.meta.dirname, 'web/src/i18n/jsx-runtime.ts')

export default defineConfig({
  root: process.env.VITEST ? '.' : 'web',
  plugins: [react({ jsxImportSource: 'netlab-jsx' })],
  resolve: { alias: { 'netlab-jsx/jsx-dev-runtime': jsx, 'netlab-jsx/jsx-runtime': jsx } },
  build: { outDir: '../dist/web', emptyOutDir: true },
  server: { port: 5173, proxy: { '/api': 'http://127.0.0.1:8080' } },
  test: { include: ['tests/**/*.test.ts'], testTimeout: 60000, hookTimeout: 60000 },
})

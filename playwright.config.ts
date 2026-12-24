import { defineConfig } from '@playwright/test'

// Um servidor exclusivo evita testar outra cópia do app aberta em 5173.
const preview = process.env.PLAYWRIGHT_PREVIEW === '1'
const port = preview ? 4187 : 5187
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL,
    channel: 'chrome',
    locale: 'pt-BR',
    viewport: { width: 1366, height: 865 },
  },
  webServer: {
    command: `npm run ${preview ? 'preview' : 'dev'} -- --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: false,
  },
  expect: { timeout: 6000 },
  timeout: 30000,
})

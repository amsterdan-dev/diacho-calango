import { chromium } from '@playwright/test'
import { preview } from 'vite'
import { notePreview } from '../src/features/library/preview.ts'

// Rode depois do build. Os tempos descrevem a máquina local e variam entre
// execuções. Só os testes funcionais têm critérios de aprovação.
for (const size of [32_000, 64_000, 128_000]) {
  const source = '[1,2,3,\n'.repeat(size / 8)
  const times = Array.from({ length: 7 }, () => {
    const start = performance.now()
    notePreview(source)
    return performance.now() - start
  })
  console.log('Prévia', size, 'bytes, mediana em ms', times.sort((a, b) => a - b)[3].toFixed(2))
}

const base = 'http://127.0.0.1:4191'
const server = await preview({ preview: { host: '127.0.0.1', port: 4191, strictPort: true } })
let browser
try {
  browser = await chromium.launch({ channel: 'chrome' })
  for (const [width, height, deviceScaleFactor] of [[1366, 865, 1], [390, 844, 3], [320, 568, 1]]) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor, reducedMotion: 'reduce' })
    await page.goto(base)
    await page.waitForLoadState('networkidle')
    console.log(width, height, deviceScaleFactor, await page.evaluate(() => {
      const resources = performance.getEntriesByType('resource')
      const files = pattern => resources.filter(r => pattern.test(r.name))
      const total = items => items.reduce((sum, entry) => sum + entry.decodedBodySize, 0)
      const images = files(/\.(webp|png)$/)
      return {
        imagens: total(images), javascript: total(files(/\.js$/)),
        arquivos: images.map(resource => new URL(resource.name).pathname),
      }
    }))
    await page.close()
  }

  const page = await browser.newPage({ reducedMotion: 'reduce' })
  await page.goto(base + '/workspaces/personal')
  await page.waitForLoadState('networkidle')
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false, latency: 120, downloadThroughput: 200_000, uploadThroughput: 100_000,
  })
  const start = Date.now()
  await page.locator('.note .open-note').first().click()
  await page.getByLabel('Título', { exact: true }).waitFor()
  console.log('Título em ms', Date.now() - start)
  await page.getByLabel('Corpo em Markdown').waitFor()
  console.log('Corpo Markdown em ms', Date.now() - start)
  await page.locator('.note-text').waitFor()
  console.log('Plate em ms', Date.now() - start)
} finally {
  await browser?.close()
  await server.close()
}

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import animals from '../src/features/covers/animals.json' with { type: 'json' }

// A grade usa imagens pequenas. A capa aberta continua usando o original.
const directory = 'public/animais'
await mkdir(directory + '/miniaturas', { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  for (const id of Object.keys(animals)) {
    const source = await readFile(`${directory}/${id}.webp`)
    const preview = await page.evaluate(async base64 => {
      const img = new Image()
      img.src = 'data:image/webp;base64,' + base64
      await img.decode()
      const scale = Math.min(384 / img.width, 288 / img.height, 1)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      const context = canvas.getContext('2d')
      context.imageSmoothingQuality = 'high'
      context.drawImage(img, 0, 0, canvas.width, canvas.height)
      return canvas.toDataURL('image/webp', .9).split(',')[1]
    }, source.toString('base64'))
    await writeFile(`${directory}/miniaturas/${id}.webp`, Buffer.from(preview, 'base64'))
  }
} finally {
  await browser.close()
}

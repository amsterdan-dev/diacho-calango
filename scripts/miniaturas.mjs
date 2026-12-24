import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import animals from '../src/features/covers/animals.json' with { type: 'json' }

// Os originais transparentes são a entrada de todas as variantes. Nenhuma
// versão reduzida serve de fonte para outra redução.
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  async function resize(source, output, width, height, quality) {
    const input = (await readFile(source)).toString('base64')
    const preview = await page.evaluate(async ({ input, width, height, quality }) => {
      const img = new Image()
      img.src = 'data:image/webp;base64,' + input
      await img.decode()
      const scale = Math.min(width / img.width, height / img.height, 1)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      const context = canvas.getContext('2d')
      context.imageSmoothingQuality = 'high'
      context.drawImage(img, 0, 0, canvas.width, canvas.height)
      return canvas.toDataURL('image/webp', quality).split(',')[1]
    }, { input, width, height, quality })
    await writeFile(output, Buffer.from(preview, 'base64'))
  }
  const dir = 'public/animais'
  for (const folder of ['miniaturas', 'medias']) await mkdir(dir + '/' + folder, { recursive: true })
  for (const id of Object.keys(animals)) {
    const original = `${dir}/${id}.webp`
    if (!process.argv.includes('--medias')) {
      await resize(original, `${dir}/miniaturas/${id}.webp`, 384, 288, .9)
    }
    await resize(original, `${dir}/medias/${id}.webp`, 896, 672, .9)
  }
  await resize('public/calango.webp', 'public/calango-640.webp', 640, 960, .9)
} finally {
  await browser.close()
}

import { chromium } from '@playwright/test'
import animals from '../src/features/covers/animals.json' with { type: 'json' }

// Com o app local em execução, use as folhas, a textura e as fontes da própria home.
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1500, height: 960 }, reducedMotion: 'reduce' })
  await page.goto('http://127.0.0.1:5173/')
  await page.locator('.workspace-picker[aria-busy="false"]').waitFor()
  await page.addStyleTag({ content: `
    #palette { padding: 28px 44px 44px; color: #2d3f38; background: #faf8ef }
    #palette header { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 24px }
    #palette h1 { font: 64px/1.1 'Instrument Serif' }
    #palette header span { font: 470 22px 'Imbue Variable'; letter-spacing: .12em; text-transform: uppercase }
    #palette section { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px }
    #palette figure { position: relative; height: 220px; isolation: isolate; text-align: center }
    #palette .home-sky { z-index: -1 }
    #palette .workspace-cover { --cover-x: 50%; --cover-y: 38%; width: 178px; --binding: 11px; --margin-x: 16px }
    #palette .workspace-cover::after { --line: 10px }
    #palette figcaption { position: absolute; bottom: 14px; width: 100%; font-size: 15px; font-weight: 550 }
    #palette small { display: block; font-size: 13px; font-weight: 430; letter-spacing: .06em }
  ` })
  await page.evaluate(async catalog => {
    const palette = document.createElement('article')
    palette.id = 'palette'
    palette.innerHTML = '<header><h1>Cores das capas</h1><span>Diacho Calango</span></header><section></section>'
    for (const [id, animal] of Object.entries(catalog)) {
      const figure = document.createElement('figure')
      const sky = document.querySelector('.home-sky').cloneNode(false)
      sky.style.backgroundColor = animal.color
      const cover = document.querySelector('.workspace-cover').cloneNode(true)
      cover.dataset.icon = id
      const image = cover.querySelector('img')
      image.loading = 'eager'
      image.removeAttribute('srcset')
      image.removeAttribute('sizes')
      image.src = '/animais/' + id + '.webp'
      const caption = document.createElement('figcaption')
      const hex = document.createElement('small')
      hex.textContent = animal.color.toUpperCase()
      caption.append(animal.name, hex)
      figure.append(sky, cover, caption)
      palette.querySelector('section').append(figure)
    }
    document.body.replaceChildren(palette)
    await Promise.all([...palette.querySelectorAll('img')].map(img => img.decode()))
    await document.fonts.ready
  }, animals)
  await page.locator('#palette').screenshot({ path: 'docs/paleta.png' })
} finally {
  await browser.close()
}

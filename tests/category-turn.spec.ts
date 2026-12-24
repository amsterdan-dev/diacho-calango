import { expect, test, type Page } from '@playwright/test'

const stage = (page: Page) => page.locator('.note-stage')
const title = (page: Page) => page.locator('.note h2').first()
const current = (page: Page) => page.locator('.category-nav .picker-index')
const next = (page: Page) => page.getByRole('button', { name: 'Próxima categoria' })
const previous = (page: Page) => page.getByRole('button', { name: 'Categoria anterior' })

async function prepare(page: Page) {
  await page.clock.install()
  await page.goto('/workspaces/personal')
  await expect(title(page)).toHaveText('Viagem para Paraty')
  await page.evaluate(() => document.fonts.ready)
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
}

async function paper(page: Page) {
  return page.locator('.note').first().evaluate(note => {
    const sheet = note.getBoundingClientRect()
    const coil = note.querySelector('.paper-coil')!.getBoundingClientRect()
    return {
      x: sheet.x, height: sheet.height, width: sheet.width, left: coil.left - sheet.left,
      diameter: coil.width, clip: getComputedStyle(note.querySelector('.note-summary')!).clipPath,
    }
  })
}

for (const width of [1366, 390]) {
  test(`o papel enrola até os furos, troca fechado e abre para a direita em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await prepare(page)
    const initial = await paper(page)
    for (const [button, oldName, newName, oldTitle, newTitle] of [
      [next(page), 'Geral', 'Ideias', 'Viagem para Paraty', 'Clube de cartas'],
      [previous(page), 'Ideias', 'Geral', 'Clube de cartas', 'Viagem para Paraty'],
    ] as const) {
      await button.click()
      await page.clock.runFor(128)
      const lifted = await paper(page)
      expect(lifted.left).toBeGreaterThan(initial.width * .45)
      expect(lifted.diameter).toBeGreaterThan(0)
      expect(lifted.clip).toContain('inset')
      await page.clock.runFor(160)
      const wound = await paper(page)
      expect(wound.x).toBeCloseTo(initial.x)
      expect(wound.left).toBeLessThan(lifted.left)
      expect(wound.diameter).toBeGreaterThan(lifted.diameter)
      await expect(current(page)).toHaveText(oldName)
      await expect(title(page)).toHaveText(oldTitle)
      await expect(page.locator('.category-page[inert]')).toHaveCount(1)
      await page.clock.runFor(160)
      const closed = await paper(page)
      expect(closed.left).toBeGreaterThanOrEqual(23)
      expect(closed.left).toBeLessThanOrEqual(32)
      await expect(stage(page)).toHaveAttribute('data-turn', 'opening')
      await expect(page.locator('.category-page')).toHaveCount(1)
      await expect(current(page)).toHaveText(newName)
      await expect(title(page)).toHaveText(newTitle)
      await page.clock.runFor(240)
      const reopening = await paper(page)
      expect(reopening.left).toBeGreaterThan(closed.left)
      expect(reopening.left).toBeLessThan(initial.width)
      await page.clock.runFor(420)
      const flat = await paper(page)
      expect(flat.clip).toBe('none')
      expect(flat.height).toBeGreaterThan(90)
      expect(flat.diameter).toBe(0)
      await expect(stage(page)).toHaveAttribute('aria-busy', 'false')
    }
    await page.getByRole('button', { name: 'Viagem para Paraty', exact: true }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
  })
}

test('cliques rápidos escolhem o último destino e permitem inverter antes da troca', async ({ page }) => {
  await prepare(page)
  await next(page).click()
  await page.clock.runFor(170)
  await previous(page).click()
  await page.clock.runFor(550)
  await expect(stage(page)).toHaveAttribute('aria-busy', 'false')
  await expect(current(page)).toHaveText('Geral')
  await next(page).click()
  await page.clock.runFor(96)
  await next(page).click()
  await page.clock.runFor(350)
  await expect(current(page)).toHaveText('Leituras')
  await page.clock.runFor(240)
  await previous(page).click()
  await page.clock.runFor(1200)
  await expect(current(page)).toHaveText('Ideias')
  await expect(title(page)).toHaveText('Clube de cartas')
  await expect(stage(page)).toHaveAttribute('aria-busy', 'false')
})

test('com movimento reduzido a troca é direta, sem rolo ou animação de entrada', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await prepare(page)
  await next(page).click()
  await expect(current(page)).toHaveText('Ideias')
  await expect(title(page)).toHaveText('Clube de cartas')
  await expect(stage(page)).toHaveAttribute('aria-busy', 'false')
  await expect(page.locator('.paper-coil').first()).toBeHidden()
})

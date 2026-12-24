import { expect, test, type Page } from '@playwright/test'

const viewport = (page: Page) => page.locator('.notes-scroll [data-slot=scroll-area-viewport]')
const confirm = (page: Page) => page.getByRole('button', { name: 'Excluir', exact: true })
const leaving = (page: Page) => page.locator('.note[data-turn=deleting]')

async function prepare(page: Page, index: number) {
  await page.clock.install()
  await page.goto('/workspaces/personal')
  const options = page.locator('.note .options').nth(index)
  await expect(options).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  if (index === 4) {
    await viewport(page).evaluate(view => { view.scrollTop = view.scrollHeight - 2 * view.clientHeight })
  }
  await options.click()
  await page.getByRole('menuitem', { name: 'Excluir nota' }).click()
  await expect(confirm(page)).toBeVisible()
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
}

for (const [width, index] of [[1366, 1], [390, 0]]) {
  test(`só a folha excluída enrola e as seguintes ocupam o espaço em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await prepare(page, index)
    const notes = page.locator('.note')
    const start = (await notes.nth(index).boundingBox())!
    const above = await notes.first().boundingBox()
    const next = notes.nth(index + 1)
    const original = (await next.boundingBox())!
    const nextTitle = await next.locator('h2').innerText()
    await confirm(page).click()
    await page.clock.runFor(176)
    await expect(leaving(page)).toHaveCount(1)
    await expect(leaving(page)).toHaveAttribute('inert', '')
    const coil = leaving(page).locator('.paper-coil')
    const rolling = (await coil.boundingBox())!
    expect(rolling.x).toBeGreaterThan(start.x + 32)
    expect(rolling.x).toBeLessThan(start.x + start.width)
    await expect(page.locator('.note .paper-coil:visible')).toHaveCount(1)
    expect(await page.evaluate(() => {
      const stored = JSON.parse(localStorage.getItem('calango:prototype:v1')!)
      return stored.spaces[0].categories[0].notes.length
    })).toBe(4)
    await page.clock.runFor(256)
    const wound = (await coil.boundingBox())!
    expect(wound.x - start.x).toBeGreaterThanOrEqual(23)
    expect(wound.x - start.x).toBeLessThanOrEqual(32)
    expect(wound.width).toBeGreaterThan(rolling.width)
    expect(await next.boundingBox()).toEqual(original)
    await page.clock.runFor(192)
    await expect(leaving(page)).toHaveCSS('opacity', '0')
    const moving = (await next.boundingBox())!
    expect(moving.y).toBeGreaterThan(start.y)
    expect(moving.y).toBeLessThan(original.y)
    expect(moving.height).toBe(original.height)
    await page.clock.runFor(400)
    await expect(notes).toHaveCount(4)
    await expect(leaving(page)).toHaveCount(0)
    const settled = notes.nth(index)
    expect((await settled.boundingBox())!.y).toBeCloseTo(start.y)
    await expect(settled.locator('h2')).toHaveText(nextTitle)
    await expect(settled.locator('.open-note')).toBeFocused()
    if (index) expect(await notes.first().boundingBox()).toEqual(above)
  })
}

test('ao excluir no fim, a rolagem acompanha a nova altura sem saltar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await prepare(page, 4)
  const view = viewport(page)
  const top = () => view.evaluate(el => el.scrollTop)
  const gapToEnd = () => view.evaluate(el => el.scrollHeight - 2 * el.clientHeight - el.scrollTop)
  const start = await top()
  await confirm(page).click()
  await page.clock.runFor(448)
  expect(await top()).toBe(start)
  await page.clock.runFor(192)
  // O relógio virtual para o Motion, mas o ResizeObserver continua nativo.
  // Em cada amostra, espere a rolagem alcançar a altura do quadro atual.
  await expect.poll(gapToEnd).toBe(0)
  const moving = await top()
  expect(moving).toBeLessThan(start)
  await page.clock.runFor(400)
  await expect(leaving(page)).toHaveCount(0)
  await expect.poll(gapToEnd).toBe(0)
  expect(moving).toBeGreaterThan(await top())
  await expect(page.locator('.note .open-note').last()).toBeFocused()
})

test('a categoria vazia aparece depois de o último rolo desaparecer', async ({ page }) => {
  await page.addInitScript(() => {
    const notes = [{ id: 'one', title: 'Última nota', body: 'Texto', updated: Date.now() }]
    const categories = [{ id: 'general', name: 'Geral', notes }]
    const spaces = [{ id: 'personal', name: 'Pessoal', icon: 'tatu', categories }]
    localStorage.setItem('calango:prototype:v1', JSON.stringify({ spaces, profile: 'Marina Costa' }))
  })
  await prepare(page, 0)
  await confirm(page).click()
  const create = page.getByRole('button', { name: 'Criar primeira nota' })
  await page.clock.runFor(400)
  await expect(leaving(page).locator('.paper-coil')).toBeVisible()
  await expect(create).toBeHidden()
  await page.clock.runFor(300)
  await expect(page.locator('.note')).toHaveCount(0)
  await expect(create).toBeFocused()
})

test('cancelar mantém as folhas no lugar e movimento reduzido exclui imediatamente', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await prepare(page, 0)
  const first = page.locator('.note').first()
  const start = await first.boundingBox()
  await page.getByRole('button', { name: 'Cancelar' }).click()
  await expect(page.locator('.note')).toHaveCount(5)
  expect(await first.boundingBox()).toEqual(start)
  await first.locator('.options').click()
  await page.getByRole('menuitem', { name: 'Excluir nota' }).click()
  await confirm(page).click()
  await expect(page.locator('.note')).toHaveCount(4)
  await expect(leaving(page)).toHaveCount(0)
})

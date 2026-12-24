import { expect, test, type Locator, type Page } from '@playwright/test'
import { examples } from '../src/features/library/examples'

const overview = (page: Page) => page.locator('.note-overview')
const trigger = (page: Page) => page.getByRole('button', { name: 'Visão geral', exact: true })
const cards = (page: Page) => page.locator('.overview-slot')
const scroll = (page: Page) => page.locator('.overview-scroll [data-slot=scroll-area-viewport]')

async function prepare(page: Page, count: number) {
  const spaces = examples()
  const category = spaces[0].categories[0]
  category.notes = Array.from({ length: count }, (_, i) => ({
    ...category.notes[0], id: 'n-' + i, title: 'Texto ' + (i + 1),
  }))
  await page.addInitScript(spaces => {
    const key = 'calango:prototype:v1'
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ spaces, profile: 'Marina Costa' }))
  }, spaces)
  await page.goto('/workspaces/personal')
  await expect(page.locator('.note')).toHaveCount(count)
  await expect(trigger(page)).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
}

async function openGrid(page: Page, columns: number) {
  await trigger(page).click()
  await expect(overview(page)).toHaveAttribute('data-phase', 'open')
  expect(await overview(page).boundingBox()).toEqual({ x: 0, y: 0, ...page.viewportSize() })
  const grid = page.locator('.overview-grid')
  expect(await grid.evaluate(e => getComputedStyle(e).gridTemplateColumns.split(' ').length)).toBe(columns)
  expect(await grid.evaluate(e => e.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
}

async function center(locator: Locator) {
  const box = (await locator.boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

test('as folhas se distribuem em sequência e a última volta antes da primeira', async ({ page }) => {
  await page.clock.install()
  await prepare(page, 5)
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
  const progress = () => page.locator('.overview-paper').evaluateAll(els =>
    els.map(el => Number((el as HTMLElement).style.getPropertyValue('--unfold'))))
  await trigger(page).click()
  await page.clock.runFor(120)
  const entering = await progress()
  expect(entering[0]).toBeGreaterThan(0)
  expect(entering[4]).toBe(0)
  await page.clock.runFor(800)
  await expect(overview(page)).toHaveAttribute('data-phase', 'open')
  await page.getByRole('button', { name: 'Fechar visão geral' }).click()
  await page.clock.runFor(120)
  const leaving = await progress()
  expect(leaving[4]).toBeLessThan(1)
  expect(leaving[0]).toBe(1)
  await page.clock.runFor(800)
  await expect(overview(page)).toHaveCount(0)
  await expect(trigger(page)).toBeFocused()
})

test('50 notas em quatro colunas, arraste entre linhas, numeração e ordem persistida', async ({ page }) => {
  await prepare(page, 50)
  await openGrid(page, 4)
  const positions = Array.from({ length: 50 }, (_, i) => String(i + 1).padStart(2, '0'))
  await expect(page.locator('.overview-number')).toHaveText(positions)
  const first = await center(cards(page).first())
  const sixth = await center(cards(page).nth(5))
  await page.mouse.move(first.x, first.y)
  await page.mouse.down()
  await page.mouse.move(sixth.x, sixth.y, { steps: 15 })
  await expect(page.locator('.overview-lifted .overview-number')).toHaveText('06')
  await page.mouse.up()
  await expect(cards(page).nth(5)).toHaveAttribute('data-note-id', 'n-0')
  await expect(page.locator('.overview-number')).toHaveText(positions)
  await expect(page.locator('.editor')).toHaveCount(0)
  await page.locator('.overview-close').click()
  await expect(overview(page)).toHaveCount(0)
  await expect(page.locator('.note').nth(5)).toHaveAttribute('data-note-id', 'n-0')
  await page.reload()
  await expect(page.locator('.note').first()).toHaveAttribute('data-note-id', 'n-1')
  await expect(page.locator('.note').nth(5)).toHaveAttribute('data-note-id', 'n-0')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.note').first()).toContainText('Clube de cartas')
})

test('três colunas com teclado, cancelamento e movimento reduzido', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 740 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await prepare(page, 30)
  await openGrid(page, 3)
  await expect(page.locator('.overview-hint svg')).toHaveCount(0)
  await expect(cards(page).first().getByRole('button')).toHaveCount(1)
  const note = page.getByRole('button', { name: 'Texto 1', exact: true })
  await note.press('Space')
  await expect(page.locator('.overview-lifted')).toBeVisible()
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('.overview-lifted .overview-number')).toHaveText('04')
  await page.keyboard.press('Escape')
  await expect(page.locator('.overview-lifted')).toHaveCount(0)
  await expect(cards(page).first()).toHaveAttribute('data-note-id', 'n-0')
  await note.press('Space')
  await expect(page.locator('.overview-lifted')).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.overview-lifted .overview-number')).toHaveText('02')
  await page.keyboard.press('Space')
  await expect(cards(page).nth(1)).toHaveAttribute('data-note-id', 'n-0')
  await note.press('Enter')
  await expect(page.getByLabel('Título')).toHaveValue('Texto 1')
  await page.keyboard.press('Escape')
  await expect(page.locator('.editor')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(trigger(page)).toBeFocused()
})

test.describe('visão geral no celular', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })

  test('segurar move, deslizar rola e tocar abre a nota sem perder a posição', async ({ page }) => {
    await prepare(page, 50)
    await openGrid(page, 2)
    const client = await page.context().newCDPSession(page)
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', point?: { x: number; y: number }) =>
      client.send('Input.dispatchTouchEvent', { type, touchPoints: point ? [point] : [] })
    await touch('touchStart', await center(cards(page).first()))
    await expect(page.locator('.overview-lifted')).toBeVisible()
    await touch('touchMove', await center(cards(page).nth(3)))
    await expect(page.locator('.overview-lifted .overview-number')).toHaveText('04')
    await touch('touchEnd')
    await expect(cards(page).nth(3)).toHaveAttribute('data-note-id', 'n-0')
    await expect(page.locator('.overview-lifted')).toHaveCount(0)
    await touch('touchStart', { x: 110, y: 620 })
    for (let i = 1; i <= 10; i++) await touch('touchMove', { x: 110, y: 620 - 22 * i })
    await touch('touchEnd')
    const top = () => scroll(page).evaluate(el => el.scrollTop)
    await expect.poll(top).toBeGreaterThan(80)
    await scroll(page).evaluate(el => { el.scrollTop = el.scrollHeight })
    const position = await top()
    await cards(page).last().locator('.overview-open').tap()
    await expect(page.getByLabel('Título')).toHaveValue('Texto 50')
    await page.getByLabel('Título').fill('Fim do caderno')
    await page.getByRole('button', { name: 'Fechar editor' }).tap()
    await expect(page.locator('.editor')).toHaveCount(0)
    await expect(cards(page).last()).toContainText('Fim do caderno')
    expect(await top()).toBe(position)
    await expect(cards(page).nth(3)).toHaveAttribute('data-note-id', 'n-0')
  })
})

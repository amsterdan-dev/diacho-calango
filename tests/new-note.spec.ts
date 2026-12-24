import { expect, test, type Page } from '@playwright/test'

const editor = (page: Page) => page.getByRole('dialog')
const create = (page: Page) => page.getByRole('button', { name: 'Nova nota', exact: true })
const list = (page: Page) => page.locator('.notes-scroll [data-slot=scroll-area-viewport]')

for (const [width, height] of [[768, 1024], [1024, 1366]]) {
  test(`a folha respeita as margens no tablet de ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/workspaces/personal')
    await create(page).click()
    await expect(editor(page)).toBeVisible()
    const paper = (await editor(page).boundingBox())!
    expect(paper.width).toBeCloseTo(width - 36, 1)
    expect(paper.height).toBeCloseTo(height * .92, 1)
  })
}

async function emptyCategory(page: Page) {
  await page.addInitScript(() => {
    const categories = [{ id: 'general', name: 'Geral', notes: [] }]
    const spaces = [{ id: 'personal', name: 'Pessoal', icon: 'tatu', categories }]
    localStorage.setItem('calango:prototype:v1', JSON.stringify({ spaces, profile: 'Marina Costa' }))
  })
}

async function prepare(page: Page) {
  await page.clock.install()
  await page.goto('/workspaces/personal')
  await expect(create(page)).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
}

async function frame(page: Page) {
  return editor(page).evaluate(paper => {
    const rect = paper.getBoundingClientRect()
    const roll = paper.querySelector('.paper-coil')!.getBoundingClientRect()
    return {
      width: rect.width, left: roll.left - rect.left, diameter: roll.width,
      clip: getComputedStyle(paper.querySelector('.editor-form')!).clipPath,
    }
  })
}

for (const width of [1366, 390]) {
  test(`nota nova desenrola dos furos e volta a enrolar ao fechar vazia em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await prepare(page)
    await create(page).click()
    await page.clock.runFor(80)
    const start = await frame(page)
    expect(start.left).toBeGreaterThanOrEqual(23)
    expect(start.left).toBeLessThanOrEqual(32)
    expect(start.diameter).toBeCloseTo(Math.min(29, start.width * .048), 1)
    await page.clock.runFor(180)
    const opening = await frame(page)
    await page.clock.runFor(400)
    const open = await frame(page)
    expect(open.clip).toBe('none')
    expect(open.diameter).toBe(0)
    await expect(page.getByLabel('Título')).toBeFocused()
    await page.getByRole('button', { name: 'Fechar editor' }).click()
    await page.clock.runFor(200)
    const closing = await frame(page)
    for (const step of [opening, closing]) {
      expect(step.width).toBe(open.width)
      expect(step.clip).toContain('inset')
      expect(step.left).toBeGreaterThan(start.left)
      expect(step.left).toBeLessThan(open.width)
      expect(step.diameter).toBeLessThan(start.diameter)
    }
    await page.clock.runFor(220)
    const end = await frame(page)
    expect(end.left).toBeCloseTo(start.left, 0)
    expect(end.diameter).toBeCloseTo(start.diameter, 0)
    await page.clock.runFor(180)
    await expect(editor(page)).toHaveCount(0)
    await expect(page.locator('.note')).toHaveCount(5)
    await expect(create(page)).toBeFocused()
  })

  test(`a lista desliza do fim até a nota nova antes de a folha encaixar em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await prepare(page)
    const view = list(page)
    const first = page.locator('.note').first()
    const old = page.locator('.note').filter({ hasText: 'Viagem para Paraty' })
    const top = () => view.evaluate(el => el.scrollTop)
    const start = await top()
    const origin = (await first.boundingBox())!
    await view.evaluate(el => { el.scrollTop = el.scrollHeight - 2 * el.clientHeight })
    await page.clock.runFor(80)
    const end = await top()
    expect(end).toBeGreaterThan(start)
    const previous = await old.boundingBox()
    await create(page).click()
    await page.clock.runFor(640)
    await page.getByLabel('Título').fill('Nota de hoje')
    await page.getByRole('button', { name: 'Salvar', exact: true }).click()
    await page.clock.runFor(180)
    expect(await old.boundingBox()).toEqual(previous)
    const full = (await editor(page).boundingBox())!
    await page.getByRole('button', { name: 'Fechar editor' }).click()
    expect((await old.boundingBox())!.y).toBeCloseTo(previous!.y, 0)
    await page.clock.runFor(176)
    const moving = (await editor(page).boundingBox())!
    expect(moving.height).toBeLessThan(full.height)
    expect(moving.height).toBeGreaterThan(origin.height)
    expect(await top()).toBeLessThan(end)
    expect(await top()).toBeGreaterThan(start)
    await page.clock.runFor(260)
    expect(await top()).toBe(start)
    await expect(first).toBeHidden()
    const near = (await editor(page).boundingBox())!
    expect(Math.abs(near.y - origin.y)).toBeLessThan(Math.abs(moving.y - origin.y))
    await page.clock.runFor(450)
    await expect(editor(page)).toHaveCount(0)
    await expect(first.locator('.open-note')).toBeFocused()
    await expect(first.locator('h2')).toHaveText('Nota de hoje')
    const landed = (await first.boundingBox())!
    expect(landed.x).toBeCloseTo(origin.x)
    expect(landed.y).toBeCloseTo(origin.y)
    expect(landed.width).toBeCloseTo(origin.width)
    expect(await top()).toBe(start)
  })
}

test('Esc inverte a abertura da primeira nota sem criar uma folha vazia', async ({ page }) => {
  await emptyCategory(page)
  await prepare(page)
  const first = page.getByRole('button', { name: 'Criar primeira nota' })
  for (const elapsed of [48, 288]) {
    await first.click()
    await page.clock.runFor(elapsed)
    const partial = await frame(page)
    expect(partial.diameter).toBeGreaterThan(0)
    await page.keyboard.press('Escape')
    expect((await frame(page)).left).toBeCloseTo(partial.left, 0)
    await page.clock.runFor(600)
    await expect(editor(page)).toHaveCount(0)
    await expect(first).toBeFocused()
    await expect(page.locator('.note')).toHaveCount(0)
  }
})

test('o título digitado durante a abertura é salvo e a folha volta à lista', async ({ page }) => {
  await prepare(page)
  const old = page.locator('.note').filter({ hasText: 'Viagem para Paraty' })
  const origin = (await old.boundingBox())!.y
  await create(page).click()
  await page.clock.runFor(160)
  await page.keyboard.type('Lembrar de escrever')
  await page.clock.runFor(500)
  await page.keyboard.press('Escape')
  await expect(editor(page)).toHaveAttribute('data-moving', 'close')
  await expect(editor(page).locator('.paper-coil')).toBeHidden()
  expect((await old.boundingBox())!.y).toBeCloseTo(origin, 0)
  await page.clock.runFor(160)
  const moving = (await old.boundingBox())!.y
  expect(moving).toBeGreaterThan(origin)
  await page.clock.runFor(440)
  await expect(editor(page)).toHaveCount(0)
  expect((await old.boundingBox())!.y).toBeGreaterThan(moving)
  await expect(page.locator('.note h2').first()).toHaveText('Lembrar de escrever')
})

test('fechar a primeira nota salva durante a abertura completa o movimento até a lista', async ({ page }) => {
  await emptyCategory(page)
  await prepare(page)
  await page.getByRole('button', { name: 'Criar primeira nota' }).click()
  await page.clock.runFor(256)
  await page.keyboard.type('Começo')
  await page.keyboard.press('Control+s')
  await page.keyboard.press('Escape')
  await page.clock.runFor(400)
  await expect(editor(page)).toHaveAttribute('data-moving', 'close')
  await expect(editor(page).locator('.paper-coil')).toBeHidden()
  await page.clock.runFor(560)
  await expect(editor(page)).toHaveCount(0)
  await expect(page.locator('.note')).toHaveCount(1)
  await expect(page.locator('.note .open-note')).toBeFocused()
  expect(await list(page).evaluate(el => el.scrollTop)).toBe(0)
})

test('o rolo não captura o cursor ao clicar nas pautas durante a abertura', async ({ page }) => {
  await prepare(page)
  await create(page).click()
  const body = page.getByRole('textbox', { name: 'Conteúdo da nota' })
  await expect(body).toBeVisible()
  await page.clock.runFor(336)
  await expect(editor(page).locator('.paper-coil')).toBeVisible()
  await body.click()
  await page.keyboard.type('Primeira linha')
  await page.clock.runFor(400)
  await expect(body).toContainText('Primeira linha')
})

test('movimento reduzido dispensa o rolo na criação e no fechamento', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await prepare(page)
  await create(page).click()
  await expect(editor(page)).toBeVisible()
  expect((await frame(page)).clip).toBe('none')
  await expect(editor(page).locator('.paper-coil')).toBeHidden()
  await page.keyboard.press('Escape')
  await expect(editor(page)).toHaveCount(0)
  await list(page).evaluate(el => { el.scrollTop = el.scrollHeight })
  await create(page).click()
  await page.getByLabel('Título').fill('Primeira')
  await page.keyboard.press('Escape')
  await expect(editor(page)).toHaveCount(0)
  expect(await list(page).evaluate(el => el.scrollTop)).toBe(0)
  await expect(page.locator('.note h2').first()).toHaveText('Primeira')
})

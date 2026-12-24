import { expect, test } from '@playwright/test'
import { examples } from '../src/features/library/examples'

const viewport = '.notes-scroll [data-slot=scroll-area-viewport]'

for (const [width, height] of [[1366, 768], [390, 844], [320, 568], [740, 360]]) {
  test(`as bordas da lista acompanham a rolagem e liberam a primeira e a última folha em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/workspaces/work')
    const view = page.locator(viewport)
    const top = () => view.evaluate(el => parseFloat(el.style.getPropertyValue('--fade-top')))
    const bottom = () => view.evaluate(el => parseFloat(el.style.getPropertyValue('--fade-bottom')))
    await expect(view).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    await expect.poll(top).toBe(0)
    await expect.poll(bottom).toBeGreaterThan(0)
    await expect(view).toHaveCSS('filter', /^url\(/)
    const rolls = page.locator('.category-page feImage')
    const spans = () => rolls.evaluateAll(images => images.map(image => Number(image.getAttribute('height'))))
    await expect.poll(spans).toEqual([0, expect.any(Number)])
    const [, length] = await spans()
    expect(length).toBeGreaterThan(0)
    await view.evaluate(el => el.scrollTop = el.clientHeight + 105)
    await expect.poll(top).toBeGreaterThan(0)
    await expect.poll(bottom).toBeGreaterThan(0)
    await expect.poll(spans).toEqual([length, length])
    await expect(view.locator('.note').first()).toHaveCSS('transform', 'none')
    await view.evaluate(el => el.scrollTop = el.scrollHeight - 2 * el.clientHeight)
    await expect.poll(bottom).toBe(0)
    await expect.poll(spans).toEqual([length, 0])
    await expect(view.locator('.note').last()).toHaveCSS('opacity', '1')
    const last = await view.locator('.note').last().boundingBox()
    const box = await view.boundingBox()
    expect(last!.y).toBeGreaterThanOrEqual(box!.y)
    expect(last!.y + last!.height).toBeLessThanOrEqual(box!.y + box!.height)
  })
}

test('a roda percorre o passo gradualmente sem bloquear gestos pequenos ou zoom', async ({ page }) => {
  await page.goto('/workspaces/work')
  const view = page.locator(viewport)
  await view.hover()
  await expect(view).toHaveCSS('filter', /^url\(/)
  await view.evaluate(el => {
    el.addEventListener('scroll', () => {
      if (el.scrollTop > el.clientHeight && el.scrollTop < el.clientHeight + 85) el.setAttribute('data-intermediate', 'true')
    })
  })
  await page.mouse.wheel(0, 130)
  await expect.poll(() => view.evaluate(el => el.scrollTop - el.clientHeight)).toBe(85)
  await expect(view).toHaveAttribute('data-intermediate', 'true')
  await page.mouse.wheel(0, 100)
  await page.mouse.wheel(0, 100)
  await expect.poll(() => view.evaluate(el => el.scrollTop - el.clientHeight)).toBe(215)
  await page.mouse.wheel(0, -100)
  await expect.poll(() => view.evaluate(el => el.scrollTop - el.clientHeight)).toBe(150)
  const native = await view.evaluate(el => [{ deltaY: 130, ctrlKey: true }, { deltaY: 5 }, { deltaY: 70 }, { deltaY: 80, deltaX: 50 }]
    .map(init => el.dispatchEvent(new WheelEvent('wheel', { ...init, cancelable: true }))))
  expect(native).toEqual([true, true, true, true])
})

test('os três pontos abrem o menu na posição desenhada sobre a curva', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.goto('/workspaces/work')
  const view = page.locator(viewport)
  await expect(view).toHaveCSS('filter', /^url\(/)
  await page.evaluate(() => document.fonts.ready)
  await view.evaluate(el => el.scrollTop = el.clientHeight + 210)
  await expect(page.locator('.category-page feImage').first()).toHaveAttribute('height', '106')
  const menu = (await view.locator('.options').nth(1).boundingBox())!
  // O centro visível do botão fica à esquerda de sua caixa plana.
  await page.mouse.click(menu.x - 6, menu.y + 21)
  await expect(page.getByRole('menu')).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('um único impulso atravessa a lista inteira, oculta as notas e retorna nas duas direções', async ({ page }) => {
  await page.clock.install()
  await page.goto('/workspaces/work')
  const view = page.locator(viewport)
  const paper = view.locator('.notes')
  await expect(view).toHaveCSS('filter', /^url\(/)
  await page.evaluate(() => document.fonts.ready)
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)))
  const { first, last, full } = await view.evaluate(el => ({
    first: el.clientHeight,
    last: el.scrollHeight - 2 * el.clientHeight,
    full: el.scrollHeight - el.clientHeight,
  }))
  const top = () => view.evaluate(el => el.scrollTop)
  expect(await top()).toBe(first)
  expect(await paper.evaluate(el => el.clientHeight)).toBe(last)
  for (const direction of [1, -1]) {
    const edge = direction > 0 ? last : first
    const beyond = async () => direction * ((await top()) - edge)
    await view.evaluate((el, deltaY) => el.dispatchEvent(new WheelEvent('wheel', { deltaY, cancelable: true })), direction * full * 2)
    await page.clock.runFor(560)
    expect(await beyond()).toBeGreaterThan(first * .94)
    await expect(view.locator('.note:visible').first()).not.toBeInViewport()
    await expect(view.locator('.note:visible').last()).not.toBeInViewport()
    await page.clock.runFor(230)
    expect(await beyond()).toBeLessThan(first * .94)
    expect(await beyond()).toBeGreaterThan(0)
    await page.clock.runFor(1100)
    expect(await top()).toBe(edge)
    await expect(direction > 0 ? view.locator('.note').last() : view.locator('.note').first()).toBeInViewport()
  }
})

test.describe('toque', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  test('o toque atravessa os limites de leitura e só volta depois de soltar', async ({ page }) => {
    await page.goto('/workspaces/work')
    const view = page.locator(viewport)
    await expect(view).toHaveCSS('filter', /^url\(/)
    await page.evaluate(() => document.fonts.ready)
    const box = (await view.boundingBox())!
    const touch = await page.context().newCDPSession(page)
    const end = await view.evaluate(el => el.scrollHeight - 2 * el.clientHeight)
    for (const direction of [-1, 1]) {
      const edge = direction < 0 ? Math.round(box.height) : end
      await view.evaluate((el, y) => el.scrollTop = y, edge - 24 * direction)
      const origin = box.y + box.height * (direction > 0 ? .88 : .12)
      const gesture = (distance: number) => touch.send('Input.dispatchTouchEvent', {
        type: distance ? 'touchMove' : 'touchStart',
        touchPoints: [{ x: 180, y: origin - direction * distance }],
      })
      await gesture(0)
      await gesture(75)
      await gesture(150)
      const beyond = () => view.evaluate((el, { direction, edge }) => (el.scrollTop - edge) * direction, { direction, edge })
      await expect.poll(beyond).toBeGreaterThan(85)
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await expect.poll(() => view.evaluate(el => el.scrollTop)).toBe(edge)
    }
  })
})

test('movimento reduzido mantém o gesto nativo e uma categoria curta elimina a máscara', async ({ page }) => {
  const work = examples().find(space => space.id === 'work')!
  work.categories[1].notes = work.categories[1].notes.slice(0, 1)
  await page.addInitScript(space => {
    localStorage.setItem('calango:prototype:v1', JSON.stringify({ spaces: [space], profile: 'Marina Costa' }))
  }, work)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/workspaces/work')
  const view = page.locator(viewport)
  await expect(view).toHaveCSS('filter', 'none')
  const native = await view.evaluate(el => el.dispatchEvent(new WheelEvent('wheel', { deltaY: 100, cancelable: true })))
  expect(native).toBe(true)
  await view.evaluate(el => el.scrollTop = 100)
  await expect(view.locator('.note').first()).toHaveCSS('transform', 'none')
  await expect(view.locator('.note').first()).toHaveCSS('opacity', '1')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(view).toHaveCSS('filter', /^url\(/)
  await page.getByRole('button', { name: 'Próxima categoria' }).click()
  await expect(page.locator('.category-page:not([inert]) .note')).toHaveCount(1)
  await expect(view.locator('.note')).toHaveCount(1)
  await expect(view).toHaveCSS('filter', 'none')
  expect(await view.evaluate(el => el.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, cancelable: true })))).toBe(true)
  await expect(view.locator('.notes')).toHaveCSS('translate', 'none')
  await expect.poll(() => view.evaluate(el =>
    ['--fade-top', '--fade-bottom'].map(key => el.style.getPropertyValue(key)))).toEqual(['0px', '0px'])
})

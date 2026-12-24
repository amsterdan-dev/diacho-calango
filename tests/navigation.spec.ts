import { expect, test, type Page } from '@playwright/test'
import { examples } from '../src/features/library/examples'

const path = '/workspaces/personal'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

test('Esc devolve o foco ao menu de perfil ou ao índice de categorias', async ({ page }) => {
  await page.goto(path)
  for (const [trigger, entry] of [
    [button(page, 'Menu do usuário'), 'Editar nome'],
    [page.locator('.category-nav .picker-index'), 'Nova categoria'],
  ] as const) {
    await trigger.click()
    await page.getByRole('menuitem', { name: entry }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
  }
})

test('títulos longos não empurram a confirmação para fora da tela e Esc retorna à folha', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  const spaces = examples()
  const notes = spaces[0].categories[0].notes
  notes[0].title = 'uma ideia sobre algo '.repeat(80)
  notes[1].title = 'semEspaços'.repeat(160)
  await page.addInitScript(spaces => {
    localStorage.setItem('calango:prototype:v1', JSON.stringify({ spaces, profile: 'Teste' }))
  }, spaces)
  await page.goto(path)
  for (const index of [0, 1]) {
    const trigger = page.locator('.note .options').nth(index)
    await trigger.click()
    await page.getByRole('menuitem', { name: 'Excluir nota' }).click()
    await expect(button(page, 'Cancelar')).toBeInViewport({ ratio: 1 })
    await expect(button(page, 'Excluir')).toBeInViewport({ ratio: 1 })
    await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
  }
})

test('a busca preserva um resultado tocável com apenas 240 px de altura visual', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, viewport: { width: 320, height: 568 }, hasTouch: true })
  try {
    await page.goto(path)
    await button(page, 'Buscar notas').tap()
    await page.evaluate(() => {
      const view = window.visualViewport!
      Object.defineProperty(view, 'height', { value: 240 })
      view.dispatchEvent(new Event('resize'))
    })
    await page.getByRole('combobox').fill('paraty')
    const hit = page.getByRole('option').first()
    await expect(hit).toBeVisible()
    await expect.poll(async () => hit.evaluate(element => {
      const rect = element.getBoundingClientRect()
      const y = rect.top + Math.min(22, rect.height / 2)
      return y < 240 && element.contains(document.elementFromPoint(rect.x + 45, y))
    })).toBe(true)
    await hit.tap()
    await expect(page.locator('.note-title')).toHaveValue('Viagem para Paraty')
  } finally { await page.close() }
})

test('reduzir movimento termina a troca ativa e reativar volta a enrolar as notas', async ({ page }) => {
  await page.goto(path)
  const stage = page.locator('.note-stage')
  await button(page, 'Próxima categoria').click()
  await expect(stage).toHaveAttribute('aria-busy', 'true')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(stage).toHaveAttribute('aria-busy', 'false', { timeout: 350 })
  await expect(page.locator('.category-nav .picker-index')).toHaveText('Ideias')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await button(page, 'Categoria anterior').click()
  await expect(stage).toHaveAttribute('data-turn', 'closing')
})

test('lista curta conserva área elástica e cria mapas apenas quando há transbordamento', async ({ page }) => {
  const spaces = examples()
  spaces[0].categories[0].notes.length = 2
  await page.addInitScript(spaces => {
    localStorage.setItem('calango:prototype:v1', JSON.stringify({ spaces, profile: 'Teste' }))
  }, spaces)
  await page.goto(path)
  const view = page.locator('.notes-scroll [data-slot=scroll-area-viewport]')
  await expect(view).toBeVisible()
  for (const height of [865, 420, 865]) {
    await page.setViewportSize({ width: 1366, height })
    await expect.poll(() => view.evaluate(el => el.scrollHeight > el.clientHeight * 2)).toBe(true)
    await expect(page.locator('feImage[href]')).toHaveCount(height === 420 ? 2 : 0)
  }
})

test('uma biblioteca vazia não solicita ilustrações dos exemplos', async ({ page }) => {
  const covers: string[] = []
  page.on('request', request => { if (request.url().includes('/animais/')) covers.push(request.url()) })
  await page.addInitScript(() => localStorage.setItem('calango:prototype:v1', JSON.stringify({ spaces: [], profile: 'Teste' })))
  await page.goto('/')
  await expect(page.locator('.workspace-picker')).toHaveAttribute('aria-busy', 'false')
  await expect(page.locator('.workspace-page')).toHaveCount(0)
  expect(covers).toEqual([])
})

test('o clique durante um arraste por teclado não abre o editor ou confirma a ordem', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(path)
  await button(page, 'Visão geral').click()
  const cards = page.locator('.overview-slot .overview-open')
  await expect(page.locator('.note-overview')).toHaveAttribute('data-phase', 'open')
  await expect(page.locator('.overview-close')).toBeFocused()
  // O Radix conclui a montagem do escopo de foco depois de abrir a grade.
  await expect.poll(async () => {
    await cards.first().focus()
    return cards.first().evaluate(node => document.activeElement === node)
  }).toBe(true)
  await page.keyboard.press('Space')
  await expect(page.locator('.overview-lifted')).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.overview-lifted .overview-number')).toHaveText('02')
  await cards.nth(3).click()
  await expect(page.locator('.editor')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(page.locator('.overview-slot[data-dragging]')).toHaveCount(0)
  await expect(cards.first()).toHaveAttribute('aria-label', 'Viagem para Paraty')
  expect(await page.evaluate(() => localStorage.getItem('calango:prototype:v1'))).toBeNull()
})

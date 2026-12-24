import { test, expect, type Page } from '@playwright/test'
import { examples } from '../src/features/library/examples'

const url = '/workspaces/personal'
const key = 'calango:prototype:v1'
const open = async (page: Page, i = 0) => {
  await page.locator('.note .open-note').nth(i).click()
  await expect(page.getByLabel('Conteúdo da nota')).toBeVisible()
}
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const title = (page: Page) => page.getByLabel('Título', { exact: true })
const read = (page: Page) => page.evaluate(key => localStorage.getItem(key), key)
test.use({ reducedMotion: 'reduce' })

test('duas abas podem editar notas diferentes e detectam conflito na mesma nota', async ({ page, context }) => {
  const other = await context.newPage()
  await Promise.all([page.goto(url), other.goto(url)])
  await Promise.all([open(page), open(other, 1)])
  await title(page).fill('Edição A')
  await title(other).fill('Edição B')
  await Promise.all([page, other].map(tab => button(tab, 'Fechar editor').click()))
  for (const tab of [page, other]) await expect(tab.getByRole('dialog')).toHaveCount(0)
  expect(await read(page)).toContain('Edição A')
  expect(await read(page)).toContain('Edição B')
  await Promise.all([page.reload(), other.reload()])
  await Promise.all([open(page), open(other)])
  await title(page).fill('Novo título')
  await button(page, 'Salvar').click()
  await expect(page.getByRole('status')).toHaveText('Salvo')
  await title(other).fill('Meu rascunho')
  await button(other, 'Fechar editor').click()
  await expect(other.getByRole('alert')).toContainText('Outra aba')
  await expect(title(other)).toHaveValue('Meu rascunho')
  expect(await read(page)).toContain('Novo título')
})

test('falha de leitura não expõe os exemplos nem sobrescreve o documento ao retentar', async ({ page }) => {
  await page.addInitScript(key => {
    localStorage.setItem(key, JSON.stringify({ spaces: [], profile: 'Teste' }))
    const get = Storage.prototype.getItem
    Storage.prototype.getItem = function (item) {
      if (item === key) {
        Storage.prototype.getItem = get
        throw new Error('Leitura temporariamente indisponível')
      }
      return get.call(this, item)
    }
  }, key)
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('preservados')
  await button(page, 'Tentar novamente').click()
  await expect(page.locator('.workspace-picker')).toHaveAttribute('aria-busy', 'false')
  await expect(page.locator('.workspace-page')).toHaveCount(0)
  expect(await read(page)).toBe(JSON.stringify({ spaces: [], profile: 'Teste' }))
  expect(await page.evaluate(() => performance.getEntriesByType('resource').some(r => r.name.includes('/animais/')))).toBe(false)
})

test('estrutura inválida é preservada mesmo na releitura do salvamento', async ({ page }) => {
  await page.goto(url)
  await open(page)
  await page.evaluate(key => localStorage.setItem(key, '{"spaces":[]}'), key)
  await title(page).fill('Preservar')
  await button(page, 'Fechar editor').click()
  await expect(page.getByRole('alert')).toContainText('Armazenamento')
  expect(await read(page)).toBe('{"spaces":[]}')
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('preservados')
  expect(await read(page)).toBe('{"spaces":[]}')
})

test('uma aba antiga não recria workspace excluído', async ({ page }) => {
  await page.goto(url)
  await open(page)
  await page.evaluate(key => localStorage.setItem(key, JSON.stringify({ spaces: [], profile: 'Teste' })), key)
  await title(page).fill('Preservar')
  await button(page, 'Fechar editor').click()
  await expect(page.getByRole('alert')).toContainText('Outra aba')
  expect(JSON.parse((await read(page))!).spaces).toHaveLength(0)
})

test('reconciliar exclusões preserva a categoria ativa por ID e seleciona Geral se ela sumir', async ({ page }) => {
  await page.goto(url)
  await button(page, 'Próxima categoria').click()
  await button(page, 'Próxima categoria').click()
  const spaces = examples()
  for (const index of [1, 2]) {
    spaces[0].categories.splice(1, 1)
    await page.evaluate(data => localStorage.setItem('calango:prototype:v1', JSON.stringify(data)), {spaces, profile:'Teste'})
    await button(page, 'Menu do usuário').click()
    await page.getByText('Editar nome').click()
    await page.getByRole('textbox').fill('Pessoa ' + index)
    await button(page, 'Salvar').click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.locator('.category-nav .picker-index')).toHaveText(index === 1 ? 'Leituras' : 'Geral')
  }
})

test('nomes são revalidados sobre o documento mais recente', async ({ page }) => {
  await page.goto('/')
  await button(page, 'Novo workspace').click()
  const spaces = examples()
  spaces[0].name = 'Férias'
  await page.evaluate(data => localStorage.setItem('calango:prototype:v1', JSON.stringify(data)), { spaces, profile: 'Teste' })
  await page.getByLabel('Nome do workspace').fill('Ferias')
  await button(page, 'Criar workspace').click()
  await expect(page.getByRole('alert')).toContainText('em uso')
  expect(JSON.parse((await read(page))!).spaces).toHaveLength(3)
})

test('uma gravação de perfil pendente não torna outra nota suja', async ({ page }) => {
  await page.goto(url)
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('Quota') } })
  await button(page, 'Menu do usuário').click()
  await page.getByText('Editar nome').click()
  await page.getByRole('textbox').fill('Outro nome')
  await button(page, 'Salvar').click()
  await open(page)
  await expect(page.getByRole('status')).toHaveText('Salvo')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('versão, perfil, categoria, IDs duplicados e datas inválidas impedem a escrita', async ({ page }) => {
  const [space] = examples()
  const [category] = space.categories
  const [note] = category.notes
  const invalid = [
    { profile: 'Teste', spaces: [], version: 2 },
    { profile: null, spaces: [] },
    { profile: 'Teste', spaces: [{ ...space, categories: [] }] },
    { profile: 'Teste', spaces: [space, space] },
    { profile: 'Teste', spaces: [{ ...space, categories: [{ ...category, notes: [note, note] }] }] },
    { profile: 'Teste', spaces: [{ ...space, categories: [{ ...category, notes: [{ ...note, updated: 1e30 }] }] }] },
  ]
  await page.goto('/')
  await expect(page.locator('.workspace-picker')).toHaveAttribute('aria-busy', 'false')
  for (const data of invalid) {
    await page.evaluate(data => localStorage.setItem('calango:prototype:v1', JSON.stringify(data)), data)
    await page.reload()
    await expect(page.getByRole('alert')).toContainText('preservados')
    expect(await read(page)).toBe(JSON.stringify(data))
  }
})

test('retentar uma gravação pendente preserva a edição de outra aba', async ({ page, context }) => {
  const other = await context.newPage()
  await Promise.all([page.goto(url), other.goto(url)])
  await Promise.all([open(page), open(other, 1)])
  await page.evaluate(() => {
    const set = Storage.prototype.setItem
    Storage.prototype.setItem = function () {
      Storage.prototype.setItem = set
      throw new DOMException('Sem espaço', 'QuotaExceededError')
    }
  })
  await title(page).fill('Pendente')
  await button(page, 'Salvar').click()
  await expect(page.getByRole('alert')).toContainText('Armazenamento')
  await title(other).fill('Outra edição')
  await button(other, 'Salvar').click()
  await expect(other.locator('.save-state')).toHaveText('Salvo')
  await button(page, 'Salvar').click()
  await expect(page.locator('.save-state')).toHaveText('Salvo')
  const notes = JSON.parse((await read(page))!).spaces[0].categories[0].notes
  expect(notes[0].title).toBe('Pendente')
  expect(notes[1].title).toBe('Outra edição')
})

test('um salvamento em andamento não fecha um rascunho mais recente', async ({ page }) => {
  await page.goto(url)
  await open(page)
  await page.evaluate(key => new Promise<void>(ready => {
    void navigator.locks.request(key, () => new Promise<void>(release => {
      window.addEventListener('liberar', () => release(), { once: true })
      ready()
    }))
  }), key)
  await title(page).fill('Primeira versão')
  await page.keyboard.press('Control+s')
  await title(page).fill('Segundo rascunho')
  await page.keyboard.press('Escape')
  await page.evaluate(() => window.dispatchEvent(new Event('liberar')))
  await expect.poll(() => read(page)).toContain('Primeira versão')
  await expect(title(page)).toHaveValue('Segundo rascunho')
  await expect(page.locator('.save-state')).toHaveText('Não salvo')
  await button(page, 'Fechar editor').click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await read(page)).toContain('Segundo rascunho')
})

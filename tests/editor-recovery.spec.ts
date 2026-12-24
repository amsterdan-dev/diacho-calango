import { expect, test, type Page } from '@playwright/test'
import { examples } from '../src/features/library/examples'

const url = '/workspaces/personal'
const title = (page: Page) => page.getByLabel('Título', { exact: true })
const body = (page: Page) => page.locator('.note-text')
const action = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const moduleURL = /\/visual-editor(?:-[\w-]+\.js|\.tsx)(?:\?.*)?$/
test.use({ reducedMotion: 'reduce' })
test.beforeEach(({ page }) => {
  page.on('pageerror', error => { throw error })
})

async function withBody(page: Page, text: string) {
  const spaces = examples()
  spaces[0].categories[0].notes[0].body = text
  await page.addInitScript(spaces => {
    const key = 'calango:prototype:v1'
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ spaces, profile: 'Teste' }))
  }, spaces)
  await page.goto(url)
  await page.locator('.open-note').first().click()
  await expect(body(page)).toBeVisible()
}

async function reopen(page: Page) {
  await action(page, 'Fechar editor').click()
  await expect(page.locator('.editor')).toHaveCount(0)
  await page.reload()
  await page.locator('.open-note').first().click()
  await expect(body(page)).toBeVisible()
}

test('Ctrl+S e o temporizador preservam o título ainda em edição', async ({ page }) => {
  await page.clock.install()
  await page.goto(url)
  await action(page, 'Nova nota').click()
  await title(page).fill('Meu novo ')
  await page.keyboard.press('Control+s')
  await expect(page.locator('.save-state')).toHaveText('Salvo')
  await page.keyboard.type('texto ')
  await page.clock.fastForward(30_100)
  await expect(page.locator('.save-state')).toHaveText('Salvo')
  await expect(title(page)).toHaveValue('Meu novo texto ')
  await page.keyboard.type('aqui')
  await reopen(page)
  await expect(title(page)).toHaveValue('Meu novo texto aqui')
})

test('Enter durante o download mantém a digitação no corpo até a troca voluntária', async ({ page }) => {
  let release!: () => void
  const wait = new Promise<void>(resolve => { release = resolve })
  await page.route(moduleURL, async route => { await wait; await route.continue() })
  await page.goto(url)
  await action(page, 'Nova nota').click()
  await title(page).fill('Título provisório')
  await page.keyboard.press('Enter')
  await page.keyboard.type('Texto do corpo')
  release()
  await expect(title(page)).toHaveValue('Título provisório')
  await action(page, 'Continuar no editor visual').click()
  await expect(body(page)).toContainText('Texto do corpo')
})

test('um download interrompido mantém o Markdown editável e permite nova tentativa', async ({ page }) => {
  await page.route(moduleURL, route => route.abort(), { times: 1 })
  await page.goto(url)
  await action(page, 'Nova nota').click()
  await expect(page.getByRole('alert')).toContainText('Editor visual indisponível')
  await title(page).fill('Mantido')
  await page.getByLabel('Corpo em Markdown').fill('**Texto**')
  await action(page, 'Tentar novamente').click()
  await expect(body(page).locator('strong, b')).toHaveText('Texto')
  await expect(title(page)).toHaveValue('Mantido')
})

test('atalho de sublinhado, colagem rica e texto simples preservam a edição posterior', async ({ page }) => {
  await withBody(page, 'Antes e depois')
  const editor = body(page)
  await editor.click()
  await page.keyboard.press('Control+Home')
  await page.keyboard.down('Shift')
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight')
  await page.keyboard.up('Shift')
  await page.keyboard.press('Control+u')
  await page.keyboard.press('Control+End')
  for (const [mime, text] of [['text/html', '<p><u>Colado</u></p>'], ['text/plain', 'Contrato\n\n[Contato]: Maria\n\nFim']]) {
    await editor.evaluate((element, [mime, text]) => {
      const data = new DataTransfer()
      data.setData(mime, text)
      // No Chrome o Slate usa beforeinput na colagem rica e paste na de texto simples.
      if (element.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: data }))) {
        element.dispatchEvent(new InputEvent('beforeinput', {
          bubbles: true, cancelable: true, inputType: 'insertFromPaste', dataTransfer: data,
        }))
      }
    }, [mime, text])
  }
  await page.keyboard.type(' corpo novo')
  await reopen(page)
  for (const part of ['Antes e depois', 'Colado', '[Contato]: Maria', 'Fim corpo novo']) {
    await expect(editor).toContainText(part)
  }
})

test('converter links em código mantém os rótulos e desfazer restaura os endereços', async ({ page }) => {
  await withBody(page, 'Use [o arquivo](https://exemplo.net) e [outro](https://exemplo.org) aqui.')
  await body(page).click()
  const convert = async () => {
    await page.keyboard.press('Control+Home')
    await page.keyboard.type('/')
    await page.getByRole('option', { name: 'Bloco de código' }).click()
    await expect(body(page).locator('a')).toHaveCount(0)
  }
  await convert()
  await page.keyboard.press('Control+z')
  await expect(body(page).locator('a')).toHaveCount(2)
  await convert()
  await reopen(page)
  await expect(body(page)).toContainText('Use o arquivo e outro aqui.')
  await expect(body(page).locator('a')).toHaveCount(0)
})

test('Tab navega entre células e é possível escrever depois da tabela reaberta', async ({ page }) => {
  await withBody(page, '| A | B |\n| - | - |\n| um<br/>dois | fim |')
  const cells = body(page).locator('td')
  await cells.first().locator('[data-slate-string]').first().click()
  await page.keyboard.press('Tab')
  await page.keyboard.press('End')
  await page.keyboard.type('2')
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('End')
  await page.keyboard.type('1')
  await expect(cells.first()).toContainText('1')
  await expect(cells.nth(1)).toContainText('fim2')
  await body(page).locator('.note-block').last().locator('.slate-p').click()
  await page.keyboard.type('Depois')
  await reopen(page)
  await expect(cells.nth(1)).toContainText('fim2')
  await expect(cells.first()).toContainText('1')
  await expect(body(page).locator('.note-block').last()).toContainText('Depois')
})

test('Tab sai do texto e Esc leva à recuperação após uma falha de gravação', async ({ page }) => {
  await withBody(page, 'Texto')
  await body(page).click()
  await page.keyboard.press('Tab')
  await expect(body(page)).not.toBeFocused()
  await body(page).click()
  await page.keyboard.type('Extra')
  await page.evaluate(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Sem espaço', 'QuotaExceededError') }
  })
  await page.keyboard.press('Escape')
  await expect(action(page, 'Fechar e manter nesta aba')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('.editor')).toHaveCount(0)
})

test('reaplicar o tipo da tarefa concluída mantém seu nível e sua marcação', async ({ page }) => {
  await withBody(page, '1. A\n   - [x] B\n2. C')
  const task = page.getByRole('checkbox', { name: 'Concluir tarefa' })
  await expect(task).toBeChecked()
  await body(page).getByText('B', { exact: true }).click()
  await page.keyboard.press('Home')
  await page.keyboard.type('/')
  await page.getByRole('option', { name: 'Lista de tarefas' }).click()
  await expect(task).toBeChecked()
  await expect(page.locator('.save-state')).toHaveText('Salvo')
  await title(page).fill('Nova tarefa')
  await reopen(page)
  await expect(task).toBeChecked()
  const data = await page.evaluate(() => JSON.parse(localStorage.getItem('calango:prototype:v1')!))
  expect(data.spaces[0].categories[0].notes[0].body).toBe('1. A\n   - [x] B\n2. C')
})

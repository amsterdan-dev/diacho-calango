import { test, expect, type Page } from '@playwright/test'

async function openPicker(page: Page) {
  await page.goto('/')
  await expect(page.locator('.workspace-picker')).toHaveAttribute('aria-busy', 'false')
  await page.evaluate(() => document.fonts.ready)
  await expect(page.getByRole('heading', { name: 'Diacho Calango' })).toBeInViewport()
  await expect(page.locator('.picker-index')).toHaveText('Início')
}

async function currentPage(page: Page, name: string) {
  const link = page.getByRole('link', { name, exact: true })
  const section = page.getByRole('region', { name, exact: true })
  const { width, height } = page.viewportSize()!
  await expect(section).toBeInViewport({ ratio: .999 })
  const box = (await link.boundingBox())!
  expect(Math.abs(box.y + box.height / 2 - height / 2)).toBeLessThan(2)
  expect(box.x + box.width).toBeGreaterThan(.91 * width)
  expect(box.x + box.width).toBeLessThan(width)
  await expect(page.locator('.picker-index')).toContainText(name)
  await expect(page.locator('.note, .editor')).toHaveCount(0)
  return link
}

test('uma seção por tela e entrada explícita pelo nome, com retorno à mesma posição', async ({ page }) => {
  await openPicker(page)
  const sections = page.locator('section.workspace-page')
  await expect(sections).toHaveCount(3)
  expect(await sections.evaluateAll(items => items.every(item => item.clientHeight === innerHeight))).toBe(true)
  await page.keyboard.press('PageDown')
  await currentPage(page, 'Pessoal')
  await page.mouse.move(420, 410)
  await page.mouse.wheel(0, 100)
  await currentPage(page, 'Trabalho')
  await page.getByRole('button', { name: 'Próximo workspace' }).click()
  const studies = await currentPage(page, 'Estudos')
  await expect(page).toHaveURL('/')
  await studies.click()
  await expect(page).toHaveURL('/workspaces/study')
  await expect(page.locator('.workspace-name')).toHaveText('Estudos')
  await expect(page.locator('.note')).toHaveCount(5)
  await expect(page.getByText('Pessoal', { exact: true })).toHaveCount(0)
  await page.reload()
  await expect(page.locator('.workspace-name')).toHaveText('Estudos')
  await page.getByRole('link', { name: 'Workspaces', exact: true }).click()
  await currentPage(page, 'Estudos')
  await page.keyboard.press('ArrowUp')
  await currentPage(page, 'Trabalho')
})

test('voltar pelo navegador salva somente no workspace de origem', async ({page}) => {
  await openPicker(page)
  await page.keyboard.press('ArrowDown')
  await currentPage(page, 'Pessoal')
  await page.keyboard.press('ArrowDown')
  const work = await currentPage(page, 'Trabalho')
  await work.click()
  await page.getByRole('button', { name: 'Nova nota', exact: true }).click()
  await page.getByLabel('Título').fill('Nota da equipe')
  await page.goBack()
  await currentPage(page, 'Trabalho')
  await page.keyboard.press('Home')
  await expect(page.locator('.home-intro')).toBeInViewport({ ratio: .999 })
  await page.keyboard.press('ArrowDown')
  const personal = await currentPage(page, 'Pessoal')
  await personal.click()
  await expect(page.locator('.note')).toHaveCount(5)
  await expect(page.getByText('Nota da equipe')).toHaveCount(0)
  await page.goto('/workspaces/work')
  await expect(page.locator('.note h2').first()).toHaveText('Nota da equipe')
})

test('no celular a escolha fica centralizada e o nome acompanha a escrita', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await openPicker(page)
  await page.getByRole('button', { name: 'Próximo workspace' }).click()
  await currentPage(page, 'Pessoal')
  await page.getByRole('button', { name: 'Próximo workspace' }).click()
  await (await currentPage(page, 'Trabalho')).click()
  await page.getByRole('button', { name: 'Nova nota', exact: true }).click()
  await expect(page.locator('.editor-location')).toContainText('Trabalho')
  await page.getByRole('button', { name: 'Fechar editor' }).click()
  await page.getByRole('link', { name: 'Workspaces', exact: true }).click()
  await currentPage(page, 'Trabalho')
})

for (const { width, height, name, file, reduced } of [
  { width: 1350, height: 720, name: 'Estudos', file: 'coruja', reduced: false },
  { width: 390, height: 844, name: 'Trabalho', file: 'arara', reduced: false },
  { width: 1280, height: 800, name: 'Pessoal', file: 'tatu', reduced: true },
]) {
  test(`a ilustração de ${name} fica no lugar ao entrar e voltar em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' })
    await openPicker(page)
    await page.locator('.picker-index').click()
    await page.getByRole('menuitem', { name, exact: true }).click()
    const link = await currentPage(page, name)
    const cover = page.getByRole('region', { name, exact: true }).locator('.workspace-cover.sheet img')
    await link.hover()
    const alpha = await cover.evaluate(async (img: HTMLImageElement) => {
      await img.decode()
      // A borda da imagem precisa deixar aparecer a folha do app.
      const ctx = document.createElement('canvas').getContext('2d')!
      ctx.drawImage(img, 0, 0)
      return ctx.getImageData(0, 0, 1, 1).data[3]
    })
    expect(alpha).toBe(0)
    const rect = await cover.boundingBox()
    await page.evaluate(() => {
      document.addEventListener('animationstart', event => {
        if (event.pseudoElement.startsWith('::view-transition')) {
          document.documentElement.dataset.menus = (document.documentElement.dataset.menus ?? '') + event.animationName + ' '
        }
      })
    })
    await link.click()
    const animal = page.locator('.notebook img')
    await expect(animal).toHaveCount(1)
    await expect(animal).toHaveAttribute('src', '/animais/' + file + '.webp')
    await expect.poll(() => animal.boundingBox()).toEqual(rect)
    if (reduced) {
      await expect(page.locator('html')).not.toHaveAttribute('data-menus')
    } else {
      await expect(page.locator('html')).toHaveAttribute('data-menus', /menu-leave .*notes-arrive .*menu-arrive/)
    }
    const notes = await page.locator('.note').first().boundingBox()
    if (width > height) expect(notes!.x).toBeGreaterThan(width / 2)
    else expect(notes!.y).toBeGreaterThan(rect!.y + rect!.height)
    const back = page.getByRole('link', { name: 'Voltar aos workspaces' })
    const button = (await back.boundingBox())!
    const heading = (await page.locator('.workspace-name').boundingBox())!
    expect(button.y + button.height / 2).toBeCloseTo(heading.y + heading.height / 2, 0)
    expect(button.x + button.width).toBeLessThan(heading.x)
    if (width > height) {
      const logo = (await page.locator('.picker-brand').boundingBox())!
      expect(button.x).toBeCloseTo(logo.x, 0)
      expect(button.y).toBeGreaterThan(logo.y + logo.height)
      expect(button.y + button.height).toBeLessThan((await page.locator('.workspace-cover').boundingBox())!.y)
      await expect(back.locator('span')).toBeVisible()
    } else {
      await expect(back.locator('span')).toBeHidden()
      await expect(back.locator('svg')).toBeVisible()
    }
    await back.click()
    await currentPage(page, name)
    await expect.poll(() => cover.boundingBox()).toEqual(rect)
  })
}

test('um endereço desconhecido não abre nenhuma outra coleção', async ({ page }) => {
  await page.goto('/workspaces/ausente')
  await expect(page.getByText('Workspace não encontrado')).toBeVisible()
  await expect(page.locator('.editor,.note')).toHaveCount(0)
  await page.getByRole('link', { name: 'Workspaces', exact: true }).click()
  await expect(page.locator('.home-intro')).toBeInViewport({ ratio: .999 })
})

test('o índice troca de cena sem entrar e a marca volta à capa', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await openPicker(page)
  await expect(page.getByRole('button', { name: 'Workspace anterior' })).toBeDisabled()
  await expect(page.getByRole('img', { name: /Calango verde com pintas azuis.*pedra/ })).toBeInViewport()
  await expect(page.locator('.picker-brand span')).toHaveCSS('background-image', /calango-marca\.png/)
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', '/favicon.ico')
  await page.getByRole('button', { name: /Ir para seção/ }).click()
  await page.getByRole('menuitem', { name: 'Estudos' }).click()
  const studies = await currentPage(page, 'Estudos')
  await studies.hover()
  await expect(page.getByRole('region', { name: 'Estudos' }).locator('img')).toHaveCSS('transform', 'none')
  await expect(page.getByRole('button', { name: 'Próximo workspace' })).toBeDisabled()
  await expect(page).toHaveURL('/')
  await page.getByRole('button', { name: /voltar ao início/ }).click()
  await expect(page.locator('.home-intro')).toBeInViewport({ ratio: .999 })
})

test('se o armazenamento falhar, a troca é interrompida e o rascunho permanece no editor', async ({ page }) => {
  await page.goto('/workspaces/personal')
  await page.getByRole('button', { name: 'Nova nota', exact: true }).click()
  await expect(page.getByRole('textbox', { name: 'Conteúdo da nota' })).toBeVisible()
  await page.getByLabel('Título').fill('Anotação pendente')
  await page.evaluate(() => {
    const save = Storage.prototype.setItem
    Storage.prototype.setItem = function (key, value) {
      if (key === 'calango:prototype:v1' && !sessionStorage.getItem('liberado')) {
        throw new DOMException('Armazenamento cheio', 'QuotaExceededError')
      }
      save.call(this, key, value)
    }
  })
  await page.getByRole('button', { name: 'Fechar editor' }).click()
  await expect(page.getByText(/Armazenamento indisponível/)).toBeVisible()
  await expect(page).toHaveURL('/workspaces/personal')
  await expect(page.getByLabel('Título')).toHaveValue('Anotação pendente')
  await expect(page.getByRole('status')).toHaveText('Não salvo')
  await page.getByLabel('Título').fill('Última edição')
  await page.getByRole('button', { name: 'Fechar e manter nesta aba' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByRole('button', { name: 'Última edição', exact: true }).click()
  await expect(page.getByRole('status')).toHaveText('Não salvo')
  await page.evaluate(() => sessionStorage.setItem('liberado', '1'))
  await page.getByRole('button', { name: 'Salvar', exact: true }).click()
  await expect(page.getByRole('status')).toHaveText('Salvo')
  await page.reload()
  await expect(page.getByRole('button', { name: 'Última edição', exact: true })).toBeVisible()
})

test('o editor mostra até o fim do nome do workspace em 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await openPicker(page)
  const name = 'Planejamento editorial e reuniões de produção'
  await page.getByRole('button', { name: 'Novo workspace' }).click()
  await page.getByRole('textbox').fill(name)
  await page.getByRole('button', { name: 'Criar workspace' }).click()
  await (await currentPage(page, name)).click()
  await page.getByRole('button', { name: 'Nova nota', exact: true }).click()
  const label = page.locator('.editor-location').getByText(name, { exact: true })
  await expect(label).toBeInViewport({ ratio: 1 })
  expect(await label.evaluate(el => el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth)).toBe(true)
  await expect(page.getByLabel('Título')).toBeInViewport()
})

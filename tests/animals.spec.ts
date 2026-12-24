import { readFileSync, readdirSync } from 'node:fs'
import { test, expect } from '@playwright/test'
import { animals, animalIds, nextAnimal, restoreAnimals, type AnimalId } from '../src/features/covers/animals'
import { examples } from '../src/features/library/examples'

test('cada espécie tem uma capa e uma entrada no catálogo', () => {
  const files = readdirSync('public/animais').filter(file => file.endsWith('.webp'))
  const catalog = readFileSync('docs/fauna.md', 'utf8')
  expect(files.sort()).toEqual(animalIds.map(id => id + '.webp').sort())
  expect(readdirSync('public/animais/miniaturas').sort()).toEqual(files)
  expect(readdirSync('public/animais/medias').sort()).toEqual(files)
  const entries = Object.values(animals)
  for (const field of ['scientific', 'name'] as const) {
    const names = entries.map(entry => entry[field].trim().toLowerCase())
    expect(new Set(names).size).toBe(entries.length)
  }
  const groups = ['Aves', 'Insetos', 'Mamíferos', 'Peixes', 'Répteis']
  expect(catalog).toContain(`**${entries.length} capas**`)
  for (const group of groups) {
    expect(entries.filter(entry => entry.group === group)).toHaveLength(entries.length / groups.length)
  }
  for (const id of animalIds) {
    const { name, scientific, color } = animals[id]
    expect(color, id).toMatch(/^#[0-9a-f]{6}$/i)
    const row = catalog.split('\n').find(line => line.includes(`/animais/${id}.webp`))
    expect(row).toContain(`/animais/miniaturas/${id}.webp`)
    expect(row).toContain(name)
    expect(row).toContain(scientific)
  }
})

test('a seção e o workspace usam a cor do animal e a mesma textura', async ({ page }) => {
  const [personal] = examples()
  // Um workspace conhecido com outra capa diferencia a cor do animal da cor dos controles.
  const space = { ...personal, icon: 'boto-cor-de-rosa' }
  await page.addInitScript(space => {
    localStorage.setItem('calango:prototype:v1', JSON.stringify({ spaces: [space], profile: 'Marina Costa' }))
  }, space)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.workspace-picker')).toHaveAttribute('aria-busy', 'false')
  const sky = page.locator('.home-sky')
  const texture = await sky.evaluate(el => getComputedStyle(el).backgroundImage)
  expect(texture).toContain('radial-gradient')
  const expected = await page.evaluate(color => {
    const style = document.createElement('span').style
    style.backgroundColor = color
    return style.backgroundColor
  }, animals['boto-cor-de-rosa'].color)
  await page.getByRole('button', { name: 'Próximo workspace' }).click()
  await expect(sky).toHaveCSS('background-color', expected)
  await expect(sky).toHaveCSS('background-image', texture)
  await page.getByRole('link', { name: space.name, exact: true }).click()
  await expect(page.locator('.notebook .home-sky')).toHaveCSS('background-color', expected)
  await expect(sky).toHaveCSS('background-image', texture)
  await page.getByRole('link', { name: 'Workspaces', exact: true }).click()
  await expect(page.locator('.picker-index')).toHaveText(space.name)
  await expect(sky).toHaveCSS('background-color', expected)
})

test('a sugestão esgota a coleção antes de repetir e aproveita capas livres', () => {
  const used: AnimalId[] = examples().map(space => space.icon)
  while (used.length < animalIds.length * 2) used.push(nextAnimal(used))
  for (const id of animalIds) {
    expect(used.slice(0, animalIds.length).filter(icon => icon === id)).toHaveLength(1)
    expect(used.filter(icon => icon === id)).toHaveLength(2)
  }
  expect(nextAnimal(used.filter(id => id !== 'arara'))).toBe('arara')
  const restored = restoreAnimals([{ icon: 'folder' }, { icon: 'tatu' }, { icon: 'desconhecido' }])
  expect(new Set(restored.map(space => space.icon)).size).toBe(3)
  expect(restored[1].icon).toBe('tatu')
})

test('o modal mostra a paleta e mantém a capa escolhida ao validar o nome, criar e reabrir', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.workspace-picker')).toHaveAttribute('aria-busy', 'false')
  await page.getByRole('button', { name: 'Novo workspace' }).click()
  const modal = page.getByRole('dialog', { name: 'Novo workspace' })
  const name = modal.getByRole('textbox', { name: 'Nome do workspace' })
  await expect(name).toBeFocused()
  await expect(modal.getByRole('radio', { name: 'Tartaruga-verde' })).toBeChecked()
  const colors = await modal.getByRole('radio').evaluateAll(options => options.map(option => ({
    name: option.getAttribute('aria-label'),
    image: option.querySelector('img')?.getAttribute('src'),
    color: option.querySelector('small')?.textContent,
  })))
  expect(colors).toEqual(animalIds.map(id => ({
    name: animals[id].name, image: `/animais/miniaturas/${id}.webp`, color: animals[id].color.toUpperCase(),
  })))
  const choice = modal.getByRole('radio', { name: 'Guará', exact: true })
  await choice.click()
  await expect(choice).toBeChecked()
  const sky = await choice.locator('.home-sky').evaluate(el => getComputedStyle(el).backgroundColor)
  await name.fill('Pessoal')
  await modal.getByRole('button', { name: 'Criar workspace' }).click()
  await expect(modal.getByRole('alert')).toHaveText('Esse nome já está em uso.')
  await expect(choice).toBeChecked()
  await name.fill('Ornitologia')
  await name.press('Enter')
  await expect(page.locator('.picker-index')).toHaveText('Ornitologia')
  await expect(page.locator('.home-sky')).toHaveCSS('background-color', sky)
  await page.getByRole('link', { name: 'Ornitologia' }).click()
  await expect(page.locator('.notebook .workspace-cover img')).toHaveAttribute('src', '/animais/guara.webp')
  await page.reload()
  await expect(page.locator('.notebook .home-sky')).toHaveCSS('background-color', sky)
  await expect(page.locator('.notebook .workspace-cover img')).toHaveAttribute('src', '/animais/guara.webp')
})

test('o teclado percorre a grade e cancelar descarta a escolha', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.workspace-picker')).toHaveAttribute('aria-busy', 'false')
  const open = page.getByRole('button', { name: 'Novo workspace' })
  await open.click()
  const modal = page.getByRole('dialog')
  const initial = modal.getByRole('radio', { name: 'Tartaruga-verde' })
  await initial.focus()
  await page.keyboard.press('ArrowDown')
  await expect(modal.getByRole('radio', { name: 'Jacaré-do-pantanal' })).toBeChecked()
  await page.keyboard.press('End')
  const last = modal.getByRole('radio', { name: animals[animalIds.at(-1)!].name, exact: true })
  await expect(last).toBeChecked()
  await expect(last).toBeInViewport()
  await page.keyboard.press('Home')
  await expect(modal.getByText('Também em Pessoal')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(open).toBeFocused()
  await open.click()
  await expect(initial).toBeChecked()
  await modal.getByRole('button', { name: 'Cancelar' }).click()
  await expect(modal).toHaveCount(0)
  await expect(page).toHaveURL('/')
})

test('no celular a grade rola entre o nome e a ação e permite reutilizar uma capa', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 320, height: 568 }, hasTouch: true })
  await page.goto('/')
  await expect(page.locator('.workspace-picker')).toHaveAttribute('aria-busy', 'false')
  await page.getByRole('button', { name: 'Novo workspace' }).tap()
  const modal = page.getByRole('dialog')
  const name = modal.getByRole('textbox')
  const create = modal.getByRole('button', { name: 'Criar workspace' })
  await name.fill('Desenhos')
  await modal.getByRole('radio', { name: 'Cavalo-marinho-do-focinho-longo' }).tap()
  await expect(name).toBeInViewport({ ratio: 1 })
  await expect(create).toBeInViewport({ ratio: 1 })
  await modal.getByRole('radio', { name: 'Arara-canindé' }).tap()
  await expect(modal.getByText('Também em Trabalho')).toBeVisible()
  await create.tap()
  const region = page.getByRole('region', { name: 'Desenhos', exact: true })
  await expect(region).toBeInViewport()
  await expect(region.locator('img')).toHaveAttribute('src', '/animais/arara.webp')
  await page.close()
})

test('workspaces antigos e novos mantêm suas capas e notas depois de recarregar', async ({ page }) => {
  const key = 'calango:prototype:v1'
  const originals = examples().map((space, i) => ({ ...space, icon: ['home', 'work', 'school'][i] }))
  const extras = Array.from({ length: animalIds.length - originals.length - 1 }, (_, i) => ({
    id: 'extra-' + i, name: 'Extra ' + i, icon: 'folder',
    categories: [{ id: 'general', name: 'Geral', notes: [] }],
  }))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.evaluate(({ key, spaces }) => {
    localStorage.setItem(key, JSON.stringify({ spaces, profile: 'Marina Costa' }))
  }, { key, spaces: [...originals, ...extras] })
  await page.reload()
  const covers = page.locator('.workspace-page .workspace-cover img')
  await expect(covers).toHaveCount(animalIds.length - 1)
  await page.getByRole('button', { name: 'Novo workspace' }).click()
  await page.getByRole('textbox').fill('Fauna')
  await page.getByRole('button', { name: 'Criar workspace' }).click()
  await expect(page.locator('.picker-index')).toHaveText('Fauna')
  const sources = await covers.evaluateAll(images => images.map(img => img.getAttribute('src')))
  expect(sources.slice(0, 3)).toEqual(['/animais/tatu.webp', '/animais/arara.webp', '/animais/coruja.webp'])
  expect([...sources].sort()).toEqual(animalIds.map(id => '/animais/' + id + '.webp').sort())
  await page.getByRole('link', { name: 'Fauna', exact: true }).click()
  await page.reload()
  await expect(page.locator('.notebook .workspace-cover img')).toHaveAttribute('src', sources.at(-1)!)
  const saved = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), key)
  expect(saved.spaces[0].categories).toEqual(originals[0].categories)
  expect(saved.spaces.map((space: { icon: string }) => '/animais/' + space.icon + '.webp')).toEqual(sources)
})

test('as capas e miniaturas publicadas abrem no navegador e mantêm a proporção', async ({ page }) => {
  await page.goto('/')
  const sizes = await page.evaluate(async ids => {
    async function decode(path: string) {
      const image = new Image()
      image.src = path
      await image.decode()
      return { width: image.naturalWidth, height: image.naturalHeight }
    }
    const results = []
    for (const id of ids) {
      const original = await decode(`/animais/${id}.webp`)
      const thumbnail = await decode(`/animais/miniaturas/${id}.webp`)
      const medium = await decode(`/animais/medias/${id}.webp`)
      results.push({ id, original, thumbnail, medium })
    }
    return results
  }, animalIds)
  for (const { id, original, thumbnail, medium } of sizes) {
    const ratio = Math.min(896 / original.width, 672 / original.height, 1)
    expect(medium, id).toEqual({
      width: Math.round(original.width * ratio),
      height: Math.round(original.height * ratio),
    })
    const scale = Math.min(384 / original.width, 288 / original.height, 1)
    expect(thumbnail, id).toEqual({
      width: Math.round(original.width * scale),
      height: Math.round(original.height * scale),
    })
  }
})

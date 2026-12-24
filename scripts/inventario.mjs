import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { extname, basename } from 'node:path'
import animals from '../src/features/covers/animals.json' with { type: 'json' }

// Só lê cabeçalhos. A decodificação das capas acontece em tests/animals.spec.ts.
function dimensions(file, bytes) {
  switch (extname(file)) {
    case '.png':
      return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)]
    case '.svg':
      return bytes.toString().match(/viewBox="0 0 (\d+) (\d+)"/).slice(1)
    case '.ico':
      return Array.from({ length: bytes.readUInt16LE(4) }, (_, i) => {
        const start = 6 + i * 16
        return (bytes[start] || 256) + ' × ' + (bytes[start + 1] || 256)
      }).join(', ')
    case '.webp':
      switch (bytes.toString('ascii', 12, 16)) {
        case 'VP8X': return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1]
        case 'VP8L': return [(bytes.readUInt16LE(21) & 0x3fff) + 1, (bytes.readUIntLE(22, 3) >>> 6 & 0x3fff) + 1]
        case 'VP8 ': return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff]
      }
  }
  throw new Error('Formato de imagem sem suporte no inventário: ' + file)
}

function list(root) {
  const files = readdirSync(root, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && /\.(webp|svg|png|ico|jpe?g|avif|gif)$/i.test(entry.name))
    .map(entry => entry.parentPath.replaceAll('\\', '/') + '/' + entry.name).sort()
  return files.map(file => {
    const bytes = readFileSync(file)
    const size = dimensions(file, bytes)
    return { file, size: Array.isArray(size) ? size.join(' × ') : size, bytes: bytes.length }
  })
}

const images = list('public')
const covers = images.filter(image => image.file.startsWith('public/animais/'))
const brand = images.filter(image => !covers.includes(image))
const original = covers.filter(image => image.file.split('/').length === 3)
const medium = covers.filter(image => image.file.includes('/medias/'))
const thumbnails = covers.filter(image => image.file.includes('/miniaturas/'))
const vectors = list('src')
const docs = list('docs')
const references = docs.filter(image => image.file.startsWith('docs/referencias/'))
const shots = docs.filter(image => !references.includes(image))
const number = value => value.toLocaleString('pt-BR')
const total = items => number(items.reduce((sum, image) => sum + image.bytes, 0))
const rows = [
  '# Inventário de imagens', '',
  'Gerado por [scripts/inventario.mjs](../scripts/inventario.mjs) com `npm run inventario`. Edite os arquivos de origem e gere novamente. Consulte o [guia de manutenção](arquitetura.md#imagens) e o [catálogo visual](fauna.md).', '',
  'As medidas indicam largura × altura em pixels ou o viewBox dos SVGs. Os bytes são de arquivos em disco. O navegador solicita um subconjunto conforme a tela, a rolagem e o cache.', '',
  '| Grupo | Arquivos | Bytes |', '| --- | ---: | ---: |',
]
for (const [label, items] of [
  ['Capas originais', original], ['Capas médias', medium], ['Miniaturas', thumbnails], ['Identidade visual', brand],
  ['**Total de imagens em public**', images], ['Fontes vetoriais em src', vectors],
  ['Figuras da documentação', shots], ['Referências arquivadas', references],
]) rows.push(`| ${label} | ${items.length} | ${total(items)} |`)

rows.push('', '## Capas', '', 'Cada ID tem três versões. A grade usa a miniatura. Na home e no workspace o navegador escolhe a largura de acordo com o tamanho da folha e a densidade da tela.', '',
  '| Animal | Original | Bytes | Média | Bytes | Miniatura | Bytes |', '| --- | --- | ---: | --- | ---: | --- | ---: |')
const widths = {}
function variant(items, id) {
  const image = items.find(item => basename(item.file) === id + '.webp')
  if (!image) throw new Error('Capa ou miniatura ausente: ' + id)
  widths[id].unshift(Number(image.size.split(' ')[0]))
  return `[${image.size}](../${image.file}) | ${number(image.bytes)}`
}
for (const [id, animal] of Object.entries(animals)) {
  widths[id] = []
  rows.push(`| ${animal.name} | ${variant(original, id)} | ${variant(medium, id)} | ${variant(thumbnails, id)} |`)
}
if (covers.length !== Object.keys(animals).length * 3) throw new Error('Há imagens sem cadastro em public/animais.')

for (const [label, items] of [
  ['Identidade visual', brand], ['Papel e animações', vectors],
  ['Figuras da documentação', shots], ['Referências arquivadas', references],
]) {
  rows.push('', '## ' + label, '', '| Caminho | Dimensões | Bytes |', '| --- | --- | ---: |')
  for (const item of items) rows.push(`| [${item.file}](../${item.file}) | ${item.size} | ${number(item.bytes)} |`)
}

for (const [file, contents] of [
  ['docs/imagens.md', rows.join('\n') + '\n'],
  ['src/features/covers/sizes.json', JSON.stringify(widths, null, 2) + '\n'],
]) {
  if (process.argv.includes('--check')) {
    if (readFileSync(file, 'utf8') !== contents) throw new Error(file + ' desatualizado. Rode npm run inventario.')
  } else writeFileSync(file, contents)
}
console.log(`${images.length} imagens em public, ${total(images)} bytes. Inventário conferido.`)

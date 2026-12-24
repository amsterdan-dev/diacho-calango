import { existsSync, globSync, readFileSync } from 'node:fs'
import { posix } from 'node:path'
import ts from 'typescript'

// Cada lista descreve as dependências diretas permitidas entre funcionalidades.
// A camada compartilhada é independente e as rotas compõem as telas.
const dependencies = {
  covers: [],
  library: ['covers'],
  search: ['covers', 'library'],
  editor: ['search'],
  workspaces: ['covers', 'library', 'search'],
  notes: ['covers', 'library', 'search', 'editor', 'workspaces'],
}

const problems = []
const files = patterns => globSync(patterns).map(path => path.replaceAll('\\', '/'))

// A árvore sintática distingue texto em JSX, strings e imports em expressões.
function imports(file) {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest)
  const names = new Set()
  function visit(node) {
    let specifier
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      specifier = node.moduleSpecifier
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
      specifier = node.argument.literal
    } else if (ts.isExternalModuleReference(node)) {
      specifier = node.expression
    } else if (ts.isCallExpression(node)) {
      const call = node.expression
      if (call.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(call) && call.text === 'require')) {
        specifier = node.arguments[0]
      }
    }
    if (specifier && ts.isStringLiteralLike(specifier)) names.add(specifier.text)
    ts.forEachChild(node, visit)
  }
  visit(source)
  return names
}

const source = files('src/**/*.{ts,tsx}').filter(path => !path.endsWith('routeTree.gen.ts'))
for (const file of source) {
  const [, folder, feature] = file.split('/')
  const owner = folder === 'features' ? feature : undefined
  if (owner && !Object.hasOwn(dependencies, owner)) {
    problems.push(`${file} — registre a funcionalidade no mapa de dependências.`)
    continue
  }
  const shared = ['components', 'hooks', 'lib'].includes(folder)
  if (!owner && !shared) continue
  for (const specifier of imports(file)) {
    const path = specifier.startsWith('.') ? posix.join(posix.dirname(file), specifier)
      : posix.normalize(specifier.replace(/^@\//, 'src/'))
    const [root, layer, target] = path.split('/')
    if (root !== 'src') continue
    if (layer === 'features' && target !== owner && !dependencies[owner]?.includes(target)) {
      problems.push(`${file} → ${specifier} — dependência entre camadas não permitida.`)
    }
    if (layer === 'routes' || /^route(Tree|r)\b/.test(layer)) {
      problems.push(`${file} → ${specifier} — mantenha a composição na rota.`)
    }
  }
}

// Caminhos de Markdown e de miniaturas HTML. Ignora links externos e âncoras.
const documents = files(['*.md', 'docs/**/*.md', '.impeccable/surfaces/*.md'])
let links = 0
for (const file of documents) {
  const text = readFileSync(file, 'utf8')
  for (const [, value] of text.matchAll(/(?:\]\(|<img\s+[^>]*?src=")([^\s")]+)/g)) {
    const target = value.split(/[?#]/)[0]
    if (!target || /^(?:[a-z]+:|\/\/)/i.test(target)) continue
    links++
    if (!existsSync(posix.join(posix.dirname(file), decodeURIComponent(target)))) {
      problems.push(`${file} → ${target} — arquivo ausente.`)
    }
  }
}
if (problems.length) {
  console.error(problems.join('\n'))
  process.exitCode = 1
} else console.log(`${Object.keys(dependencies).length} funcionalidades, ${documents.length} documentos e ${links} caminhos locais conferidos.`)

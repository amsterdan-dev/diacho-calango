import { defaultRules, MarkdownPlugin, type MdRules } from '@platejs/markdown'
import type { Nodes, PhrasingContent, Root, TableCell } from 'mdast'
import { KEYS, type SlateEditor } from 'platejs'
import remarkGfm from 'remark-gfm'

// Com GFM, uma barra invertida literal antes de "|" pode virar somente o escape
// do separador de coluna. Neste único caso, use código HTML com texto numérico.
function encodeCode(node: PhrasingContent): PhrasingContent {
  if (node.type === 'inlineCode' && /\\\|/.test(node.value)) {
    const escaped = Array.from(node.value, c => `&#${c.codePointAt(0)};`).join('')
    return { type: 'html', value: '<code>' + escaped + '</code>' }
  }
  if ('children' in node) node.children = node.children.map(encodeCode)
  return node
}

function decodeCell(cell: TableCell) {
  const children = cell.children
  for (let i = 0; i < children.length; i++) {
    const node = children[i]
    if (node.type !== 'html') continue
    if (/^<br\s*\/?>$/i.test(node.value)) children[i] = { type: 'break' }
    const content = children[i + 1]
    const end = children[i + 2]
    if (node.value === '<code>' && content?.type === 'text' && end?.type === 'html' && end.value === '</code>') {
      children.splice(i, 3, { type: 'inlineCode', value: content.value })
    }
  }
}

// O GFM religa URLs mesmo quando o serializador as escapou. Links explícitos
// e autolinks do parser têm posição. Os sintetizados na segunda passagem não.
function preserveLiterals() {
  return (tree: { type: string }) => {
    function walk(node: Nodes) {
      if (node.type === 'tableCell') decodeCell(node)
      if (!('children' in node)) return
      for (const [i, child] of node.children.entries()) {
        if (child.type === 'link' && !child.position && child.children[0]?.type === 'text') {
          node.children[i] = child.children[0]
        } else walk(child)
      }
    }
    if (tree.type === 'root') walk(tree as Root)
  }
}

const rules: MdRules = {
  p: {
    ...defaultRules.p,
    serialize(node, options) {
      const paragraph = defaultRules.p!.serialize!(node, options)
      const parts = paragraph.children
      const last = parts.at(-1)
      // Um break seguido de HTML no fim do parágrafo vira uma barra literal.
      if (last?.type === 'html' && last.value === '\n<br />' && parts.at(-2)?.type === 'break') {
        let start = parts.length - 1
        while (parts[start - 1]?.type === 'break') start--
        parts.splice(start, parts.length - start, { type: 'html', value: '&#xA;'.repeat(parts.length - start) })
      }
      return paragraph
    },
  },
  td: {
    ...defaultRules.td,
    serialize(node, options) {
      const cell = defaultRules.td!.serialize!(node, options)
      cell.children = cell.children.map(encodeCode)
      return cell
    },
  },
}
rules.th = rules.td

export const markdown = MarkdownPlugin.configure({
  options: {
    rules,
    remarkPlugins: [remarkGfm, preserveLiterals],
    remarkStringifyOptions: { bullet: '-', resourceLink: true },
  },
}).extend(({ api }) => ({
  parser: {
    format: 'text/markdown',
    deserialize: ({ data }) => api.markdown.deserialize(data, { withoutMdx: true }),
  },
}))

export function fromMarkdown(editor: SlateEditor, source: string, onError: () => void) {
  const nodes = editor.getApi(MarkdownPlugin).markdown.deserialize(source, {
    withoutMdx: true, onError: () => queueMicrotask(onError),
  })
  const last = nodes.at(-1)
  if (!last || last.type === KEYS.table || last.type === KEYS.hr) nodes.push(editor.api.create.block())
  return nodes
}

// null mantém a edição no Plate e bloqueia a gravação. Uma string vazia,
// é um corpo que a pessoa pode ter apagado de propósito.
export function serializeDraft(editor: SlateEditor) {
  try { return toMarkdown(editor) }
  catch { return null }
}

export function toMarkdown(editor: SlateEditor) {
  const nodes = editor.children
  const last = nodes.at(-1)
  // O parágrafo vazio de saída da tabela é um alvo de foco, não conteúdo.
  const omitLast = last?.type === KEYS.p && !last.listStyleType && editor.api.isEmpty(last)
  return editor.getApi(MarkdownPlugin).markdown.serialize({
    value: omitLast ? nodes.slice(0, -1) : nodes,
    preserveEmptyParagraphs: true,
  }).replace(/\n$/, '')
}

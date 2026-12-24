import { test, expect } from '@playwright/test'
import { createPlateEditor } from 'platejs/react'
import { NodeApi } from 'platejs'
import { BasicBlocksPlugin, BoldPlugin, ItalicPlugin, StrikethroughPlugin, CodePlugin } from '@platejs/basic-nodes/react'
import { CodeBlockPlugin } from '@platejs/code-block/react'
import { TablePlugin } from '@platejs/table/react'
import { ListPlugin } from '@platejs/list/react'
import { LinkPlugin } from '@platejs/link/react'
import { markdown, fromMarkdown, serializeDraft, toMarkdown } from '../src/features/editor/markdown'
import { keyboard } from '../src/features/editor/keyboard'

function documentFor(source: string) {
  const editor = createPlateEditor({
    plugins: [
      BasicBlocksPlugin, BoldPlugin, ItalicPlugin, StrikethroughPlugin, CodePlugin,
      CodeBlockPlugin, TablePlugin, ListPlugin, LinkPlugin, markdown, keyboard,
    ],
  })
  const read = (value: string) => fromMarkdown(editor, value, () => { throw new Error('Markdown inválido') })
  editor.children = read(source)
  const reopen = () => { editor.children = read(toMarkdown(editor)) }
  return { editor, reopen }
}

test('HTML literal em código e quebras dentro de células coexistem com parágrafos vazios', () => {
  const html = '<!-- Lembrete -->\n<br>'
  const { editor, reopen } = documentFor('A\n\n\u200B\n\nB\n\n~~~html\n' + html +
    '\n~~~\n\n| A | B |\n| - | - |\n| um<br/><br/>dois | \\<br/> |')
  for (let i = 0; i < 2; i++) {
    reopen()
    const [a, space, b, code, table, tail] = editor.children
    expect([a, space, b].map(node => NodeApi.string(node))).toEqual(['A', '', 'B'])
    expect(code.children.map(node => NodeApi.string(node)).join('\n')).toBe(html)
    expect(NodeApi.string(table)).toContain('um\n\ndois<br/>')
    expect(tail).toMatchObject({ type: 'p', children: [{ text: '' }] })
  }
})

test('URLs e e-mails desvinculados ficam literais e o destino parcial não cresce', () => {
  const { editor, reopen } = documentFor('Veja [https://exemplo.net](https://exemplo.net)/pasta\n\nTexto')
  const text = 'https://exemplo.org/ www.exemplo.org contato@exemplo.org'
  editor.children[1].children = [{ text }]
  for (let i = 0; i < 2; i++) {
    reopen()
    const [link, literal] = editor.children
    expect(link.children.find(node => node.type === 'a')).toMatchObject({ url: 'https://exemplo.net' })
    expect(NodeApi.string(link)).toBe('Veja https://exemplo.net/pasta')
    expect(NodeApi.string(literal)).toBe(text)
    expect(literal.children.some(node => node.type === 'a')).toBe(false)
  }
})

test('tarefas movidas para antes do pai não apagam a numeração e aceitam desfazer', () => {
  const source = '1. A\n   - [x] B\n2. C'
  const { editor } = documentFor(source)
  editor.tf.withNewBatch(() => editor.tf.moveNodes({ at: [1], to: [0] }))
  const moved = toMarkdown(editor)
  expect(moved).toBe('- [x] B\n\n1. A\n2. C')
  expect(documentFor(moved).editor.children[0]).toMatchObject({ checked: true, indent: 1 })
  editor.tf.undo()
  expect(toMarkdown(editor)).toBe(source)
})

test('barras antes do separador em célula preservam o número exato e a marca de código', () => {
  for (const code of [true, false]) {
    for (const n of [0, 1, 2]) {
      const { editor, reopen } = documentFor('| A | B |\n| - | - |\n| foo | hi |')
      const leaf = () => NodeApi.leaf(editor, [0, 1, 1, 0, 0])!
      const text = 'a' + '\\'.repeat(n) + '|b'
      Object.assign(leaf(), { code, text })
      for (let i = 0; i < 2; i++) {
        reopen()
        expect(leaf().text).toBe(text)
        expect(!!leaf().code).toBe(code)
      }
    }
  }
})

test('quebras finais, marcas e entidades literais sobrevivem a duas conversões', () => {
  for (const count of [1, 2, 3]) {
    for (const rest of ['', '\n\nSegundo']) {
      for (const start of ['Primeiro', '**Primeiro**', 'Literal \\&#xA;']) {
        const { editor, reopen } = documentFor(start + rest)
        const first = editor.children[0]
        const text = NodeApi.string(first) + '\n'.repeat(count)
        first.children.push({ text: '\n'.repeat(count) })
        for (let i = 0; i < 2; i++) {
          reopen()
          expect(NodeApi.string(editor.children[0]), start + count).toBe(text)
          if (start.startsWith('*')) expect(editor.children[0].children[0].bold).toBe(true)
        }
      }
    }
  }
})

test('uma marca sem representação em Markdown bloqueia a saída sem substituir o documento', () => {
  const { editor } = documentFor('Antes e depois')
  const leaf = NodeApi.leaf(editor, [0, 0])!
  leaf.underline = true
  expect(serializeDraft(editor)).toBeNull()
  expect(NodeApi.string(editor)).toBe('Antes e depois')
  delete leaf.underline
  expect(serializeDraft(editor)).toBe('Antes e depois')
})

import { NodeApi, type NodeEntry } from 'platejs'
import { createPlatePlugin } from 'platejs/react'
import { matchRanges } from '@/features/search/index-notes'

// Decorações de leitura não alteram os nós do Plate nem o Markdown salvo.
export const searchMatch = createPlatePlugin({
  key: 'searchMatch',
  node: { isLeaf: true },
  render: { as: 'mark' },
})

export function searchDecorator(term: string) {
  return ({ entry: [root, path] }: { entry: NodeEntry }) => {
    if (path.length) return []

    // Uma frase pode atravessar um link, um trecho em negrito ou um parágrafo.
    const spans: { path: number[]; start: number; end: number }[] = []
    let text = ''
    let block = -1
    for (const [leaf, path] of NodeApi.texts(root)) {
      if (!leaf.text) continue
      if (block !== -1 && block !== path[0]) text += '\n'
      block = path[0]
      const start = text.length
      text += leaf.text
      spans.push({ path, start, end: text.length })
    }

    let index = 0
    return matchRanges(text, term).map(({ start, end }) => {
      while (spans[index].end <= start) index++
      const first = spans[index]
      while (spans[index].end < end) index++
      const last = spans[index]
      return {
        anchor: { path: first.path, offset: start - first.start },
        focus: { path: last.path, offset: end - last.start },
        searchMatch: true,
      }
    })
  }
}

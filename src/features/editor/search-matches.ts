import { useLayoutEffect, type RefObject } from 'react'
import { KEYS, NodeApi, type NodeEntry } from 'platejs'
import { createPlatePlugin } from 'platejs/react'
import { matchRanges } from '@/features/search/index-notes'

export const searchMatch = createPlatePlugin({
  key: 'searchMatch',
  node: { isLeaf: true },
  render: { as: 'mark' },
})

// O Slate reparte cada folha para cada intervalo. Para termos muito frequentes,
// deixe a primeira ocorrência no DOM para a rolagem e pinte as outras via CSS.
const limit = 128

export function searchDecorator(term: string) {
  return ({ entry: [root, path] }: { entry: NodeEntry }) => {
    if (path.length) return []
    const spans: { path: number[]; start: number; end: number }[] = []
    let text = ''
    let block = ''
    for (const [leaf, path] of NodeApi.texts(root)) {
      if (!leaf.text) continue
      const parent = path.slice(0, -1)
      if (NodeApi.get(root, parent)?.type === KEYS.link) parent.pop()
      const id = parent.join('.')
      if (block && block !== id) text += '\n'
      block = id
      const start = text.length
      text += leaf.text
      spans.push({ path, start, end: text.length })
    }
    const matches = matchRanges(text, term, limit + 1)
    if (matches.length > limit) matches.length = typeof CSS !== 'undefined' && CSS.highlights ? 1 : limit
    let index = 0
    return matches.flatMap(({ start, end }) => {
      while (spans[index]?.end <= start) index++
      const first = spans[index]
      while (spans[index]?.end < end) index++
      const last = spans[index]
      if (!first || !last || start < first.start) return []
      return [{
        anchor: { path: first.path, offset: start - first.start },
        focus: { path: last.path, offset: end - last.start },
        searchMatch: true,
      }]
    })
  }
}

export function useLargeHighlights(viewport: RefObject<HTMLElement | null>, term?: string) {
  useLayoutEffect(() => {
    const area = viewport.current?.querySelector('.note-text')
    if (!area || !term || !CSS.highlights) return
    function paint() {
      const leaves: { node: Text; start: number; end: number }[] = []
      let text = ''
      let block: Element | null = null
      for (const element of area!.querySelectorAll('[data-slate-string]')) {
        const node = element.firstChild
        if (!(node instanceof Text)) continue
        const parent = element.closest('.note-block,td,th,[data-slate-node=element]:not(a)')
        if (block && block !== parent) text += '\n'
        block = parent
        const start = text.length
        text += node.data
        leaves.push({ node, start, end: text.length })
      }
      const matches = matchRanges(text, term!)
      CSS.highlights.delete('note-results')
      if (matches.length <= limit) return
      const highlight = new Highlight()
      let i = 0
      for (const { start, end } of matches) {
        while (leaves[i]?.end <= start) i++
        const first = leaves[i]
        while (leaves[i]?.end < end) i++
        const last = leaves[i]
        if (!first || !last || start < first.start) continue
        highlight.add(new StaticRange({
          startContainer: first.node, startOffset: start - first.start,
          endContainer: last.node, endOffset: end - last.start,
        }))
      }
      CSS.highlights.set('note-results', highlight)
    }
    paint()
    const observer = new MutationObserver(paint)
    observer.observe(area, { subtree: true, childList: true, characterData: true })
    return () => { observer.disconnect(); CSS.highlights.delete('note-results') }
  }, [viewport, term])
}

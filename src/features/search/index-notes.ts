import { normalized, notePreview, type Workspace } from '@/features/library/model'

function searchable(text: string) {
  const value = text.normalize('NFC').replace(/\s+/g, ' ').trim()
  return { value, key: normalized(value) }
}

const graphemes = new Intl.Segmenter('pt-BR', { granularity: 'grapheme' })

// Uma sílaba decomposta pode produzir várias unidades UTF-16. Todas elas
// apontam para o grafema de origem, inclusive em acentos e sequências emoji.
export function matchRanges(text: string, term: string, limit = Infinity) {
  const matches: { start: number; end: number }[] = []
  if (!term) return matches
  const { key } = searchable(text)
  if (!key.includes(term)) return matches
  const offsets: { start: number; end: number }[] = []
  if (key.length !== text.length || /[^\x00-\x7f]/.test(text)) {
    const leading = text.length - text.trimStart().length
    let whitespace = false
    for (const { segment, index } of graphemes.segment(text.trim())) {
      const space = /^\s+$/.test(segment)
      const start = leading + index
      const end = start + segment.length
      if (space && whitespace && offsets.length) offsets[offsets.length - 1].end = end
      else {
        const size = space ? 1 : normalized(segment).length
        for (let i = 0; i < size; i++) offsets.push({ start, end })
      }
      whitespace = space
    }
  }
  for (let at = key.indexOf(term); at !== -1; at = key.indexOf(term, at + term.length)) {
    const start = offsets[at]?.start ?? at
    const end = offsets[at + term.length - 1]?.end ?? at + term.length
    if (start >= (matches.at(-1)?.end ?? 0) && end <= text.length) matches.push({ start, end })
    if (matches.length === limit) break
  }
  return matches
}

// A busca usa o texto que a pessoa lê na folha, sem a marcação do Markdown.
export function indexNotes(spaces: Workspace[]) {
  return spaces.map(space => ({
    space,
    entries: space.categories.flatMap(category => category.notes.map(note => ({
      category, noteId: note.id, title: searchable(note.title), body: searchable(notePreview(note.body)),
    }))),
  }))
}

// Exibe o entorno da primeira ocorrência, mesmo no fim de uma nota longa.
function snippet(text: string, term: string) {
  if (text.length <= 135) return text
  const hit = matchRanges(text, term, 1)[0]
  const length = hit ? hit.end - hit.start : 0
  const start = Math.max(0, (hit?.start ?? 0) - 40)
  const end = start + Math.max(135, length + 76)
  const left = start ? text.lastIndexOf(' ', start) : 0
  const from = left >= start - 16 && left >= 0 ? left : start
  const right = text.indexOf(' ', end)
  const to = right >= 0 && right <= end + 16 ? right : end
  return (from ? '…' : '') + text.slice(from, to).trim() + (to < text.length ? '…' : '')
}

export function searchNotes(index: ReturnType<typeof indexNotes>, term: string) {
  if (!term) return []
  return index.flatMap(({ space, entries }) => {
    const hits = entries.flatMap(({ category, noteId, title, body }) => {
      const titleAt = title.key.indexOf(term)
      const bodyAt = body.key.indexOf(term)
      if (titleAt < 0 && bodyAt < 0) return []
      return [{
        category, noteId,
        title: snippet(title.value, term),
        excerpt: snippet(body.value, term),
      }]
    })
    return hits.length ? [{ space, hits }] : []
  })
}

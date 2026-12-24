import { normalized, notePreview, type Workspace } from '@/features/library/model'

function searchable(text: string) {
  const value = text.normalize('NFC').replace(/\s+/g, ' ').trim()
  return { value, key: normalized(value) }
}

// A busca ignora acentos e espaços repetidos. O editor precisa dos índices
// originais, inclusive quando o acento ocupa um caractere separado.
export function matchRanges(text: string, term: string) {
  const matches: { start: number; end: number }[] = []
  if (!term) return matches
  const { key } = searchable(text)
  if (!key.includes(term)) return matches
  const offsets: number[] = []
  if (key.length !== text.length) {
    const leading = text.length - text.trimStart().length
    for (const { 0: part, index } of text.trim().matchAll(/\s+|.\p{M}*/gu)) {
      const length = /^\s/.test(part) ? 1 : normalized(part).length
      for (let i = 0; i < length; i++) offsets.push(leading + index + i)
    }
    offsets.push(text.trimEnd().length)
  }
  for (let at = key.indexOf(term); at !== -1; at = key.indexOf(term, at + term.length)) {
    matches.push({ start: offsets[at] ?? at, end: offsets[at + term.length] ?? at + term.length })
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
function snippet(text: string, position: number, length: number) {
  if (text.length <= 135) return text
  const start = Math.max(0, position - 40)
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
        title: snippet(title.value, titleAt, term.length),
        excerpt: snippet(body.value, bodyAt, term.length),
      }]
    })
    return hits.length ? [{ space, hits }] : []
  })
}

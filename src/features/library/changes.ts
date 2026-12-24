import { nameProblem, type Category, type Note, type Workspace } from './model'
import type { Library } from './storage'

export class Conflict extends Error {
  constructor(message = 'Outra aba alterou ou removeu este conteúdo. Recarregue para ver a versão atual.') {
    super(message)
  }
}

export type Change = (current: Library) => Library
export type Result = { status: 'saved' | 'pending' } | { status: 'conflict'; message: string }

function assertCurrent(matches: unknown): asserts matches {
  if (!matches) throw new Conflict()
}

function checkName(space: Workspace, others: Workspace[]) {
  const problem = nameProblem(space.name, others)
  if (problem) throw new Conflict(problem)
}

export function createSpace(space: Workspace): Change {
  return library => {
    checkName(space, library.spaces)
    assertCurrent(!library.spaces.some(item => item.id === space.id))
    return { ...library, spaces: [...library.spaces, space] }
  }
}

// O conteúdo inicial dos exemplos tem horários relativos a cada montagem.
// Compare a versão editável, sem depender apenas do relógio do navegador.
function sameNote(a: Note, b: Note) {
  return a.id === b.id && a.title === b.title && a.body === b.body
}
function sameList(a: Category, b: Category) {
  return a.notes.length === b.notes.length && a.notes.every((note, i) => sameNote(note, b.notes[i]))
}

export function configureSpace(before: Workspace, after?: Workspace): Change {
  return library => {
    const current = library.spaces.find(space => space.id === before.id)
    assertCurrent(current && current.name === before.name && current.icon === before.icon)
    const remaining = library.spaces.filter(space => space.id !== before.id)
    if (after) checkName(after, remaining)
    assertCurrent(before.categories.length === current.categories.length)
    for (const category of before.categories) {
      const live = current.categories.find(item => item.id === category.id)
      assertCurrent(live && live.name === category.name)
      if (!after?.categories.some(c => c.id === category.id)) assertCurrent(sameList(category, live))
    }
    if (!after) return { ...library, spaces: remaining }
    const categories = after.categories.map(category => {
      const live = current.categories.find(item => item.id === category.id)
      return live ? { ...live, name: category.name } : category
    })
    return { ...library, spaces: library.spaces.map(space =>
      space.id === before.id ? { ...after, categories } : space) }
  }
}

function changeNotes(spaceId: string, categoryId: string, apply: (notes: Note[]) => Note[]): Change {
  return library => {
    const space = library.spaces.find(item => item.id === spaceId)
    const category = space?.categories.find(item => item.id === categoryId)
    assertCurrent(space && category)
    const notes = apply(category.notes)
    const categories = space.categories.map(item => item === category ? { ...item, notes } : item)
    return { ...library, spaces: library.spaces.map(item => item === space ? { ...space, categories } : item) }
  }
}

export function saveNote(spaceId: string, categoryId: string, before: Note | undefined, after: Note): Change {
  return changeNotes(spaceId, categoryId, notes => {
    const live = notes.find(item => item.id === after.id)
    if (!before) {
      assertCurrent(!live)
      return [after, ...notes]
    }
    assertCurrent(live && sameNote(live, before))
    return notes.map(note => note === live ? after : note)
  })
}

export function removeNote(spaceId: string, categoryId: string, before: Note): Change {
  return changeNotes(spaceId, categoryId, notes => {
    assertCurrent(notes.some(item => sameNote(item, before)))
    return notes.filter(note => note.id !== before.id)
  })
}

export function reorderNotes(spaceId: string, before: Category, order: Note[]): Change {
  return changeNotes(spaceId, before.id, notes => {
    assertCurrent(notes.length === before.notes.length && notes.every((item, i) => item.id === before.notes[i].id))
    const live = new Map(notes.map(note => [note.id, note]))
    assertCurrent(order.length === live.size && new Set(order.map(note => note.id)).size === live.size)
    assertCurrent(order.every(note => live.has(note.id)))
    return order.map(note => live.get(note.id)!)
  })
}

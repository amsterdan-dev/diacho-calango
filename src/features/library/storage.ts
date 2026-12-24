import { restoreAnimals } from '@/features/covers/animals'
import type { Category, Note, Workspace } from './model'

export type Library = { spaces: Workspace[]; profile: string }
export const key = 'calango:prototype:v1'

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
function text(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

// IDs são locais ao pai. Os exemplos reutilizam "general" em workspaces diferentes.
function entities<T extends { id: string }>(value: unknown, valid: (item: Record<string, unknown>) => boolean): value is T[] {
  const seen = new Set<string>()
  return Array.isArray(value) && value.every(item => {
    if (!record(item) || !text(item.id) || seen.has(item.id) || !valid(item)) return false
    seen.add(item.id)
    return true
  })
}

function validNote(note: Record<string, unknown>) {
  return typeof note.title === 'string' && typeof note.body === 'string' &&
    typeof note.updated === 'number' && Number.isFinite(new Date(note.updated).getTime())
}
function validCategory(category: Record<string, unknown>) {
  return text(category.name) && entities<Note>(category.notes, validNote)
}
function validSpace(space: Record<string, unknown>) {
  return text(space.name) && typeof space.icon === 'string' &&
    entities<Category>(space.categories, validCategory) && space.categories.length > 0
}

/** Só a ausência da chave permite iniciar com exemplos. Uma leitura inválida
 * interrompe a transação antes de qualquer gravação, inclusive numa nova tentativa. */
export function readLibrary(): Library | undefined {
  const raw = localStorage.getItem(key)
  if (raw === null) return
  const value: unknown = JSON.parse(raw)
  if (!record(value) || ('version' in value && value.version !== 1) ||
      !text(value.profile) || !entities<Workspace>(value.spaces, validSpace)) {
    throw new Error('Formato de biblioteca incompatível.')
  }
  return { ...value, profile: value.profile, spaces: restoreAnimals(value.spaces) }
}

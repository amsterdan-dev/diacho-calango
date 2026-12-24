import { restoreAnimals } from '@/features/covers/animals'
import type { Workspace } from './model'

/** Formato local v1. Os identificadores de capa antigos são lidos por restoreAnimals. */
export type Library = { spaces: Workspace[]; profile: string }
export type Change = (library: Library) => Library
const key = 'calango:prototype:v1'

// Chave ausente e erro de leitura têm significados diferentes para a interface.
export function readLibrary(): Library | undefined {
  const saved = localStorage.getItem(key)
  if (!saved) return
  const library: { profile: string; spaces: (Omit<Workspace, 'icon'> & { icon: string })[] } = JSON.parse(saved)
  return { ...library, spaces: restoreAnimals(library.spaces) }
}

/** Reaplica as operações pendentes desta aba antes de substituir o documento local.
 * A unidade de atualização ainda é um workspace inteiro. Não há merge entre abas.
 * Qualquer falha é tratada pelo provider para manter o rascunho em memória. */
export function writeLibrary(fallback: Library, pending: Iterable<Change>): Library {
  let next = readLibrary() ?? fallback
  for (const apply of pending) next = apply(next)
  localStorage.setItem(key, JSON.stringify(next))
  return next
}

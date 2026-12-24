import { Conflict, type Change, type Result } from './changes'
import { key, readLibrary, type Library } from './storage'

type Entry = { apply: Change; noteKey?: string }

/** Uma fila por aba. O bloqueio da origem abrange a releitura, a verificação
 * de conflitos e a gravação. A última versão persistida é a base da fila. */
export function openRepository(initial: Library, existed: boolean) {
  let base = initial
  let data = initial
  let pending: Entry[] = []
  const snapshot = () => ({ data, storageError: pending.length > 0,
    pendingNotes: new Set(pending.flatMap(item => item.noteKey ? [item.noteKey] : [])) })

  function write(entry?: Entry): Result {
    const changes = entry ? [...pending, entry] : pending
    try {
      const stored = readLibrary()
      if (!stored && existed) throw new Conflict()
      const next = changes.reduce((library, item) => item.apply(library), stored ?? base)
      localStorage.setItem(key, JSON.stringify(next))
      existed = true
      pending = []
      data = base = next
      return { status: 'saved' }
    } catch (error) {
      if (error instanceof Conflict) return { status: 'conflict', message: error.message }
      // A gravação falhou. O próximo comando pode retentar a sequência inteira.
      if (entry) {
        try {
          data = entry.apply(data)
          pending = changes
        } catch (failure) {
          if (failure instanceof Conflict) return { status: 'conflict', message: failure.message }
          throw failure
        }
      }
      return { status: 'pending' }
    }
  }

  async function commit(apply?: Change, noteKey?: string): Promise<Result> {
    const entry = apply ? { apply, noteKey } : undefined
    if (!navigator.locks) return { status: 'conflict', message: 'Use um navegador com Web Locks em HTTPS ou localhost para gravar com segurança.' }
    try {
      return await navigator.locks.request(key, () => write(entry))
    } catch {
      return { status: 'conflict', message: 'Não foi possível obter acesso à biblioteca. Tente salvar novamente.' }
    }
  }
  return { snapshot, commit }
}

import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useBlocker } from '@tanstack/react-router'
import type { Note } from '@/features/library/model'
import type { Result } from '@/features/library/changes'
import { useLibrary } from '@/features/library/library'

export type Save = (before: Note | undefined, after: Note, key: string) => Promise<Result>

/** O texto que está sendo digitado pode conter espaços ou um título ainda vazio.
 * A normalização acontece só na cópia de saída. A confirmação pertence à versão
 * enviada, mesmo se a pessoa continuar escrevendo enquanto aguarda o bloqueio. */
export function useDraft(note: Note, noteKey: string, onSave: Save, isNew: boolean, closing: boolean) {
  const { pendingNotes, commit } = useLibrary()
  const [title, setTitle] = useState(note.title)
  const [body, setBody] = useState(note.body)
  const [saved, setSaved] = useState({ value: note, rawTitle: note.title })
  const [conflict, setConflict] = useState('')
  const [unsafe, setUnsafe] = useState(false)
  const saving = useRef<Promise<boolean> | null>(null)
  const revision = useRef(0)
  const changed = title !== saved.rawTitle || body !== saved.value.body
  const pending = pendingNotes.has(noteKey)
  const dirty = changed || pending || unsafe

  function editTitle(value: string) {
    revision.current++
    setTitle(value)
  }
  function editBody(value: string | null) {
    revision.current++
    setUnsafe(value === null)
    if (value !== null) setBody(value)
  }

  async function save(keepLocal = false) {
    if (closing) return true
    if (unsafe) return false
    if (saving.current) return saving.current
    if (!dirty) return true
    const sent = revision.current
    const value = { ...note, title: title.trim() || 'Sem título', body, updated: Date.now() }
    const write = async () => {
      const result = changed
        ? await onSave(isNew && saved.value === note ? undefined : saved.value, value, noteKey)
        : await commit()
      if (result.status === 'conflict') {
        setConflict(result.message)
        return false
      }
      setConflict('')
      if (changed) setSaved({ value, rawTitle: title })
      return sent === revision.current && (result.status === 'saved' || keepLocal)
    }
    saving.current = write()
    try {
      return await saving.current
    } finally {
      saving.current = null
    }
  }

  useBlocker({
    disabled: !dirty || closing,
    shouldBlockFn: async () => !await save(),
    enableBeforeUnload: true,
  })
  const tick = useEffectEvent(() => { void save() })
  useEffect(() => {
    const timer = setInterval(tick, 30_000)
    function keyboard(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault()
        tick()
      }
    }
    window.addEventListener('keydown', keyboard)
    return () => { clearInterval(timer); window.removeEventListener('keydown', keyboard) }
  }, [])

  return { title, body, editTitle, editBody, saved: saved.value, pending, dirty, save, conflict, unsafe }
}

import { test, expect } from '@playwright/test'
import { Conflict, configureSpace, removeNote, reorderNotes, saveNote } from '../src/features/library/changes'
import { examples } from '../src/features/library/examples'

function concurrentEdit() {
  const before = examples()[0]
  const category = before.categories[0]
  const note = category.notes[0]
  const updated = { ...note, title: 'Alteração em outra aba' }
  const library = saveNote(before.id, category.id, note, updated)({ profile: 'Teste', spaces: [before] })
  return { before, category, note, updated, library }
}

test('reordenar e renomear incorporam edições recentes sem substituir o texto', () => {
  const { before, category, updated, library } = concurrentEdit()
  const reorder = reorderNotes(before.id, category, [...category.notes].reverse())
  expect(() => reorderNotes(before.id, category, category.notes.slice(1))(library)).toThrow(Conflict)
  const moved = reorder(library)
  const renamed = configureSpace(before, { ...before, name: 'Outro nome' })(moved)
  expect(renamed.spaces[0].categories[0].notes.at(-1)).toEqual(updated)
  expect(() => reorder(renamed)).toThrow(Conflict)
})

test('exclusões desatualizadas de nota, categoria ou workspace preservam a nova edição', () => {
  const { before, category, note, library } = concurrentEdit()
  expect(() => removeNote(before.id, category.id, note)(library)).toThrow(Conflict)
  expect(() => configureSpace(before, { ...before, categories: before.categories.slice(1) })(library)).toThrow(Conflict)
  expect(() => configureSpace(before)(library)).toThrow(Conflict)
})

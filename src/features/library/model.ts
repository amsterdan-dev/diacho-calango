import type { AnimalId } from '@/features/covers/animals'

/** O corpo guarda Markdown. O título é separado e updated está em milissegundos Unix. */
export type Note = {
  id: string
  title: string
  body: string
  updated: number
}

export type Category = { id: string; name: string; notes: Note[] }
export type Workspace = {
  id: string
  name: string
  icon: AnimalId
  categories: Category[]
}

export function dateLabel(time: number) {
  const today = new Date()
  const date = new Date(time)
  if (date.toDateString() === today.toDateString()) return 'Hoje'
  today.setDate(today.getDate() - 1)
  if (date.toDateString() === today.toDateString()) return 'Ontem'
  return date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '')
}

/** Projeção aproximada para lista, grade e busca. Nunca gravar a prévia na nota. */
export function notePreview(text: string) {
  return text.replace(/\n{2,}/g, '\n').replace(/^#{1,6} +|^> |^`{3}.*$|^\*{3}$/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/~~(.+?)~~|`([^`]+)`/g, '$1$2')
    .replace(/^[-*] \[([ x])\] /gm, (_, checked) => checked === 'x' ? '☑ ' : '☐ ')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/([*_])([^*_\n]+?)\1/g, '$2').replace(/^[-*] /gm, '• ')
}

export function normalized(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

/** Recebe as categorias restantes de um workspace, sempre com ao menos uma opção. */
export function defaultCategory(categories: Category[]) {
  return categories.find(item => normalized(item.name) === 'geral') ?? categories[0]
}

export function nameProblem(name: string, items: { name: string }[]) {
  if (!name) return 'Preencha o nome.'
  if (/[\\/]/.test(name) || name.startsWith('.')) return 'Use um nome sem barras ou ponto inicial.'
  if (items.some(item => normalized(item.name) === normalized(name))) return 'Esse nome já está em uso.'
}

import { useRouter } from '@tanstack/react-router'
import { useRef, useState, type ReactNode } from 'react'
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { animals } from '@/features/covers/animals'
import { configureSpace } from '@/features/library/changes'
import { nameProblem, type Workspace } from '@/features/library/model'
import { useLibrary } from '@/features/library/library'
import { WorkspaceCover } from '@/features/covers/workspace-cover'
import { WorkspaceCoverDialog } from './workspace-cover-dialog'

type Props = {
  space: Workspace
  onClose: () => void
  onSave: (next: Workspace) => Promise<string | undefined>
}

type Edit = { id?: string; name: string; error?: string }

function noteCount(count: number) {
  return count === 1 ? '1 nota' : count + ' notas'
}

function ConfirmDelete({ trigger, title, children, onConfirm }: {
  trigger: ReactNode
  title: string
  children: ReactNode
  onConfirm: () => void
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent className="settings-confirm">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{children}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel variant="ghost">Cancelar</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>Excluir</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export function WorkspaceSettingsDialog({ space, onClose, onSave }: Props) {
  const router = useRouter()
  const { spaces, commit, remember } = useLibrary()
  const others = spaces.filter(item => item.id !== space.id)
  const [name, setName] = useState(space.name)
  const [icon, setIcon] = useState(space.icon)
  const [choosingCover, setChoosingCover] = useState(false)
  const [categories, setCategories] = useState(space.categories)
  const [edit, setEdit] = useState<Edit | null>(null)
  const [error, setError] = useState('')
  const nameInput = useRef<HTMLInputElement>(null)
  const categoryInput = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLElement | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const total = space.categories.reduce((sum, category) => sum + category.notes.length, 0)

  function applyEdit() {
    if (!edit) return categories
    const value = edit.name.trim()
    const problem = nameProblem(value, categories.filter(item => item.id !== edit.id))
    if (problem) {
      setEdit({ ...edit, error: problem })
      categoryInput.current?.focus()
      return
    }
    const next = edit.id
      ? categories.map(item => item.id === edit.id ? { ...item, name: value } : item)
      : [...categories, { id: crypto.randomUUID(), name: value, notes: [] }]
    setCategories(next)
    setEdit(null)
    return next
  }

  function removeCategory(id: string) {
    setCategories(current => current.length > 1 ? current.filter(item => item.id !== id) : current)
  }

  async function save() {
    const problem = nameProblem(name.trim(), others)
    if (problem) {
      setError(problem)
      nameInput.current?.focus()
      return
    }
    const next = applyEdit()
    if (next) {
      const conflict = await onSave({ ...space, icon, name: name.trim(), categories: next })
      if (conflict) setError(conflict)
    }
  }

  const editor = edit && (
    <div className="category-row">
      <Field data-invalid={!!edit.error} className="min-w-0 flex-1 gap-1">
        <Input ref={categoryInput} autoFocus autoComplete="off" maxLength={45}
          aria-label="Nome da categoria" placeholder="Nome da categoria" value={edit.name}
          aria-invalid={!!edit.error} aria-describedby={edit.error ? 'category-error' : undefined}
          onFocus={event => event.target.select()}
          onChange={event => setEdit({ id: edit.id, name: event.target.value })}
          onKeyDown={event => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
              event.preventDefault()
              applyEdit()
            }
          }} />
        {edit.error && <FieldError id="category-error">{edit.error}</FieldError>}
      </Field>
      <Button type="button" variant="ghost" size="icon-lg" aria-label="Confirmar categoria"
        onClick={applyEdit}><Check /></Button>
      <Button type="button" variant="ghost" size="icon-lg" aria-label="Cancelar edição da categoria"
        onClick={() => setEdit(null)}><X /></Button>
    </div>
  )

  return (
    <Dialog open onOpenChange={open => { if (!open) onClose() }}>
      <DialogContent className="create-dialog settings-dialog" aria-describedby={undefined}
        onOpenAutoFocus={event => {
          event.preventDefault()
          if (document.activeElement instanceof HTMLElement) trigger.current = document.activeElement
          heading.current?.focus()
        }}
        onCloseAutoFocus={event => {
          event.preventDefault()
          trigger.current?.focus({ preventScroll: true })
        }}
        onEscapeKeyDown={event => {
          if (edit) {
            event.preventDefault()
            setEdit(null)
          }
        }}>
        <DialogHeader className="create-heading">
          <DialogTitle ref={heading} tabIndex={-1} className="outline-none">
            Configurações<span className="sr-only"> do workspace</span>
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="settings-scroll">
          <form id="workspace-settings" onSubmit={event => { event.preventDefault(); save() }}>
            <div className="workspace-details">
              <Button type="button" variant="ghost" className="cover-option settings-cover"
                aria-haspopup="dialog" aria-description={animals[icon].name} onClick={() => setChoosingCover(true)}>
                <span className="home-sky" style={{ backgroundColor: animals[icon].color }} aria-hidden="true" />
                <WorkspaceCover icon={icon} thumbnail />
                <span>Trocar capa</span>
              </Button>
              <Field data-invalid={!!error} className="min-w-0 gap-2">
                <FieldLabel htmlFor="settings-name">Nome do workspace</FieldLabel>
                <Input id="settings-name" ref={nameInput} maxLength={45} autoComplete="off" value={name}
                  aria-invalid={!!error} aria-describedby={error ? 'settings-error' : undefined}
                  onChange={event => { setName(event.target.value); setError('') }} />
                {error && <FieldError id="settings-error">{error}</FieldError>}
              </Field>
            </div>
            <div className="category-heading">
              <h3>Categorias</h3>
              <Button type="button" variant="ghost" disabled={!!edit} onClick={() => setEdit({ name: '' })}>
                <Plus />Nova categoria
              </Button>
            </div>
            {!edit?.id && editor}
            {categories.map(category => {
              if (edit?.id === category.id) return <div key={category.id}>{editor}</div>
              const count = category.notes.length
              return (
                <div key={category.id} className="category-row">
                  <span>{category.name}</span>
                  <small>{noteCount(count)}</small>
                  <Button type="button" variant="ghost" size="icon-lg" disabled={!!edit} title="Renomear categoria"
                    aria-label={'Renomear categoria ' + category.name}
                    onClick={() => setEdit({ id: category.id, name: category.name })}><Pencil /></Button>
                  <ConfirmDelete title="Excluir categoria?" onConfirm={() => removeCategory(category.id)}
                    trigger={
                      <Button type="button" variant="ghost" size="icon-lg" disabled={!!edit || categories.length === 1}
                        className="delete-action" title="Excluir categoria" aria-label={'Excluir categoria ' + category.name}>
                        <Trash2 />
                      </Button>
                    }>
                    Ao salvar, você vai excluir a categoria “{category.name}”{count > 0 && ' e ' + noteCount(count)}.
                    Essa ação não pode ser desfeita.
                  </ConfirmDelete>
                </div>
              )
            })}
            {categories.length === 1 && <p className="category-hint">O workspace precisa de pelo menos uma categoria.</p>}
          </form>
        </ScrollArea>
        <DialogFooter className="create-actions">
          <ConfirmDelete title="Excluir workspace?" onConfirm={async () => {
            const result = await commit(configureSpace(space))
            if (result.status === 'conflict') return setError(result.message)
            remember(null)
            void router.navigate({ to: '/', replace: true, viewTransition: false })
          }}
            trigger={<Button type="button" variant="ghost" className="delete-action"><Trash2 />Excluir workspace</Button>}>
            Você vai apagar o workspace “{space.name}” deste navegador{total ? ', incluindo ' + noteCount(total) : ''}.
            Essa ação não pode ser desfeita.
          </ConfirmDelete>
          <DialogClose asChild><Button type="button" variant="ghost">Cancelar</Button></DialogClose>
          <Button type="submit" form="workspace-settings">Salvar</Button>
        </DialogFooter>
      </DialogContent>
      {choosingCover && (
        <WorkspaceCoverDialog spaces={others} initialIcon={icon} onClose={() => setChoosingCover(false)}
          onChoose={value => { setIcon(value); setChoosingCover(false) }} />
      )}
    </Dialog>
  )
}

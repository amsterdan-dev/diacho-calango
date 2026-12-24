import { Button } from '@/components/ui/button'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldLabel, FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import type { Note } from '@/lib/notes'

const labels = {
  category: ['Nova categoria', 'Nome da categoria', 'Criar categoria'],
  profile: ['Perfil local', 'Seu nome', 'Salvar'],
}
type NamePrompt = keyof typeof labels

type Props = {
  prompt: NamePrompt | Note
  workspace: string
  profile: string
  error: string
  onClose: () => void
  onDelete?: (id: string) => void
  onConfirm: (name: string) => void
}

export function NotebookDialog({ prompt, workspace, profile, error, onClose, onDelete, onConfirm }: Props) {
  function handleOpen(open: boolean) {
    if (!open) onClose()
  }
  if (typeof prompt === 'object') {
    return (
      <AlertDialog open onOpenChange={handleOpen}>
        <AlertDialogContent data-workspace={workspace} className="rounded-2xl border-0 data-[size=default]:sm:max-w-[400px]">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir nota?</AlertDialogTitle>
            <AlertDialogDescription className="break-words">
              A nota “{prompt.title}” será apagada deste navegador. Essa ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="ghost">Cancelar</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => onDelete?.(prompt.id)}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    )
  }
  const [heading, label, action] = labels[prompt]
  return (
    <Dialog open onOpenChange={handleOpen}>
      <DialogContent data-workspace={workspace} className="rounded-2xl border-0 sm:max-w-[400px]" aria-describedby={undefined}>
        <DialogTitle>{heading}</DialogTitle>
        <form onSubmit={event => {
          event.preventDefault()
          onConfirm(String(new FormData(event.currentTarget).get('name')).trim())
        }}>
          <Field data-invalid={!!error} className="gap-1.5">
            <FieldLabel htmlFor="name" className="font-normal text-muted-foreground">{label}</FieldLabel>
            <Input id="name" name="name" maxLength={45} defaultValue={prompt === 'profile' ? profile : ''}
              autoComplete="off" aria-invalid={!!error} aria-describedby={error ? 'name-error' : undefined} />
            {error && <FieldError id="name-error">{error}</FieldError>}
          </Field>
          <DialogFooter className="mt-6">
            <DialogClose asChild><Button type="button" variant="ghost">Cancelar</Button></DialogClose>
            <Button type="submit">{action}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

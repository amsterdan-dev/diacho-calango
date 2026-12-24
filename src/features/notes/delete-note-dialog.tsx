import { useRef } from 'react'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'

type Props = {
  opener: HTMLElement | null
  title: string
  workspace: string
  onClose: () => void
  onDelete: () => void
}

export function DeleteNoteDialog({ opener, title, workspace, onClose, onDelete }: Props) {
  const deleted = useRef(false)
  return (
    <AlertDialog open onOpenChange={open => { if (!open) onClose() }}>
      <AlertDialogContent data-workspace={workspace}
        onCloseAutoFocus={event => {
          event.preventDefault()
          if (!deleted.current) opener?.focus({ preventScroll: true })
        }}
        className="max-h-[94dvh] grid-rows-[minmax(0,1fr)_auto] overflow-y-auto rounded-2xl border-0 data-[size=default]:sm:max-w-[400px]">
        <AlertDialogHeader className="min-h-0 overflow-y-auto">
          <AlertDialogTitle>Excluir nota?</AlertDialogTitle>
          <AlertDialogDescription className="min-w-0 [overflow-wrap:anywhere]">
            A nota “{title}” será apagada deste navegador. Essa ação não pode ser desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel variant="ghost">Cancelar</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={() => { deleted.current = true; onDelete() }}>Excluir</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

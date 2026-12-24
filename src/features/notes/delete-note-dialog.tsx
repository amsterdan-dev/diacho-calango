import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'

type Props = {
  title: string
  workspace: string
  onClose: () => void
  onDelete: () => void
}

export function DeleteNoteDialog({ title, workspace, onClose, onDelete }: Props) {
  return (
    <AlertDialog open onOpenChange={open => { if (!open) onClose() }}>
      <AlertDialogContent data-workspace={workspace} className="rounded-2xl border-0 data-[size=default]:sm:max-w-[400px]">
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir nota?</AlertDialogTitle>
          <AlertDialogDescription className="break-words">
            A nota “{title}” será apagada deste navegador. Essa ação não pode ser desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel variant="ghost">Cancelar</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onDelete}>Excluir</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

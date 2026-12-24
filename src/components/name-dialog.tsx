import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogTitle } from '@/components/ui/dialog'
import { Field, FieldLabel, FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

type Props = {
  returnFocus: () => void
  heading: string
  label: string
  action: string
  initialValue?: string
  workspace: string
  error: string
  onClose: () => void
  onConfirm: (name: string) => void
}

export function NameDialog({ returnFocus, heading, label, action, workspace, initialValue = '', error, onClose, onConfirm }: Props) {
  function handleOpen(open: boolean) {
    if (!open) onClose()
  }
  return (
    <Dialog open onOpenChange={handleOpen}>
      <DialogContent onCloseAutoFocus={event => { event.preventDefault(); returnFocus() }}
        data-workspace={workspace} className="rounded-2xl border-0 sm:max-w-[400px]" aria-describedby={undefined}>
        <DialogTitle>{heading}</DialogTitle>
        <form onSubmit={event => {
          event.preventDefault()
          onConfirm(String(new FormData(event.currentTarget).get('name')).trim())
        }}>
          <Field data-invalid={!!error} className="gap-1.5">
            <FieldLabel htmlFor="name" className="font-normal text-muted-foreground">{label}</FieldLabel>
            <Input id="name" name="name" maxLength={45} defaultValue={initialValue}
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

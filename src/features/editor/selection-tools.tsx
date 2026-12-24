import { useState } from 'react'
import { Bold, Code, Italic, Link2, Strikethrough, Unlink } from 'lucide-react'
import { flip, offset, shift, useFloatingToolbar, useFloatingToolbarState } from '@platejs/floating'
import { unwrapLink, upsertLink, validateUrl } from '@platejs/link'
import { KEYS, type TRange } from 'platejs'
import { useEditorRef, useEditorSelector, useEventEditorValue } from 'platejs/react'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Toggle } from '@/components/ui/toggle'

const marks = [
  [KEYS.bold, 'Negrito', Bold],
  [KEYS.italic, 'Itálico', Italic],
  [KEYS.strikethrough, 'Tachado', Strikethrough],
  [KEYS.code, 'Código', Code],
] as const

function Mark({ mark }: { mark: typeof marks[number] }) {
  const [key, label, Icon] = mark
  const editor = useEditorRef()
  const pressed = useEditorSelector(editor => editor.api.hasMark(key), [key])
  return (
    <Toggle size="sm" aria-label={label} title={label} pressed={pressed}
      onPressedChange={() => editor.tf.toggleMark(key)}><Icon /></Toggle>
  )
}

export function SelectionTools({ workspace }: { workspace: string }) {
  const editor = useEditorRef()
  const [linkRange, setLinkRange] = useState<TRange | null>(null)
  const [url, setUrl] = useState('')
  const link = useEditorSelector(editor => editor.api.node({ match: { type: KEYS.link } })?.[0].url, [])
  const inCode = useEditorSelector(editor => !!editor.api.block({ match: { type: KEYS.codeBlock } }), [])
  const focused = useEventEditorValue('focus')
  const state = useFloatingToolbarState({
    editorId: editor.id,
    focusedEditorId: focused,
    hideToolbar: inCode || !!linkRange || editor.id !== focused,
    floatingOptions: { placement: 'top', strategy: 'fixed', middleware: [offset(9), flip(), shift({ padding: 12 })] },
  })
  const toolbar = useFloatingToolbar(state)

  return (
    <>
      {!toolbar.hidden && (
        <div ref={toolbar.ref} {...toolbar.props} className="selection-tools">
          <ButtonGroup aria-label="Formatação" ref={toolbar.clickOutsideRef} onMouseDown={event => event.preventDefault()}>
            {marks.map(mark => <Mark key={mark[0]} mark={mark} />)}
            <Separator orientation="vertical" />
            <Button variant="ghost" size="icon-sm" aria-label={link ? 'Remover link' : 'Inserir link'}
              title={link ? 'Remover link' : 'Inserir link'} onClick={() => {
                if (link) unwrapLink(editor)
                else { setUrl(''); setLinkRange(editor.selection) }
              }}>
              {link ? <Unlink /> : <Link2 />}
            </Button>
          </ButtonGroup>
        </div>
      )}
      <Dialog open={!!linkRange} onOpenChange={open => { if (!open) setLinkRange(null) }}>
        <DialogContent className="sm:max-w-sm" data-workspace={workspace} aria-describedby={undefined}
          onCloseAutoFocus={event => { event.preventDefault(); editor.tf.focus() }}>
          <DialogTitle>Inserir link</DialogTitle>
          <form className="flex gap-2" onSubmit={event => {
            event.preventDefault()
            if (!linkRange || !validateUrl(editor, url.trim())) return
            editor.tf.select(linkRange)
            upsertLink(editor, { url: url.trim() })
            setLinkRange(null)
          }}>
            <Input aria-label="Endereço do link" placeholder="https://…" value={url} onChange={event => setUrl(event.target.value)} />
            <Button disabled={!validateUrl(editor, url.trim())}>Aplicar</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}

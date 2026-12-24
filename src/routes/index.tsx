import { createFileRoute } from '@tanstack/react-router'
import { WorkspacePicker } from '@/features/workspaces/workspace-picker'

export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title: 'Diacho Calango · Workspaces' }] }),
  component: WorkspacePicker,
})

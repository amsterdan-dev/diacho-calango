import { createFileRoute } from '@tanstack/react-router'
import { Notebook } from '@/features/notes/notebook'

export const Route = createFileRoute('/workspaces/$workspaceId')({
  component: WorkspacePage,
})

function WorkspacePage() {
  const { workspaceId } = Route.useParams()
  return <Notebook key={workspaceId} workspaceId={workspaceId} />
}

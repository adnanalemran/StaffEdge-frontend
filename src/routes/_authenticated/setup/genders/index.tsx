import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/setup/genders/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_authenticated/setup/genders/"!</div>
}

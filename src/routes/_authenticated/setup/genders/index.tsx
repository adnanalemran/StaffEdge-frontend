import GendersPage from '@/features/setup/gender'
import { createFileRoute } from '@tanstack/react-router'
 

export const Route = createFileRoute('/_authenticated/setup/genders/')({
  component: GendersPage,
})


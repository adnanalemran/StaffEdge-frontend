import WorkDay from '@/features/setup/workday'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/setup/workday/')({
  component: WorkDay,
})

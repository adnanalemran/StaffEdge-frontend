import Weekend from '@/features/setup/gender/weekend'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/setup/weekend/')({
  component: Weekend,
})

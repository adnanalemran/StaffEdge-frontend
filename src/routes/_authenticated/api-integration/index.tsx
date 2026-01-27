import { createFileRoute } from '@tanstack/react-router'
import { APIIntegration } from '@/features/api-integration'

export const Route = createFileRoute('/_authenticated/api-integration/')({
  component: APIIntegration,
})

import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { Apps } from '@/features/apps'

const appsSearchSchema = z.object({
  category: z.string().optional().catch('all'),
  filter: z.string().optional().catch(''),
  sort: z.enum(['asc', 'desc', 'recent', 'oldest']).optional().catch('asc'),
})

export const Route = createFileRoute('/_authenticated/apps/')({
  validateSearch: appsSearchSchema,
  component: Apps,
})

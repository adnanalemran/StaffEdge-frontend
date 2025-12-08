import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { WorkSheet } from '@/features/worksheet'

const worksheetSearchSchema = z.object({
  page: z.number().optional().catch(1),
  pageSize: z.number().optional().catch(10),
  filter: z.string().optional().catch(''),
})

export const Route = createFileRoute('/_authenticated/worksheet/')({
  validateSearch: worksheetSearchSchema,
  component: WorkSheet,
})

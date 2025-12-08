import z from 'zod'
import { createFileRoute } from '@tanstack/react-router'
import { Holiday } from '@/features/holiday'

const holidaySearchSchema = z.object({
  page: z.number().optional().catch(1),
  pageSize: z.number().optional().catch(10),
  filter: z.string().optional().catch(''),
})

export const Route = createFileRoute('/_authenticated/holiday/')({
  validateSearch: holidaySearchSchema,
  component: Holiday,
})

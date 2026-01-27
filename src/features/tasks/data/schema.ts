import { z } from 'zod'

// Backend task schema (per-user stored tasks)
export const taskSchema = z.object({
  id: z.number(),
  title: z.string(),
  status: z.string(),
  label: z.string(),
  priority: z.string(),
  description: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  userId: z.number(),
  createdAt: z.string().optional(),
  updatedAt: z.string().nullable().optional(),
})

export type Task = z.infer<typeof taskSchema>

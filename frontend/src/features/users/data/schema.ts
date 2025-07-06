import { z } from 'zod'

// const userRoleSchema = z.union([
//   z.literal('Admin'),
//   z.literal('User'),
//   z.literal('Guest'),
// ])

const userSchema = z.object({
  id: z.number(),
  email: z.string(),
  name: z.string().nullable(),
  photoURL: z.string().nullable(),
  gender: z.string().nullable(),
  bio: z.string().nullable(),
  role: z.number().transform((val) => {
    switch (val) {
      case 1: return 'Admin'
      case 2: return 'User'
      case 3: return 'Guest'
      default: return 'User'
    }
  }),
  createdDate: z.string().transform((val) => new Date(val)),
})
export type User = z.infer<typeof userSchema>

export const userListSchema = z.array(userSchema)

import http from '@/utils/BaseURL'
import type { ApiUser } from '@/stores/auth-store'

export type GetUserResponse = {
  token: string
  user: ApiUser
}

export const getCurrentUser = async () => {
  const { data } = await http.get<GetUserResponse>('auth/user')
  return data
}

 
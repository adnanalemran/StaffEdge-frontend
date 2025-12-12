import http from "@/utils/BaseURL"

export const getUsers = async () => {
  const { data } = await http.get('/Users')
  return data || []
}

export const getActiveUsers = async () => {
  const { data } = await http.get('/Users/active')
  return data || []
}

export const getUserById = async (id: string | number) => {
  const { data } = await http.get(`/Users/${id}`)
  return data
}

export const createUser = async (user: any) => {
  const { data } = await http.post('/Users', user)
  return data
}

export const updateUser = async (id: string | number, user: any) => {
  const { data } = await http.put(`/Users/${id}`, user)
  return data
}

export const deleteUser = async (id: string | number) => {
  const { data } = await http.delete(`/Users/${id}`)
  return data
}

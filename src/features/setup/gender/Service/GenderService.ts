import http from "@/utils/BaseURL"

export const getGenders = async () => {
  const { data } = await http.get('/Genders')
  return data || []
}

export const getActiveGenders = async () => {
  const { data } = await http.get('/Genders/active')
  return data || []
}

export const getGenderById = async (id: string | number) => {
  const { data } = await http.get(`/Genders/${id}`)
  return data
}

export const createGender = async (gender: { name: string }) => {
  const { data } = await http.post('/genders', gender)
  return data
}

export const updateGender = async (id: string | number, gender: { name: string }) => {
  const { data } = await http.put(`/genders/${id}`, gender)
  return data
}

export const deleteGender = async (id: string | number) => {
  const { data } = await http.delete(`/genders/${id}`)
  return data
}

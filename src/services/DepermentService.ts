import http from "@/utils/BaseURL"

 
export const getDepartments = async () => {
  const { data } = await http.get('/Department')
  return data || []
}

 
export const getActiveDepartments = async () => {
  const { data } = await http.get('/Department/active')
  return data || []
}

 
export const getDepartmentById = async (id: string) => {
  const { data } = await http.get(`/Department/${id}`)
  return data
}

 
export const createDepartment = async (department: any) => {
  const { data } = await http.post('/Department', department)
  return data
}

 
export const updateDepartment = async (id: string, department: any) => {
  const { data } = await http.put(`/Department/${id}`, department)
  return data
}

 
export const deleteDepartment = async (id: string) => {
  const { data } = await http.delete(`/Department/${id}`)
  return data
}
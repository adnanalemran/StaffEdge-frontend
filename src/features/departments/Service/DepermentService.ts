import http from "@/utils/BaseURL"

/**
 * Fetches all departments from the API
 * @returns Promise with array of departments
 */
export const getDepartments = async () => {
  const { data } = await http.get('/Department')
  return data || []
}

/**
 * Fetches only active departments from the API
 * @returns Promise with array of active departments
 */
export const getActiveDepartments = async () => {
  const { data } = await http.get('/Department/active')
  return data || []
}

/**
 * Fetches a single department by ID
 * @param id - Department ID
 * @returns Promise with department data
 */
export const getDepartmentById = async (id: string) => {
  const { data } = await http.get(`/Department/${id}`)
  return data
}

/**
 * Creates a new department
 * @param department - Department data to create
 * @returns Promise with created department
 */
export const createDepartment = async (department: any) => {
  const { data } = await http.post('/Department', department)
  return data
}

/**
 * Updates an existing department
 * @param id - Department ID
 * @param department - Updated department data
 * @returns Promise with updated department
 */
export const updateDepartment = async (id: string, department: any) => {
  const { data } = await http.put(`/Department/${id}`, department)
  return data
}

/**
 * Deletes a department
 * @param id - Department ID
 * @returns Promise with deletion result
 */
export const deleteDepartment = async (id: string) => {
  const { data } = await http.delete(`/Department/${id}`)
  return data
}
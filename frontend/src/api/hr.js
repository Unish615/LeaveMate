import { request } from './client'

export const getHrSummary = (year = new Date().getFullYear()) =>
  request(`/hr/reports/summary?year=${year}`)

export const getOnLeaveToday = () => request('/hr/reports/on-leave-today')
export const getEmployees = (year = new Date().getFullYear()) =>
  request(`/hr/employees?year=${year}`)
export const getEmployee = (id) => request(`/hr/employees/${id}`)
export const createEmployee = (data) => request('/hr/employees', {
  method: 'POST', body: JSON.stringify(data),
})
export const updateEmployee = (id, data) => request(`/hr/employees/${id}`, {
  method: 'PATCH', body: JSON.stringify(data),
})
export const deactivateEmployee = (id) => request(`/hr/employees/${id}`, { method: 'DELETE' })
export const getOrganizationRequests = () => request('/hr/requests')
export const getDepartments = () => request('/hr/departments')
export const createDepartment = (data) => request('/hr/departments', {
  method: 'POST', body: JSON.stringify(data),
})
export const updateDepartment = (id, data) => request(`/hr/departments/${id}`, {
  method: 'PATCH', body: JSON.stringify(data),
})
export const deleteDepartment = (id) => request(`/hr/departments/${id}`, { method: 'DELETE' })
export const getHolidays = (year = '') => request(`/hr/holidays${year ? `?year=${year}` : ''}`)
export const createHoliday = (data) => request('/hr/holidays', {
  method: 'POST', body: JSON.stringify(data),
})
export const updateHoliday = (id, data) => request(`/hr/holidays/${id}`, {
  method: 'PATCH', body: JSON.stringify(data),
})
export const deleteHoliday = (id) => request(`/hr/holidays/${id}`, { method: 'DELETE' })
export const getLeaveTypes = () => request('/hr/leave-types')
export const createLeaveType = (data) => request('/hr/leave-types', {
  method: 'POST', body: JSON.stringify(data),
})
export const updateLeaveType = (id, data) => request(`/hr/leave-types/${id}`, {
  method: 'PATCH', body: JSON.stringify(data),
})
export const deleteLeaveType = (id) => request(`/hr/leave-types/${id}`, { method: 'DELETE' })

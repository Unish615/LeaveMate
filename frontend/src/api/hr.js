import { request } from './client'

export const getHrSummary = (year = new Date().getFullYear()) =>
  request(`/hr/reports/summary?year=${year}`)

export const getOnLeaveToday = () => request('/hr/reports/on-leave-today')
export const getEmployees = (year = new Date().getFullYear()) =>
  request(`/hr/employees?year=${year}`)
export const getOrganizationRequests = () => request('/hr/requests')
export const getLeaveTypes = () => request('/hr/leave-types')
export const createLeaveType = (data) => request('/hr/leave-types', {
  method: 'POST', body: JSON.stringify(data),
})
export const updateLeaveType = (id, data) => request(`/hr/leave-types/${id}`, {
  method: 'PATCH', body: JSON.stringify(data),
})
export const deleteLeaveType = (id) => request(`/hr/leave-types/${id}`, { method: 'DELETE' })

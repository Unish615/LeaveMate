import { request } from './client'

export const getMyBalances = () => request('/leaves/balances')
export const getMyRequests = () => request('/leaves/my-requests')
export const getLeaveTypes = () => request('/leaves/types')
export const applyForLeave = (details) => request('/leaves/apply', {
  method: 'POST', body: JSON.stringify(details),
})
export const getMyNotifications = () => request('/leaves/notifications')
export const markNotificationRead = (id) => request(`/leaves/notifications/${id}/read`, {
  method: 'PATCH',
})

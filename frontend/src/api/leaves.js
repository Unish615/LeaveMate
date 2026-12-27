import { request, requestBlob } from './client'

export const getMyBalances = () => request('/leaves/balances')
export const getMyRequests = () => request('/leaves/my-requests')
export const getLeaveTypes = () => request('/leaves/types')
export const applyForLeave = (details) => request('/leaves/apply', {
  method: 'POST', body: details instanceof FormData ? details : JSON.stringify(details),
})
export const updateMyRequest = (id, details) => request(`/leaves/my-requests/${id}`, {
  method: 'PATCH', body: details instanceof FormData ? details : JSON.stringify(details),
})
export const cancelMyRequest = (id) => request(`/leaves/my-requests/${id}`, { method: 'DELETE' })
export const getRequestDocument = (id) => requestBlob(`/leaves/requests/${id}/document`)
export const getMyNotifications = () => request('/leaves/notifications')
export const markNotificationRead = (id) => request(`/leaves/notifications/${id}/read`, {
  method: 'PATCH',
})

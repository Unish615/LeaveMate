import { request } from './client'

export const getTeamRequests = (status = 'Pending') =>
  request(`/manager/requests${status ? `?status=${encodeURIComponent(status)}` : ''}`)

export const reviewRequest = (requestId, decision) =>
  request(`/manager/requests/${requestId}/review`, {
    method: 'PATCH',
    body: JSON.stringify({ decision }),
  })

import { request } from './client'

export const getMyBalances = () => request('/leaves/balances')
export const getMyRequests = () => request('/leaves/my-requests')

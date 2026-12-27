import { request, requestBlob } from './client'

export const getProfile = () => request('/profile')
export const updateProfile = (data) => request('/profile', {
  method: 'PATCH', body: JSON.stringify(data),
})
export const uploadProfilePhoto = (photo) => {
  const body = new FormData()
  body.append('photo', photo)
  return request('/profile/photo', { method: 'PUT', body })
}
export const getProfilePhoto = () => requestBlob('/profile/photo')

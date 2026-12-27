import { useEffect, useState } from 'react'
import { getProfilePhoto } from '../../api/profile'

function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

export default function Avatar({ user, className = 'profile-avatar' }) {
  const [photoUrl, setPhotoUrl] = useState('')
  useEffect(() => {
    let active = true
    let objectUrl = ''
    if (user?.profile_image_filename) {
      getProfilePhoto().then((blob) => {
        if (!active) return
        objectUrl = URL.createObjectURL(blob)
        setPhotoUrl(objectUrl)
      }).catch(() => { if (active) setPhotoUrl('') })
    }
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl) }
  }, [user?.employee_id, user?.profile_image_filename])

  return photoUrl
    ? <img className={`${className} avatar-image`} src={photoUrl} alt={`${user?.full_name || 'User'} profile`} />
    : <div className={className} aria-hidden="true">{initials(user?.full_name || '')}</div>
}

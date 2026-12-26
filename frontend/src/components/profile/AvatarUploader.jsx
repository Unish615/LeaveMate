import { useState } from 'react'
import { uploadProfilePhoto } from '../../api/profile'
import Button from '../ui/Button'
import Alert from '../ui/Alert'
import Avatar from '../ui/Avatar'

export default function AvatarUploader({ user, onUploaded, required = false }) {
  const [photo, setPhoto] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault(); setError('')
    if (!photo) return setError('Choose a JPG or PNG image first.')
    setBusy(true)
    try {
      const result = await uploadProfilePhoto(photo)
      await onUploaded(result.user)
      setPhoto(null)
      event.currentTarget.reset()
    } catch (uploadError) { setError(uploadError.message) }
    finally { setBusy(false) }
  }

  return <section className="workspace-card avatar-uploader" aria-labelledby="photo-heading">
    <div className="avatar-uploader-preview"><Avatar user={user} /></div>
    <div className="avatar-uploader-copy"><h2 id="photo-heading">{user?.profile_image_filename ? 'Profile picture' : 'Add your profile picture'}</h2><p>{required ? 'Add a clear photo to continue using your LeaveMate workspace.' : 'A recent photo helps your colleagues recognize you.'}</p><Alert>{error}</Alert>
      <form onSubmit={submit}><label className="field"><span>Choose image <small>JPG or PNG, up to 5 MB</small></span><input type="file" accept="image/jpeg,image/png,.jpg,.jpeg,.png" onChange={(event) => setPhoto(event.target.files?.[0] || null)} required={!user?.profile_image_filename} /></label><Button disabled={busy}>{busy ? 'Uploading…' : user?.profile_image_filename ? 'Replace picture' : 'Upload picture'}</Button></form>
    </div>
  </section>
}

import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { updateProfile } from '../api/profile'
import useAuth from '../hooks/useAuth'
import Container from '../components/layout/Container'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Alert from '../components/ui/Alert'
import AvatarUploader from '../components/profile/AvatarUploader'

export default function Profile() {
  const { user, refreshUser } = useAuth()
  const [searchParams] = useSearchParams()
  const [fullName, setFullName] = useState(user?.full_name || '')
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const photoRequired = ['Employee', 'Manager'].includes(user?.role) && !user?.profile_image_filename
  const requiredPrompt = photoRequired || searchParams.get('photo') === 'required'

  async function saveProfile(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('')
    try {
      await updateProfile({ full_name: fullName })
      await refreshUser(); setEditing(false); setNotice('Profile details updated.')
    } catch (saveError) { setError(saveError.message) }
    finally { setBusy(false) }
  }

  async function uploaded() {
    const result = await refreshUser()
    setNotice('Your profile picture is ready.')
    return result
  }

  return <main className="resource-page"><Container className="resource-container profile-page-container">
    <div className="resource-heading"><div><div className="eyebrow">YOUR LEAVEMATE</div><h1>Profile</h1><p>Keep your account details current.</p></div></div>
    {requiredPrompt && <div className="profile-required-banner"><img src="/profile-portrait.svg" alt="Profile portrait illustration" /><div><strong>One quick profile step</strong><p>Employees and managers need a profile picture before they can use leave tools.</p></div></div>}
    <Alert>{error}</Alert>{notice && <Alert type="success">{notice}</Alert>}
    <div className="profile-page-grid">
      <AvatarUploader user={user} onUploaded={uploaded} required={requiredPrompt} />
      <section className="workspace-card profile-details-card">
        <div className="resource-list-heading"><div><h2>Account details</h2><p>Managed for your LeaveMate account</p></div>{!editing && <button type="button" className="text-action" onClick={() => { setFullName(user?.full_name || ''); setEditing(true) }}>Edit name</button>}</div>
        {editing ? <form onSubmit={saveProfile}><Input label="Full name" required minLength={2} maxLength={100} value={fullName} onChange={(event) => setFullName(event.target.value)} /><div className="form-actions"><Button disabled={busy}>{busy ? 'Saving…' : 'Save details'}</Button><Button type="button" variant="secondary" onClick={() => setEditing(false)}>Cancel</Button></div></form> : <dl className="profile-detail-list"><div><dt>Full name</dt><dd>{user?.full_name}</dd></div><div><dt>Email</dt><dd>{user?.email}</dd></div><div><dt>Role</dt><dd>{user?.role}</dd></div><div><dt>Department</dt><dd>{user?.department || 'General'}</dd></div><div><dt>Account status</dt><dd>{user?.status}</dd></div></dl>}
      </section>
    </div>
  </Container></main>
}

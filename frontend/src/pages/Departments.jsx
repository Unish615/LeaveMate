import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { createDepartment, deleteDepartment, getDepartments, updateDepartment } from '../api/hr'
import Container from '../components/layout/Container'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Alert from '../components/ui/Alert'

const EMPTY = { department_name: '', description: '' }

export default function Departments() {
  const [departments, setDepartments] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(async () => {
    try { const result = await getDepartments(); setDepartments(result.departments || []); setError('') }
    catch (loadError) { setError(loadError.message) }
  }, [])
  useEffect(() => { Promise.resolve().then(refresh) }, [refresh])

  async function save(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('')
    try {
      if (editingId) await updateDepartment(editingId, form)
      else await createDepartment(form)
      setForm(EMPTY); setEditingId(null); setNotice(editingId ? 'Department updated.' : 'Department added.')
      await refresh()
    } catch (saveError) { setError(saveError.message) }
    finally { setBusy(false) }
  }

  async function remove(department) {
    if (!window.confirm(`Delete ${department.department_name}?`)) return
    setError(''); setNotice('')
    try {
      await deleteDepartment(department.department_id)
      if (editingId === department.department_id) { setForm(EMPTY); setEditingId(null) }
      setNotice('Department removed.'); await refresh()
    } catch (removeError) { setError(removeError.message) }
  }

  return <main className="resource-page"><Container className="resource-container">
    <div className="resource-heading"><div><div className="eyebrow">PEOPLE OPERATIONS</div><h1>Departments</h1><p>Keep team groups tidy as the organization grows.</p></div><Link className="button button-outline" to="/dashboard">Back to HR</Link></div>
    <Alert>{error}</Alert>{notice && <Alert type="success">{notice}</Alert>}
    <section className="resource-grid">
      <form className="workspace-card resource-form" onSubmit={save}>
        <h2>{editingId ? 'Edit department' : 'Add a department'}</h2>
        <Input label="Department name" required maxLength={50} value={form.department_name} onChange={(event) => setForm({ ...form, department_name: event.target.value })} placeholder="e.g. Customer care" />
        <label className="field"><span>Description</span><textarea rows={3} maxLength={255} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Optional details" /></label>
        <div className="form-actions"><Button type="submit" disabled={busy}>{busy ? 'Saving…' : editingId ? 'Save changes' : 'Add department'}</Button>{editingId && <Button type="button" variant="secondary" onClick={() => { setEditingId(null); setForm(EMPTY) }}>Cancel</Button>}</div>
      </form>
      <section className="workspace-card resource-list-card" aria-labelledby="department-list-heading">
        <div className="resource-list-heading"><div><h2 id="department-list-heading">Company departments</h2><p>{departments.length} configured</p></div></div>
        {departments.length ? <div className="department-list">{departments.map((department) => <article className="department-row" key={department.department_id}><div className="department-mark" aria-hidden="true">{department.department_name.slice(0, 1).toUpperCase()}</div><div className="holiday-copy"><h3>{department.department_name}</h3><p>{department.employee_count} {department.employee_count === 1 ? 'person' : 'people'}{department.description ? ` · ${department.description}` : ''}</p></div><div className="row-actions"><button type="button" onClick={() => { setEditingId(department.department_id); setForm({ department_name: department.department_name, description: department.description || '' }); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Edit</button><button type="button" className="danger-action" onClick={() => remove(department)}>Delete</button></div></article>)}</div> : <div className="resource-empty"><img src="/department-branches.svg" alt="A small tree of connected teams" /><h3>No departments yet</h3><p>Create the first department to organize your people.</p></div>}
      </section>
    </section>
  </Container></main>
}

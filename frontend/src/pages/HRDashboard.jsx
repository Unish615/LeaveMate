import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createLeaveType, deleteLeaveType, getEmployees, getHrSummary, getLeaveTypes, getOnLeaveToday, getOrganizationRequests, updateLeaveType } from '../api/hr'
import useAuth from '../hooks/useAuth'
import Container from '../components/layout/Container'
import Button from '../components/ui/Button'
import Alert from '../components/ui/Alert'
import Input from '../components/ui/Input'
import { Link } from 'react-router-dom'
import DocumentLink from '../components/leave/DocumentLink'

const EMPTY_TYPE = { type_name: '', default_days: '', description: '' }

export default function HRDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [summary, setSummary] = useState(null)
  const [employees, setEmployees] = useState([])
  const [onLeave, setOnLeave] = useState([])
  const [leaveTypes, setLeaveTypes] = useState([])
  const [requests, setRequests] = useState([])
  const [form, setForm] = useState(EMPTY_TYPE)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const leaveTypeFormRef = useRef(null)

  const refresh = useCallback(async () => {
    setError('')
    const results = await Promise.allSettled([getHrSummary(), getEmployees(), getOnLeaveToday(), getLeaveTypes(), getOrganizationRequests()])
    const failed = results.find((item) => item.status === 'rejected')
    if (failed) setError(failed.reason.message)
    if (results[0].status === 'fulfilled') setSummary(results[0].value.summary)
    if (results[1].status === 'fulfilled') setEmployees(results[1].value.employees || [])
    if (results[2].status === 'fulfilled') setOnLeave(results[2].value.employees_on_leave || [])
    if (results[3].status === 'fulfilled') setLeaveTypes(results[3].value.leave_types || [])
    if (results[4].status === 'fulfilled') setRequests(results[4].value.requests || [])
  }, [])

  useEffect(() => { Promise.resolve().then(refresh) }, [refresh])

  async function saveLeaveType(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const values = { ...form, default_days: Number(form.default_days) }
      if (editingId) await updateLeaveType(editingId, values)
      else await createLeaveType(values)
      setForm(EMPTY_TYPE)
      setEditingId(null)
      setNotice(editingId ? 'Leave type updated.' : 'Leave type created and balances initialized.')
      await refresh()
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setBusy(false)
    }
  }

  function beginEdit(type) {
    setEditingId(type.leave_type_id)
    setForm({ type_name: type.type_name, default_days: String(type.default_days), description: type.description || '' })
    setNotice(`Editing ${type.type_name}. Update the fields and save your changes.`)
    setError('')
    leaveTypeFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  async function removeType(type) {
    if (!window.confirm(`Delete “${type.type_name}”? Leave types with request history cannot be deleted.`)) return
    setError('')
    setNotice('')
    try {
      await deleteLeaveType(type.leave_type_id)
      setNotice(`${type.type_name} was deleted.`)
      if (editingId === type.leave_type_id) { setEditingId(null); setForm(EMPTY_TYPE) }
      await refresh()
    } catch (deleteError) {
      setError(deleteError.message)
    }
  }

  async function signOut() { await logout(); navigate('/') }

  return <div className="dashboard-page"><Container className="dashboard">
    <div className="dashboard-heading"><div><div className="eyebrow">PEOPLE OPERATIONS</div><h1>HR dashboard</h1><p>Organization leave overview, {user?.full_name}.</p></div><Button variant="secondary" onClick={signOut}>Log out</Button></div>
    <Alert>{error}</Alert>
    {notice && <Alert type="success">{notice}</Alert>}
    <section className="hr-metric-grid" aria-label="Leave summary">
      <article className="hr-metric"><span>Approved this year</span><strong>{summary?.approved_this_year ?? '—'}</strong></article>
      <article className="hr-metric"><span>Waiting for approval</span><strong>{summary?.waiting_for_approval ?? '—'}</strong></article>
      <article className="hr-metric"><span>On leave today</span><strong>{summary?.on_leave_today ?? onLeave.length}</strong></article>
      <article className="hr-metric"><span>Employees</span><strong>{employees.length || '—'}</strong></article>
    </section>

    <nav className="hr-shortcuts" aria-label="HR management">
      <Link to="/hr/users">Employee records <span>People, roles and team assignments</span></Link>
      <Link to="/hr/departments">Departments <span>Organize people by team</span></Link>
      <Link to="/hr/holidays">Holiday calendar <span>Company-wide dates</span></Link>
    </nav>

    <section className="dashboard-section"><div className="dashboard-section-heading"><h2>Leave types</h2><span>{leaveTypes.length} configured</span></div>
      <div className="hr-management-grid">
        <form ref={leaveTypeFormRef} className={`workspace-card leave-form${editingId ? ' is-editing' : ''}`} onSubmit={saveLeaveType}>
          <h3>{editingId ? 'Update leave type' : 'Add leave type'}</h3>
          {editingId && <p className="edit-context">Editing <strong>{form.type_name}</strong>. Save changes when you are done.</p>}
          <Input label="Name" required maxLength={50} value={form.type_name} onChange={(event) => setForm({ ...form, type_name: event.target.value })} placeholder="e.g. Study" />
          <Input label="Default days per year" required type="number" min="0" step="1" value={form.default_days} onChange={(event) => setForm({ ...form, default_days: event.target.value })} placeholder="e.g. 5" />
          <label className="field"><span>Description</span><textarea rows={3} maxLength={255} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Optional details" /></label>
          <div className="form-actions"><Button disabled={busy} type="submit">{busy ? 'Saving…' : editingId ? 'Save changes' : 'Create leave type'}</Button>{editingId && <Button variant="secondary" type="button" onClick={() => { setEditingId(null); setForm(EMPTY_TYPE) }}>Cancel</Button>}</div>
        </form>
        <div className="workspace-card leave-type-list">{leaveTypes.map((type) => <article className="leave-type-item" key={type.leave_type_id}><div><strong>{type.type_name}</strong><p>{type.default_days} days per year{type.description ? ` · ${type.description}` : ''}</p></div><div className="row-actions"><button type="button" onClick={() => beginEdit(type)}>Edit</button><button type="button" className="danger-action" onClick={() => removeType(type)}>Delete</button></div></article>)}{!leaveTypes.length && <p className="dashboard-empty">No leave types have been configured.</p>}</div>
      </div>
    </section>

    <section className="dashboard-section"><div className="dashboard-section-heading"><h2>Employees</h2><span>Annual leave taken</span></div><div className="requests-panel"><div className="requests-table-wrap"><table className="requests-table"><thead><tr><th>Name</th><th>Department</th><th>Role</th><th>Manager</th><th>Status</th><th>Days taken</th></tr></thead><tbody>{employees.map((employee) => <tr key={employee.employee_id}><td>{employee.full_name}<small className="table-subtext">{employee.email}</small></td><td>{employee.department}</td><td>{employee.role}</td><td>{employee.manager_name || '—'}</td><td>{employee.status}</td><td>{employee.leaves_taken_year}</td></tr>)}</tbody></table></div></div></section>
    <section className="dashboard-section"><div className="dashboard-section-heading"><h2>On leave today</h2><span>{onLeave.length} people</span></div><div className="requests-panel">{onLeave.length ? <div className="requests-table-wrap"><table className="requests-table"><thead><tr><th>Name</th><th>Department</th><th>Type</th><th>Dates</th><th>Days</th></tr></thead><tbody>{onLeave.map((employee) => <tr key={employee.request_id}><td>{employee.full_name}</td><td>{employee.department}</td><td>{employee.leave_type}</td><td>{employee.start_date} – {employee.end_date}</td><td>{employee.total_days}</td></tr>)}</tbody></table></div> : <p className="dashboard-empty">No employees are on approved leave today.</p>}</div></section>
    <section className="dashboard-section"><div className="dashboard-section-heading"><h2>Organization leave requests</h2><span>{requests.length} records</span></div><div className="requests-panel">{requests.length ? <div className="requests-table-wrap"><table className="requests-table"><thead><tr><th>Employee</th><th>Leave type</th><th>Dates</th><th>Days</th><th>Reason</th><th>Document</th><th>Status</th></tr></thead><tbody>{requests.map((item) => <tr key={item.request_id}><td>{item.employee_name}<small className="table-subtext">{item.department}</small></td><td>{item.leave_type}</td><td>{item.start_date}{item.end_date !== item.start_date ? ` – ${item.end_date}` : ''}</td><td>{item.total_days}</td><td className="reason-cell">{item.reason}</td><td><DocumentLink request={item} /></td><td><span className={`request-status status-${String(item.status).toLowerCase()}`}>{item.status}</span></td></tr>)}</tbody></table></div> : <p className="dashboard-empty">No leave requests have been submitted.</p>}</div></section>
  </Container></div>
}

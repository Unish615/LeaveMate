import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { createEmployee, deactivateEmployee, getDepartments, getEmployees, updateEmployee } from '../api/hr'
import Container from '../components/layout/Container'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Alert from '../components/ui/Alert'
import { isStrongEnoughPassword } from '../utils/validators'
import useAuth from '../hooks/useAuth'

const EMPTY = { full_name: '', email: '', password: '', role: 'Employee', department: '', manager_id: '' }

export default function HRUsers() {
  const { user, refreshUser } = useAuth()
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [editingId, setEditingId] = useState(null)
  const [accountStatus, setAccountStatus] = useState('Active')
  const [filterStatus, setFilterStatus] = useState('Active')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const [peopleResult, departmentResult] = await Promise.all([getEmployees(), getDepartments()])
      setEmployees(peopleResult.employees || [])
      setDepartments(departmentResult.departments || [])
      setError('')
    } catch (loadError) { setError(loadError.message) }
  }, [])
  useEffect(() => { Promise.resolve().then(refresh) }, [refresh])

  function edit(employee) {
    setEditingId(employee.employee_id)
    setForm({ full_name: employee.full_name, email: employee.email, password: '', role: employee.role, department: employee.department || '', manager_id: employee.manager_id ? String(employee.manager_id) : '' })
    setAccountStatus(employee.status)
    setError(''); setNotice(`Editing ${employee.full_name}.`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function save(event) {
    event.preventDefault(); setError(''); setNotice('')
    if (!editingId && !isStrongEnoughPassword(form.password)) return setError('Use at least 8 characters, including a number, for the temporary password.')
    setBusy(true)
    try {
      const payload = { ...form, manager_id: form.manager_id ? Number(form.manager_id) : null }
      if (editingId) {
        delete payload.password
        payload.status = accountStatus
        await updateEmployee(editingId, payload)
        if (editingId === user?.employee_id) await refreshUser()
      } else {
        await createEmployee(payload)
      }
      setForm(EMPTY); setEditingId(null); setAccountStatus('Active')
      setNotice(editingId ? 'Employee record updated.' : 'Employee account created.')
      await refresh()
    } catch (saveError) { setError(saveError.message) }
    finally { setBusy(false) }
  }

  async function deactivate(employee) {
    if (!window.confirm(`Deactivate ${employee.full_name}? Their leave history will be kept.`)) return
    setError(''); setNotice('')
    try {
      await deactivateEmployee(employee.employee_id)
      setNotice(`${employee.full_name} was deactivated.`)
      await refresh()
    } catch (deactivateError) { setError(deactivateError.message) }
  }

  const managers = employees.filter((employee) => employee.role === 'Manager' && employee.status === 'Active' && employee.employee_id !== editingId)

  return <main className="resource-page"><Container className="resource-container">
    <div className="resource-heading"><div><div className="eyebrow">PEOPLE OPERATIONS</div><h1>Employee records</h1><p>Create accounts, update team assignments and keep access current.</p></div><Link className="button button-outline" to="/dashboard">Back to HR</Link></div>
    <Alert>{error}</Alert>{notice && <Alert type="success">{notice}</Alert>}
    <form className="workspace-card employee-form" onSubmit={save}>
      <div className="employee-form-heading"><h2>{editingId ? 'Edit employee' : 'Add an employee'}</h2>{editingId && <button type="button" className="text-action" onClick={() => { setEditingId(null); setForm(EMPTY); setAccountStatus('Active') }}>Cancel edit</button>}</div>
      <div className="employee-form-grid">
        <Input label="Full name" required minLength={2} maxLength={100} value={form.full_name} onChange={(event) => setForm({ ...form, full_name: event.target.value })} />
        <Input label="Work email" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        {!editingId && <Input label="Temporary password" type="password" required minLength={8} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />}
        <label className="field"><span>Role</span><select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}><option>Employee</option><option>Manager</option><option>HR</option></select></label>
        <label className="field"><span>Department</span><select required value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })}><option value="">Choose a department</option>{departments.map((department) => <option key={department.department_id} value={department.department_name}>{department.department_name}</option>)}</select></label>
        <label className="field"><span>Reports to</span><select value={form.manager_id} onChange={(event) => setForm({ ...form, manager_id: event.target.value })}><option value="">No manager assigned</option>{managers.map((manager) => <option key={manager.employee_id} value={manager.employee_id}>{manager.full_name}</option>)}</select></label>
        {editingId && <label className="field"><span>Account status</span><select value={accountStatus} onChange={(event) => setAccountStatus(event.target.value)}><option>Active</option><option>Inactive</option></select></label>}
      </div>
      <p className="employee-photo-note">Employees and managers will be asked to add a profile picture at sign-in. HR accounts can continue without one.</p>
      <Button disabled={busy}>{busy ? 'Saving…' : editingId ? 'Save employee' : 'Create employee'}</Button>
    </form>
    <section className="workspace-card employee-list-card">
      <div className="resource-list-heading"><div><h2>People directory</h2><p>{employees.length} records · inactive accounts are retained</p></div><label className="year-picker"><span>Show</span><select value={filterStatus} onChange={(event) => setFilterStatus(event.target.value)}><option>Active</option><option>Inactive</option></select></label></div>
      <div className="requests-table-wrap"><table className="requests-table employee-table"><thead><tr><th>Employee</th><th>Role</th><th>Department</th><th>Manager</th><th>Leave photo</th><th>Status</th><th>Actions</th></tr></thead><tbody>{employees.filter((employee) => employee.status === filterStatus).map((employee) => <tr key={employee.employee_id}><td>{employee.full_name}<small className="table-subtext">{employee.email}</small></td><td>{employee.role}</td><td>{employee.department}</td><td>{employee.manager_name || '—'}</td><td>{employee.role === 'HR' ? 'Optional' : employee.profile_image_filename ? 'Uploaded' : 'Needed'}</td><td>{employee.status}</td><td><div className="row-actions"><button type="button" onClick={() => edit(employee)}>Edit</button>{employee.status === 'Active' && <button type="button" className="danger-action" onClick={() => deactivate(employee)}>Deactivate</button>}</div></td></tr>)}</tbody></table></div>
      {!employees.filter((employee) => employee.status === filterStatus).length && <div className="resource-empty"><img src="/department-branches.svg" alt="A small tree of connected teams" /><h3>No {filterStatus.toLowerCase()} employees found</h3><p>Create a record or choose another status to see the directory.</p></div>}
    </section>
  </Container></main>
}

import { useState } from 'react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Alert from '../ui/Alert'

const EMPTY = { leave_type_id: '', start_date: '', end_date: '', reason: '' }

export default function LeaveForm({ leaveTypes, initialValue = EMPTY, editing = false, onSubmit, onCancel, error, notice, busy }) {
  const [values, setValues] = useState(initialValue)
  const [document, setDocument] = useState(null)

  function submit(event) {
    event.preventDefault()
    const data = new FormData()
    Object.entries(values).forEach(([key, value]) => data.append(key, value))
    if (document) data.append('document', document)
    onSubmit(data)
  }

  return <form className="workspace-card leave-form" onSubmit={submit}>
    <h3>{editing ? 'Edit pending request' : 'Apply for leave'}</h3>
    <Alert>{error}</Alert>{notice && <Alert type="success">{notice}</Alert>}
    <label className="field"><span>Leave type</span>
      <select required value={values.leave_type_id} onChange={(event) => setValues({ ...values, leave_type_id: event.target.value })}>
        <option value="">Choose a leave type</option>
        {leaveTypes.map((type) => <option key={type.leave_type_id} value={type.leave_type_id}>{type.type_name} ({type.default_days} days/year)</option>)}
      </select>
    </label>
    <div className="leave-date-grid">
      <Input label="Start date" type="date" required value={values.start_date} onChange={(event) => setValues({ ...values, start_date: event.target.value })} />
      <Input label="End date" type="date" required min={values.start_date || undefined} value={values.end_date} onChange={(event) => setValues({ ...values, end_date: event.target.value })} />
    </div>
    <label className="field"><span>Reason</span><textarea required maxLength={1000} rows={3} value={values.reason} onChange={(event) => setValues({ ...values, reason: event.target.value })} placeholder="Briefly explain your request" /></label>
    <label className="field"><span>Supporting document <small>(PDF, JPG or PNG; up to 10 MB)</small></span><input type="file" accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png" onChange={(event) => setDocument(event.target.files?.[0] || null)} /></label>
    <div className="form-actions"><Button disabled={busy || leaveTypes.length === 0} type="submit">{busy ? 'Saving…' : editing ? 'Save request' : 'Submit request'}</Button>{editing && <Button variant="secondary" type="button" onClick={onCancel}>Stop editing</Button>}</div>
  </form>
}

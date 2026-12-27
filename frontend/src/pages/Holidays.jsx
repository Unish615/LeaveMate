import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { createHoliday, deleteHoliday, getHolidays, updateHoliday } from '../api/hr'
import Container from '../components/layout/Container'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Alert from '../components/ui/Alert'

const EMPTY = { holiday_name: '', holiday_date: '', description: '' }

export default function Holidays() {
  const [holidays, setHolidays] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [editingId, setEditingId] = useState(null)
  const [year, setYear] = useState(String(new Date().getFullYear()))
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const result = await getHolidays(year)
      setHolidays(result.holidays || [])
      setError('')
    } catch (loadError) { setError(loadError.message) }
  }, [year])

  useEffect(() => { Promise.resolve().then(refresh) }, [refresh])

  async function save(event) {
    event.preventDefault()
    setBusy(true); setError(''); setNotice('')
    try {
      if (editingId) await updateHoliday(editingId, form)
      else await createHoliday(form)
      setForm(EMPTY); setEditingId(null)
      setNotice(editingId ? 'Holiday updated.' : 'Holiday added to the calendar.')
      await refresh()
    } catch (saveError) { setError(saveError.message) }
    finally { setBusy(false) }
  }

  async function remove(holiday) {
    if (!window.confirm(`Delete ${holiday.holiday_name} from the calendar?`)) return
    setError(''); setNotice('')
    try {
      await deleteHoliday(holiday.holiday_id)
      if (editingId === holiday.holiday_id) { setForm(EMPTY); setEditingId(null) }
      setNotice('Holiday removed.')
      await refresh()
    } catch (removeError) { setError(removeError.message) }
  }

  return <main className="resource-page"><Container className="resource-container">
    <div className="resource-heading"><div><div className="eyebrow">PEOPLE OPERATIONS</div><h1>Holiday calendar</h1><p>Keep the company calendar in step with the year ahead.</p></div><Link className="button button-outline" to="/dashboard">Back to HR</Link></div>
    <Alert>{error}</Alert>{notice && <Alert type="success">{notice}</Alert>}
    <section className="resource-grid">
      <form className="workspace-card resource-form" onSubmit={save}>
        <h2>{editingId ? 'Edit holiday' : 'Add a holiday'}</h2>
        <p className="resource-intro">A clear calendar helps teams plan leave with confidence.</p>
        <Input label="Holiday name" required maxLength={100} value={form.holiday_name} onChange={(event) => setForm({ ...form, holiday_name: event.target.value })} placeholder="e.g. Company anniversary" />
        <Input label="Date" required type="date" value={form.holiday_date} onChange={(event) => setForm({ ...form, holiday_date: event.target.value })} />
        <label className="field"><span>Description</span><textarea rows={3} maxLength={255} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Optional note for the team" /></label>
        <div className="form-actions"><Button type="submit" disabled={busy}>{busy ? 'Saving…' : editingId ? 'Save changes' : 'Add holiday'}</Button>{editingId && <Button type="button" variant="secondary" onClick={() => { setEditingId(null); setForm(EMPTY) }}>Cancel</Button>}</div>
      </form>
      <section className="workspace-card resource-list-card" aria-labelledby="holiday-list-heading">
        <div className="resource-list-heading"><div><h2 id="holiday-list-heading">Dates on the calendar</h2><p>{holidays.length} {holidays.length === 1 ? 'holiday' : 'holidays'}</p></div><label className="year-picker"><span>Year</span><select value={year} onChange={(event) => setYear(event.target.value)}>{[-1, 0, 1, 2].map((offset) => <option key={offset}>{new Date().getFullYear() + offset}</option>)}</select></label></div>
        {holidays.length ? <div className="holiday-list">{holidays.map((holiday) => <article className="holiday-row" key={holiday.holiday_id}><div className="holiday-date-tile"><strong>{new Date(`${holiday.holiday_date}T00:00:00`).toLocaleDateString(undefined, { day: '2-digit' })}</strong><span>{new Date(`${holiday.holiday_date}T00:00:00`).toLocaleDateString(undefined, { month: 'short' })}</span></div><div className="holiday-copy"><h3>{holiday.holiday_name}</h3><time dateTime={holiday.holiday_date}>{holiday.holiday_date}</time>{holiday.description && <p>{holiday.description}</p>}</div><div className="row-actions"><button type="button" onClick={() => { setEditingId(holiday.holiday_id); setForm({ holiday_name: holiday.holiday_name, holiday_date: holiday.holiday_date, description: holiday.description || '' }); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Edit</button><button type="button" className="danger-action" onClick={() => remove(holiday)}>Delete</button></div></article>)}</div> : <div className="resource-empty"><img src="/holiday-calendar.svg" alt="A calendar with a leaf marking a day" /><h3>No holidays for {year} yet</h3><p>Add a company date to give your team something to plan around.</p></div>}
      </section>
    </section>
  </Container></main>
}

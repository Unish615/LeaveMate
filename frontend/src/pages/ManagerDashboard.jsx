import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getTeamRequests, reviewRequest } from '../api/manager'
import useAuth from '../hooks/useAuth'
import Container from '../components/layout/Container'
import Button from '../components/ui/Button'
import Alert from '../components/ui/Alert'
import DocumentLink from '../components/leave/DocumentLink'

export default function ManagerDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [requests, setRequests] = useState([])
  const [filter, setFilter] = useState('Pending')
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadRequests = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await getTeamRequests(filter === 'All' ? '' : filter)
      setRequests(result.requests || [])
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => { Promise.resolve().then(loadRequests) }, [loadRequests])

  async function decide(requestId, decision) {
    setBusyId(requestId)
    setError('')
    try {
      await reviewRequest(requestId, decision)
      await loadRequests()
    } catch (reviewError) {
      setError(reviewError.message)
    } finally {
      setBusyId(null)
    }
  }

  async function signOut() { await logout(); navigate('/') }

  return <div className="dashboard-page"><Container className="dashboard">
    <div className="dashboard-heading"><div><div className="eyebrow">TEAM LEAVE MANAGEMENT</div><h1>Manager dashboard</h1><p>Review leave requests for your team, {user?.full_name}.</p></div><Button variant="secondary" onClick={signOut}>Log out</Button></div>
    <section className="dashboard-section"><div className="dashboard-section-heading"><h2>Team requests</h2><label className="filter-control"><span className="sr-only">Filter requests</span><select value={filter} onChange={(event) => setFilter(event.target.value)}><option>Pending</option><option>Approved</option><option>Rejected</option><option>Cancelled</option><option>All</option></select></label></div>
      <Alert>{error}</Alert>
      <div className="requests-panel">{loading ? <p className="dashboard-empty">Loading team requests…</p> : requests.length ? <div className="requests-table-wrap"><table className="requests-table"><thead><tr><th>Employee</th><th>Type</th><th>Dates</th><th>Days</th><th>Reason</th><th>Document</th><th>Status / action</th></tr></thead><tbody>{requests.map((item) => <tr key={item.request_id}><td>{item.employee_name}<small className="table-subtext">{item.department}</small></td><td>{item.leave_type}</td><td>{item.start_date}{item.end_date !== item.start_date ? ` – ${item.end_date}` : ''}</td><td>{item.total_days}</td><td className="reason-cell">{item.reason}</td><td><DocumentLink request={item} /></td><td><span className={`request-status status-${String(item.status).toLowerCase()}`}>{item.status}</span>{item.status === 'Pending' && <div className="review-actions"><button type="button" disabled={busyId === item.request_id} onClick={() => decide(item.request_id, 'Approved')}>Approve</button><button type="button" className="reject-action" disabled={busyId === item.request_id} onClick={() => decide(item.request_id, 'Rejected')}>Reject</button></div>}</td></tr>)}</tbody></table></div> : <p className="dashboard-empty">No {filter.toLowerCase()} team requests.</p>}</div>
    </section>
  </Container></div>
}

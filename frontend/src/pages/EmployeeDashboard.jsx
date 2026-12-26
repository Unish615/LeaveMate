import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { applyForLeave, cancelMyRequest, getLeaveTypes, getMyBalances, getMyNotifications, getMyRequests, getRequestDocument, markNotificationRead, updateMyRequest } from "../api/leaves";
import useAuth from "../hooks/useAuth";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import LeaveForm from "../components/leave/LeaveForm";
import Avatar from "../components/ui/Avatar";

function formatDateTime(value) {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatDateRange(start, end) {
  if (!start) return "Date unavailable";
  return start === end ? start : `${start} – ${end}`;
}

export default function EmployeeDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [balances, setBalances] = useState([]);
  const [requests, setRequests] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [editingRequest, setEditingRequest] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.allSettled([getMyBalances(), getMyRequests(), getLeaveTypes(), getMyNotifications()]).then(
      ([balanceResult, requestResult, typesResult, notificationsResult]) => {
        if (!active) return;
        if (balanceResult.status === "fulfilled")
          setBalances(balanceResult.value.balances || []);
        if (requestResult.status === "fulfilled")
          setRequests(requestResult.value.requests || []);
        if (typesResult.status === "fulfilled")
          setLeaveTypes(typesResult.value.leave_types || []);
        if (notificationsResult.status === "fulfilled")
          setNotifications(notificationsResult.value.notifications || []);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  async function submitApplication(formData) {
    setError("");
    setNotice("");
    const startDate = formData.get('start_date');
    const endDate = formData.get('end_date');
    if (new Date(endDate) < new Date(startDate)) {
      setError("The end date must be on or after the start date.");
      return;
    }
    setSubmitting(true);
    try {
      if (editingRequest) await updateMyRequest(editingRequest.request_id, formData);
      else await applyForLeave(formData);
      setNotice(editingRequest ? "Your pending leave request was updated." : "Your leave request was submitted for review.");
      setEditingRequest(null);
      const [requestResult, balanceResult, notificationResult] = await Promise.all([
        getMyRequests(), getMyBalances(), getMyNotifications(),
      ]);
      setRequests(requestResult.requests || []);
      setBalances(balanceResult.balances || []);
      setNotifications(notificationResult.notifications || []);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  function beginEdit(leaveRequest) {
    setEditingRequest(leaveRequest);
    setError(""); setNotice("");
    document.getElementById('apply-heading')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function cancelRequest(leaveRequest) {
    if (!window.confirm('Cancel this pending leave request?')) return;
    setError(''); setNotice('');
    try {
      await cancelMyRequest(leaveRequest.request_id);
      setNotice('Your leave request was cancelled.');
      const result = await getMyRequests();
      setRequests(result.requests || []);
    } catch (cancelError) { setError(cancelError.message); }
  }

  async function downloadDocument(leaveRequest) {
    try {
      const blob = await getRequestDocument(leaveRequest.request_id);
      const href = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = href;
      anchor.download = leaveRequest.document_original_name || 'leave-document';
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(href), 1000);
    } catch (downloadError) { setError(downloadError.message); }
  }

  async function dismissNotification(notification) {
    try {
      await markNotificationRead(notification.notification_id);
      setNotifications((current) => current.map((item) => item.notification_id === notification.notification_id ? { ...item, is_read: true } : item));
    } catch (readError) {
      setError(readError.message);
    }
  }

  async function signOut() {
    await logout();
    navigate("/");
  }

  const displayName = user?.full_name || "LeaveMate user";

  return (
    <div className="dashboard-page">
      <Container className="dashboard">
        <div className="dashboard-heading">
          <div>
            <div className="eyebrow">YOUR LEAVEMATE</div>
            <h1>Dashboard</h1>
            <p>Your account details at a glance.</p>
          </div>
          <Button variant="secondary" onClick={signOut}>
            Log out
          </Button>
        </div>

        <section className="profile-panel" aria-label="Account details">
          <div className="profile-summary">
            <Avatar user={user} />
            <div className="profile-identity">
              <h2>{displayName}</h2>
              <div className="profile-badges">
                <span className="role-badge">{user?.role || "Employee"}</span>
                <span
                  className={`status-badge ${user?.status === "Active" ? "is-active" : ""}`}
                >
                  {user?.status || "Active"}
                </span>
              </div>
              <p>{user?.email}</p>
            </div>
          </div>
          <div className="profile-details">
            <div className="profile-detail">
              <span className="detail-label">USER NAME</span>
              <strong>{displayName}</strong>
            </div>
            <div className="profile-detail">
              <span className="detail-label">ROLE</span>
              <strong>{user?.role || "Employee"}</strong>
            </div>
            <div className="profile-detail">
              <span className="detail-label">USER CREATED AT</span>
              <strong>{formatDateTime(user?.created_at)}</strong>
            </div>
            <div className="profile-detail">
              <span className="detail-label">DEPARTMENT</span>
              <strong>{user?.department || "General"}</strong>
            </div>
          </div>
        </section>

        <section
          className="dashboard-section"
          aria-labelledby="balance-heading"
        >
          <div className="dashboard-section-heading">
            <h2 id="balance-heading">Leave balance</h2>
            <span>{new Date().getFullYear()}</span>
          </div>
          {balances.length ? (
            <div className="balance-grid">
              {balances.map((balance) => {
                const total = Number(balance.total_days) || 0;
                const remaining = Number(balance.remaining_days) || 0;
                const usedPercent = total
                  ? Math.min(
                      100,
                      Math.max(0, ((total - remaining) / total) * 100),
                    )
                  : 0;
                return (
                  <article
                    className="balance-card"
                    key={balance.balance_id || balance.leave_type_id}
                  >
                    <strong className="balance-number">{remaining}</strong>
                    <span className="balance-name">
                      {balance.type_name} days left
                    </span>
                    <div
                      className="balance-track"
                      aria-label={`${remaining} of ${total} days remaining`}
                    >
                      <span style={{ width: `${100 - usedPercent}%` }} />
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <p className="dashboard-empty">
              Leave balances will appear here when available.
            </p>
          )}
        </section>

        <section
          className="dashboard-section"
          aria-labelledby="requests-heading"
        >
          <div className="dashboard-section-heading">
            <h2 id="requests-heading">Recent requests</h2>
            <span>{requests.length} total</span>
          </div>
          <div className="requests-panel">
            {requests.length ? (
              <div className="requests-table-wrap">
                <table className="requests-table">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Dates</th>
                      <th>Days</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((leaveRequest) => (
                      <tr key={leaveRequest.request_id}>
                        <td>{leaveRequest.leave_type}</td>
                        <td>
                          {formatDateRange(
                            leaveRequest.start_date,
                            leaveRequest.end_date,
                          )}
                        </td>
                        <td><div className="request-row-actions">{leaveRequest.document_filename && <button type="button" className="text-action" onClick={() => downloadDocument(leaveRequest)}>Document</button>}{leaveRequest.status === 'Pending' && <><button type="button" className="text-action" onClick={() => beginEdit(leaveRequest)}>Edit</button><button type="button" className="text-action request-cancel-action" onClick={() => cancelRequest(leaveRequest)}>Cancel</button></>}</div></td>
                        <td>{leaveRequest.total_days}</td>
                        <td>
                          <span
                            className={`request-status status-${String(leaveRequest.status).toLowerCase()}`}
                          >
                            {leaveRequest.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="dashboard-empty">
                Your leave requests will appear here.
              </p>
            )}
          </div>
        </section>

        <section className="dashboard-section" aria-labelledby="apply-heading">
          <div className="dashboard-section-heading"><h2 id="apply-heading">{editingRequest ? 'Update your request' : 'Apply for leave'}</h2></div>
          <LeaveForm key={editingRequest?.request_id || 'new-request'} leaveTypes={leaveTypes} initialValue={editingRequest ? { leave_type_id: String(editingRequest.leave_type_id), start_date: editingRequest.start_date, end_date: editingRequest.end_date, reason: editingRequest.reason } : undefined} editing={Boolean(editingRequest)} onSubmit={submitApplication} onCancel={() => setEditingRequest(null)} error={error} notice={notice} busy={submitting} />
        </section>

        <section className="dashboard-section" aria-labelledby="notifications-heading">
          <div className="dashboard-section-heading"><h2 id="notifications-heading">Notifications</h2><span>{notifications.filter((item) => !item.is_read).length} unread</span></div>
          <div className="workspace-card notification-list">
            {notifications.length ? notifications.slice(0, 6).map((notification) => <article className={notification.is_read ? "notification is-read" : "notification"} key={notification.notification_id}><p>{notification.message}</p>{!notification.is_read && <button type="button" className="text-action" onClick={() => dismissNotification(notification)}>Mark read</button>}</article>) : <p className="dashboard-empty">You have no notifications.</p>}
          </div>
        </section>
      </Container>
    </div>
  );
}

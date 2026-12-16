import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { applyForLeave, getLeaveTypes, getMyBalances, getMyNotifications, getMyRequests, markNotificationRead } from "../api/leaves";
import useAuth from "../hooks/useAuth";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Alert from "../components/ui/Alert";

function formatDateTime(value) {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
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
  const [application, setApplication] = useState({ leave_type_id: "", start_date: "", end_date: "", reason: "" });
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

  async function submitApplication(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (new Date(application.end_date) < new Date(application.start_date)) {
      setError("The end date must be on or after the start date.");
      return;
    }
    setSubmitting(true);
    try {
      await applyForLeave({ ...application, leave_type_id: Number(application.leave_type_id) });
      setNotice("Your leave request was submitted for review.");
      setApplication({ leave_type_id: "", start_date: "", end_date: "", reason: "" });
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
            <div className="profile-avatar" aria-hidden="true">
              {initials(displayName)}
            </div>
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
                    </tr>
                  </thead>
                  <tbody>
                    {requests.slice(0, 5).map((leaveRequest) => (
                      <tr key={leaveRequest.request_id}>
                        <td>{leaveRequest.leave_type}</td>
                        <td>
                          {formatDateRange(
                            leaveRequest.start_date,
                            leaveRequest.end_date,
                          )}
                        </td>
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
          <div className="dashboard-section-heading"><h2 id="apply-heading">Apply for leave</h2></div>
          <form className="workspace-card leave-form" onSubmit={submitApplication}>
            <Alert>{error}</Alert>
            {notice && <Alert type="success">{notice}</Alert>}
            <label className="field"><span>Leave type</span>
              <select required value={application.leave_type_id} onChange={(event) => setApplication({ ...application, leave_type_id: event.target.value })}>
                <option value="">Choose a leave type</option>
                {leaveTypes.map((type) => <option key={type.leave_type_id} value={type.leave_type_id}>{type.type_name} ({type.default_days} days/year)</option>)}
              </select>
            </label>
            <div className="leave-date-grid">
              <Input label="Start date" type="date" required value={application.start_date} onChange={(event) => setApplication({ ...application, start_date: event.target.value })} />
              <Input label="End date" type="date" required min={application.start_date || undefined} value={application.end_date} onChange={(event) => setApplication({ ...application, end_date: event.target.value })} />
            </div>
            <label className="field"><span>Reason</span><textarea required maxLength={1000} rows={3} value={application.reason} onChange={(event) => setApplication({ ...application, reason: event.target.value })} placeholder="Briefly explain your request" /></label>
            <Button disabled={submitting || leaveTypes.length === 0} type="submit">{submitting ? "Submitting…" : "Submit request"}</Button>
          </form>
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

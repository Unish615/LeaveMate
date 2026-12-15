import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMyBalances, getMyRequests } from "../api/leaves";
import useAuth from "../hooks/useAuth";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";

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

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [balances, setBalances] = useState([]);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.allSettled([getMyBalances(), getMyRequests()]).then(
      ([balanceResult, requestResult]) => {
        if (!active) return;
        if (balanceResult.status === "fulfilled")
          setBalances(balanceResult.value.balances || []);
        if (requestResult.status === "fulfilled")
          setRequests(requestResult.value.requests || []);
      },
    );
    return () => {
      active = false;
    };
  }, []);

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
      </Container>
    </div>
  );
}

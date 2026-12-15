import { Link } from "react-router-dom";
export default function Hero() {
  return (
    <section className="hero-section">
      <div className="hero-copy">
        <div className="eyebrow hero-tag">PAPERLESS LEAVE MANAGEMENT</div>
        <h1>
          Leave management,
          <br />
          <span>simple and automatic.</span>
        </h1>
        <p className="hero-lede">
          Apply online, approve with one click, and let LeaveMate track every
          balance. No lost forms. No manual counting.
        </p>
        <div className="hero-actions">
          <Link className="button button-primary" to="/register">
            Get started
          </Link>
          <Link className="button button-outline" to="/login">
            Log in
          </Link>
        </div>
        <div className="hero-note">
          Used by employees, managers and HR in one system.
        </div>
      </div>
      <div className="hero-art">
        <div className="dashboard-preview">
          <div className="preview-heading">
            <div>
              <b>Welcome, Unish</b>
              <small>Your leave at a glance</small>
            </div>
            <Link to="/login" className="button button-primary">
              Apply for leave
            </Link>
          </div>
          <div className="preview-balances">
            <div>
              <b>8</b>
              <span>Sick days left</span>
            </div>
            <div>
              <b>5</b>
              <span>Casual days left</span>
            </div>
            <div>
              <b>12</b>
              <span>Annual days left</span>
            </div>
          </div>
          <b className="requests-title">Your requests</b>
          <div className="request-row">
            <span>Annual</span>
            <span>2026-09-02 to 09-05</span>
            <em className="approved">Approved</em>
          </div>
          <div className="request-row">
            <span>Casual</span>
            <span>2026-10-14 to 10-15</span>
            <em className="pending">Pending</em>
          </div>
          <div className="request-row">
            <span>Sick</span>
            <span>2026-08-11 to 08-12</span>
            <em className="rejected">Rejected</em>
          </div>
        </div>
      </div>
    </section>
  );
}

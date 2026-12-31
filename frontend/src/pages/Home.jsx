import { Link } from 'react-router-dom'

const balances = [
  ['8', 'Sick days left'],
  ['5', 'Casual days left'],
  ['12', 'Annual days left'],
]

const steps = [
  ['Log in', 'Sign in with your work email and password.'],
  ['Send a request', 'Choose the leave type and dates, then add a reason.'],
  ['Get the answer', 'Your manager decides and you are notified.'],
]

const roles = [
  ['Employee', 'Apply for leave', 'Track request status', 'See remaining days'],
  ['Manager', "See your team's requests", 'Approve or reject', 'Add a review note'],
  ['HR', 'Manage all employees', 'Set leave types and days', 'View every leave record'],
]

export default function Home() {
  return (
    <div className="landing-page landing-v5" id="home">
      <section className="landing-v5-hero" aria-labelledby="landing-title">
        <div className="landing-v5-inner">
          <h1 id="landing-title">Leave requests,<br />sorted in minutes.</h1>
          <p>Apply online, approve with one click, and track every balance.</p>
          <div className="landing-v5-actions">
            <Link className="landing-v5-button landing-v5-button-light" to="/register">Get started</Link>
            <Link className="landing-v5-button landing-v5-button-outline" to="/login">Log in</Link>
          </div>
          <div className="landing-v5-balances" aria-label="Example leave balances">
            {balances.map(([count, label]) => (
              <article className="landing-v5-balance" key={label}>
                <b>{count}</b><span>{label}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-v5-how" id="how-it-works" aria-labelledby="how-title">
        <div className="landing-v5-inner">
          <h2 id="how-title">How it works</h2>
          <div className="landing-v5-steps">
            {steps.map(([title, description], index) => (
              <article className="landing-v5-step" key={title}>
                <span className="landing-v5-step-number" aria-hidden="true">{index + 1}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-v5-roles" id="roles" aria-labelledby="roles-title">
        <div className="landing-v5-inner">
          <h2 id="roles-title">Built for every role</h2>
          <div className="landing-v5-role-grid">
            {roles.map(([title, ...features]) => (
              <article className="landing-v5-role" key={title}>
                <h3>{title}</h3>
                <span className="landing-v5-rule" aria-hidden="true" />
                <ul>{features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-v5-cta" aria-labelledby="cta-title">
        <div className="landing-v5-inner">
          <h2 id="cta-title">Ready to try LeaveMate?</h2>
          <p>Log in and send your first request in under a minute.</p>
          <Link className="landing-v5-button" to="/login">Log in to LeaveMate</Link>
        </div>
      </section>
    </div>
  )
}

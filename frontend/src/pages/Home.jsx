import { Link } from 'react-router-dom'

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
  return <div className="landing-page" id="home">
    <section className="landing-hero" aria-labelledby="landing-title">
      <div className="landing-inner">
        <h1 id="landing-title">Leave requests, sorted in minutes.</h1>
        <p>Apply online, approve with one click, and track every balance.</p>
        <div className="landing-actions"><Link className="button button-light" to="/register">Get started</Link><Link className="button button-outline" to="/login">Log in</Link></div>
        <div className="landing-balances" aria-label="Example leave balances">{[['8', 'Sick days left'], ['5', 'Casual days left'], ['12', 'Annual days left']].map(([n, label]) => <div className="landing-balance" key={label}><b>{n}</b><span>{label}</span></div>)}</div>
      </div>
    </section>
    <section className="landing-section how-section" id="how-it-works">
      <div className="landing-inner"><h2>How it works</h2><div className="landing-columns">{steps.map(([title, copy], i) => <article className="landing-step" key={title}><span className="step-number" aria-hidden="true">{i + 1}</span><h3>{title}</h3><p>{copy}</p></article>)}</div></div>
    </section>
    <section className="landing-section roles-section" id="roles">
      <div className="landing-inner"><h2>Built for every role</h2><div className="landing-columns">{roles.map(([title, ...lines]) => <article className="landing-role" key={title}><h3>{title}</h3><span className="role-rule" />{lines.map(line => <p key={line}>{line}</p>)}</article>)}</div></div>
    </section>
    <section className="landing-cta"><h2>Ready to try LeaveMate?</h2><p>Log in and send your first request in under a minute.</p><Link className="button button-primary" to="/login">Log in to LeaveMate</Link></section>
  </div>
}

import { Link } from 'react-router-dom'

const roles = [
  {
    title: 'Employees',
    lines: [
      'Check what leave you have left before you make plans. Apply, then look back at past requests and read your notifications.',
    ],
  },
  {
    title: 'Managers',
    lines: [
      'See requests from your team in one list. Filter them by status, then approve or reject the ones still waiting for an answer.',
    ],
  },
  {
    title: 'HR staff',
    lines: [
      'Look across the company’s leave information and summaries. Add and manage the types of leave that people can request.',
    ],
  },
]

export default function Home() {
  return (
    <div className="landing-page landing-v4" id="home">
      <section className="landing-v4-hero" aria-labelledby="landing-title">
        <div className="landing-v4-inner">
          <h1 id="landing-title">Asking for a day off<br />shouldn’t take all day.</h1>
          <span className="landing-v4-swash" aria-hidden="true" />
          <p>LeaveMate keeps your requests, balances and replies together.<br className="desktop-break" /> Fill in the dates, send it to your manager and follow it from there.</p>
          <div className="landing-v4-actions">
            <Link className="landing-v4-primary" to="/register">Apply for leave</Link>
            <Link className="landing-v4-text-link" to="/login">I already have an account</Link>
          </div>
        </div>
      </section>

      <section className="landing-v4-roles" id="roles" aria-labelledby="roles-title">
        <div className="landing-v4-inner">
          <h2 id="roles-title">Who uses it</h2>
          <div className="landing-v4-role-grid">
            {roles.map(({ title, lines }) => (
              <article className="landing-v4-role" key={title}>
                <h3>{title}</h3>
                {lines.map((line) => <p key={line}>{line}</p>)}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-v4-cta" aria-labelledby="landing-cta-title">
        <div className="landing-v4-inner">
          <div>
            <h2 id="landing-cta-title">Got a date in mind?</h2>
            <p>Log in, check your balance and send the request.</p>
          </div>
          <Link to="/register">Get started</Link>
        </div>
      </section>
    </div>
  )
}

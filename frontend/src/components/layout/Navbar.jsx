import { Link, useLocation } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import Container from './Container'

export default function Navbar() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const isLanding = pathname === '/'
  const isNotFound = !['/', '/login', '/register', '/terms', '/dashboard'].includes(pathname)

  return (
    <header className={`navbar ${isLanding ? 'landing-navbar landing-navbar-v5' : ''}`}>
      <Container className="nav-inner">
        <Link className="brand" to="/" aria-label="LeaveMate home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false"><path d="M7 3v3m10-3v3M5 9h14M6 5h12a2 2 0 0 1 2 2v12H4V7a2 2 0 0 1 2-2Z"/><path d="m8.5 14 2.2 2.2 4.8-4.8"/></svg>
          </span>
          LeaveMate
        </Link>
        <nav aria-label="Main navigation">
          {isLanding && <>
            <a href="#home">Home</a>
            <a href="#how-it-works">How it works</a>
            <a href="#roles">Roles</a>
          </>}
          {user ? (
            !isNotFound && <Link className="button button-primary nav-cta" to="/dashboard">Dashboard</Link>
          ) : (
            !isNotFound && <Link className={`button ${isLanding ? 'landing-v5-button' : 'button-primary'} nav-cta`} to="/login">Log in</Link>
          )}
        </nav>
      </Container>
    </header>
  )
}

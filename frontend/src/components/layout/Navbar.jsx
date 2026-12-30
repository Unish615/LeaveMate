import { Link, useLocation } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import Container from './Container'

export default function Navbar() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const isNotFound = pathname !== '/' && pathname !== '/login' && pathname !== '/register' && pathname !== '/terms' && pathname !== '/dashboard'
  return <header className={`navbar ${pathname === '/' ? 'landing-navbar landing-navbar-v4' : ''}`}><Container className="nav-inner"><Link className="brand" to="/" aria-label="LeaveMate home"><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M7 3v3m10-3v3M5 9h14M6 5h12a2 2 0 0 1 2 2v12H4V7a2 2 0 0 1 2-2Z"/><path d="m8.5 14 2.2 2.2 4.8-4.8"/></svg></span>LeaveMate</Link><nav aria-label="Main navigation">{pathname === '/' && <><a href="#home">Home</a><Link to="/terms">Terms</Link>{user ? <Link to="/dashboard">Dashboard</Link> : <><Link to="/login">Log in</Link><Link className="landing-nav-register" to="/register">Register</Link></>}</>}{user && !isNotFound && pathname !== '/' && <Link className="button button-primary nav-cta" to="/dashboard">Dashboard</Link>}{!user && pathname !== '/' && !isNotFound && <Link className="button button-primary nav-cta" to="/login">Log in</Link>}</nav></Container></header>
}

import Container from './Container'
import { Link, useLocation } from 'react-router-dom'
export default function Footer() {
  const { pathname } = useLocation()
  if (pathname === '/terms') return <footer className="footer terms-footer"><Container>© 2026 LeaveMate</Container></footer>
  if (pathname !== '/' && pathname !== '/login' && pathname !== '/register' && pathname !== '/dashboard') return <footer className="footer not-found-footer"><Container>© 2026 LeaveMate</Container></footer>
  if (pathname === '/') return <footer className="footer landing-footer"><Container><b><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M7 3v3m10-3v3M5 9h14M6 5h12a2 2 0 0 1 2 2v12H4V7a2 2 0 0 1 2-2Z"/><path d="m8.5 14 2.2 2.2 4.8-4.8"/></svg></span>LeaveMate</b><span>Paperless leave management</span></Container></footer>
  return <footer className="footer site-footer"><Container><div><b>LeaveMate</b><span>Web-Based Leave Management System</span></div><div className="footer-right"><Link to="/terms">Terms and Conditions</Link><span>© 2026 LeaveMate</span></div></Container></footer>
}

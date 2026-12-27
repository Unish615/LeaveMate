import { Link, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import Container from "./Container";
import Avatar from "../ui/Avatar";

export default function Navbar() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const isNotFound =
    pathname !== "/" &&
    pathname !== "/login" &&
    pathname !== "/register" &&
    pathname !== "/terms" &&
    pathname !== "/dashboard" &&
    pathname !== "/forbidden" &&
    pathname !== "/profile" &&
    !pathname.startsWith('/hr/');
  return (
    <header className={`navbar ${pathname === "/" ? "landing-navbar" : ""}`}>
      <Container className="nav-inner">
        <Link className="brand" to="/">
          <span className="brand-mark">✓</span>LeaveMate
        </Link>
        <nav>
          {!isNotFound && !user && (
            <>
              <Link to="/#home">Home</Link>
              <Link to="/#how-it-works">How it works</Link>
              <Link to="/#roles">Roles</Link>
            </>
          )}
          {user && !isNotFound ? (
            <>
              <Link to="/profile" className="account-chip" aria-label={`Open profile for ${user.full_name || 'user'}`}>
                <Avatar user={user} className="account-avatar" />
                <span className="account-name">{user.full_name || 'Your profile'}</span>
              </Link>
              <Link className="button button-primary nav-cta" to="/dashboard">Dashboard</Link>
            </>
          ) : (
            <>
              <Link className="button button-outline nav-cta" to="/login">
                Log in
              </Link>
              <Link className="button button-primary nav-cta" to="/register">
                Register
              </Link>
            </>
          )}
        </nav>
      </Container>
    </header>
  );
}

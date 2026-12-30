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
    !pathname.startsWith("/hr/");
  const isLanding = pathname === "/";

  return (
    <header className={`navbar ${isLanding ? "landing-navbar landing-navbar-v4" : ""}`}>
      <Container className="nav-inner">
        <Link className="brand" to="/" aria-label="LeaveMate home">
          <span className="brand-mark" aria-hidden="true">✓</span>LeaveMate
        </Link>
        <nav aria-label="Main navigation">
          {isLanding ? (
            <>
              <Link to="/#home">Home</Link>
              <Link to="/terms">Terms</Link>
              {user ? (
                <>
                  <Link to="/profile" className="account-chip" aria-label={`Open profile for ${user.full_name || "user"}`}>
                    <Avatar user={user} className="account-avatar" />
                    <span className="account-name">{user.full_name || "Your profile"}</span>
                  </Link>
                  <Link to="/dashboard">Dashboard</Link>
                </>
              ) : (
                <>
                  <Link to="/login">Log in</Link>
                  <Link className="landing-nav-register" to="/register">Register</Link>
                </>
              )}
            </>
          ) : (
            <>
              {!isNotFound && !user && (
                <>
                  <Link to="/#home">Home</Link>
                  <Link to="/#roles">Who uses it</Link>
                </>
              )}
              {user && !isNotFound ? (
                <>
                  <Link to="/profile" className="account-chip" aria-label={`Open profile for ${user.full_name || "user"}`}>
                    <Avatar user={user} className="account-avatar" />
                    <span className="account-name">{user.full_name || "Your profile"}</span>
                  </Link>
                  <Link className="button button-primary nav-cta" to="/dashboard">Dashboard</Link>
                </>
              ) : (
                <>
                  <Link className="button button-outline nav-cta" to="/login">Log in</Link>
                  <Link className="button button-primary nav-cta" to="/register">Register</Link>
                </>
              )}
            </>
          )}
        </nav>
      </Container>
    </header>
  );
}

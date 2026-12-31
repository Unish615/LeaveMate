import { Link, useLocation } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import Container from "./Container";
import Avatar from "../ui/Avatar";

export default function Navbar() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const isLanding = pathname === "/";
  const isNotFound =
    pathname !== "/" &&
    pathname !== "/login" &&
    pathname !== "/register" &&
    pathname !== "/terms" &&
    pathname !== "/dashboard" &&
    pathname !== "/forbidden" &&
    pathname !== "/profile" &&
    !pathname.startsWith("/hr/");

  return (
    <header className={`navbar ${isLanding ? "landing-navbar landing-navbar-v5" : ""}`}>
      <Container className="nav-inner">
        <Link className="brand" to="/" aria-label="LeaveMate home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false"><path d="M7 3v3m10-3v3M5 9h14M6 5h12a2 2 0 0 1 2 2v12H4V7a2 2 0 0 1 2-2Z"/><path d="m8.5 14 2.2 2.2 4.8-4.8"/></svg>
          </span>
          LeaveMate
        </Link>
        <nav aria-label="Main navigation">
          {isLanding ? (
            <>
              <a href="#home">Home</a>
              <a href="#how-it-works">How it works</a>
              <a href="#roles">Roles</a>
              {user ? (
                <>
                  <Link to="/profile" className="account-chip" aria-label={`Open profile for ${user.full_name || "user"}`}>
                    <Avatar user={user} className="account-avatar" />
                    <span className="account-name">{user.full_name || "Your profile"}</span>
                  </Link>
                  <Link className="button button-primary nav-cta" to="/dashboard">Dashboard</Link>
                </>
              ) : (
                <Link className="button landing-v5-button nav-cta" to="/login">Log in</Link>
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
                !isNotFound && <>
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

import Container from "./Container";
import { Link, useLocation } from "react-router-dom";

export default function Footer() {
  const { pathname } = useLocation();
  const isWorkspace =
    pathname === "/dashboard" ||
    pathname === "/profile" ||
    pathname.startsWith("/hr/") ||
    pathname === "/forbidden";

  if (pathname === "/terms") {
    return <footer className="footer terms-footer"><Container>© 2026 LeaveMate</Container></footer>;
  }

  if (pathname !== "/" && pathname !== "/login" && pathname !== "/register" && !isWorkspace) {
    return <footer className="footer not-found-footer"><Container>© 2026 LeaveMate</Container></footer>;
  }

  if (pathname === "/") {
    return (
      <footer className="footer landing-footer landing-footer-v5">
        <Container>
          <Link className="landing-footer-brand" to="/" aria-label="LeaveMate home">
            <span className="brand-mark" aria-hidden="true">✓</span>LeaveMate
          </Link>
          <span>Paperless leave management</span>
        </Container>
      </footer>
    );
  }

  return (
    <footer className="footer site-footer">
      <Container>
        <div><b>LeaveMate</b><span>Web-Based Leave Management System</span></div>
        <div className="footer-right">
          <Link to="/terms">Terms and Conditions</Link>
          <span>© 2026 LeaveMate</span>
        </div>
      </Container>
    </footer>
  );
}

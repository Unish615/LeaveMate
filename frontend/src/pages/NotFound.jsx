import { Link, useLocation } from "react-router-dom";

export default function NotFound() {
  const { pathname } = useLocation();

  return (
    <div className="not-found" role="main">
      <div className="not-found-illustration" aria-hidden="true">
        <svg viewBox="0 0 150 120" fill="none">
          <rect
            x="17"
            y="15"
            width="116"
            height="91"
            rx="10"
            fill="white"
            stroke="#dce6e9"
          />
          <path
            d="M17 25a10 10 0 0 1 10-10h96a10 10 0 0 1 10 10v13H17V25Z"
            fill="#2e6d77"
          />
          <path
            d="M44 4v13M106 4v13"
            stroke="#244e54"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <g fill="#dcebed">
            <rect x="28" y="48" width="17" height="14" rx="3" />
            <rect x="49" y="48" width="17" height="14" rx="3" />
            <rect x="70" y="48" width="17" height="14" rx="3" />
            <rect x="91" y="48" width="17" height="14" rx="3" />
            <rect x="112" y="48" width="12" height="14" rx="3" />
            <rect x="28" y="67" width="17" height="14" rx="3" />
            <rect x="49" y="67" width="17" height="14" rx="3" />
            <rect x="70" y="67" width="17" height="14" rx="3" />
            <rect x="91" y="67" width="17" height="14" rx="3" />
            <rect x="112" y="67" width="12" height="14" rx="3" />
            <rect x="28" y="86" width="17" height="14" rx="3" />
            <rect x="49" y="86" width="17" height="14" rx="3" />
            <rect x="70" y="86" width="17" height="14" rx="3" />
            <rect x="91" y="86" width="17" height="14" rx="3" />
          </g>
          <circle
            cx="118"
            cy="93"
            r="13"
            fill="white"
            stroke="#c8423c"
            strokeWidth="3"
          />
          <path
            d="m127 102 11 11m-14-25 8 9m0-9-8 9"
            stroke="#c8423c"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <h1>404</h1>
      <h2>Page not found</h2>
      <p>
        The page you are looking for does not exist, was moved, or you may not
        <br className="desktop-break" /> have permission to see it. Check the
        address or go back to a safe page.
      </p>
      <div className="not-found-actions">
        <Link className="button button-primary" to="/dashboard">
          Go to dashboard
        </Link>
        <Link className="button button-outline" to="/">
          Back to home
        </Link>
      </div>
      <small>Need help? Contact your HR administrator.</small>
      <div className="not-found-path" aria-label="Requested address">
        {pathname}
      </div>
    </div>
  );
}

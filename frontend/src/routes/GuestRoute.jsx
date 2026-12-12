import { Navigate, Outlet } from "react-router-dom";
import useAuth from "../hooks/useAuth";
export default function GuestRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Getting things ready…</div>;
  return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
}

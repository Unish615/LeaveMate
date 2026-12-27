import { Navigate, Outlet, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";
export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="loading">Getting things ready…</div>;
  if (!user) return <Navigate to="/login" replace />;
  const needsPhoto = ['Employee', 'Manager'].includes(user.role) && !user.profile_image_filename;
  if (needsPhoto && location.pathname !== '/profile') return <Navigate to="/profile?photo=required" replace />;
  return <Outlet />;
}

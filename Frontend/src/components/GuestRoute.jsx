import { Navigate, Outlet } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function GuestRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-state">Loading...</div>;
  return user ? <Navigate to="/browse" replace /> : <Outlet />;
}

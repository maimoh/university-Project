
import {
  Navigate,
  Outlet,
  useOutletContext,
} from "react-router";

import { useAuth } from "../context/AuthContext";

export default function RequireRole({ roles = [] }) {
  const { user, loading } = useAuth();

  // Preserve the parent Layout context (Cart, Navbar, etc.)
  const outletContext = useOutletContext();

  if (loading) {
    return <div className="page-state">Checking permissions...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!roles.includes(user.role)) {
    return <Navigate to="/browse" replace />;
  }

  // Forward the context to the nested route.
  return <Outlet context={outletContext} />;
}

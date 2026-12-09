
import { Navigate, Route, Routes } from "react-router";
import "./App.css";

import ProtectedRoute from "./components/ProtectedRoute";
import RequireRole from "./components/RequireRole";
import GuestRoute from "./components/GuestRoute";

import { useAuth } from "./context/AuthContext";

import Layout from "./component/pages/Layout";
import Home from "./component/pages/Home";
import Register from "./component/pages/Register";
import Login from "./component/pages/Login";
import Profile from "./component/pages/profile";
import Browse from "./component/pages/Browse";
import CreateItemPage from "./component/pages/CreateItemPage";
import CartPage from "./component/pages/CartPage";
import ReviewsPage from "./component/pages/ReviewsPage";
import SingleItem from "./component/Products/SingleItem";
import ModeratorDashboard from "./component/pages/ModeratorDashboard";
import NotFound from "./component/pages/NotFound";

// Redirect based on authentication and role
function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="page-state">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/register" replace />;
  }

  if (user.role === "moderator") {
    return <Navigate to="/moderator" replace />;
  }

  return <Navigate to="/home" replace />;
}

export default function App() {
  return (
    <Routes>

      {/* Main Redirect */}
      <Route path="/" element={<HomeRedirect />} />

      <Route
        path="/Login"
        caseSensitive
        element={<Navigate to="/login" replace />}
      />

      <Route
        path="/Register"
        caseSensitive
        element={<Navigate to="/register" replace />}
      />

      <Route
        path="/Profile"
        caseSensitive
        element={<Navigate to="/profile" replace />}
      />

      <Route path="/dashboard" element={<HomeRedirect />} />

      {/* Guest Routes */}
      <Route element={<GuestRoute />}>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
      </Route>

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>

          {/* Home Page */}
          <Route path="/home" element={<Home />} />

          {/* Products */}
          <Route path="/browse" element={<Browse />} />
          <Route path="/product/:id" element={<SingleItem />} />

          {/* Profile */}
          <Route path="/profile" element={<Profile />} />

          {/* Reviews */}
          <Route path="/reviews/:productId" element={<ReviewsPage />} />

          {/* Student Routes */}
          <Route element={<RequireRole roles={["student"]} />}>
            <Route path="/create" element={<CreateItemPage />} />
            <Route path="/create/:listingId" element={<CreateItemPage />} />
            <Route path="/cart" element={<CartPage />} />
          </Route>

          {/* Moderator Routes */}
          <Route element={<RequireRole roles={["moderator"]} />}>
            <Route path="/moderator" element={<ModeratorDashboard />} />
          </Route>

        </Route>
      </Route>

      {/* Not Found */}
      <Route path="*" element={<NotFound />} />

    </Routes>
  );
}


import { useEffect, useState } from "react";

import {
  Link,
  NavLink,
  useNavigate,
  useSearchParams,
} from "react-router";

import { useAuth } from "../../context/AuthContext";
import Home from './../pages/Home';

export default function Navbar({ cartCount = 0 }) {
  const navigate = useNavigate();

  const [params] = useSearchParams();

  const { user, logout } = useAuth();

  const [query, setQuery] = useState(
    params.get("q") || ""
  );

  const isModerator = user?.role === "moderator";

  const fullName = [
    user?.firstName,
    user?.lastName,
  ].filter(Boolean).join(" ");

  const avatarLetter = (
    user?.firstName?.charAt(0) || "U"
  ).toUpperCase();

  useEffect(() => {
    setQuery(params.get("q") || "");
  }, [params]);

  const submitSearch = (event) => {
    event.preventDefault();

    const next = new URLSearchParams();

    if (query.trim()) {
      next.set("q", query.trim());
    }

    navigate(
      next.toString()
        ? `/browse?${next}`
        : "/browse"
    );
  };

  const handleLogout = () => {
    logout();

    navigate("/login", {
      replace: true,
    });
  };

  return (
    <nav className="ut-navbar">

      {/* Logo */}
      <Link
        className="ut-logo"
        to={isModerator ? "/moderator" : "/browse"}
      >
        UniTrade
      </Link>

      {/* Navigation Links */}
      <div className="ut-links">

        <NavLink to="/home">
          Home
        </NavLink>
        <NavLink to="/browse">
          Browse
        </NavLink>

        {isModerator ? (
          <NavLink to="/moderator">
            Moderator Dashboard
          </NavLink>
        ) : (
          <>
            <NavLink to="/create">
              Sell an item
            </NavLink>

          </>
        )}

      </div>

      {/* Search */}
      <form
        className="ut-search"
        onSubmit={submitSearch}
      >
        <input
          aria-label="Search listings"
          placeholder="Search listings..."
          value={query}
          onChange={(event) =>
            setQuery(event.target.value)
          }
        />

        <button type="submit">
          Search
        </button>
      </form>

      {/* User Actions */}
      <div className="ut-nav-actions">

        {!isModerator && (
          <Link
            className="ut-cart-link"
            to="/cart"
            aria-label={`Shopping cart, ${cartCount} items`}
          >
            Cart

            <span className="ut-badge">
              {cartCount}
            </span>
          </Link>
        )}

        {/* User Picture */}
        <Link
          className="ut-user"
          to="/profile"
          title={fullName || "My Profile"}
        >
          {user?.profileImage ? (
            <img
              src={user.profileImage}
              alt={`${fullName || "User"} profile`}
              className="ut-user-avatar"
            />
          ) : (
            <span className="ut-user-avatar ut-user-avatar-fallback">
              {avatarLetter}
            </span>
          )}

          <span>
            {user?.firstName || "Profile"}
          </span>
        </Link>

        {/* Logout */}
        <button
          className="ut-logout"
          type="button"
          onClick={handleLogout}
        >
          Log out
        </button>

      </div>
    </nav>
  );
}
